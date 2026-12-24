"""Account-owned layouts and set checklists. Price mail is off by default."""
import asyncio
import logging
from datetime import UTC, datetime
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app import email_delivery as mail
from app.collection_value import collection_price
from app.custom_cards import visible_to
from app.database import get_db
from app.dependencies import CurrentAuth, require_ready_auth
from app.errors import AppError
from app.models import CardPrinting, CardSet, CollectionItem, OracleCard, User

router = APIRouter(prefix="/api/v1/studio")
log = logging.getLogger(__name__)


class Cover(BaseModel):
    title: str = Field(max_length=80)
    color: str = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    order: list[UUID] = Field(max_length=30000)


class Change(BaseModel):
    revision: int
    kind: Literal["cover", "wish", "email"]
    binder: str = Field(default="", max_length=80)
    cover: Cover | None = None
    printing: UUID | None = None
    enabled: bool = False


def state(user):
    return {"revision": 0, "covers": {}, "wishes": [], "email": False, **(user.studio or {})}


@router.get("")
async def settings(auth: CurrentAuth = Depends(require_ready_auth)):
    return state(auth.user)


@router.put("")
async def change(body: Change, auth: CurrentAuth = Depends(require_ready_auth),
                 db: AsyncSession = Depends(get_db)):
    uid = auth.user.id
    user = await db.scalar(select(User).where(User.id == uid).with_for_update()
                           .execution_options(populate_existing=True))
    data = state(user)
    if body.revision != data["revision"]:
        raise AppError(409, "stale", "Another tab saved changes. Reload before editing.")
    if body.kind == "cover" and body.cover:
        ids = body.cover.order
        if ids:
            owned = set(await db.scalars(select(CollectionItem.id).where(
                CollectionItem.user_id == uid, CollectionItem.id.in_(ids))))
            if len(owned) != len(ids):
                raise AppError(409, "changed", "Collection changed. Reload the binder.")
        covers = {**data["covers"], body.binder: body.cover.model_dump(mode="json")}
        if len(covers) > 500:
            raise AppError(422, "limit", "Maximum 500 covers.")
        data["covers"] = covers
    elif body.kind == "wish" and body.printing:
        wishes = set(data["wishes"])
        if body.enabled:
            if not await db.scalar(select(CardPrinting.id).where(
                    CardPrinting.id == body.printing, visible_to(CardPrinting, uid))):
                raise AppError(404, "missing", "Printing unavailable.")
            wishes.add(str(body.printing))
        else:
            wishes.discard(str(body.printing))
        data["wishes"] = sorted(wishes)
    elif body.kind == "email":
        if body.enabled and (user.email_verification_required or not await mail.enabled_config(db)):
            raise AppError(400, "unavailable", "Verify your email and check mail setup first.")
        data["email"] = body.enabled
    else:
        raise AppError(422, "invalid", "Missing binder or printing.")
    data["revision"] += 1
    user.studio = data
    await db.commit()
    return data


@router.get("/sets")
async def sets(auth: CurrentAuth = Depends(require_ready_auth), db: AsyncSession = Depends(get_db)):
    uid = auth.user.id
    owned = select(CollectionItem.printing_id).where(CollectionItem.user_id == uid).distinct().subquery()
    query = (select(CardSet.id, CardSet.name, CardSet.game, CardSet.code,
                    func.count(CardPrinting.id), func.count(owned.c.printing_id))
             .join(CardPrinting, CardPrinting.card_set_id == CardSet.id)
             .outerjoin(owned, owned.c.printing_id == CardPrinting.id)
             .where(CardPrinting.active, CardSet.active, visible_to(CardPrinting, uid),
                    visible_to(CardSet, uid)).group_by(CardSet.id, CardSet.name, CardSet.game, CardSet.code)
             .order_by(func.count(owned.c.printing_id).desc(), CardSet.name))
    return [dict(id=i, name=f"{game} · {code} · {name}", total=n, owned=k)
            for i, name, game, code, n, k in await db.execute(query)]


