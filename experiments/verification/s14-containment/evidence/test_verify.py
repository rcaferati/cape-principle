"""Tamper with in-memory copies only. No participant code or new trials."""

import json
import unittest

import verify


class TamperTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report = verify.verify()
        cls.paths = ["traces/" + lang + ".txt" for lang in verify.LANGUAGES]
        cls.lines = verify.read("cases.txt").decode().splitlines()
        cls.traces = verify.read(cls.paths[0]).decode().splitlines()

    def reject(self, changes, error):
        def load(path):
            return changes[path] if path in changes else verify.read(path)

        with self.assertRaisesRegex(verify.InvalidEvidence, error):
            verify.verify(load)

    def test_seals(self):
        for name in ("PROTOCOL.md", "predictions.json", "forecast.sha256",
                     "freeze.sha256", "freeze.lock", "grid.mjs", "replay.ts",
                     "replay.kk", "score.mjs", "verify.py", "test_verify.py"):
            with self.subTest(name=name):
                self.reject({name: verify.read(name) + b"\n"}, name)

    def test_cases(self):
        lines = self.lines.copy()
        self.reject({"cases.txt": ("\n".join(lines[:-1]) + "\n").encode()}, "cases.txt line count")
        lines[0], lines[1] = lines[1], lines[0]
        self.reject({"cases.txt": ("\n".join(lines) + "\n").encode()}, "cases.txt line 1")

    def test_language(self):
        for path in self.paths:
            with self.subTest(path=path):
                self.reject({path: verify.read(path)[:-1]}, path + " missing LF")

    def test_joint_trace_corruption(self):
        # Even if all participants and the visualization agree, each event must
        # match the independently reconstructed history.
        for case, slot, bad in (
            ("0 0 0 0 1 0 3 0", 0, "0LW1"),       # stale admission
            ("0 1 1 1 1 0 3 0", 1, "."),          # lost child
            ("1 2 0 0 0 ABab 3 0", 2, "1PW0"),    # wrong owner
            ("2 1 2 0 0 0 3 0", 7, "2GR0"),       # termination
            ("3 2 0 1 0 AB 3 0", 2, "1PR0"),      # legitimate repeated value
            ("4 1 4 1 0 1 0 7", 0, "1GR0"),       # hidden bypass
            ("4 0 0 1 0 0 0 1", 1, "1LR0"),       # floor vs guard
        ):
            with self.subTest(case=case):
                i = self.lines.index(case)
                traces = self.traces.copy()
                row = traces[i].split()
                self.assertNotEqual(row[slot], bad)
                row[slot] = bad
                traces[i] = " ".join(row)
                changes = dict.fromkeys(self.paths, ("\n".join(traces) + "\n").encode())
                changes["data.js"] = b"window.S14=" + verify.compact(
                    dict(self.report, inputs=self.lines, traces=traces)) + b";\n"
                self.reject(changes, f"traces/js.txt line {i+1}$")

    def test_joint_verdict_corruption(self):
        idx = next(i for i, t in enumerate(self.report["tables"])
                   if t["n"] == 1 and t["a"] == 0 and t["p"] == 1)
        for keys, value in (
            (("runs", 0, 0), 1),
            (("runs", 0, 1), 1),
            (("runs", 0, 9), 1),
            (("tables", idx, "labels"), "PPPP"),
            (("tables", idx, "d"), 1),
            (("tables", idx, "paths", 0), "10"),  # valid, but loses the tie break
            (("tables", -1, "start"), 0),
            (("forecasts", 0, "actual"), 1),
            (("forecasts", 0, "expected"), False),  # JSON false is distinct from zero
        ):
            with self.subTest(keys=keys):
                report = json.loads(verify.read("results.json"))
                target = report
                for key in keys[:-1]:
                    target = target[key]
                self.assertNotEqual(verify.compact(target[keys[-1]]), verify.compact(value))
                target[keys[-1]] = value
                payload = dict(report, inputs=self.lines, traces=self.traces)
                self.reject({"results.json": verify.compact(report) + b"\n",
                             "data.js": b"window.S14=" + verify.compact(payload) + b";\n"},
                            "results.json " + keys[0])

    def test_json_and_payload(self):
        raw = verify.read("results.json")
        self.reject({"results.json": raw.replace(b"{", b'{"tables":[],', 1)}, "duplicate JSON key")
        data = verify.read("data.js")
        self.reject({"data.js": data[:-1]}, "data.js payload")
        altered = data.replace(b"0LR0", b"0LW1", 1)
        self.assertNotEqual(data, altered)
        self.reject({"data.js": altered}, "data.js payload")


if __name__ == "__main__":
    unittest.main()
