"""Solo arcade. Called under the Studio revision lock. No client scores or balances."""
from datetime import datetime, timezone
from secrets import randbelow, token_hex

GAMES = ("lights", "rail", "draft", "duel")
PRICES = {"mint": 3, "sunset": 6, "nova": 10}
MASKS = (11, 23, 38, 89, 186, 308, 200, 464, 416)


def score(game, seed, moves):
    if not 1 <= len(moves) <= 20 or any(c not in "012345678" for c in moves):
        return 0
    steps = list(map(int, moves))
    if game == "lights":
        grid = seed
        for i in steps:
            grid ^= MASKS[i]
        return 1100 - 50 * len(steps) if not grid else 0
    if game == "rail":
        rail = list(range(1, 7))
        for n in range(6, 1, -1):
            i = seed % n
            seed //= n
            rail[i], rail[n-1] = rail[n-1], rail[i]
        for i in steps:
            if i > 4:
                return 0
            rail[i], rail[i+1] = rail[i+1], rail[i]
        return 1100 - 50 * len(steps) if rail == sorted(rail) else 0
    if game == "duel" and sorted(steps) == list(range(5)):
        opponent = list(range(5))
        for n in range(5, 1, -1):
            seed, i = divmod(seed, n)
            opponent[i], opponent[n-1] = opponent[n-1], opponent[i]
        wins = sum(x > y for x, y in zip(steps, opponent))
        return 250 * wins if wins >= 3 else 0
    if game == "draft" and len(steps) == 3 and len(set(steps)) == 3:
        values = [1 + (seed + 5*i) % 9 for i in steps]
        if sum(values) == 12 + seed % 7:
            return 600 + 40 * (max(values) - min(values))
    return 0


def play(s, action, value, event, now=None):
    now = now or datetime.now(timezone.utc)
    day, week = now.date().isoformat(), now.strftime("%G-W%V")
    a = s.setdefault("arcade", {})
    event.update(location=a.get("venue", "arcade"))
    if action == "visit":
        if value not in ("enter", "leave", "cafe", "observatory", "market"):
            raise ValueError("Unknown destination.")
        if value != "leave":
            a["visits"] = a.get("visits", 0) + 1
            a["venue"] = event["location"] = "arcade" if value == "enter" else value
        else:
            a.pop("venue", None)
        return
    if action == "challenge":
        if value not in GAMES:
            raise ValueError("Choose a cabinet or card table.")
        a["round"] = dict(id=token_hex(8), game=value, seed=1 + randbelow(511))
        return
    if action == "prize":
        owned = a.setdefault("owned", [])
        if value not in PRICES and value != "off":
            raise ValueError("Unknown glow.")
        if value != "off" and value not in owned:
            cost = PRICES[value]
            if a.get("tickets", 0) < cost:
                raise ValueError("Earn more tickets first.")
            a["tickets"] -= cost
            owned.append(value)
            event["spent"] = cost
            receipt(a, event, value, -cost, now)
        a["glow"] = value
        return
    token, _, moves = value.partition(":")
    game = a.get("round")
    if action != "solve" or not game or token != game["id"]:
        raise ValueError("Start a fresh challenge.")
    key = game["game"]
    points = score(key, game["seed"], moves)
    if not points:
        raise ValueError("Finish the puzzle before banking a score.")
    del a["round"]
    best = a.setdefault("best", {})
    best[key] = max(points, best.get(key, 0))
    if a.get("day") != day:
        a.update(day=day, today=[])
    if a.get("week") != week:
        a.update(week=week, stamps=0)
    earned = 0
    if key not in a["today"]:
        a["today"].append(key)
        a["stamps"] += 1
        earned = 1 + (2 if len(a["today"]) == len(GAMES) else 0) + (5 if a["stamps"] == 6 else 0)
        a["tickets"] = a.get("tickets", 0) + earned
        a["clears"] = a.get("clears", 0) + 1
        if key in ("draft", "duel"):
            a["card_clears"] = a.get("card_clears", 0) + 1
        receipt(a, event, key, earned, now)
    a["last"] = dict(game=key, score=points, earned=earned)
    event.update(game=key, score=points, tickets=earned)

