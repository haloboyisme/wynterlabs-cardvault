from datetime import datetime, timedelta, timezone
from itertools import combinations, permutations
from unittest import TestCase

from app.arcade import MASKS, play, score


class ArcadeTest(TestCase):
    def test_every_board_is_solvable(self):
        grids = {}
        for bits in range(1, 512):
            moves, grid = "", 0
            for i, mask in enumerate(MASKS):
                if bits & (1 << i):
                    grid ^= mask
                    moves += str(i)
            grids[grid] = moves
        for seed in range(1, 512):
            self.assertGreater(score("lights", seed, grids[seed]), 0)
            self.assertTrue(any(score("draft", seed, "".join(hand))
                                for hand in combinations("012345678", 3)))
            self.assertTrue(any(score("duel", seed, "".join(hand))
                                for hand in permutations("01234")))
            tiles = list(range(6))
            x = seed
            for n in range(6, 1, -1):
                x, i = divmod(x, n)
                tiles[i], tiles[n-1] = tiles[n-1], tiles[i]
            moves = ""
            for n in range(5, 0, -1):
                for i in range(n):
                    if tiles[i] > tiles[i+1]:
                        tiles[i], tiles[i+1] = tiles[i+1], tiles[i]
                        moves += str(i)
            self.assertGreater(score("rail", seed, moves), 0)

    def test_replays_and_bad_moves(self):
        s = {}
        play(s, "challenge", "lights", {})
        game = s["arcade"]["round"]
        game["seed"] = 11
        for value in ("bad:0", game["id"]+":1", game["id"]+":000000000000000000000"):
            with self.assertRaises(ValueError):
                play(s, "solve", value, {})
        play(s, "solve", game["id"]+":0", {})
        with self.assertRaises(ValueError):
            play(s, "solve", game["id"]+":0", {})
        with self.assertRaises(ValueError):
            play(s, "prize", "nova", {})
        self.assertEqual(s["arcade"]["tickets"], 1)
        self.assertFalse(score("draft", 1, "000"))
        self.assertFalse(score("rail", 1, "8"))

    def test_bonuses_and_ownership(self):
        start = datetime(2026, 12, 21, tzinfo=timezone.utc)
        data = {}
        s = {"arcade": data}
        for day in (0, 0, 1):
            for game, seed, moves in (("lights", 11, "0"), ("rail", 359, "0"), ("draft", 1, "014"), ("duel", 1, "")):
                if game == "duel":
                    moves = next("".join(v) for v in permutations("01234") if score(game, seed, "".join(v)))
                if game == "draft":
                    moves = next("".join(v) for v in combinations("012345678",3)
                                 if score(game, seed, "".join(v)))
                data["round"] = dict(id="test", game=game, seed=seed)
                play(s, "solve", "test:"+moves, {}, start+timedelta(days=day))
        self.assertEqual((data["tickets"], data["clears"]), (17, 8))
        for glow in ("nova", "off", "nova"):
            play(s, "prize", glow, {})
        self.assertEqual(data["owned"], ["nova"])
        self.assertEqual(data["tickets"], 7)
        self.assertEqual(sum(r["delta"] for r in data["receipts"]), 7)
        data["round"] = dict(id="new", game="lights", seed=11)
        play(s, "solve", "new:0", {}, start+timedelta(days=7))
        self.assertEqual(data["stamps"], 1)

    def test_rotating_commissions_and_unlocks(self):
        from app.arcade import commission
        day = datetime(2026, 12, 21, tzinfo=timezone.utc)
        s = {"room": {"light": True, "done": ["gallery"]}, "presets": ["test"]}
        room = {"solo": s, "layout": [{"kind": k} for k in ("lamp", "chair", "desk", "plant")]}
        with self.assertRaises(ValueError):
            commission(room, "companion", "gold", {}, day)
        for i in range(6):
            now = day + timedelta(days=i)
            home = ("building", "design", "gardening", "projects")[(now.date().toordinal()-719163)%4]
            value = now.date().isoformat()+":"+home
            commission(room, "commission", value, {}, now)
            with self.assertRaises(ValueError):
                commission(room, "commission", value, {}, now)
            with self.assertRaises(ValueError):
                commission(room, "commission", value, {}, now+timedelta(days=1))
        self.assertEqual(s["arcade"]["tickets"], 6)
        commission(room, "companion", "gold", {}, day+timedelta(days=6))
        self.assertEqual(s["arcade"]["companion"], "gold")
