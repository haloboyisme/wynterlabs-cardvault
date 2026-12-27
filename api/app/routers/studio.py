"""Account-owned layouts and set checklists. Price mail is off by default."""
import asyncio
import logging
import re
from datetime import UTC, datetime
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.room_finishes import FINISHES
from app.skills import refresh as refresh_skills
from app.solo import anchor_links, check_passage, check_showcase, command, identities, progress
from app.room_catalog import BOUNDS, Piece, customize, design, host_items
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
        body = "\n".join(alerts) + "\n\nReview all targets or turn email off in Collection → Price history."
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


# The private prototype shares Studio's row lock and revision counter.
# Display references never grant inventory, verification or trade rights.
class RoomEdit(BaseModel):
    revision: int = Field(ge=0)
    action: Literal["friend", "festival", "chart", "regular", "host", "train", "promote", "commission", "companion", "visit", "challenge", "solve", "prize", "deal", "pairs", "place", "clear", "upgrade", "avatar", "theme", "dress", "build", "reset", "showcase", "entry", "project", "sample",
                    "light", "seat", "exhibit", "complete", "finish", "expand", "link", "relocate", "deposit", "retrieve",
                    "surfaces", "travel", "seed", "favorite", "outfit", "snapshot"]
    value: str = Field(default="", max_length=40)
    surfaces: dict[str, str] | None = Field(default=None, max_length=1900)
    look: dict[str, str] | None = Field(default=None, max_length=9)
    layout: list[Piece] | None = Field(default=None, max_length=96)
    slot: int = Field(default=0, ge=0, le=11)
    card: UUID | None = None
    style: int = Field(default=0, ge=0, le=4)


def room_view(data, owned):
    saved = data.get("room", {})
    slots = [key if key in owned else None for key in saved.get("slots", [None, None])]
    room = dict(**design(saved), solo=progress(saved), stock=saved.get("stock", {}), revision=data["revision"], slots=slots, avatar=saved.get("avatar", 0),
                theme=saved.get("theme", 0 if saved else 4), events=saved.get("events", []))
    for wing in (room, room["solo"]["other"]):
        if wing:
            wing["layout"] = [
                dict(piece, display=[key for key in piece["display"] if key in owned])
                if piece.get("display") else piece for piece in wing["layout"]
            ]
    anchor_links(room)
    refresh_skills(room)
    return room


def validate_surfaces(values, before, size):
    width, height = BOUNDS[size - 1]
    invalid = AppError(422, "invalid", "Choose a valid finish and location.")
    if values is None:
        raise invalid
    for group, key in values.items():
        if group in ("door", "ceiling", "glow"):
            if not re.fullmatch(r"#[0-9a-fA-F]{6}", key):
                raise invalid
            continue
        if group in ("brightness", "saturation"):
            if not re.fullmatch(r"[0-9]{1,3}", key) or not 0 <= int(key) <= 160 or (group == "brightness" and int(key) < 50):
                raise invalid
            continue
        if group == "manual" and key == "yes":
            continue
        if group == "roof" and key in ("beams", "stars", "plain"):
            continue
        if group == "doorStyle" and key in ("round", "slats", "glass"):
            continue
        if group == "rug" and key == "off":
            continue
        category = group
        if match := re.fullmatch(r"hang:(top|left|right|bottom):(0|[1-9][0-9]{0,2})", group):
            side, index = match[1], int(match[2])
            if index >= (height if side in ("left", "right") else width):
                raise invalid
            if side == "top" and (values.get(f"pane:{index}") not in (None, "solid")):
                raise invalid
            if key in ("picture", "light", "shelf", "vine", "comet", "vinyl", "pennant") or re.fullmatch(r"card(?:[0-9]|1[01])", key):
                continue
            if side == "top" or key == "solid":
                raise invalid
            category = "windows"
        elif group in ("left", "right", "bottom"):
            category = "wall"
        elif match := re.fullmatch(r"tile:(0|[1-9][0-9]{0,2}):(0|[1-9][0-9]{0,2})", group):
            if int(match[1]) >= width or int(match[2]) >= height:
                raise invalid
            category = "floor"
        elif match := re.fullmatch(r"(panel|pane):(0|[1-9][0-9]{0,2})", group):
            if int(match[2]) >= width:
                raise invalid
            category = "wall" if match[1] == "panel" else "windows"
        if category == "windows" and group.startswith(("pane:", "hang:")) and key.startswith(("double-", "grand-")):
            style = key.split("-", 1)[1]
            if style == "classic" or (style in FINISHES["windows"] and style != "solid"):
                continue
            raise invalid
        if category not in FINISHES or (key not in FINISHES[category] and key != before.get(group)):
            raise invalid


