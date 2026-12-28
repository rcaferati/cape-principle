"""Mutate only in-memory evidence. Never run a scored solver from these tests."""

import copy
import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()

    def reject(self, replacements, message):
        def load(path):
            return replacements[path] if path in replacements else verify.read(path)

        with self.assertRaisesRegex(verify.InvalidEvidence, message):
            verify.verify(load)

    def test_identifiability(self):
        rows = [(0, True), (1, False), (2, True), (3, True)]
        self.assertEqual(verify.identify(1, rows), "PFPP")
        for invalid, reason in [(rows + [(1, True)], "missing information"),
                                (rows + [rows[0]], "duplicate assignment"),
                                (rows[:-1], "missing assignment")]:
            with self.assertRaisesRegex(verify.InvalidEvidence, reason):
                verify.identify(1, invalid)

    def test_seals(self):
        for path in ("PROTOCOL.md", "predictions.json", "forecast.sha256", "freeze.sha256",
                     "freeze.lock", "replay.kk", "verify.py", "score.mjs",
                     verify.S12 + "results.json", verify.S12 + "verify.py"):
            with self.subTest(path=path):
                self.reject({path: verify.read(path) + b"\n"}, path)

    def test_grid(self):
        cases = verify.read("cases.txt").splitlines(keepends=True)
        self.reject({"cases.txt": b"".join(cases[:-1])}, "cases.txt line count")
        cases[0], cases[1] = cases[1], cases[0]
        self.reject({"cases.txt": b"".join(cases)}, "cases.txt line 1")
        raw = verify.read("cases.txt")
        self.reject({"cases.txt": raw.replace(b"PFPP", b"PPPP", 1)}, "cases.txt line 4")

    def test_policies(self):
        paths = [f"traces/{lang}.txt" for lang in ("js", "ts", "kk")]
        for path in paths:
            self.reject({path: verify.read(path)[:-1]}, "missing LF")
        raw = verify.read(paths[0])
        lines = raw.splitlines()
        for i, offset, token in [
            (0, 0, b"0F"),         # wrong uniform label
            (3, 0, b"21"),        # same value, wrong tie break
            (3, 0, b"10"),        # understated depth
            (3, 6, b"0P"),        # unreachable from the canonical root
            (len(lines)-1, 0, b"90"),
        ]:
            with self.subTest(i=i, offset=offset):
                bad = lines.copy()
                bad[i] = bad[i][:offset] + token + bad[i][offset+2:]
                altered = b"\n".join(bad) + b"\n"
                self.assertNotEqual(altered, raw)
                self.reject(dict.fromkeys(paths, altered), f"traces/js.txt line {i+1}$")

    def test_joint_corruption(self):
        changes = [
            (("tables", 3, "policy"), "21"),
            (("tables", 3, "depth"), 1),
            (("tables", 3, "labels"), "PPPP"),
            (("tables", 3, "paths", 1), "1"),
            (("tables", 3, "sizes", 1), 1),
            (("tables", -1, "budgets", 9, "pair"), [1023, 510]),
            (("tables", -1, "budgets", 9, "open"), 0),
            (("tables", -1, "budgets", 5, "fit"), 640),
            (("boundaries", 1, 9, "first"), None),
            (("boundaries", 1, 5, "intervals"), [[3, 4]]),
            (("boundaries", 1, 0, "persistent"), 1),
            (("fixed", 9), 2),
            (("forecasts", 0, "actual"), 1),
        ]
        for path, value in changes:
            with self.subTest(path=path):
                report = copy.deepcopy(self.report)
                target = report
                for key in path[:-1]:
                    target = target[key]
                original = target[path[-1]]
                self.assertTrue(type(original) is not type(value) or original != value)
                target[path[-1]] = value
                raw = json.dumps(report, ensure_ascii=False, separators=(",", ":")).encode()
                self.reject({"results.json": raw + b"\n", "data.js": b"window.S13=" + raw + b";\n"},
                            "results.json")

    def test_crossing_gaps(self):
        self.assertEqual(verify.crossing([0, 3, 2, 4, 5], 2),
                         {"first": 1, "intervals": [[1, 1], [3, 4]], "persistent": False})
        self.assertEqual(verify.crossing([0, 3, 2], 3),
                         {"first": None, "intervals": [], "persistent": None})

    def test_json_and_payload(self):
        raw = verify.read("results.json")
        self.reject({"results.json": raw.replace(b"{", b'{"tables":[],', 1)}, "duplicate JSON key")
        data = verify.read("data.js")
        self.reject({"data.js": data[:-1]}, "data.js payload")
        self.reject({"data.js": data.replace(b"PFPP", b"PPPP", 1)}, "data.js payload")


if __name__ == "__main__":
    unittest.main()