def receipt(a, event, item, delta, now):
    row = dict(at=now.isoformat(), item=item, delta=delta, balance=a["tickets"],
               revision=event.get("revision"))
    a["receipts"] = [row, *a.get("receipts", [])[:99]]
    event.update(balance=a["tickets"], before=a["tickets"] - delta)


def commission(room, action, value, event, now=None):
    """Claim from current saved work, never from a client-supplied count."""
    now = now or datetime.now(timezone.utc)
    day = now.date().isoformat()
    s = room["solo"]
    a = s.setdefault("arcade", {})
    completed = a.setdefault("deliveries", {})
    count = sum(completed.values())
    if action == "companion":
        needed = {"rest": 1, "aqua": 1, "berry": 3, "gold": 6}
        if value not in needed or count < needed[value]:
            raise ValueError("Complete more requests to unlock that companion style.")
        event.update(before=a.get("companion"), after=value)
        a["companion"] = value
        return
    date, _, skill = value.partition(":")
    if date != day:
        raise ValueError("A new day has started. Reopen Quests.")
    index = (now.date().toordinal() - 719163) % 4
    daily = ("lights", "rail", "draft", "duel")[index]
    home = ("building", "design", "gardening", "projects")[index]
    today = a.get("today", []) if a.get("day") == day else []
    kinds = {p["kind"] for p in room["layout"]}
    seats = bool(kinds & {"sofa", "chair", "stool"})
    available = {
        "games": daily in today,
        "cards": bool(set(today) & {"draft", "duel"}),
        "building": seats and "lamp" in kinds and bool(kinds & {"desk", "books"}),
        "design": bool(s.get("presets")),
        "gardening": "plant" in kinds and s["room"]["light"],
        "projects": bool(s["room"]["done"]),
    }
    if skill not in {"games", "cards", home} or not available[skill]:
        raise ValueError("Finish this request in your saved room or the city first.")
    claimed = a.setdefault("claimed", {})
    if claimed.get(skill) == day:
        raise ValueError("Already delivered today.")
    claimed[skill] = day
    completed[skill] = completed.get(skill, 0) + 1
    a["tickets"] = a.get("tickets", 0) + 1
    if count == 0:
        a["companion"] = "aqua"
    event.update(skill=skill, tickets=1)
    receipt(a, event, skill, 1, now)


COURSES = ({1, 5, 9}, {4, 10, 11, 12}, {1, 5, 6, 14})
RANKS = ("Specialty", "Showcase", "Landmark", "Masterwork")


