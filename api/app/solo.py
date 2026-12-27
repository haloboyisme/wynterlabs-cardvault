"""Solo house commands. Called only under the authenticated Studio row lock."""
from copy import deepcopy
from uuid import uuid4

from app.arcade import commission, mastery, play
from app.skills import expand, pairs
from app.errors import AppError
from app.room_catalog import BOUNDS, allowed, cells, legacy_layout


def progress(saved):
    state = deepcopy(saved.get("solo") or dict(
        here="shop", other=None, link="", favorites=[], outfits=[], journal=[],
        room=dict(done=[], rank=1, size=1, light=False, project="", finish="",
                  seed="", snapshot=None, cards=[], seated=False, sample="")))
    if state["other"]:
        state["other"]["layout"] = legacy_layout(state["other"]["layout"])
    return state


def require(ok, message="This action is not available here."):
    if not ok:
        raise AppError(409, "locked", message)


def identities(room, before, event):
    """Existing IDs may only follow the same kind within this owner's active room."""
    pool = deepcopy(room.get("stock", {}))
    # Older rooms stored counts only. Give each legacy pocket piece an ID once.
    for k, count in event.pop("previous_pocket", {}).items():
        ids = pool.setdefault(k, [])
        ids.extend(str(uuid4()) for _ in range(count - len(ids)))
    old = {}
    for p in before:
        uid = p.get("uid") or str(uuid4())
        old[uid] = p["kind"]
        pool.setdefault(p["kind"], []).append(uid)
    for p in room["layout"]:
        uid = p.get("uid")
        if uid:
            require(old.get(uid) == p["kind"] and uid in pool[p["kind"]], "Unknown or repeated furniture ID.")
            pool[p["kind"]].remove(uid)
    for p in room["layout"]:
        if not p.get("uid"):
            ids = pool.get(p["kind"], [])
            p["uid"] = ids.pop() if ids else str(uuid4())
    room["stock"] = {k: ids for k, ids in pool.items() if ids}
    event["placed"] = [p["uid"] for p in room["layout"] if p not in before]


