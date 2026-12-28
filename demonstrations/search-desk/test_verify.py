"""Negative tests. Mutate in-memory copies only and reuse one independent replay."""
from copy import deepcopy
import unittest

import verify


class IntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.panels = {k: verify.independent(k) for k in verify.PANELS}
        cls.original = verify.load("results.json")
        cls.inputs = verify.load("predictions.json")
        cls.seal = verify.check_lock()

    def evaluate(self, observed, inputs=None):
        verify.compare(observed, self.seal, self.panels, self.inputs if inputs is None else inputs)

    def test_receipt_digest_and_chronology(self):
        receipt = verify.load("receipt.json")
        start = verify.load("run-start.json")
        raw = (verify.ROOT / "results.json").read_bytes()
        verify.check_receipt(self.seal, start, receipt, raw)
        with self.assertRaisesRegex(ValueError, "receipt.results"):
            verify.check_receipt(self.seal, start, receipt, raw + b" ")
        with self.assertRaisesRegex(ValueError, "Freeze must precede"):
            premature = verify.LOCK["utc"]
            verify.check_receipt(self.seal, dict(start, utc=premature), dict(receipt, started=premature), raw)
        with self.assertRaisesRegex(ValueError, "Freeze must precede"):
            verify.check_receipt(self.seal, start, dict(receipt, ended=verify.LOCK["utc"]), raw)

    def test_unmodified_observation(self):
        self.evaluate(self.original)

    def test_commitment(self):
        changed = deepcopy(self.original)
        changed["seal"] = "0" * 64
        with self.assertRaisesRegex(ValueError, "another freeze"):
            self.evaluate(changed)

    def test_same_totals_wrong_trace(self):
        changed = deepcopy(self.original)
        changed["panels"]["overlap"]["B"]["digest"] = "0" * 64
        with self.assertRaisesRegex(ValueError, "digest"):
            self.evaluate(changed)

    def test_reallocated_origins(self):
        changed = deepcopy(self.original)
        histogram = changed["panels"]["extension"]["A"]["histogram"]
        histogram["21111"] -= 1
        histogram["22111"] += 1
        with self.assertRaisesRegex(ValueError, "histogram"):
            self.evaluate(changed)

    def test_guard_cost(self):
        changed = deepcopy(self.original)
        changed["panels"]["preview"]["B-R"]["checks"] += 1
        with self.assertRaisesRegex(ValueError, "checks"):
            self.evaluate(changed)

    def test_missing_arm(self):
        changed = deepcopy(self.original)
        del changed["panels"]["overlap"]["C-off"]
        with self.assertRaisesRegex(ValueError, "fields differ"):
            self.evaluate(changed)

    def test_changed_prediction(self):
        changed = deepcopy(self.inputs)
        changed["panels"]["extension"]["B-S"][5] += 1
        with self.assertRaisesRegex(ValueError, "predictions"):
            self.evaluate(self.original, changed)

    def test_boolean_not_zero(self):
        changed = deepcopy(self.original)
        changed["panels"]["overlap"]["B"]["unsafe"] = False
        with self.assertRaisesRegex(ValueError, "wrong type"):
            self.evaluate(changed)


if __name__ == "__main__":
    unittest.main()
