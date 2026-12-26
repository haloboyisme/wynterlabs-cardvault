"""Exercise the scheduler without SMTP or production records."""
import asyncio
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from app.routers import studio


class AlertTests(unittest.TestCase):
    def test_digest_matches_sent_records(self):
        for count in (1, 50, 51, 125):
            with self.subTest(count=count):
                self.check_digest(count, False)

    def test_failed_send_does_not_mark_sent(self):
        self.check_digest(51, True)

    def check_digest(self, count, fail):
        user = SimpleNamespace(id=1, studio={"email": True}, email_verification_required=False,
                               email="test@example.invalid")
        rows = [(SimpleNamespace(id=i, finish="normal", price_log={}, organizer={"target": 90},
                                 updated_at=None), SimpleNamespace(collector_number=i), "Card")
                for i in range(count)]
        db = AsyncMock()
        db.execute.return_value = rows
        with patch.object(studio, "collection_price", return_value=1), \
             patch.object(studio.mail, "transport_config", return_value={}), \
             patch.object(studio.mail, "send_message") as send:
            if fail:
                send.side_effect = OSError("offline")
                with self.assertRaises(OSError):
                    asyncio.run(studio.record(db, user, True, None))
            else:
                asyncio.run(studio.record(db, user, True, None))
            body = send.call_args.args[-1]
            self.assertEqual(body.count("Card #"), count)
            marked = [row["id"] for call in db.execute.call_args_list[1:]
                      for row in call.args[1] if row["price_log"]["sent"]]
            self.assertEqual(marked, [] if fail else list(range(count)))
