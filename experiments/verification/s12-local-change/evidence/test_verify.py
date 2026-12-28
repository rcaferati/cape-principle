"""Corrupt in-memory copies only. In particular, three agreeing traces can be wrong."""

import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()
        cls.browser = json.loads(verify.read("data.js")[len(b"window.S12="):-2])

    def reject(self, replacements, message):
        def load(path):
            return replacements[path] if path in replacements else verify.read(path)

        with self.assertRaisesRegex(verify.InvalidEvidence, message):
            verify.verify(load)

    @staticmethod
    def encode(payload):
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode()
        return b"window.S12=" + body + b";\n"

    def test_seals(self):
        for path in ("predictions.json", "PROTOCOL.md", "forecast.sha256", "verify.py",
                     "replay.kk", "score.mjs", "freeze.sha256", "freeze.lock"):
            with self.subTest(path=path):
                self.reject({path: verify.read(path) + b"\n"}, path)

    def test_grid(self):
        cases = verify.read("cases.txt").splitlines(keepends=True)
        self.reject({"cases.txt": b"".join(cases[:-1])}, "cases.txt line count")
        cases[0], cases[1] = cases[1], cases[0]
        self.reject({"cases.txt": b"".join(cases)}, "cases.txt line 1")

    def test_individual_records(self):
        for lang in ("js", "ts", "kk"):
            path = f"traces/{lang}.txt"
            with self.subTest(lang=lang):
                self.reject({path: verify.read(path)[:-1]}, path)
                self.reject({path: verify.read(path).replace(b"D1", b"D2", 1)}, path)

    def test_shared_corruption(self):
        paths = [f"traces/{lang}.txt" for lang in ("js", "ts", "kk")]
        cases = verify.read("cases.txt").splitlines()
        lines = verify.read(paths[0]).splitlines()
        for case, before, after in [
            # Hidden stale write, correct final value
            (b"1 C 1 1 1", b"W1/0", b"F1/-"),
            # Guard priority, wrong visible state, admission order
            (b"1 C 3 0 1", b"G1/1", b"F1/1"),
            (b"1 C 1 1 0", b"F1/-", b"F1/0"),
            (b"1 C 1 0 1", b"F1/1", b"W1/0"),
            # Missing private and owner updates and unrelated module leakage
            (b"2 P 4 0 1", b"P2/1", b"D2/1"),
            (b"0 C 0 0 0", b"N0/1", b"I0/-"),
            (b"2 U 4 2 1", b"U2/-", b"W2/0"),
        ]:
            with self.subTest(case=case):
                i = cases.index(case)
                faulty = lines.copy()
                self.assertIn(before, faulty[i])
                faulty[i] = faulty[i].replace(before, after)
                bad = b"\n".join(faulty) + b"\n"
                self.reject(dict.fromkeys(paths, bad), f"traces/js.txt line {i + 1}$")

    def joint_fault(self, report, message):
        self.reject({
            "results.json": json.dumps(report, ensure_ascii=False, separators=(",", ":")).encode() + b"\n",
            "data.js": self.encode(dict(report, traces=self.browser["traces"])),
        }, message)

    def test_false_proof_or_witness(self):
        # At n=1,x=1 the only forcing mask is 3. For the empty query,
        # x=3 is an opposite verdict but is not the smallest such example.
        worlds = self.report["worlds"]
        i = next(i for i, w in enumerate(worlds) if w["n"] == 1 and w["x"] == 1)
        row = worlds[i]
        original = row["proposed"]
        for name, value in [
            ("pass", True), ("stale", [0, 0]), ("first", [-1, -1]),
            ("missed", [0, 1]), ("private", [1, 0]), ("final", [0, 1]),
            ("size", 1), ("masks", [1]), ("masks", []),
            ("witnesses", original["witnesses"][:-1]),
            ("witnesses", [3] + original["witnesses"][1:]),
            ("witnesses", [row["x"]] + original["witnesses"][1:]),
        ]:
            with self.subTest(field=name, value=value):
                self.assertNotEqual(value, original[name])
                bad = worlds.copy()
                bad[i] = dict(row, proposed={**original, name: value})
                self.joint_fault(dict(self.report, worlds=bad),
                                 rf"results\.json\.worlds\[{i}\]\.proposed\.{name}")

    def test_altered_score(self):
        forecasts = self.report["forecasts"].copy()
        forecasts[0] = dict(forecasts[0], actual=forecasts[0]["actual"] + 1)
        self.joint_fault(dict(self.report, forecasts=forecasts),
                         r"results\.json\.forecasts\[0\]\.actual")

    def test_json_shape(self):
        raw = verify.read("results.json")
        self.reject({"results.json": raw.replace(b"{", b'{"worlds":[],', 1)}, "duplicate JSON key")
        worlds = self.report["worlds"].copy()
        worlds[0] = dict(worlds[0], n=True)
        bad = json.dumps(dict(self.report, worlds=worlds)).encode() + b"\n"
        self.reject({"results.json": bad}, r"worlds\[0\]\.n type")

    def test_browser(self):
        self.reject({"data.js": verify.read("data.js")[:-1]}, "data.js envelope")
        traces = self.browser["traces"].copy()
        traces[-1] = ""
        self.reject({"data.js": self.encode(dict(self.browser, traces=traces))}, r"data\.js\.traces")
        self.reject({"data.js": self.encode(dict(self.browser, worlds=[]))}, r"data\.js\.worlds")


if __name__ == "__main__":
    unittest.main()