@router.get("/checklist")
async def checklist(set_id: UUID | None = None, auth: CurrentAuth = Depends(require_ready_auth),
                    db: AsyncSession = Depends(get_db)):
    uid = auth.user.id
    owned = select(CollectionItem.printing_id).where(CollectionItem.user_id == uid)
    query = (select(CardPrinting.id, OracleCard.name, CardPrinting.collector_number,
                    CardSet.code, CardPrinting.language, CardPrinting.id.in_(owned))
             .join(OracleCard, OracleCard.id == CardPrinting.oracle_card_id)
             .join(CardSet, CardSet.id == CardPrinting.card_set_id)
             .where(visible_to(CardPrinting, uid), visible_to(CardSet, uid)))
    if set_id:
        query = query.where(CardSet.id == set_id, CardPrinting.active, CardSet.active)
    else:
        query = query.where(CardPrinting.id.in_([UUID(x) for x in state(auth.user)["wishes"]]))
    return [dict(id=i, name=name, detail=f"{code} #{number} · {lang}", owned=has)
            for i, name, number, code, lang, has in await db.execute(query.order_by(OracleCard.name))]


def sample(previous, day, price, rule):
    points = [point for point in previous.get("points", []) if point[0] != day]
    if price is not None:
        points.append([day, price])
    elif previous.get("points"):
        points = previous["points"]
    target = rule.get("target")
    direction = rule.get("direction", "above")
    hit = target is not None and price is not None and (
        price >= target if direction == "above" else price <= target)
    key = [target, direction] if hit else None
    sent = previous.get("sent") if price is None or previous.get("sent") == key else None
    return {"points": points[-90:], "sent": sent}, key if key != sent else None


async def record(db, user, config, settings):
    today = datetime.now(UTC).date().isoformat()
    query = (select(CollectionItem, CardPrinting, OracleCard.name)
             .join(CardPrinting, CardPrinting.id == CollectionItem.printing_id)
             .join(OracleCard, OracleCard.id == CardPrinting.oracle_card_id)
             .where(CollectionItem.user_id == user.id))
    changes, alerts, notified = [], [], []
    for item, printing, name in await db.execute(query):
        unit = collection_price(item, printing)
        price = int(round(unit*100)) if unit is not None else None
        history, key = sample(item.price_log or {}, today, price, item.organizer or {})
        if key and config and state(user)["email"] and not user.email_verification_required:
            alerts.append(f"{name} #{printing.collector_number} ({item.finish}) — ${price/100:.2f}")
            notified.append({"id": item.id, "price_log": {**history, "sent": key}, "updated_at": item.updated_at})
        if history != item.price_log:
            changes.append({"id": item.id, "price_log": history, "updated_at": item.updated_at})
    if changes:
        await db.execute(update(CollectionItem), changes)
    await db.commit()
    if alerts:
        body = "\n".join(alerts[:50]) + "\n\nReview all targets or turn email off in Collection → Price history."
        await asyncio.to_thread(mail.send_message, mail.transport_config(config, settings),
                                user.email, f"CardVault: {len(alerts)} price targets reached", body)
        await db.execute(update(CollectionItem), notified)
        await db.commit()


async def watch(settings, factory):
    while True:
        try:
            async with factory() as db:
                ids = list(await db.scalars(select(User.id).where(User.is_active)))
            for uid in ids:
                try:
                    async with factory() as db:
                        user = await db.get(User, uid)
                        if user and user.is_active:
                            await record(db, user, await mail.enabled_config(db), settings)
                except Exception as exc:
                    log.warning("Price snapshot failed (%s)", type(exc).__name__)
        except Exception as exc:
            log.warning("Price scheduler unavailable (%s)", type(exc).__name__)
        await asyncio.sleep(3600)
