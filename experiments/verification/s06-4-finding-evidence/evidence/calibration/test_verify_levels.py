"""Negative controls for the offline calibration replay."""
from copy import deepcopy
from fractions import Fraction
import json
import unittest

import verify_levels as verify


class ReplayTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raw = (verify.ROOT / "offline.json").read_bytes()
        cls.data = json.loads(raw, object_pairs_hook=verify.unique)

    def task(self, level):
        return next(t for t in self.data["tasks"] if t["key"] == "RRRFS" and t["level"] == level)

    def test_archive(self):
        self.assertEqual(verify.check_archive(self.data), dict(
            tasks=18, reserved=366, mutations=360, menus=54, sets=3294, strategies=486))

    def test_greedy_ties(self):
        # Starting at 0 gives two equal continuations. Starting at either
        # 1 or 2 forces the other, then leaves two ways to finish.
        hits = [{0, 1}, {0, 2}, {1, 3}, {0}]
        self.assertEqual(verify.greedy(hits, 2), {
            (0, 1): Fraction(1, 6), (0, 2): Fraction(1, 6), (1, 2): Fraction(2, 3)})
        self.assertEqual(verify.greedy(hits, 3), {
            (0, 1, 2): Fraction(2, 3), (1, 2, 3): Fraction(1, 3)})

    def test_stage_survival(self):
        # Replay the 21 programs under each of three timing assumptions.
        counts = [0, 0, 0]
        for task in self.data["tasks"]:
            if task["level"] != "L3":
                continue
            goal = task["id"]
            sets = []
            for stage in range(3):
                hits = []
                for probe in task["menus"]["B"]["probes"]:
                    trial = verify.history(probe["modes"].lower(),
                                           probe["rev"] if stage == 2 else "12345",
                                           failed=probe["failed"] if stage else "")
                    correct = verify.play(goal, trial)
                    hits.append({m["id"] for m in task["mutations"]
                                 if verify.play(m["id"], trial) != correct})
                sets.append({triple for triple in verify.combinations(range(9), 3)
                             if len(set.union(*(hits[i] for i in triple))) == 20})
                counts[stage] += len(sets[-1])
            self.assertTrue(sets[2] <= sets[1] <= sets[0])
        self.assertEqual(counts, [49, 26, 6])

    def test_reference_blocks(self):
        # w1 writes revision 3. Removing just the failure check allows w4.
        trial = verify.history("rrrrr", "32345", failed="4")
        goal = "AAAAA"
        action = verify.play(goal, trial)
        self.assertEqual(list(verify.reference_blocks(goal, trial, action)),
                         ["stale", "tie", "failure"])
        # A failed stale reply and two ineligible modes prove none of those checks.
        trial = verify.history("rrrrr", "32345", failed="2")
        goal = "ARMSA"
        self.assertEqual(list(verify.reference_blocks(goal, trial, verify.play(goal, trial))), [])

    def test_provenance(self):
        with self.assertRaisesRegex(ValueError, "provenance"):
            verify.check_archive({**self.data, "l1Sha256": "0" * 64})
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            json.loads('{"attain":1,"attain":0}', object_pairs_hook=verify.unique)

    def test_matching_and_references(self):
        for level, field, replacement, error in [
            ("L1", "key", "RSFRF", "duplicate"),
            ("L1", "id", "RFRFS", "L1 RRRFS id"),
            ("L2", "id", "RFRFS", "one writer per policy"),
            ("L2", "patches", {}, "grouped reference"),
            ("L2", "reference", "", "reference"),
            ("L2", "mutations", self.task("L2")["mutations"][::-1], "substitutions"),
            ("L3", "mutations", self.task("L1")["mutations"], "L3 RRRFS mutations"),
            ("L3", "roles", self.task("L3")["roles"][::-1], "L3 RRRFS roles"),
            ("L3", "id", self.task("L3")["id"][::-1], "L3 RRRFS id"),
        ]:
            with self.subTest(level=level, field=field):
                original = self.task(level)
                tasks = [t if t is not original else {**t, field: replacement}
                         for t in self.data["tasks"]]
                with self.assertRaisesRegex(ValueError, error):
                    verify.check_archive({**self.data, "tasks": tasks})

    def test_conditions(self):
        task = deepcopy(self.task("L3"))
        task["menus"]["C"]["probes"][0]["rev"] = "12345"
        with self.assertRaisesRegex(ValueError, "B/C equivalence"):
            verify.check_menus(task, self.task("L2"))
        prior = deepcopy(self.task("L2"))
        prior["menus"]["A"]["probes"].reverse()
        with self.assertRaisesRegex(ValueError, "L2 modes"):
            verify.check_menus(self.task("L3"), prior)

    def test_probes(self):
        for level, field, value in [
            ("L2", "failed", "2"),
            ("L2", "rev", "12344"),
            ("L2", "modes", "MRFSA"),
            ("L3", "failed", "21"),
            ("L3", "rev", "12345"),
        ]:
            with self.subTest(level=level, field=field):
                task = deepcopy(self.task(level))
                task["menus"]["A"]["probes"][0][field] = value
                with self.assertRaises(ValueError):
                    verify.check_menu(task, "A")

    def test_masks_and_sets(self):
        for path, value in [
            (("masks", 0), -1),
            (("actions", 1), True),
            (("sets", 0, "mask"), 0),
            (("sets", 10, "count"), 99),
            (("sets", 83, "p"), [1, 2, 2]),
            (("optima",), []),
            (("histogram",), {}),
            (("best",), 20),
        ]:
            with self.subTest(path=path):
                task = deepcopy(self.task("L3"))
                obj = task["menus"]["A"]
                for part in path[:-1]:
                    obj = obj[part]
                obj[path[-1]] = value
                with self.assertRaises(ValueError):
                    verify.check_menu(task, "A")

    def test_all_strategy_results(self):
        for strategy in self.task("L3")["menus"]["B"]["strategies"]:
            for field in ("score", "attain", "complete"):
                with self.subTest(strategy=strategy, field=field):
                    task = deepcopy(self.task("L3"))
                    record = task["menus"]["B"]["strategies"][strategy]
                    record[field] += 0.01
                    with self.assertRaisesRegex(ValueError, f"{strategy} {field}"):
                        verify.check_menu(task, "B")


if __name__ == "__main__":
    unittest.main()