def command(room, edit, event):
    s = room["solo"]
    r = s["room"]
    key, value = edit.action, edit.value
    kinds = {p["kind"] for p in room["layout"]}
    event.update(location=s["here"], value=value)
    if key in ("entry", "showcase"):
        wall, _, n = value.partition(":")
        require(wall in ("front", "left", "right", "bottom") and n.isascii() and n.isdigit() and len(n) <= 3)
        require(key != "entry" or not s["other"])
        event["before"] = r.get(key)
        r[key] = [wall, int(n)]
        check_showcase(room)
    elif key in ("deposit", "retrieve"):
        index, sep, kind = value.partition(":")
        require(sep and index.isascii() and index.isdigit() and int(index) < len(room["layout"]))
        drawer = room["layout"][int(index)]
        require(drawer["kind"] == "drawer" and drawer.get("uid"))
        require(kind != "drawer" and allowed("furniture", kind))
        container = drawer["uid"]
        contents = s.setdefault("drawers", {}).setdefault(container, {})
        pocket = room["pocket"]
        stock = room.setdefault("stock", {}).setdefault(kind, [])
        stock.extend(str(uuid4()) for _ in range(pocket.get(kind, 0) - len(stock)))
        stored = contents.setdefault(kind, [])
        depositing = key == "deposit"
        source, destination = (stock, stored) if depositing else (stored, stock)
        require(source and (not depositing or pocket.get(kind, 0)), "Item unavailable.")
        uid = source.pop()
        destination.append(uid)
        pocket[kind] = len(stock)
        if not stock:
            del pocket[kind]
        if not stored:
            del contents[kind]
        event.update(item=uid, source="pocket" if depositing else container,
                     destination=container if depositing else "pocket")
    elif key == "project":
        require(value in ("", "nook", "gallery"))
        r["project"] = value
    elif key == "sample":
        require(value in ("moon", "sun", "leaf", ""))
        r["sample"] = value
    elif key == "light":
        require("lamp" in kinds, "Add a lamp and save the layout first.")
        r["light"] = not r["light"]
    elif key == "seat":
        require(bool(kinds & {"chair", "stool"}))
        r["seated"] = True
    elif key == "exhibit":
        require(value in ("moon", "sun", "leaf", "ice", "rain") and "case" in kinds)
        cards = r["cards"]
        if value in cards:
            cards.remove(value)
        else:
            require(len(cards) < 3, "Remove a piece first.")
            cards.append(value)
    elif key == "complete":
        project = r["project"]
        require(project and project not in r["done"], "Project already completed or missing.")
        require(r["sample"] or any(room["slots"]), "Choose a window card first.")
        require("lamp" in kinds and r["light"], "Switch the lamp on first.")
        if project == "nook":
            require("books" in kinds and r["seated"] and kinds & {"chair", "stool"})
            require(value == "moon", "Try again. Think of the light in the night sky.")
        else:
            require({"case", "desk"} <= kinds and len(r["cards"]) == 3 and value in r["cards"])
            r["center"] = value
        r["done"].append(project)
        r["rank"] = 2
        s["journal"].append(s["here"] + "/" + project)
        event["award"] = project
    elif key == "finish":
        require(r["done"] and value in ("amber", "jade") and value != r["finish"])
        if r["finish"]:
            require(len(r["done"]) == 2)
        r["finish"] = value
    elif key == "expand":
        expand(s, event)
    elif key in ("commission", "companion", "friend", "festival", "chart", "regular", "host", "train", "promote"):
        try:
            handler = commission if key in ("commission", "companion") else mastery
            handler(room, key, value, event)
        except ValueError as exc:
            raise AppError(409, "request", str(exc)) from exc
    elif key in ("visit", "challenge", "solve", "prize"):
        try:
            play(s, key, value, event)
        except ValueError as exc:
            raise AppError(409, "arcade", str(exc)) from exc
    elif key in ("deal", "pairs"):
        pairs(s, key, value)
    elif key in ("link", "relocate"):
        parts = value.split(":")
        require(len(parts) in (1, 5) and parts[0] in ("door", "stairs"))
        if len(parts) == 5:
            require(all(i.isascii() and i.isdigit() and len(i) <= 3 for i in parts[2::2]))
            s["ports"] = {"shop": [parts[1], int(parts[2])], "garden": [parts[3], int(parts[4])]}
        if key == "relocate":
            require(s["other"] and len(parts) == 5)
            s["link"] = parts[0]
            return
        value = parts[0]
        require(not s["other"] and r["rank"] >= 2 and value in ("door", "stairs"))
        garden = progress({})["room"]
        s["other"] = dict(room=garden, layout=[
            dict(kind=k, x=x, z=z, turn=0, compact=False, uid=str(uuid4()))
            for k, x, z in [("plant", 1, 1), ("plant", 8, 2), ("lamp", 3, 1),
                            ("stool", 6, 3), ("books", 2, 1), ("case", 9, 1), ("desk", 6, 1)]],
            stock={}, pocket={}, theme=4)
        s["link"] = value
        if len(parts) == 1:
            anchor_links(room)
            require(s.get("ports"), "Choose a reachable landing on each wall.")
    elif key == "travel":
        require(s["other"])
        other = s["other"]
        for k in ("layout", "pocket", "stock", "theme"):
            room[k], other[k] = other[k], room[k]
        s["room"], other["room"] = other["room"], r
        s["here"] = "garden" if s["here"] == "shop" else "shop"
        for local in (s["room"], r):
            if len(local["done"]) == 2:
                local["rank"] = max(3, local["rank"])
    elif key == "seed":
        require(s["here"] == "garden" and "plant" in kinds and value in ("iris", "poppy"))
        r["seed"] = value
    elif key == "favorite":
        require(allowed("furniture", value))
        fav = s["favorites"]
        if value in fav:
            fav.remove(value)
        else:
            require(len(fav) < 41)
            fav.append(value)
    elif key == "outfit":
        require(room["look"] not in s["outfits"], "Outfit already saved.")
        s["outfits"] = [room["look"], *s["outfits"][:3]]
    elif key == "snapshot":
        r["snapshot"] = deepcopy(room["layout"])
    else:
        raise AppError(422, "invalid", "Unknown house action.")
    if s["other"] and len(r["done"]) == 2:
        r["rank"] = max(3, r["rank"])


