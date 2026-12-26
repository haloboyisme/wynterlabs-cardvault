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

    def test_progression(self):
        for index, key in enumerate(self.keys):
            if index in (2, 4):
                self.edit("upgrade")
            self.edit("place", slot=index, card=key)
        with self.assertRaises(AppError):
            self.edit("upgrade")
        self.assertEqual(self.data["room"]["slots"], self.keys)
        self.assertEqual(self.data["wishes"], ["keep"])
        self.assertEqual(self.data["covers"], {"red": {}})
        self.assertTrue(self.data["email"])
        self.assertIsNone(room_view(self.data, self.keys[1:])["slots"][0])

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
        for cells in ([(10,5)], [(9,5), (10,4), (10,6)]):
            with self.assertRaises(AppError):
                self.edit("build", layout=[dict(kind="plant", x=x, z=z, turn=0) for x,z in cells])
        self.edit("expand")
        self.edit("travel")
        with self.assertRaises(AppError):
            self.edit("build", layout=[dict(kind="plant", x=0, z=4, turn=0)])
        self.edit("relocate", value="stairs:right:12:front:5")
        self.edit("travel")
        self.assertEqual(self.data["room"]["solo"]["ports"]["shop"], ["right", 12])
        self.assertEqual(self.data["room"]["solo"]["link"], "stairs")
