"""Conductor oracle checks. All mutations are confined to memory."""
import unittest
from copy import deepcopy
from itertools import permutations
from math import comb

import verify


class OracleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.audit = verify.reconstruct()
        cls.record = verify.load("results.json")
        cls.forecast = verify.load("predictions.json")

    def test_inputs_and_records(self):
        verify.check_lock()
        verify.check_receipt(verify.load("run-start.json"), verify.load("receipt.json"),
                             (verify.ROOT / "results.json").read_bytes())
        verify.equal(self.record, self.audit, "results")
        verify.equal(self.forecast, verify.forecast(self.audit), "predictions")

    def test_budget_three_by_disjoint_classes(self):
        direct = sum(comb(6, k) * 3**k for k in range(1, 4))
        extra = 3 * sum(comb(6, k) * 3**k for k in range(3))
        self.assertEqual(verify.forecast(self.audit)["reliable"],
                         [direct, direct + 3, direct, direct + extra])
        self.assertEqual(verify.forecast(self.audit)["interaction"], extra - 3)

    def test_one_word_can_be_unstable_even_if_every_goal_is_attainable(self):
        # The first track can be set to either value reliably with one command.
        word = ((0, 2), (0, 3), (1, 2))
        self.assertFalse(verify.writes(word)[1])
        for delivery in permutations(word):
            goal = verify.writes(delivery)[0]
            self.assertEqual(verify.min_lengths(goal)[2], 2)

    def test_delivery_order_and_repeated_commands(self):
        for word in [(), ((6, 1), (2, 1), (2, 1)), ((6, 0), (6, 3), (1, 0)),
                     ((6, 2), (1, 0), (3, 3)), ((0, 2), (1, 0), (4, 3))]:
            outcomes = set()
            for permutation in permutations(word):
                board = [0] * 6
                for track, value in permutation:
                    if track == 6:
                        board = [value] * 6
                    else:
                        board[track] = value
                outcomes.add(tuple(board))
            self.assertEqual(verify.writes(word)[1], len(outcomes) == 1)

    def test_empty_and_uniform(self):
        self.assertEqual(verify.min_lengths((0,) * 6), (0, 0, 0))
        self.assertEqual(verify.min_lengths((1,) * 6), (6, 1, 1))
        for arm in verify.ARMS:
            for row in self.audit["curves"][arm].values():
                self.assertEqual((row[0], row[-1]), (0, 4**6 - 1))

    def test_changed_timing_or_receipt(self):
        raw = (verify.ROOT / "results.json").read_bytes()
        start = verify.load("run-start.json")
        receipt = verify.load("receipt.json")
        with self.assertRaisesRegex(ValueError, "receipt.results"):
            verify.check_receipt(start, receipt, raw + b" ")
        with self.assertRaisesRegex(ValueError, "Freeze must precede"):
            early = verify.LOCK["utc"]
            verify.check_receipt(dict(start, utc=early), dict(receipt, started=early), raw)

    def test_wrong_costs_with_unchanged_histogram(self):
        # Exchange a one-note change and a full ensemble. Counts survive this swap.
        prices = verify.costs_by_score()
        costs = bytearray(row["A"]["reliable"] for row in prices.values())
        costs[1], costs[-1] = costs[-1], costs[1]
        altered = deepcopy(self.record)
        altered["digests"]["A"]["reliable"] = verify.digest(costs)
        with self.assertRaisesRegex(ValueError, "digests.A.reliable"):
            verify.equal(altered, self.audit, "results")

    def test_wrong_example_with_unchanged_histogram(self):
        altered = deepcopy(self.record)
        row = altered["example"]["B"]
        row[0], row[-1] = row[-1], row[0]
        with self.assertRaisesRegex(ValueError, "example.B"):
            verify.equal(altered, self.audit, "results")

    def test_ordering_charge_matters(self):
        altered = deepcopy(self.record)
        altered["fees"]["optional"] = altered["fees"]["mandatory"]
        with self.assertRaisesRegex(ValueError, "fees.optional"):
            verify.equal(altered, self.audit, "results")

    def test_altered_forecast_and_delivery_count(self):
        altered = deepcopy(self.forecast)
        altered["interaction"] += 1
        with self.assertRaisesRegex(ValueError, "interaction"):
            verify.equal(altered, verify.forecast(self.audit), "predictions")
        changed = deepcopy(self.record)
        changed["raw"]["D"]["deliveries"] -= 1
        with self.assertRaisesRegex(ValueError, "raw.D.deliveries"):
            verify.equal(changed, self.audit, "results")

    def test_ambiguous_json(self):
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            verify.unique([("example", {}), ("example", {})])
        with self.assertRaisesRegex(ValueError, "wrong type"):
            verify.equal([1, False], [1, 0], "row")


if __name__ == "__main__":
    unittest.main()
