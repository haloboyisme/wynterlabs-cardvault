"""Official choices and opt-in host-local, data-only palette extensions."""
from collections import Counter
import logging
import os
from functools import lru_cache
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, ValidationError

from app.errors import AppError

BOUNDS = ((11, 8), (20, 20), (40, 40), (80, 80), (150, 150), (300, 300), (500, 500))

OPTIONS = {
    "skin": ("peach", "honey", "chestnut", "umber", "rose"),
    "hair": ("crop", "bob", "buns", "spikes"),
    "dye": ("ink", "copper", "snow", "orchid", "sea"),
    "hat": ("none", "cap", "ears", "crown"),
    "top": ("hoodie", "varsity", "sailor", "tee"),
    "color": ("violet", "melon", "mint", "sky","night","laser","forest","sunrise","slate"),
    "legs": ("jeans", "shorts", "skirt", "cargo"),
    "shoes": ("cream", "berry", "black","aqua","laser","lemon","forest"),
    "eyes": ("indigo", "jade", "amber"),
}
FURNITURE = ("aquarium","jukebox","gumball","pedestal","cardshelf","cardstand","boxcase","deckrack","chair", "desk", "plant", "lamp", "books", "stool", "case", "bed", "speaker", "longbed", "sofa", "wardrobe", "table", "drawer", "clock", "bonsai", "vase", "console", "computer", "laptop")
START = [("plant",0,0),("books",1,0),("books",2,0),("desk",4,1),("desk",6,1),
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
    display: list[Annotated[str, Field(pattern=r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")]] = Field(default_factory=list, max_length=6)
    products: list[Annotated[str, Field(max_length=48)]] = Field(default_factory=list, max_length=6)
    caption: str = Field(default="", max_length=48)
    tint: str = Field(default="", pattern=r"^(#[0-9a-fA-F]{6})?$")
    compact: bool = False
    kind: str = Field(max_length=40)
    uid: str | None = Field(default=None, max_length=36)
    x: int = Field(ge=0, le=499)
    z: int = Field(ge=0, le=499)
    turn: int = Field(ge=0, le=3)


def allowed(category, key):
    return key in (FURNITURE if category == "furniture" else OPTIONS[category]) or (
        host_items().get(key, {}).get("category") == category)


SIZES = {"cardshelf": (2, 1), "boxcase": (2, 1), "bed": (1, 2), "longbed": (1, 3), "desk": (2, 1),
         "sofa": (3, 1), "wardrobe": (2, 1), "table": (3, 2)}


def cells(piece):
    model = host_items().get(piece["kind"], {}).get("model", piece["kind"])
    w, h = (1, 1) if piece.get("compact") else SIZES.get(model, (1, 1))
    c, s = ((1, 0), (0, 1), (-1, 0), (0, -1))[piece["turn"]]
    for i in range(w):
        for j in range(h):
            yield piece["x"] + i*c + j*s, piece["z"] + j*c - i*s


def legacy_layout(layout):
    return [dict(p, compact=True) if "compact" not in p and len(list(cells(p))) > 1 else p
            for p in layout]


def design(saved):
    look = {cat: saved.get("look", {}).get(cat, values[0]) for cat, values in OPTIONS.items()}
    for cat, key in look.items():
        if not allowed(cat, key):
            look[cat] = OPTIONS[cat][0]
    defaults = [dict(kind=k, x=x, z=z, turn=0, compact=False) for k,x,z in START]
    layout = [p for p in (legacy_layout(saved["layout"]) if "layout" in saved else defaults) if allowed("furniture", p["kind"])]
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
        limit = 32 + 16 * max(0, room["solo"]["room"]["size"] - 3)
        if len(edit.layout) > limit:
            raise AppError(422, "capacity", f"This floor fits {limit} furnishings.")
        used = {(5, 5)}
        width, height = BOUNDS[room["solo"]["room"]["size"] - 1]
        for p in edit.layout:
            if len(p.products) > {"boxcase": 6, "deckrack": 4}.get(p.kind, 0):
                raise AppError(422, "invalid", "Choose a suitable case for these products.")
            if not allowed("furniture", p.kind):
                raise AppError(422, "invalid", "Unknown furniture.")
            if p.compact and not any(q.get("compact") and all(q.get(k) == getattr(p, k)
                    for k in ("uid", "kind", "x", "z", "turn")) for q in room["layout"]):
                raise AppError(422, "invalid", "Only unchanged legacy furniture can stay compact.")
            for x, z in cells(p.model_dump()):
                if not (0 <= x < width and 0 <= z < height):
                    raise AppError(422, "bounds", "The entire piece must fit inside the room.")
                if (x, z) in used:
                    raise AppError(422, "invalid", "Keep furniture and the entrance clear.")
                used.add((x, z))
        layout = [p.model_dump() for p in edit.layout]
        event.update(removed=[p for p in room["layout"] if p not in layout],
                     added=[p for p in layout if p not in room["layout"]])
        # Free decor is fungible. Only the locked account snapshot supplies stock.
        stock = Counter(room["pocket"])
        stock.update(p["kind"] for p in room["layout"])
        stock.subtract(p["kind"] for p in layout)
        room["pocket"] = dict(+stock)
        room["layout"] = layout