def apply_room(data, owned, edit):
    if edit.revision != data["revision"]:
        raise AppError(409, "stale", "Your room changed. Reload to see it.")
    room = room_view(data, owned)
    slots = room["slots"]
    event = {"at": datetime.now(UTC).isoformat(), "action": edit.action,
             "revision": edit.revision + 1}
    if edit.action in ("dress", "build", "reset"):
        if edit.action == "reset":
            if edit.value != room["solo"]["here"]:
                raise AppError(409, "changed", "Confirm the current room before resetting.")
            flags = room["solo"]["room"]
            event.update(location=edit.value, previous_surfaces=flags.get("surfaces", {}))
            bare = {"manual": "yes", "rug": "off"}
            if flags.get("surfaces") != bare:
                flags["packedSurfaces"] = flags.get("surfaces", {})
            flags["surfaces"] = bare
            edit = edit.model_copy(update={"layout": []})
        for piece in edit.layout or []:
            capacity = {"cardshelf": 6, "cardstand": 1}.get(piece.kind, 0)
            if len(piece.display) > capacity or len(set(piece.display)) != len(piece.display):
                raise AppError(422, "invalid", "Choose distinct cards that fit this fixture.")
            if any(key not in owned for key in piece.display):
                raise AppError(409, "unavailable", "Choose cards from your own collection.")
        before = room["layout"]
        if edit.action != "dress":
            event["previous_pocket"] = room["pocket"]
        customize(room, edit, event)
        if edit.action != "dress":
            identities(room, before, event)
            flags = room["solo"]["room"]
            if not any(p["kind"] == "lamp" for p in room["layout"]):
                flags["light"] = False
            if not any(p["kind"] in ("chair", "stool") for p in room["layout"]):
                flags["seated"] = False
    elif edit.action == "upgrade":
        if len(slots) >= 12 or not all(slots):
            raise AppError(409, "locked", "Fill every spot before expanding. Twelve is the limit.")
        slots.extend([None, None])
        event["size"] = len(slots)
    elif edit.action == "surfaces":
        local = room["solo"]["room"]
        before = local.get("surfaces", {})
        validate_surfaces(edit.surfaces, before, local["size"])
        for location, item in edit.surfaces.items():
            if location.startswith("hang:") and item.startswith("card") and int(item[4:]) >= len(slots):
                raise AppError(422, "invalid", "Choose an unlocked card slot.")
        name = edit.value.strip()
        if name:
            presets = room["solo"].setdefault("presets", [])
            presets[:] = [dict(name=name, surfaces=edit.surfaces), *[
                item for item in presets if item["name"] != name]]
            if len(presets) > 12:
                raise AppError(422, "limit", "Use an existing name to replace one of your 12 presets.")
        event.update(location=room["solo"]["here"], before=before, after=edit.surfaces, preset=name)
        local["surfaces"] = edit.surfaces
        check_showcase(room)
    elif edit.action in ("avatar", "theme"):
        if edit.action == "avatar" and edit.style > 2:
            raise AppError(422, "invalid", "Choose a valid avatar.")
        event["before"] = room[edit.action]
        room[edit.action] = event["after"] = edit.style
    elif edit.action in ("place", "clear"):
        if edit.slot >= len(slots):
            raise AppError(409, "locked", "That shelf is locked.")
        key = str(edit.card) if edit.action == "place" else None
        if key is not None and (key not in owned or key in slots):
            raise AppError(409, "unavailable", "Choose another card from your collection.")
        event.update(slot=edit.slot, before=slots[edit.slot], after=key)
        slots[edit.slot] = key
    else:
        command(room, edit, event)
    if edit.action in ("link", "relocate", "expand", "build", "reset", "entry", "showcase", "travel"):
        check_passage(room)
    refresh_skills(room, event)
    room["events"] = [event, *room["events"][:49]]
    room.pop("revision")
    return {**data, "room": room, "revision": edit.revision + 1}


@router.get("/room")
async def get_room(auth: CurrentAuth = Depends(require_ready_auth), db: AsyncSession = Depends(get_db)):
    query = (select(CollectionItem.id, OracleCard.name, CardSet.code_normalized,
                    CardPrinting.collector_number, CollectionItem.finish, CollectionItem.condition)
             .join(CardPrinting, CardPrinting.id == CollectionItem.printing_id)
             .join(OracleCard, OracleCard.id == CardPrinting.oracle_card_id)
             .join(CardSet, CardSet.id == CardPrinting.card_set_id)
             .where(CollectionItem.user_id == auth.user.id, CollectionItem.quantity > 0)
             .order_by(OracleCard.name, CollectionItem.id))
    cards = {str(key): f"{name} · {code.upper()} #{number} · {finish} · {condition}"
             for key, name, code, number, finish, condition in await db.execute(query)}
    return {**room_view(state(auth.user), cards), "cards": cards, "addons": host_items()}


@router.put("/room")
async def update_room(edit: RoomEdit, auth: CurrentAuth = Depends(require_ready_auth),
                      db: AsyncSession = Depends(get_db)):
    uid = auth.user.id
    user = await db.scalar(select(User).where(User.id == uid).with_for_update()
                           .execution_options(populate_existing=True))
    data = state(user)
    ids = [UUID(key) for key in data.get("room", {}).get("slots", []) if key]
    saved = data.get("room", {})
    for wing in (saved, saved.get("solo", {}).get("other")):
        if wing:
            ids.extend(UUID(key) for p in wing.get("layout", []) for key in p.get("display", []))
    ids.extend(UUID(key) for p in edit.layout or [] for key in p.display)
    if edit.card:
        ids.append(edit.card)
    owned = {str(key) for key in await db.scalars(select(CollectionItem.id).where(
        CollectionItem.user_id == uid, CollectionItem.quantity > 0,
        CollectionItem.id.in_(ids)).with_for_update())}
    try:
        user.studio = apply_room(data, owned, edit)
    except AppError:
        log.warning("room_rejected actor=%s action=%s revision=%s", uid, edit.action, edit.revision)
        raise
    result = room_view(user.studio, owned)
    await db.commit()
    log.info("room_change actor=%s action=%s revision=%s", uid, edit.action, result["revision"])
    return result