def check_showcase(room):
    s = room["solo"]
    local = s["room"]
    side, center = local.get("showcase", ["front", 5])
    width, height = BOUNDS[local["size"] - 1]
    require(2 <= center < (width if side in ("front", "bottom") else height) - 2)
    door = s.get("ports", {}).get(s["here"], local.get("entry", ["front", 8]))
    surfaces = local.get("surfaces", {})
    for i in range(center - 2, center + 3):
        require(door != [side, i], "Leave the doorway clear.")
        name = "top" if side == "front" else side
        require(not surfaces.get(f"hang:{name}:{i}"), "Move the wall decoration first.")
        if side == "front":
            default = i in (1, 9) or i >= 12 and i % 4 == 0
            pane = surfaces.get(f"pane:{i}", surfaces.get("windows", "city")
                                if default and surfaces.get("manual") != "yes" else "solid")
            require(pane == "solid", "Move the window first.")


def check_passage(room):
    """Both ends must stay reachable from the protected entrance."""
    s = room["solo"]
    ports = s.get("ports") or ({s["here"]: s["room"]["entry"]} if "entry" in s["room"] else {})
    for name, port in ports.items():
        wing = room if name == s["here"] else s["other"]
        size = s["room"]["size"] if wing is room else wing["room"]["size"]
        w, h = BOUNDS[size - 1]
        wall, n = port
        local = s["room"] if wing is room else wing["room"]
        side, center = local.get("showcase", ["front", 5])
        require(wall != side or abs(n - center) > 2, "Keep the display clear.")
        horizontal = wall in ("front", "bottom")
        require(wall in ("left", "front", "right", "bottom") and 0 <= n < (w if horizontal else h))
        goal = (n, 0 if wall == "front" else h - 1) if horizontal else (0 if wall == "left" else w - 1, n)
        seen = {cell for p in wing["layout"] for cell in cells(p)}
        # Collapse empty strips, keeping a walkable lane on each side of every obstacle.
        def axis(k, limit):
            points = {0, 5, goal[k], limit - 1}
            points.update(p[k] + d for p in seen for d in (-1, 0, 1) if 0 <= p[k] + d < limit)
            return {v: i for i, v in enumerate(sorted(points))}

        xs, zs = axis(0, w), axis(1, h)
        w, h = len(xs), len(zs)
        seen = {(xs[x], zs[z]) for x, z in seen}
        goal = (xs[goal[0]], zs[goal[1]])
        queue = [(xs[5], zs[5])]
        seen.add(queue[0])
        for x, z in queue:
            if (x, z) == goal:
                break
            for a, b in ((x+1,z), (x-1,z), (x,z+1), (x,z-1)):
                if 0 <= a < w and 0 <= b < h and (a, b) not in seen:
                    queue.append((a, b))
                    seen.add((a, b))
        else:
            require(False, "Keep a clear path from the gold entrance to each doorway.")


def anchor_links(room):
    s = room["solo"]
    if not s["other"] or s.get("ports"):
        return
    ports = {}
    for name in ("shop", "garden"):
        local = s["room"] if name == s["here"] else s["other"]["room"]
        if local.get("entry"):
            ports[name] = local["entry"]
            continue
        layout = (room if name == s["here"] else s["other"])["layout"]
        occupied = {x for p in layout for x,z in cells(p) if z == 0}
        ports[name] = ["front", next((x for x in (8,9,3,6,10,1,0) if x not in occupied), 8)]
    s["ports"] = ports
    try:
        check_passage(room)
    except AppError:
        # Old layouts could seal off every wall. Keep floor-plan travel available.
        del s["ports"]
