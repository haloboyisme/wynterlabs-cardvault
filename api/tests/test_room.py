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
