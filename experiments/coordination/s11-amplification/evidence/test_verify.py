"""Corrupt in-memory copies only. In particular, three agreeing traces can be wrong."""

import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()
        cls.browser = json.loads(verify.read("data.js")[len(b"window.S11="):-2])

    def reject(self, replacements, message):
        def load(path):
            return replacements[path] if path in replacements else verify.read(path)

        with self.assertRaisesRegex(verify.InvalidEvidence, message):
            verify.verify(load)

    @staticmethod
    def encode(payload):
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode()
        return b"window.S11=" + body + b";\n"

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
        # Cover mask priority, cut, receipt, write and the destination itself.
        # Include a same-count store permutation and the cut-sensitive Last receipt rule.
        rows = verify.read(paths[0]).splitlines()
        cases = verify.read("cases.txt").splitlines()
        for case, change in [
            (b"2 1 BBAA 2 1 1", lambda r: r.replace(b"D", b"C", 1)),
            (b"2 1 BBAA 2 2 3", lambda r: r.replace(b"C", b"W", 1)),
            (b"2 1 BBAA 2 2 3", lambda r: r.replace(b"R", b"W", 1)),
            (b"2 2 AABB 0 2 3", lambda r: r.replace(b"W", b"R", 1)),
            (b"2 2 AABB 0 0 3", lambda r: b" ".join(r.split()[::-1])),
        ]:
            with self.subTest(case=case, change=change):
                i = cases.index(case)
                faulty = rows.copy()
                faulty[i] = change(rows[i])
                self.assertNotEqual(faulty[i], rows[i])
                bad = b"\n".join(faulty) + b"\n"
                self.reject(dict.fromkeys(paths, bad), f"traces/js.txt line {i + 1}$")

    def test_summary_and_browser_agree_but_wrong(self):
        for section, field, index in [
            ("groups", "duplicates", 3), ("groups", "missed", 2),
            ("groups", "writes", 1), ("groups", "firsts", 3),
            ("groups", "duplicates", 4), ("groups", "missed", 4),
            ("groups", "writes", 4), ("forecasts", "actual", None),
            ("forecasts", "expected", None),
        ]:
            with self.subTest(section=section, field=field, index=index):
                records = self.report[section].copy()
                row = records[0].copy()
                if index is None:
                    row[field] += 1
                else:
                    row[field] = row[field].copy()
                    row[field][index] += 1
                records[0] = row
                report = {**self.report, section: records}
                self.reject({
                    "results.json": json.dumps(report).encode() + b"\n",
                    "data.js": self.encode(dict(report, traces=self.browser["traces"])),
                }, rf"results\.json\.{section}\[0\]\.{field}")

    def test_json_shape(self):
        raw = verify.read("results.json")
        self.reject({"results.json": raw.replace(b"{", b'{"groups":[],', 1)}, "duplicate JSON key")
        groups = self.report["groups"].copy()
        groups[0] = dict(groups[0], n=True)
        bad = json.dumps(dict(self.report, groups=groups)).encode() + b"\n"
        self.reject({"results.json": bad}, r"groups\[0\]\.n type")

    def test_browser(self):
        self.reject({"data.js": verify.read("data.js")[:-1]}, "data.js envelope")
        traces = self.browser["traces"].copy()
        traces[-1] = ""
        self.reject({"data.js": self.encode(dict(self.browser, traces=traces))}, r"data\.js\.traces")
        self.reject({"data.js": self.encode(dict(self.browser, groups=[]))}, r"data\.js\.groups")


if __name__ == "__main__":
    unittest.main()
