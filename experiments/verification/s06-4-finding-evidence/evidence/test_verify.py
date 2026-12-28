"""Negative controls for the independent replay. Run after building offline.json."""
from copy import deepcopy
import json
import unittest
import verify


class ArchiveTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads((verify.ROOT / "offline.json").read_bytes(), object_pairs_hook=verify.unique)

    def test_original(self):
        totals = verify.check_archive(self.data)
        self.assertEqual(totals, dict(tasks=6, reserved=366, mutations=120, menus=18, pairs=270, briefs=72))

    def test_changed_design(self):
        def change(d, key, replacement):
            for field in key[:-1]:
                d = d[field]
            d[key[-1]] = replacement

        for path, replacement in [
            (("histories", 30, "events", 3, "epoch"), 99),
            (("tasks", 1, "reference"), ""),
            (("tasks", 2, "patches", "guarded", "all"), "true"),
            (("tasks", 3, "mutations", 9, "trace"), ""),
            (("tasks", 4, "mutations", 0, "wrong"), 0),
            (("tasks", 1, "menus", "A", "masks", 2), 0),
            (("tasks", 0, "menus", "B", "pairs", 8, "count"), 0),
            (("tasks", 2, "menus", "A", "greedy"), 19),
            (("tasks", 5, "menus", "C", "optima"), []),
            (("briefs", 7, "order", 0, "position"), 1),
            (("briefs", 11, "text"), self.data["briefs"][10]["text"]),
            (("briefs", 17, "text"), self.data["briefs"][17]["text"].replace("w1  ", "w1*  ")),
            (("briefs", 0, "text"), self.data["briefs"][0]["text"].replace("scan | retry", "scan | restore")),
            (("briefs", 5, "text"), self.data["briefs"][5]["text"] + "Choose P1."),
        ]:
            with self.subTest(path=path):
                bad = deepcopy(self.data)
                change(bad, path, replacement)
                with self.assertRaises(ValueError):
                    verify.check_archive(bad)

    def test_duplicate_json_keys(self):
        with self.assertRaises(ValueError):
            json.loads('{"best":19,"best":20}', object_pairs_hook=verify.unique)


if __name__ == "__main__":
    unittest.main()
