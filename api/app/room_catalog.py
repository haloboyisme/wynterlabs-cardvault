"""Official choices and opt-in host-local, data-only palette extensions."""
from collections import Counter
import logging
import os
from functools import lru_cache
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, ValidationError

from app.errors import AppError

OPTIONS = {
    "skin": ("peach", "honey", "chestnut", "umber", "rose"),
    "hair": ("crop", "bob", "buns", "spikes"),
    "dye": ("ink", "copper", "snow", "orchid", "sea"),
    "hat": ("none", "cap", "ears", "crown"),
    "top": ("hoodie", "varsity", "sailor", "tee"),
    "color": ("violet", "melon", "mint", "sky", "night"),
    "legs": ("jeans", "shorts", "skirt", "cargo"),
    "shoes": ("cream", "berry", "black", "aqua"),
    "eyes": ("indigo", "jade", "amber"),
}
FURNITURE = ("chair", "desk", "plant", "lamp", "books", "stool", "case", "bed", "speaker")
START = [("plant",0,0),("books",1,0),("books",2,0),("desk",4,1),("desk",5,1),
         ("lamp",7,0),("plant",10,0),("case",9,1),("chair",1,4),("stool",2,5),
         ("speaker",9,5),("plant",10,6)]


class AddOn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    key: str = Field(pattern=r"^local:[a-z0-9-]{1,28}$")
    category: Literal["color", "dye", "shoes", "furniture"]
    tint: str = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    model: str = "chair"


@lru_cache
def host_items():
    if os.getenv("CARDS_ROOM_WORLD") != "local":
        return {}
    try:
        items = TypeAdapter(list[AddOn]).validate_json(os.getenv("CARDS_ROOM_ITEMS", "[]"))
        if len(items) > 32 or len({i.key for i in items}) != len(items) or any(
                i.model not in FURNITURE for i in items):
            raise ValueError
        return {i.key: i.model_dump() for i in items}
    except (ValidationError, ValueError):
        logging.getLogger(__name__).warning("Invalid local room catalog disabled")
        return {}


class Piece(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    kind: str = Field(max_length=40)
    uid: str | None = Field(default=None, max_length=36)
    x: int = Field(ge=0, le=39)
    z: int = Field(ge=0, le=39)
    turn: int = Field(ge=0, le=3)


def allowed(category, key):
    return key in (FURNITURE if category == "furniture" else OPTIONS[category]) or (
        host_items().get(key, {}).get("category") == category)


def design(saved):
    look = {cat: saved.get("look", {}).get(cat, values[0]) for cat, values in OPTIONS.items()}
    for cat, key in look.items():
        if not allowed(cat, key):
            look[cat] = OPTIONS[cat][0]
    defaults = [dict(kind=k, x=x, z=z, turn=0) for k,x,z in START]
    layout = [p for p in saved.get("layout", defaults) if allowed("furniture", p["kind"])]
    pocket = {k: n for k, n in saved.get("pocket", {}).items() if allowed("furniture", k)}
    return dict(look=look, layout=layout, pocket=pocket)


def customize(room, edit, event):
    if edit.action == "dress":
        if not edit.look or set(edit.look) != set(OPTIONS) or any(
                not allowed(cat, key) for cat, key in edit.look.items()):
            raise AppError(422, "invalid", "Choose items from this world's wardrobe.")
        event.update(before=room["look"], after=edit.look)
        room["look"] = edit.look
    else:
        if edit.layout is None:
            raise AppError(422, "missing", "Choose a layout.")
        used = {(5, 5)}
        width, height = [(11, 8), (20, 20), (40, 40)][room["solo"]["room"]["size"] - 1]
        for p in edit.layout:
            if p.x >= width or p.z >= height:
                raise AppError(422, "bounds", "Expand this room first.")
            if not allowed("furniture", p.kind) or (p.x, p.z) in used:
                raise AppError(422, "invalid", "Check furniture, overlaps and the entrance.")
            used.add((p.x, p.z))
        layout = [p.model_dump() for p in edit.layout]
        event.update(removed=[p for p in room["layout"] if p not in layout],
                     added=[p for p in layout if p not in room["layout"]])
        # Free decor is fungible. Only the locked account snapshot supplies stock.
        stock = Counter(room["pocket"])
        stock.update(p["kind"] for p in room["layout"])
        stock.subtract(p["kind"] for p in layout)
        room["pocket"] = dict(+stock)
        room["layout"] = layout
