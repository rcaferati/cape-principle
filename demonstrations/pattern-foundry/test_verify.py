"""Verifier controls. All record mutations stay in memory."""
from copy import deepcopy
import json
import unittest

import verify


class VerificationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.costs = verify.distances()
        cls.expected = verify.reconstruct(cls.costs)
        cls.observation = verify.load("results.json")
        cls.inputs = verify.load("predictions.json")

    def test_unchanged_records(self):
        verify.check_lock()
        verify.check_receipt(verify.load("run-start.json"), verify.load("receipt.json"),
                             (verify.ROOT / "results.json").read_bytes())
        verify.equal(self.observation, self.expected, "results")
        verify.equal(self.inputs, verify.forecast(self.expected), "predictions")

    def test_changed_bytes_or_timing(self):
        receipt = verify.load("receipt.json")
        start = verify.load("run-start.json")
        raw = (verify.ROOT / "results.json").read_bytes()
        with self.assertRaisesRegex(ValueError, "receipt.results"):
            verify.check_receipt(start, receipt, raw + b" ")
        with self.assertRaisesRegex(ValueError, "Freeze must precede"):
            early = verify.LOCK["utc"]
            verify.check_receipt(dict(start, utc=early), dict(receipt, started=early), raw)
        with self.assertRaisesRegex(ValueError, "Freeze must precede"):
            verify.check_receipt(start, dict(receipt, ended=verify.LOCK["utc"]), raw)

    def test_same_histogram_wrong_assignment(self):
        # An isolated top cell costs two B strokes. Its opposite costs one.
        # Their global frequency table survives a swap, the indexed digest does not.
        altered = deepcopy(self.observation)
        costs = self.costs["B"].copy()
        costs[1], costs[32768] = costs[32768], costs[1]
        altered["costs"]["B"] = verify.digest(costs)
        with self.assertRaisesRegex(ValueError, "results.costs.B"):
            verify.equal(altered, self.expected, "results")

    def test_nearby_budget(self):
        altered = deepcopy(self.observation)
        altered["curves"]["poster"]["B"][5] += 1
        with self.assertRaisesRegex(ValueError, "results.curves.poster.B"):
            verify.equal(altered, self.expected, "results")

    def test_blank_is_in_all_only(self):
        for brief, count in (("all", 1), ("emblem", 0), ("poster", 0)):
            self.assertEqual(verify.row(self.expected["curves"][brief], 0), [count] * 3)

    def test_mixing_is_sometimes_necessary(self):
        # Two paired marks and two upper singles. The switch is shared.
        a, b, c = self.expected["examples"]["1111/0000/0000/0011"]
        self.assertEqual((a, b, c), (6, 6, 5))
        self.assertLess(c, min(a, b + 1))
        changed = deepcopy(self.observation)
        changed["examples"]["1111/0000/0000/0011"][2] = min(a, b + 1)
        with self.assertRaisesRegex(ValueError, "results.examples"):
            verify.equal(changed, self.expected, "results")

    def test_altered_frozen_claim(self):
        prediction = deepcopy(self.inputs)
        prediction["atBudget"]["emblem"][0] += 1
        with self.assertRaisesRegex(ValueError, "predictions.atBudget"):
            verify.equal(prediction, verify.forecast(self.expected), "predictions")

    def test_missing_architecture(self):
        altered = deepcopy(self.observation)
        del altered["curves"]["all"]["C"]
        with self.assertRaisesRegex(ValueError, "fields differ"):
            verify.equal(altered, self.expected, "results")

    def test_replaced_seal(self):
        with self.assertRaisesRegex(ValueError, "results.seal"):
            verify.equal(dict(self.observation, seal="0" * 64), self.expected, "results")

    def test_ambiguous_json(self):
        with self.assertRaisesRegex(ValueError, "Duplicate field"):
            json.loads('{"budget":3,"budget":4}', object_pairs_hook=verify.unique)
        altered = deepcopy(self.observation)
        altered["curves"]["emblem"]["C"][0] = False
        with self.assertRaisesRegex(ValueError, "wrong type"):
            verify.equal(altered, self.expected, "results")


if __name__ == "__main__":
    unittest.main()
