"""Account-scoped inventory organizer and read-only operations report."""
import json
from decimal import Decimal
from pathlib import Path
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.catalog.summary import first_face_images
from app.collection_value import collection_price
from app.database import get_db
from app.dependencies import CurrentAuth, require_ready_auth, require_role_manager
from app.errors import AppError
from app.models import CardPrinting, CardSet, CollectionItem, OracleCard

router = APIRouter(prefix="/api/v1")


class Placement(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    binder: str = Field(max_length=80)
    folder: str = Field(max_length=80)


class Tracking(Placement):
    cost: int | None = Field(default=None, ge=0, le=99999999, strict=True)
    target: int | None = Field(default=None, ge=0, le=99999999, strict=True)
    direction: Literal["above", "below"] = "above"


class Save(BaseModel):
    revisions: dict[UUID, int] = Field(min_length=1, max_length=500)
    values: Tracking
    move_only: bool = False


@router.get("/studio/pockets")
async def pockets(auth: CurrentAuth = Depends(require_ready_auth), database: AsyncSession = Depends(get_db)):
    # Keep only the ordering keys and counts needed for cross-page swaps.
    query = (select(CollectionItem.id, CollectionItem.quantity, CollectionItem.organizer["binder"].as_string())
             .join(CardPrinting, CardPrinting.id == CollectionItem.printing_id)
             .join(OracleCard, OracleCard.id == CardPrinting.oracle_card_id)
             .where(CollectionItem.user_id == auth.user.id)
             .order_by(OracleCard.name, CollectionItem.id))
    return [{"id": key, "qty": qty, "binder": binder or ""}
            for key, qty, binder in await database.execute(query)]


@router.get("/studio/page")
async def page(ids: list[UUID] = Query(min_length=1, max_length=9),
               auth: CurrentAuth = Depends(require_ready_auth), database: AsyncSession = Depends(get_db)):
    query = (select(CollectionItem.id, CollectionItem.finish, CollectionItem.condition,
                    CardPrinting.id, CardPrinting.image_uris, CardPrinting.game,
                    CardPrinting.collector_number, OracleCard.name, CardSet.code_normalized)
             .join(CardPrinting, CardPrinting.id == CollectionItem.printing_id)
             .join(OracleCard, OracleCard.id == CardPrinting.oracle_card_id)
             .join(CardSet, CardSet.id == CardPrinting.card_set_id)
             .where(CollectionItem.user_id == auth.user.id, CollectionItem.id.in_(ids)))
    rows = (await database.execute(query)).all()
    faces = await first_face_images(database, [r[3] for r in rows if not r[4]])
    return {str(key): {"name": name, "images": images or faces.get(pid, {}),
                       "detail": f"{game} · {code.upper()} #{number} · {finish} · {condition}"}
            for key, finish, condition, pid, images, game, number, name, code in rows}


@router.get("/inventory")
async def inventory(auth: CurrentAuth = Depends(require_ready_auth), database: AsyncSession = Depends(get_db)):
    query = (select(CollectionItem, CardPrinting, OracleCard.name, CardSet.code_normalized)
             .join(CardPrinting, CardPrinting.id == CollectionItem.printing_id)
             .join(OracleCard, OracleCard.id == CardPrinting.oracle_card_id)
             .join(CardSet, CardSet.id == CardPrinting.card_set_id)
             .where(CollectionItem.user_id == auth.user.id)
             .order_by(OracleCard.name, CollectionItem.id))
    result = []
    rows = (await database.execute(query)).all()
    faces = await first_face_images(database, [p.id for _, p, _, _ in rows if not p.image_uris])
    for item, printing, name, code in rows:
        price = collection_price(item, printing)
        result.append(dict(id=item.id, images=printing.image_uris or faces.get(printing.id, {}),
                           history=(item.price_log or {}).get("points", []), revision=item.revision, name=name,
                           detail=f"{printing.game} · {code.upper()} #{printing.collector_number} · {item.finish} · {item.condition}",
                           qty=item.quantity, price=None if price is None else int(round(Decimal(price)*100)),
                           **Tracking(binder="", folder="").model_copy(update=item.organizer or {}).model_dump()))
    return result


@router.put("/inventory")
async def save(payload: Save, auth: CurrentAuth = Depends(require_ready_auth), database: AsyncSession = Depends(get_db)):
    if len(payload.revisions) > 1 and not payload.move_only:
        raise AppError(422, "single_only", "Edit one price rule at a time.")
    query = (select(CollectionItem).where(CollectionItem.user_id == auth.user.id,
                                         CollectionItem.id.in_(payload.revisions))
             .order_by(CollectionItem.id).with_for_update())
    items = (await database.scalars(query)).all()
    if len(items) != len(payload.revisions) or any(i.revision != payload.revisions[i.id] for i in items):
        raise AppError(409, "changed", "Selection changed. Refresh and try again.")
    fields = payload.values.model_dump(include={"binder", "folder"} if payload.move_only else None)
    for item in items:
        item.organizer = {**(item.organizer or {}), **fields}
        item.revision += 1
    await database.commit()
    return {"saved": len(items)}


@router.get("/admin/maintenance")
async def maintenance(auth: CurrentAuth = Depends(require_role_manager), database: AsyncSession = Depends(get_db)):
    schema = await database.scalar(text("select version_num from alembic_version"))
    try:
        status = json.loads(Path("/run/cardvault/status.json").read_text())
    except (OSError, ValueError):
        status = {}
    return {"schema": schema, "version": "2.7.20",
            **{k: status.get(k) for k in ("verified", "checked", "available", "free_gb", "services", "backup")}}
