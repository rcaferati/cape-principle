"""Positive controls and simulated tampering, confined to in-memory copies."""
from copy import deepcopy
import unittest

import verify as v


class PackingTests(unittest.TestCase):
    def test_equal_amount_does_not_determine_choice(self):
        self.assertEqual(v.packing((8,), (4, 4)), 1)
        self.assertEqual(v.packing((8,), (6, 2)), 1)
        self.assertEqual(v.packing((4, 4), (4, 4)), 0)
        self.assertIsNone(v.packing((4, 4), (6, 2)))
        self.assertIsNone(v.packing((2, 6), (4, 4)))
        self.assertEqual(v.packing((2, 6), (6, 2)), 0)

    def test_same_preparation_both_known_orders_are_individually_feasible(self):
        for tail in [(4, 4), (6, 2)]:
            self.assertEqual(v.packing((4, 6), (2,) + tail), 1)

    def test_partial_bins_and_zero_orders(self):
        self.assertEqual(v.packing((12,), (2, 2)), 2)
        self.assertEqual(v.packing((2, 8), (2,)), 0)
        self.assertEqual(v.packing((12,), ()), 0)
        self.assertIsNone(v.packing((2,), (3,)))

    def test_extraction_cannot_modify_untouched_stock(self):
        self.assertTrue(v.can_follow((4, 6), (2, 6), 2))
        self.assertTrue(v.can_follow((4, 6), (4, 4), 2))
        self.assertTrue(v.can_follow((4, 6), (1, 1, 6), 2))
        self.assertFalse(v.can_follow((4, 6), (8,), 2))
        self.assertFalse(v.can_follow((4, 6), (2, 3, 3), 2))

    def test_distinguish_incomplete_search_from_impossibility(self):
        stock, order = (3, 5), (1, 1, 3, 3)
        self.assertIsNotNone(v.packing(stock, order))
        self.assertIsNone(v.visits(stock, order, "bounded")[0])
        self.assertIsNotNone(v.visits(stock, order, "exhaustive")[0])
        self.assertIsNone(v.visits((4, 4), (6, 2), "exhaustive")[0])


class IntegrityTests(unittest.TestCase):
    def test_reject_ambiguous_json(self):
        for raw in ['{"goal":1,"goal":2}', '{"amount":NaN}', '{"amount":Infinity}']:
            with self.subTest(text=raw), self.assertRaises(ValueError):
                v.decode(raw)

    def test_exact_record_comparison(self):
        expected = {"orders": [2, 6], "feasible": True}
        v.equal(deepcopy(expected), expected)
        for altered in [
            {"orders": [6, 2], "feasible": True},
            {"orders": [2, 6], "feasible": 1},
            {"orders": [2], "feasible": True},
            {"orders": [2, 6], "feasible": True, "extra": 0},
            {"orders": [2, 6]},
        ]:
            with self.subTest(record=altered), self.assertRaises(ValueError):
                v.equal(altered, expected)


class RecordedTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lock = v.decode(v.read("lock.json"))
        cls.start = v.decode(v.read("run-start.json"))
        cls.receipt = v.decode(v.read("receipt.json"))
        cls.raw = v.read("results.json")
        cls.expected = v.reconstruct(cls.lock["seal"])
        cls.errors = v.differences(cls.expected["observed"], v.decode(v.read("predictions.json")))

    def test_recorded_run(self):
        v.check_lock(self.lock, v.read("freeze.sha256"))
        v.equal(v.decode(self.raw), self.expected)
        v.check_receipt(self.lock, self.start, self.receipt, self.raw, self.errors)

    def test_moved_freeze_or_changed_protocol(self):
        modified = dict(self.lock, utc=self.start["utc"])
        with self.assertRaises(ValueError):
            v.check_lock(modified, v.read("freeze.sha256"))
        with self.assertRaises(ValueError):
            v.check_lock(self.lock, v.read("freeze.sha256"),
                         lambda name: v.read(name) + (b" " if name == "PLAN.md" else b""))

    def test_no_early_start_or_backdated_receipt(self):
        start = dict(self.start, utc=self.lock["utc"])
        receipt = dict(self.receipt, started=start["utc"])
        with self.assertRaises(ValueError):
            v.check_receipt(self.lock, start, receipt, self.raw, self.errors)
        receipt = dict(self.receipt, ended=self.lock["utc"])
        with self.assertRaises(ValueError):
            v.check_receipt(self.lock, self.start, receipt, self.raw, self.errors)

    def test_receipt_binds_raw_bytes_and_actual_discrepancies(self):
        with self.assertRaises(ValueError):
            v.check_receipt(self.lock, self.start, self.receipt, self.raw + b" ", self.errors)
        changed = dict(self.receipt, errors=self.errors + [{"name": "fiction"}])
        with self.assertRaises(ValueError):
            v.check_receipt(self.lock, self.start, changed, self.raw, self.errors)

    def test_hindsight_cannot_substitute_for_a_shared_commitment(self):
        altered = v.decode(self.raw)
        sample = next(row for row in altered["cases"] if row["L"] == 12 and row["b"] == 2)
        first = next(f for f in sample["first"] if f["stock"] == [4, 6])
        self.assertGreater(len(first["union"]), first["joint"])
        first["joint"] = len(first["union"])
        with self.assertRaises(ValueError):
            v.equal(altered, self.expected)

    def test_altering_one_visit_does_not_escape_audit(self):
        altered = v.decode(self.raw)
        altered["search"][0]["visits"][0][1] += 1
        with self.assertRaises(ValueError):
            v.equal(altered, self.expected)

    def test_closed_final_cutter_cannot_preserve_both(self):
        altered = v.decode(self.raw)
        case = next(row for row in altered["prices"] if row["cap"] == 0)
        self.assertIsNone(case["thresholds"][2])
        case["thresholds"][2] = case["thresholds"][1]
        with self.assertRaises(ValueError):
            v.equal(altered, self.expected)


if __name__ == "__main__":
    unittest.main()
