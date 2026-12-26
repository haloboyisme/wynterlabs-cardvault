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
