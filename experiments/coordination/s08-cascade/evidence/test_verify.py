"""Deliberately corrupt in-memory copies. Never change recorded evidence on disk."""

import copy
import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()
        cls.browser = json.loads(verify.read("data.js")[len(b"window.S08="):-2])

    def reject(self, replacements, reason):
        def read(path):
            return replacements[path] if path in replacements else verify.read(path)

        with self.assertRaisesRegex(verify.InvalidEvidence, reason):
            verify.verify(read)

    def test_seals(self):
        for path in ("predictions.json", "forecast.sha256", "verify.py", "freeze.sha256"):
            with self.subTest(path=path):
                self.reject({path: verify.read(path) + b"\n"}, path)

    def test_grid(self):
        lines = verify.read("cases.txt").splitlines(keepends=True)
        lines[0], lines[1] = lines[1], lines[0]
        self.reject({"cases.txt": b"".join(lines)}, "cases.txt line 1")

    def test_histories(self):
        paths = [f"traces/{lang}.txt" for lang in ("js", "ts", "kk")]
        data = verify.read(paths[0])
        for path in paths:
            with self.subTest(path=path):
                self.reject({path: data[:-1]}, path)
        # A common implementation error shared by all three languages.
        for event, damage in [(b"0,-1,0,1", b"0,-1,0,0"), (b"1,0,1,1", b"1,-1,1,1")]:
            self.assertIn(event, data)
            corrupted = data.replace(event, damage, 1)
            self.reject(dict.fromkeys(paths, corrupted), "traces/js.txt line")

    def test_summary(self):
        # Even agreement between results.json and the interactive page is insufficient.
        for section, key in [
            ("rows", "after"), ("rows", "addedMisses"), ("rows", "prevented"),
            ("contrasts", "forbidden"), ("contrasts", "missed"), ("forecasts", "actual"),
        ]:
            with self.subTest(section=section, key=key):
                report = copy.deepcopy(self.report)
                item = report[section][-1]
                if section == "contrasts":
                    item[key][0 if key == "forbidden" else -1] += 1
                else:
                    item[key] += 1
                self.reject({
                    "results.json": json.dumps(report).encode(),
                    "data.js": self.encode(dict(report, traces=self.browser["traces"])),
                }, rf"results.json\.{section}.*\.{key}")

    @staticmethod
    def encode(payload):
        return b"window.S08=" + json.dumps(payload, separators=(",", ":")).encode() + b";\n"

    def test_browser(self):
        faulty = copy.deepcopy(self.browser)
        faulty["traces"][-1] = ""
        self.reject({"data.js": self.encode(faulty)}, r"data.js\.traces")


if __name__ == "__main__":
    unittest.main()
