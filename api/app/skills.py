"""Account-wide solo progress. Only validated room actions can award XP."""
from math import isqrt
from secrets import SystemRandom, token_hex

from app.errors import AppError

MAX_XP = 25 * 98 * 99 // 2
FLOORS = {"shop": (1, 3, 5, 9, 11, 13, 15), "garden": (1, 6, 8, 10, 12, 14, 16)}


def level(xp):
    return min(99, (1 + isqrt(1 + 8 * (xp // 25))) // 2)


def refresh(room, event=None):
    s = room["solo"]
    rooms = [s["room"]] + ([s["other"]["room"]] if s["other"] else [])
    xp = s.setdefault("xp", {})
    # Record personal bests. A cleared shelf or replaced preset never removes XP.
    seeds = s.setdefault("blooms", [])
    for local in rooms:
        if local["seed"] and local["seed"] not in seeds:
            seeds.append(local["seed"])
    displayed = {key for key in room["slots"] if key}
    for wing in (room, s["other"]):
        if wing:
            displayed.update(key for piece in wing["layout"] for key in piece.get("display", []))
    best = {
        "projects": 100 * sum(len(r["done"]) for r in rooms),
        "cards": 25 * max(len(displayed), len(room["slots"]) - 2),
        "design": 25 * len(s.get("presets", [])),
        "gardening": 25 * len(seeds),
        "building": (50 if s["other"] else 0) + 25 * sum(r["size"] - 1 for r in rooms),
        "games": 50 * s.get("wins", 0) + 25 * s.get("arcade", {}).get("clears", 0),
    }
    # Subtract previously granted bonuses before comparing permanent milestones.
    # This also reads the card-only bonus written by 2.7.51.
    arcade = s.get("arcade", {})
    best["projects"] += 50 * (arcade.get("regulars", 0) + arcade.get("guests", 0) + sum(max(0, r["rank"] - 3) for r in rooms))
    best["projects"] += 50 * sum(len(v) for v in arcade.get("bonds", {}).values())
    best["games"] += 50 * arcade.get("festivals", 0)
    best["games"] += 50 * (arcade.get("training", 0) + arcade.get("stars", 0))
    if arcade.get("card_clears") or arcade.get("deliveries"):
        previous = arcade.get("bonuses", {"cards": arcade.get("cards_bonus", 0)})
        bonuses = {}
        for skill in best:
            bonus = 50 * arcade.get("deliveries", {}).get(skill, 0)
            if skill == "cards":
                bonus += 25 * arcade.get("card_clears", 0)
            bonuses[skill] = bonus
            best[skill] = max(best[skill], xp.get(skill, 0) - previous.get(skill, 0)) + bonus
        arcade["bonuses"] = bonuses
        arcade.pop("cards_bonus", None)
    before = level(sum(xp.values()))
    gains = {}
    for skill, score in best.items():
        old = xp.get(skill, 0)
        xp[skill] = max(old, min(score, MAX_XP))
        if xp[skill] > old:
            gains[skill] = xp[skill] - old
    if event is not None and gains:
        history = s.setdefault("skill_history", [])
        s["skill_history"] = [dict(at=event.get("at"), action=event.get("action"), xp=gains),
                              *history[:49]]
        event.update(xp=gains, level_before=before, level_after=level(sum(xp.values())))


def expand(s, event):
    r = s["room"]
    target = r["size"] + 1
    if target > len(FLOORS[s["here"]]) or r["rank"] < target or len(r["done"]) < min(2, target - 1) or (target >= 3 and not s["other"]):
        raise AppError(409, "locked", "Finish this room’s goals first.")
    needed = FLOORS[s["here"]][target - 1]
    if level(sum(s["xp"].values())) < needed:
        raise AppError(409, "locked", f"Reach player level {needed} first.")
    event.update(before=r["size"], after=target, required_level=needed)
    r["size"] = target


def pairs(s, action, value):
    if action == "deal":
        deck = list("01230123")
        SystemRandom().shuffle(deck)
        s["round"] = {"id": token_hex(8), "deck": "".join(deck)}
        return
    game = s.get("round")
    token, _, order = value.partition(":")
    if not game or token != game["id"] or sorted(order) != list("01234567"):
        raise AppError(409, "locked", "Start a fresh round.")
    deck = game["deck"]
    if any(deck[int(a)] != deck[int(b)] for a, b in zip(order[::2], order[1::2])):
        raise AppError(409, "locked", "Match all four pairs first.")
    del s["round"]
    s["wins"] = s.get("wins", 0) + 1
