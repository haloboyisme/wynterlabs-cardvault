import unittest
from uuid import uuid4

from app.errors import AppError
from app.routers.studio import apply_room, room_view, RoomEdit


class RoomTests(unittest.TestCase):
    def setUp(self):
        self.data = dict(revision=0, wishes=["keep"], covers={"red": {}}, email=True)
        self.keys = [str(uuid4()) for _ in range(6)]

    def edit(self, action, **kwargs):
        edit = RoomEdit(revision=self.data["revision"], action=action, **kwargs)
        self.data = apply_room(self.data, self.keys, edit)

    def test_private_pocket_uses_saved_counts(self):
        original = room_view(self.data, self.keys)["layout"]
        self.edit("build", layout=original[1:])
        self.assertEqual(self.data["room"]["pocket"], {"plant": 1})
        self.edit("build", layout=original)
        self.assertEqual(self.data["room"]["pocket"], {})
        self.assertEqual(room_view({"revision": 0}, [])["pocket"], {})

    def test_arcade_round_trip_and_replay(self):
        from unittest.mock import patch
        self.edit("place", card=self.keys[0], slot=0)
        before = room_view(self.data, self.keys)
        self.edit("visit", value="cafe")
        with patch("app.arcade.randbelow", return_value=0):
            self.edit("challenge", value="draft")
        game = self.data["room"]["solo"]["arcade"]["round"]
        picks = "".join(str(next(i for i in range(9) if 1+(1+5*i)%9 == n))
                        for n in (1, 3, 9))
        submission = game["id"] + ":" + picks
        self.edit("solve", value=submission)
        with self.assertRaises(AppError):
            self.edit("solve", value=submission)
        self.edit("visit", value="enter")
        self.edit("visit", value="leave")
        after = room_view(self.data, self.keys)
        for key in ("layout", "slots", "look", "pocket", "theme", "stock"):
            self.assertEqual(before[key], after[key])
        self.assertEqual(before["solo"]["room"], after["solo"]["room"])
        self.assertEqual(after["solo"]["xp"]["cards"], before["solo"]["xp"]["cards"]+25)
        self.assertEqual(after["solo"]["xp"]["games"], 25)
        self.assertEqual(after["solo"]["arcade"]["tickets"], 1)
        self.assertEqual(after["solo"]["arcade"]["best"]["draft"], 920)

    def test_commission_is_once_and_preserves_existing_skill_bonuses(self):
        from datetime import datetime, timezone
        from app.skills import refresh
        self.edit("visit", value="cafe")
        day = datetime.now(timezone.utc).date().isoformat()
        solo = self.data["room"]["solo"]
        solo["arcade"].update(card_clears=1, cards_bonus=25, today=["draft"], day=day)
        solo["xp"]["cards"] = 125
        self.edit("commission", value=day + ":cards")
        with self.assertRaises(AppError):
            self.edit("commission", value=day + ":cards")
        with self.assertRaises(AppError):
            self.edit("companion", value="gold")
        self.edit("companion", value="rest")
        actual = self.data["room"]
        for _ in range(3):
            refresh(actual)
        self.assertEqual(actual["solo"]["xp"]["cards"], 175)
        self.assertEqual(actual["solo"]["arcade"]["tickets"], 1)
        self.assertEqual(actual["solo"]["arcade"]["companion"], "rest")
        self.assertEqual(actual["solo"]["skill_history"][0]["xp"]["cards"], 50)

    def test_progression(self):
        self.keys.extend(str(uuid4()) for _ in range(6))
        for index, key in enumerate(self.keys):
            if index and index % 2 == 0:
                self.edit("upgrade")
            self.edit("place", slot=index, card=key)
        with self.assertRaises(AppError):
            self.edit("upgrade")
        self.assertEqual(self.data["room"]["slots"], self.keys)
        self.assertEqual(self.data["wishes"], ["keep"])
        self.assertEqual(self.data["covers"], {"red": {}})
        self.assertTrue(self.data["email"])
        self.assertIsNone(room_view(self.data, self.keys[1:])["slots"][0])

    def test_starter_door_and_case(self):
        self.edit("entry", value="left:4")
        with self.assertRaises(AppError):
            self.edit("showcase", value="left:3")
        self.edit("showcase", value="bottom:5")
        self.edit("entry", value="front:5")
        self.edit("surfaces", surfaces={"hang:top:4": "light"})
        for bad in ("bottom:1", "bottom:10", "left:7", "front:5", "other:4"):
            with self.assertRaises(AppError):
                self.edit("showcase", value=bad)
        self.assertEqual(self.data["room"]["solo"]["room"]["showcase"], ["bottom", 5])

    def test_invalid_edits(self):
        self.edit("place", card=self.keys[0])
        for action, params in [("place", dict(card=uuid4())), ("upgrade", {}),
                               ("place", dict(card=self.keys[0], slot=1)), ("clear", dict(slot=3))]:
            with self.assertRaises(AppError):
                self.edit(action, **params)
        with self.assertRaises(AppError):
            apply_room(self.data, self.keys, RoomEdit(revision=0, action="clear"))
        self.edit("clear")
        self.assertIsNone(self.data["room"]["slots"][0])

    def test_style_history(self):
        for i in range(60):
            self.edit("avatar", style=i % 3)
        self.edit("theme", style=2)
        self.assertEqual(len(self.data["room"]["events"]), 50)
        self.assertEqual(self.data["room"]["events"][0]["revision"], 61)

    def test_build_and_dress(self):
        look = room_view(self.data, self.keys)["look"]
        self.edit("dress", look={**look, "top": "varsity", "shoes": "berry"})
        self.edit("build", layout=[dict(kind="lamp", x=2, z=3, turn=1)])
        self.assertEqual(self.data["room"]["look"]["shoes"], "berry")
        self.assertEqual(self.data["room"]["layout"][0]["turn"], 1)
        self.assertEqual(self.data["room"]["events"][0]["added"][0]["kind"], "lamp")
        for kind,x,z in [("local:cheat",1,1), ("desk",5,5), ("unlisted",0,0)]:
            with self.assertRaises(AppError):
                self.edit("build", layout=[dict(kind=kind,x=x,z=z,turn=0)])
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="lamp",x=1,z=1,turn=0)]*2)
        with self.assertRaises(AppError):
            self.edit("dress", look={**look, "hat":"unknown"})

    def test_local_boundary(self):
        from unittest.mock import patch
        from app.room_catalog import host_items
        self.addCleanup(host_items.cache_clear)
        items = '[{"key":"local:lime","category":"color","tint":"#66cc00"}]'
        for world in ("official", "local"):
            with patch.dict("os.environ", CARDS_ROOM_WORLD=world, CARDS_ROOM_ITEMS=items):
                host_items.cache_clear()
                self.assertEqual("local:lime" in host_items(), world == "local")

    def test_story_and_travel(self):
        with self.assertRaises(AppError):
            self.edit("travel")
        self.edit("sample", value="sun")
        self.edit("project", value="nook")
        self.edit("seat")
        self.edit("light")
        with self.assertRaises(AppError):
            self.edit("complete", value="sun")
        self.edit("complete", value="moon")
        with self.assertRaises(AppError):
            self.edit("complete", value="moon")
        self.edit("finish", value="amber")
        self.edit("expand")
        self.edit("link", value="stairs")
        self.edit("project", value="gallery")
        for card in ("sun", "ice", "leaf"):
            self.edit("exhibit", value=card)
        self.edit("complete", value="ice")
        self.edit("expand")
        self.edit("build", layout=[dict(kind="plant", x=39, z=39, turn=0)])
        self.edit("travel")
        self.edit("seed", value="iris")
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="plant", x=11, z=0, turn=0)])
        self.edit("travel")
        home = self.data["room"]
        self.assertEqual(home["solo"]["room"]["rank"], 3)
        self.assertEqual(home["solo"]["other"]["room"]["seed"], "iris")
        self.assertEqual(home["layout"][0]["x"], 39)
        self.assertEqual(len(home["solo"]["journal"]), 2)
        self.assertTrue(self.data["email"])

    def test_owned_ids_and_pocket(self):
        piece = dict(kind="lamp", x=1, z=1, turn=0)
        self.edit("build", layout=[piece])
        saved = self.data["room"]["layout"][0]
        self.edit("snapshot")
        for invalid in [[saved, dict(saved, x=2)], [dict(saved, uid=str(uuid4()))],
                        [dict(saved, kind="plant")]]:
            with self.assertRaises(AppError):
                self.edit("build", layout=invalid)
        self.edit("build", layout=[])
        self.edit("build", layout=[piece])
        self.assertEqual(self.data["room"]["layout"][0]["uid"], saved["uid"])
        self.assertEqual(self.data["room"]["solo"]["room"]["snapshot"], [saved])
        with self.assertRaises(AppError):
            apply_room(self.data, [], RoomEdit(action="snapshot", revision=0))

    def test_connected_landings(self):
        self.edit("sample", value="sun")
        self.edit("project", value="nook")
        self.edit("seat")
        self.edit("light")
        self.edit("complete", value="moon")
        for invalid in ("door:left:99:right:2", "door:front:1:front:6",
                        "door:back:3:left:4", "door:left:2:right:-1"):
            with self.assertRaises(AppError):
                self.edit("link", value=invalid)
        self.edit("link", value="door:right:5:left:4")
        self.edit("relocate", value="door:bottom:10:left:4")
        self.assertEqual(self.data["room"]["solo"]["ports"]["shop"], ["bottom", 10])
        with self.assertRaises(AppError):
            self.edit("relocate", value="door:bottom:11:left:4")
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="lamp", x=10, z=7, turn=0)])
        self.edit("relocate", value="door:right:5:left:4")
        for cells in ([(10,5)], [(9,5), (10,4), (10,6)]):
            with self.assertRaises(AppError):
                self.edit("build", layout=[dict(kind="plant", x=x, z=z, turn=0) for x,z in cells])
        self.edit("expand")
        self.edit("travel")
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="plant", x=0, z=4, turn=0)])
        self.edit("relocate", value="stairs:right:12:front:8")
        self.edit("travel")
        self.assertEqual(self.data["room"]["solo"]["ports"]["shop"], ["right", 12])
        self.assertEqual(self.data["room"]["solo"]["link"], "stairs")

    def test_rotated_footprints_and_legacy(self):
        for kind, length in (("bed", 2), ("longbed", 3)):
            for turn, (dx, dz) in enumerate(((0,1), (1,0), (0,-1), (-1,0))):
                bed = dict(kind=kind, x=3, z=3, turn=turn)
                self.edit("build", layout=[bed])
                other = dict(kind="lamp", x=3+dx*(length-1), z=3+dz*(length-1), turn=0)
                with self.assertRaises(AppError):
                    self.edit("build", layout=[bed, other])
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="table", x=9, z=2, turn=0)])
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="bed", x=5, z=4, turn=0)])
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="bed", x=1, z=1, turn=0, compact=True)])
        legacy = dict(kind="bed", x=1, z=7, turn=0, uid=str(uuid4()))
        self.data["room"]["layout"] = [legacy]
        old = room_view(self.data, [])["layout"][0]
        self.assertTrue(old["compact"])
        self.edit("build", layout=[old])
        self.edit("build", layout=[dict(old, z=4, compact=False)])
        self.assertEqual(self.data["room"]["layout"][0]["uid"], legacy["uid"])

    def test_reset_preserves_drawer_and_stock(self):
        drawer = dict(kind="drawer", x=2, z=3, turn=0)
        self.edit("build", layout=[drawer])
        uid = self.data["room"]["layout"][0]["uid"]
        self.edit("deposit", value="0:lamp")
        self.edit("surfaces", surfaces={"windows": "lake"})
        with self.assertRaises(AppError):
            self.edit("reset", value="garden")
        self.edit("reset", value="shop")
        room = self.data["room"]
        self.assertEqual(room["layout"], [])
        self.assertEqual(room["events"][0]["action"], "reset")
        self.assertEqual(room["solo"]["room"]["packedSurfaces"], {"windows": "lake"})
        self.edit("reset", value="shop")
        self.assertEqual(self.data["room"]["pocket"], room["pocket"])
        self.edit("build", layout=[drawer])
        self.assertEqual(self.data["room"]["layout"][0]["uid"], uid)
        self.edit("retrieve", value="0:lamp")

    def test_drawer_keeps_identity_and_inventory(self):
        drawer = dict(kind="drawer", x=2, z=3, turn=0)
        self.edit("build", layout=[drawer])
        room = self.data["room"]
        uid = room["layout"][0]["uid"]
        item = room["stock"]["lamp"][0]
        revision = self.data["revision"]
        self.edit("deposit", value="0:lamp")
        with self.assertRaises(AppError):
            apply_room(self.data, [], RoomEdit(action="deposit", value="0:lamp", revision=revision))
        for kind in ("drawer", "lamp", "food"):
            with self.assertRaises(AppError):
                self.edit("deposit", value="0:"+kind)
        self.edit("build", layout=[])
        self.edit("build", layout=[dict(drawer, x=7)])
        self.assertEqual(self.data["room"]["layout"][0]["uid"], uid)
        self.edit("retrieve", value="0:lamp")
        self.assertEqual(self.data["room"]["stock"]["lamp"], [item])
        self.assertEqual(self.data["room"]["events"][0]["source"], uid)
        with self.assertRaises(AppError):
            self.edit("retrieve", value="0:lamp")

    def test_surfaces_are_validated_and_room_local(self):
        self.assertEqual(room_view(self.data, [])["theme"], 4)
        self.edit("theme", style=0)
        self.edit("sample", value="sun")
        self.edit("project", value="nook")
        self.edit("seat")
        self.edit("light")
        self.edit("complete", value="moon")
        self.edit("link", value="door")
        original = self.data["room"]["layout"]
        for bad in ({"floor": "city"}, {"wall": "unknown"}, {"layout": "oak"}):
            with self.assertRaises(AppError):
                self.edit("surfaces", surfaces=bad)
        combo = {"floor": "oak", "wall": "plum", "windows": "city"}
        self.edit("surfaces", surfaces=combo)
        with self.assertRaises(AppError):
            apply_room(self.data, [], RoomEdit(action="surfaces", surfaces={}, revision=0))
        self.edit("expand")
        self.edit("travel")
        self.assertNotIn("surfaces", self.data["room"]["solo"]["room"])
        self.edit("surfaces", surfaces={"windows": "solid"})
        self.edit("travel")
        home = room_view(self.data, [])
        self.assertEqual(home["theme"], 0)
        self.assertEqual(home["layout"], original)
        self.assertEqual(home["solo"]["room"]["surfaces"], combo)
        self.assertEqual(home["solo"]["other"]["room"]["surfaces"], {"windows": "solid"})
        self.edit("surfaces", surfaces={})
        self.assertEqual(self.data["room"]["events"][0]["before"], combo)

    def test_workstations(self):
        self.edit("build", layout=[dict(kind=k, x=i, z=1, turn=0) for i,k in enumerate(("computer","laptop"))])
        self.assertEqual([p["kind"] for p in self.data["room"]["layout"]], ["computer", "laptop"])
        self.edit("build", layout=[])
        for kind in ("computer", "laptop"):
            self.assertEqual(self.data["room"]["pocket"][kind], 1)

    def test_wall_decor(self):
        walls = {"hang:left:7": "city", "hang:bottom:10": "light", "hang:top:0": "picture",
                 "hang:right:3": "shelf", "hang:left:1": "card0", "pane:1": "solid"}
        self.edit("surfaces", surfaces=walls)
        self.assertEqual(self.data["room"]["solo"]["room"]["surfaces"], walls)
        for bad in ({"hang:left:8": "city"}, {"hang:bottom:11": "light"}, {"hang:top:5": "vine"},
                    {"hang:right:0": "card5"}, {"hang:right:0": "invalid"}, {"hang:top:1": "light", "pane:1": "city"}):
            with self.assertRaises(AppError):
                self.edit("surfaces", surfaces=bad)

    def test_phase_four_designs(self):
        values = {"tile:10:7": "oak", "panel:2": "plum", "pane:1": "city", "left": "sea",
                  "ceiling": "#abc123", "roof": "stars", "doorStyle": "round", "brightness": "105"}
        self.edit("surfaces", surfaces=values, value="Home")
        self.edit("surfaces", surfaces={"right": "sea"})
        self.assertEqual(self.data["room"]["solo"]["presets"][0]["surfaces"], values)
        for bad in ({"tile:11:0": "oak"}, {"pane:2": "oak"}, {"panel:12": "sea"},
                    {"brightness": "999"}, {"glow": "url(bad)"}, {"roof": "bad"}):
            with self.assertRaises(AppError):
                self.edit("surfaces", surfaces=bad)
        self.edit("build", layout=[dict(x=i, z=2, turn=0, kind=k, tint="#11abcd")
                                   for i,k in enumerate(("vase","console","bonsai","clock"))])
        self.assertEqual(room_view(self.data, [])["layout"][0]["tint"], "#11abcd")

    def test_shop_fixtures_are_independent_and_owned(self):
        shelf = dict(kind="cardshelf", x=1, z=2, turn=0, display=self.keys)
        stand = dict(kind="cardstand", x=4, z=2, turn=0, display=self.keys[:1])
        self.edit("build", layout=[shelf, stand])
        self.assertEqual(self.data["room"]["solo"]["xp"]["cards"], 150)
        self.assertEqual(room_view(self.data, [])["layout"][0]["display"], [])
        self.assertEqual(self.data["room"]["layout"][0]["display"], self.keys)
        for bad in [dict(stand, display=self.keys[:2]), dict(stand, display=[str(uuid4())]),
                    dict(shelf, display=self.keys[:1]*2), dict(shelf, x=10), dict(stand, kind="deckrack")]:
            with self.assertRaises(AppError):
                self.edit("build", layout=[bad])
        self.edit("build", layout=[])
        self.assertEqual(self.data["room"]["solo"]["xp"]["cards"], 150)

    def test_skill_cap_and_single_use_game(self):
        from app.skills import level, MAX_XP
        self.assertEqual([level(n) for n in (0, 24, 25, 74, 75, MAX_XP-1, MAX_XP, MAX_XP*2)], [1,1,2,2,3,98,99,99])
        self.edit("deal")
        game = self.data["room"]["solo"]["round"]
        code = game["id"] + ":" + "".join(str(i) for i in sorted(range(8), key=game["deck"].__getitem__))
        with self.assertRaises(AppError):
            self.edit("pairs", value=game["id"] + ":00000000")
        self.edit("pairs", value=code)
        with self.assertRaises(AppError):
            self.edit("pairs", value=code)
        self.assertEqual(self.data["room"]["events"][0]["xp"], {"games": 50})
        with self.assertRaises(AppError):
            self.edit("expand")

    def test_greenhouse_level_gate_and_saved_progress(self):
        for place in ("shop", "garden"):
            self.edit("sample", value="sun")
            self.edit("project", value="nook")
            self.edit("seat")
            self.edit("light")
            self.edit("complete", value="moon")
            if place == "shop":
                self.edit("link", value="door")
                self.edit("travel")
        with self.assertRaises(AppError):
            self.edit("expand")
        self.edit("build", layout=[dict(kind="cardshelf", x=1, z=2, turn=0, display=self.keys)])
        self.edit("expand")
        self.edit("travel")
        s = self.data["room"]["solo"]
        self.assertEqual(s["room"]["size"], 1)
        self.assertEqual(s["other"]["room"]["size"], 2)
        self.assertEqual(s["xp"]["projects"], 200)

    def test_observatory_routes_and_rewards(self):
        before = room_view(self.data, self.keys)
        first = "0:0123765489abfedc"
        with self.assertRaises(AppError):
            self.edit("chart", value=first)
        self.edit("visit", value="observatory")
        for bad in ("0:0123", "0:0123456789abfedc", "0:0123765489abfedd", "2:048cd95126aefb73"):
            with self.assertRaises(AppError):
                self.edit("chart", value=bad)
        for route in (first, "1:0123765489abfedc", "2:048cd95126aefb73"):
            self.edit("chart", value=route)
            with self.assertRaises(AppError):
                self.edit("chart", value=route)
        self.edit("visit", value="leave")
        after = room_view(self.data, self.keys)
        self.assertEqual(after["layout"], before["layout"])
        self.assertEqual(after["solo"]["xp"]["games"], 150)
        self.assertEqual(after["solo"]["arcade"]["tickets"], 3)
        self.assertEqual(len(after["solo"]["arcade"]["receipts"]), 3)

    def test_regular_returns_once_per_day(self):
        from datetime import datetime, timezone
        now = datetime.now(timezone.utc)
        order = ("leaf", "moon", "rain")[int(now.timestamp() // 86400) % 3]
        value = now.date().isoformat() + ":" + order
        with self.assertRaises(AppError):
            self.edit("regular", value=value)
        for choice in ("rain", "leaf", "moon"):
            self.edit("host", value=choice)
        self.edit("regular", value=value)
        with self.assertRaises(AppError):
            self.edit("regular", value=value)
        self.assertEqual(self.data["room"]["solo"]["xp"]["projects"], 200)

    def test_ranked_floor_limits_and_far_door(self):
        self.edit("sample", value="sun")
        s = self.data["room"]["solo"]
        s["room"].update(size=3, rank=7, done=["nook", "gallery"])
        s["xp"]["projects"] = 5000
        self.edit("link", value="door")
        for size in range(4, 8):
            self.edit("expand")
            self.assertEqual(size, self.data["room"]["solo"]["room"]["size"])
        with self.assertRaises(AppError):
            self.edit("expand")
        self.edit("build", layout=[dict(kind="plant", x=499, z=499, turn=0)])
        self.edit("surfaces", surfaces={"hang:left:499": "picture"})
        with self.assertRaises(AppError):
            self.edit("surfaces", surfaces={"hang:left:500": "picture"})
        with self.assertRaises(AppError):
            self.edit("relocate", value="door:bottom:499:front:8")
        self.edit("relocate", value="door:bottom:498:front:8")
        self.edit("travel")
        self.edit("travel")
        self.assertEqual(self.data["room"]["layout"][0]["x"], 499)
        self.assertEqual(self.data["room"]["solo"]["ports"]["shop"], ["bottom", 498])

    def test_window_frame_and_arcade_decor_round_trip(self):
        surfaces = {"pane:1": "solid", "hang:left:3": "double-classic",
                    "hang:right:2": "grand-lake", "hang:bottom:5": "comet",
                    "hang:bottom:6": "vinyl", "hang:bottom:7": "pennant"}
        self.edit("surfaces", surfaces=surfaces)
        kinds = ["aquarium", "jukebox", "gumball", "pedestal"]
        self.edit("build", layout=[dict(kind=k, x=i, z=3, turn=0) for i,k in enumerate(kinds)])
        saved = room_view(self.data, self.keys)
        self.assertEqual(saved["solo"]["room"]["surfaces"], surfaces)
        self.assertEqual([p["kind"] for p in saved["layout"]], kinds)
        for key in ("grand-solid", "double-unknown", "double-grand-lake"):
            with self.assertRaises(AppError):
                self.edit("surfaces", surfaces={"hang:left:3": key})

    def test_market_story_gates_replay_and_home(self):
        from datetime import datetime, timezone
        before = room_view(self.data, self.keys)
        with self.assertRaises(AppError):
            self.edit("friend", value="pax:0a")
        self.edit("visit", value="market")
        self.edit("friend", value="pax:0b")
        for reply in ["pax:0a", "pax:1b", "pax:2a", "unknown:0a"]:
            with self.assertRaises(AppError):
                self.edit("friend", value=reply)
        self.edit("visit", value="leave")
        self.edit("host", value="rain")
        self.edit("visit", value="market")
        self.edit("friend", value="pax:1a")
        with self.assertRaises(AppError):
            self.edit("friend", value="pax:2b")
        now = datetime.now(timezone.utc)
        code = now.date().isoformat() + ":" + ("2013", "1302", "3120", "0231")[(now.month % 12) // 3]
        with self.assertRaises(AppError):
            self.edit("festival", value=code[:-1])
        self.edit("festival", value=code)
        with self.assertRaises(AppError):
            self.edit("festival", value=code)
        self.edit("friend", value="pax:2b")
        self.edit("visit", value="leave")
        saved = room_view(self.data, self.keys)
        self.assertEqual(saved["layout"], before["layout"])
        self.assertEqual(saved["solo"]["arcade"]["bonds"], {"pax":"bab"})
        self.assertEqual(saved["solo"]["arcade"]["tickets"], 5)
        self.assertEqual(saved["solo"]["xp"]["projects"], 200)
        self.assertEqual(saved["solo"]["xp"]["games"], 50)