def mastery(room, action, value, event):
    s = room["solo"]
    a = s.setdefault("arcade", {})
    r = s["room"]
    guests, stage = a.get("guests", 0), a.get("training", 0)
    now = datetime.now(timezone.utc)
    if action in ("friend", "festival"):
        if a.get("venue") != "market":
            raise ValueError("Visit Lantern Market first.")
        event["location"] = "market"
        if action == "festival":
            day = now.date().isoformat()
            order = ("2013", "1302", "3120", "0231")[(now.month % 12) // 3]
            if value != day + ":" + order or a.get("festivalDay") == day:
                raise ValueError("Check today’s lanterns. One reward per UTC day.")
            a["festivalDay"] = day
            a["festivals"] = a.get("festivals", 0) + 1
            item = "Lantern festival"
        else:
            who, _, reply = value.partition(":")
            if who not in ("pax", "ivy", "nova") or len(reply) != 2 or reply[1] not in "ab":
                raise ValueError("Choose a neighbor and a reply.")
            history = a.get("bonds", {}).get(who, "")
            step = len(history)
            if step >= 3 or reply[0] != str(step):
                raise ValueError("Reopen this conversation.")
            if step == 1 and a.get("guests", 0) <= ("pax", "ivy", "nova").index(who):
                raise ValueError("Help this neighbor choose a print in your shop first.")
            if step == 2 and not a.get("festivals"):
                raise ValueError("Light the lanterns at the market first.")
            a.setdefault("bonds", {})[who] = history + reply[1]
            item = f"{who.title()} · chapter {step + 1}"
    elif action == "chart":
        index = a.get("stars", 0)
        # Each row stores the ordered beacons, including start and finish.
        charts = ("0c", "076c", "095af3")
        if a.get("venue") != "observatory" or index >= len(charts) or not value.startswith(f"{index}:"):
            raise ValueError("Open the current star chart at the Observatory.")
        route = value[2:]
        if len(route) != 16 or set(route) != set("0123456789abcdef"):
            raise ValueError("Light every star exactly once.")
        marks = charts[index]
        if route[0] != marks[0] or route[-1] != marks[-1] or "".join(c for c in route if c in marks) != marks:
            raise ValueError("Follow the numbered beacons in order.")
        cells = [divmod(int(c, 16), 4) for c in route]
        if any(abs(x-u) + abs(y-v) != 1 for (x,y),(u,v) in zip(cells, cells[1:])):
            raise ValueError("Connect neighboring stars only.")
        a["stars"] = index + 1
        event["location"] = "observatory"
        item = ("First light", "Radio silence", "Home signal")[index]
    elif action == "regular":
        day = now.date().isoformat()
        customer = int(now.timestamp() // 86400) % 3
        if (s["here"] != "shop" or guests != 3 or a.get("regularDay") == day
                or value != day + ":" + ("leaf", "moon", "rain")[customer]):
            raise ValueError("Check today's shop request and try again.")
        a["regularDay"] = day
        a["regulars"] = a.get("regulars", 0) + 1
        item = ("Pax", "Ivy", "Nova")[customer] + " · return visit"
    elif action == "host":
        answers = ("rain", "leaf", "moon")
        if s["here"] != "shop" or guests >= len(answers) or value != answers[guests]:
            raise ValueError("Try another recommendation in your shop.")
        a["guests"] = guests + 1
        item = ("Pax", "Ivy", "Nova")[guests]
    elif action == "train":
        if not sum(a.get("deliveries", {}).values()) or a.get("companion") in (None, "rest"):
            raise ValueError("Wake Orbit in Achievements after your first delivery.")
        if stage >= len(COURSES) or not value.startswith(str(stage) + ":") or len(value) > 22:
            raise ValueError("Start the current course.")
        x = y = 0
        for move in value[2:]:
            if move not in "UDLR" or (x, y) == (3, 3):
                raise ValueError("Invalid route.")
            x += (move == "R") - (move == "L")
            y += (move == "D") - (move == "U")
            if not (0 <= x < 4 and 0 <= y < 4) or y * 4 + x in COURSES[stage]:
                raise ValueError("Stay inside the course.")
        if (x, y) != (3, 3):
            raise ValueError("Reach the star.")
        a["training"] = stage + 1
        item = f"Orbit {stage + 1}"
    else:
        rank = r["rank"]
        goals = (bool(r.get("snapshot")), bool(s.get("presets")) and guests >= 2,
                 guests == 3 and stage == 3, len(a.get("best", {})) == 4)
        if (not 3 <= rank <= 6 or r["size"] < 3 or value != str(rank + 1)
                or sum(s.get("xp", {}).values()) < 25 * (rank * 2 + 3) * (rank * 2 + 2) // 2
                or not goals[rank - 3]):
            raise ValueError("Complete the next rank requirements first.")
        item = RANKS[rank - 3]
        r["rank"] += 1
    a["tickets"] = a.get("tickets", 0) + 1
    event.update(award=item, tickets=1)
    receipt(a, event, item, 1, now)
