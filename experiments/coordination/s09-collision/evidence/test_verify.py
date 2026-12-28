"""Deliberately corrupt in-memory copies. Never change recorded evidence on disk."""

import copy
import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()
        cls.browser = json.loads(verify.read("data.js")[len(b"window.S09="):-2])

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
        # Target publication vs absence, wrong ownership with equal display
        # values, and a silent corruption of one saved capture.
        for column in (0, 1, 3):
            with self.subTest(field=column):
                lines = data.splitlines()
                position = next(i for i, r in enumerate(self.report["rows"])
                                if (r["mask"], r["policy"], r["profile"]) == (3, 0, 4))
                frames = lines[position].split()
                snapshot = frames[0].split(b",")
                snapshot[column] = b"-1" if column == 0 else b"2"
                frames[0] = b",".join(snapshot)
                lines[position] = b" ".join(frames)
                corrupted = b"\n".join(lines) + b"\n"
                self.assertNotEqual(data, corrupted)
                self.reject(dict.fromkeys(paths, corrupted), "traces/js.txt line")

    def test_summary(self):
        # Corrupt results and browser payload in lockstep.
        for section, key in [
            ("rows", "restore"), ("rows", "display"), ("rows", "steps"),
            ("contrasts", "collision"), ("contrasts", "values"), ("contrasts", "missed"),
            ("forecasts", "actual"),
        ]:
            with self.subTest(section=section, key=key):
                report = copy.deepcopy(self.report)
                item = report[section][-1]
                if key == "steps":
                    item[key][-1]["required"][0] += 1
                elif key == "collision":
                    item[key] = not item[key]
                elif isinstance(item[key], list):
                    item[key][-1] += 1
                else:
                    item[key] += 1
                self.reject({
                    "results.json": json.dumps(report).encode(),
                    "data.js": self.encode(dict(report, traces=self.browser["traces"])),
                }, rf"results.json\.{section}.*\.{key}")

    @staticmethod
    def encode(payload):
        return b"window.S09=" + json.dumps(payload, separators=(",", ":")).encode() + b";\n"

    def test_browser(self):
        faulty = copy.deepcopy(self.browser)
        faulty["traces"][-1] = ""
        self.reject({"data.js": self.encode(faulty)}, r"data.js\.traces")


if __name__ == "__main__":
    unittest.main()
