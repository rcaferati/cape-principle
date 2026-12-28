"""Independent algorithm checks and in-memory corruptions of study records."""
from copy import deepcopy
from itertools import combinations_with_replacement
from math import comb
import unittest

import verify as v


class OracleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.expected = v.reconstruct()
        cls.actual = v.load("results.json")
        cls.predicted = v.load("predictions.json")

    def test_end_to_end(self):
        v.check_lock()
        v.check_receipt(v.load("run-start.json"), v.load("receipt.json"),
                        (v.ROOT / "results.json").read_bytes(),
                        v.discrepancies(self.expected["observed"], self.predicted))
        v.equal(self.actual, self.expected, "results")

    def test_ambiguous_json(self):
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            v.unique([("gain", 0), ("gain", 1)])
        with self.assertRaisesRegex(ValueError, "wrong type"):
            v.equal([1, False], [1, 0], "totals")

    def test_allocation_oracle(self):
        # Independently list every unordered multiset of four follow-ups.
        # The oracle must evaluate a schedule across the entire information
        # set before picking the best one, even when the worlds disagree.
        for needs in ((1, 1, 3, 3), (1, 3, 5, 7)):
            worlds = v.skies(needs)
            for report in ("none", "ids", "exact"):
                for group in v.buckets(worlds, report):
                    for k in range(5):
                        choices = [tuple(sequence.count(i) for i in v.FIELDS)
                                   for sequence in combinations_with_replacement(v.FIELDS, k)]
                        self.assertEqual(len(choices), comb(k + 3, 3))
                        total, plan = v.optimum(group, k)
                        best = max((sum(v.score(w, x) for w in group),
                                    -sum(v.waste(w, x) for w in group), x) for x in choices)
                        self.assertEqual((total, plan), (best[0], best[2]))
                        self.assertIn(plan, choices)
                        self.assertEqual(sum(v.score(w, plan) for w in group), total)

    def test_do_not_optimize_with_hindsight(self):
        base = v.skies((1, 1, 3, 3))
        self.assertEqual(len(base), 6)
        self.assertEqual(v.optimum(base, 4)[0], 18)
        self.assertEqual(sum(v.optimum((w,), 4)[0] for w in base), 24)
        self.assertEqual(sum(v.score(w, (1, 1, 1, 1)) for w in base), 12)
        self.assertEqual(sorted(v.score(w, (2, 2, 0, 0)) for w in base), [2, 3, 3, 3, 3, 4])

    def test_sufficiency_is_conditional(self):
        easy = v.skies((1, 1, 3, 3))
        mixed = v.skies((1, 3, 5, 7))
        self.assertEqual(len(mixed), 24)
        for worlds in (easy, mixed):
            self.assertEqual(v.buckets(worlds, "none"), v.buckets(worlds, "count"))
            self.assertEqual(v.buckets(worlds, "exact"), v.buckets(worlds, "history"))
        self.assertEqual(v.buckets(easy, "ids"), v.buckets(easy, "exact"))
        self.assertEqual([len(g) for g in v.buckets(mixed, "ids")], [6] * 4)
        self.assertLess(sum(v.optimum(g, 2)[0] for g in v.buckets(mixed, "ids")),
                        sum(v.optimum(g, 2)[0] for g in v.buckets(mixed, "exact")))

    def test_unaffordable_and_optional_analysis(self):
        for k, row in enumerate(self.expected["diagnosis"]):
            self.assertEqual(row["optional"][0], row["forced"][0])
            best = 0
            for cap, (value, scans) in enumerate(row["optional"]):
                forced = row["forced"][cap]
                self.assertGreaterEqual(value, best)
                self.assertLessEqual(scans, min(k, cap) * 24)
                if cap > k:
                    self.assertIsNone(forced)
                else:
                    self.assertEqual(forced[1], cap * 24)
                    self.assertGreaterEqual(value, forced[0])
                best = value
        # A scan at k=4 can find the two-tick task. In that branch, further
        # scanning cannot improve the score. Each first answer occurs 8 times.
        self.assertEqual(self.expected["diagnosis"][4]["optional"][2], [48, 8 + 16*2])

    def test_known_forecast_miss(self):
        # At k=12, identities leave each uncertain field's requirement equally
        # likely to be 2, 4 or 6. Each two ticks buy at most 1/3 of a resolution.
        # Spending 4 ticks on each unresolved field attains that mean.
        upper = 24 * (1 + 12 // 2 // 3)
        self.assertEqual(self.expected["diagnosis"][12]["forced"][0], [upper, 0])
        self.assertEqual(self.expected["diagnosis"][12]["optional"][2], [upper, 0])
        self.assertEqual(self.expected["grid"]["mixed"]["exact"][12]["agents"]["optimal"]["sum"],
                         24 * 4)
        corrected = deepcopy(self.predicted)
        self.assertEqual(corrected["reasoning"]["forcedSums"][-1][0], 96)
        self.assertEqual(corrected["reasoning"]["optionalPairsAtCapTwo"][-1], [96, 0])
        corrected["reasoning"]["forcedSums"][-1][0] = upper
        corrected["reasoning"]["optionalPairsAtCapTwo"][-1][0] = upper
        v.equal(corrected, v.forecast(self.expected), "forecast")

    def test_receipt_rejects_hidden_or_modified_miss(self):
        start, receipt = v.load("run-start.json"), v.load("receipt.json")
        raw = (v.ROOT / "results.json").read_bytes()
        errors = v.discrepancies(self.expected["observed"], self.predicted)
        with self.assertRaisesRegex(ValueError, "receipt.errors"):
            v.check_receipt(start, dict(receipt, errors=[]), raw, errors)
        changed = deepcopy(receipt)
        changed["errors"][0]["actual"]["forcedSums"][-1][0] = 96
        with self.assertRaisesRegex(ValueError, "receipt.errors"):
            v.check_receipt(start, changed, raw, errors)

    def test_changed_record_or_chronology(self):
        start, receipt = v.load("run-start.json"), v.load("receipt.json")
        raw = (v.ROOT / "results.json").read_bytes()
        errors = v.discrepancies(self.expected["observed"], self.predicted)
        with self.assertRaisesRegex(ValueError, "receipt.results"):
            v.check_receipt(start, receipt, raw + b" ", errors)
        early = v.LOCK["utc"]
        with self.assertRaisesRegex(ValueError, "Freeze must precede"):
            v.check_receipt(dict(start, utc=early), dict(receipt, started=early), raw, errors)
        with self.assertRaisesRegex(ValueError, "end time"):
            v.check_receipt(start, dict(receipt, ended=early), raw, errors)

    def test_same_mean_different_floor(self):
        altered = deepcopy(self.actual)
        blind = altered["grid"]["paired"]["none"][4]["agents"]["optimal"]
        self.assertEqual(blind["sum"], 18)
        blind["hist"] = [0, 0, 0, 6, 0]
        with self.assertRaisesRegex(ValueError, "optimal.hist"):
            v.equal(altered, self.expected, "results")

    def test_hidden_costs_and_nonforecast_rows(self):
        altered = deepcopy(self.actual)
        altered["grid"]["mixed"]["history"][9]["agents"]["finish"]["waste"] += 1
        with self.assertRaisesRegex(ValueError, "finish.waste"):
            v.equal(altered, self.expected, "results")
        altered = deepcopy(self.actual)
        altered["diagnosis"][4]["optional"][2][1] = 48
        with self.assertRaisesRegex(ValueError, "optional"):
            v.equal(altered, self.expected, "results")


if __name__ == "__main__":
    unittest.main()
