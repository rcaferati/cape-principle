"""Deliberately corrupt in-memory copies. Never change recorded evidence on disk."""

import copy
import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()
        cls.browser = json.loads(verify.read("data.js")[len(b"window.S10="):-2])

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
        # Alter the same field in every implementation. In particular,
        # reverse a mixed queue without changing its size or event counts.
        for column in range(7):
            with self.subTest(field=column):
                lines = data.splitlines()
                position = next(i for i, r in enumerate(self.report["rows"])
                                if (r["mask"], r["policy"], r["input"], r["f"], r["c"])
                                == (3, 4, 0, 2, 3))
                frames = lines[position].split()
                slot = next(i for i, frame in enumerate(frames)
                            if frame.split(b",")[-1] != frame.split(b",")[-1][::-1])
                fields = frames[slot].split(b",")
                if column == 6:
                    fields[column] = fields[column][::-1]
                elif column == 0:
                    fields[column] = b"-"
                else:
                    fields[column] = str(int(fields[column]) + 1).encode()
                frames[slot] = b",".join(fields)
                lines[position] = b" ".join(frames)
                corrupted = b"\n".join(lines) + b"\n"
                self.assertNotEqual(data, corrupted)
                self.reject(dict.fromkeys(paths, corrupted), "traces/js.txt line")

    def test_summary(self):
        # Corrupt results and browser payload in lockstep.
        for section, key in [
            ("rows", "cycleStart"), ("rows", "cycleEnd"), ("rows", "status"),
            ("rows", "settledAt"), ("rows", "pending"), ("rows", "firstDuplicate"),
            ("contrasts", "pending"), ("contrasts", "duplicates"),
            ("contrasts", "missed"), ("contrasts", "deliveries"),
            ("forecasts", "actual"),
        ]:
            with self.subTest(section=section, key=key):
                report = copy.deepcopy(self.report)
                if section == "rows":
                    statuses = {"settledAt": "settled", "pending": "growing",
                                "status": "unresolved"}
                    item = next(p for row in report["rows"] for p in row["prefixes"]
                                if p["status"] == statuses.get(key, "recurrent"))
                    item[key] = "recurrent" if key == "status" else item[key] + 1
                elif section == "contrasts":
                    report[section][-1][key][-1] += 1
                else:
                    report[section][-1][key] += 1
                self.reject({
                    "results.json": json.dumps(report).encode(),
                    "data.js": self.encode(dict(report, traces=self.browser["traces"])),
                }, rf"results.json\.{section}.*\.{key}")

    @staticmethod
    def encode(payload):
        return b"window.S10=" + json.dumps(payload, separators=(",", ":")).encode() + b";\n"

    def test_browser(self):
        faulty = copy.deepcopy(self.browser)
        faulty["traces"][-1] = ""
        self.reject({"data.js": self.encode(faulty)}, r"data.js\.traces")


if __name__ == "__main__":
    unittest.main()
