"""Independent S07 controls. Run after collecting the archive."""
from copy import deepcopy
import json
from pathlib import Path
import unittest

import verify


class AuditTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        verify.check_freeze()
        cls.archive = json.loads((verify.ROOT / "results.json").read_bytes(),
                                 object_pairs_hook=verify.unique)
        cls.rebuilt = verify.rebuild()

    def test_archive(self):
        report = verify.check_archive(self.archive, self.rebuilt)
        self.assertEqual(report["probes"], 36)
        self.assertEqual(report["costs"], 6)
        self.assertEqual(report["forecasts"], 15)

    def test_stream_tampering(self):
        cases, traces, _, _ = self.rebuilt
        for name in ("cases.txt", "js.txt", "ts.txt", "kk.txt"):
            with self.subTest(name=name):
                def changed(path):
                    raw = Path(path).read_bytes()
                    if path.name != name:
                        return raw
                    # Corrupt the first decision, preserving the last screen.
                    return bytes([raw[0] ^ 1]) + raw[1:]

                with self.assertRaises(ValueError):
                    verify.check_streams(cases, traces, changed)

    def test_changed_claims(self):
        witness = next(i for i, c in enumerate(self.archive["costs"]) if c["witness"])
        rejected = next(i for i, p in enumerate(self.archive["probes"]) if not p["accepted"])
        for field, i, key, value in (
            ("rows", 0, "wrong", False),  # Never allow false to stand in for zero.
            ("rows", 0, "finalWrong", -1),
            ("rows", 1, "extra", -1),
            ("rows", 2, "missed", -1),
            ("rows", 3, "writes", -1),
            ("costs", witness, "minimum", 0),
            ("costs", witness, "witness", [-1] * self.archive["costs"][witness]["minimum"]),
            ("probes", 0, "source", ""),
            ("probes", 0, "output", "unexpected publication"),
            ("probes", rejected, "diagnostic", "file missing"),
            ("forecasts", 0, "actual", -1),
            ("forecasts", 0, "expected", -1),
        ):
            with self.subTest(field=field, i=i, key=key):
                bad = deepcopy(self.archive)
                bad[field][i][key] = value
                with self.assertRaises(ValueError):
                    verify.check_archive(bad, self.rebuilt)

    def test_duplicate_records_and_keys(self):
        for field in ("probes", "rows", "costs"):
            with self.subTest(field=field):
                bad = deepcopy(self.archive)
                bad[field][-1] = bad[field][0]
                with self.assertRaises(ValueError):
                    verify.check_archive(bad, self.rebuilt)
        with self.assertRaises(ValueError):
            json.loads('{"wrong":1,"wrong":0}', object_pairs_hook=verify.unique)

    def test_minimum_is_exact(self):
        # Probe 0 exposes four omissions, but taking it first needs three
        # probes. Only the two smaller probes together cover all six.
        bank = {"a": {0, 1}, "b": {0, 1}, "c": {0, 2}, "d": {0, 2},
                "e": {1}, "f": {2}, "inert": set()}
        self.assertEqual(verify.minimum(bank), 2)
        self.assertEqual(verify.minimum({"inert": set()}), 0)


if __name__ == "__main__":
    unittest.main()
