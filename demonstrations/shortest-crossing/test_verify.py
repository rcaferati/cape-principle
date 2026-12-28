"""Independent route, budget and integrity checks. Mutations remain in memory."""
import json
import unittest

import verify as v


def encode(obj):
    return (json.dumps(obj, separators=(",", ":")) + "\n").encode()


def check(**changes):
    def fetch(name):
        return changes[name] if name in changes else v.read(name)
    return v.audit(fetch)


class RouteTests(unittest.TestCase):
    def test_side_route_changes_truth_but_not_actionable_first_evidence(self):
        detour, twin = (v.snapshots(name) for name in ("detour", "twin"))
        first = detour["steps"][0]
        self.assertEqual(first, twin["steps"][0])
        self.assertTrue(v.sufficient(first, "F"))
        self.assertFalse(v.sufficient(first, "T"))
        self.assertEqual(v.job(detour, "T")["runs"][0]["verdict"], "wrong")
        self.assertEqual(v.job(twin, "T")["runs"][0]["verdict"], "unproved")

    def test_omitting_a_branch_makes_a_false_proof(self):
        world = v.snapshots("detour")
        first = world["steps"][0]
        paths, _ = v.enumerate_paths(v.graph(world["edges"]))
        seen = {"SP"}
        forged = [pair for pair in first["open"] if pair[0] != "SA"]
        self.assertTrue(v.sufficient(dict(first, open=forged), "T"))
        with self.assertRaisesRegex(ValueError, "Missing or repeated branch of SAP"):
            v.assert_cut(paths, seen, forged)
        with self.assertRaisesRegex(ValueError, "Missing or repeated branch"):
            v.assert_cut(paths, seen, first["open"] + [first["open"][0]])
        with self.assertRaisesRegex(ValueError, "Invalid bound"):
            v.assert_cut(paths, seen, [["SA", 16], ["SB", 15]])

    def test_eligibility_boundaries(self):
        late = dict(time=16, route="SP", open=[["SA", 15]])
        self.assertFalse(v.sufficient(late, "F"))
        self.assertTrue(v.sufficient(dict(late, time=15), "F"))
        self.assertTrue(v.sufficient(dict(late, open=[["SA", 16]]), "F"))
        self.assertTrue(v.sufficient(dict(late, time=15), "T"))
        self.assertFalse(v.sufficient(dict(late, route=None, time=None), "T"))
        self.assertEqual(v.snapshots("tie")["steps"][-1]["route"], "SP")

    def test_no_initial_candidate_and_illegal_paths(self):
        world = v.snapshots("link")
        self.assertIsNone(world["steps"][0]["route"])
        self.assertEqual(v.job(world, "T")["first"], 2)
        for invalid in ("SAPAP", "SP", "SBAP", "AP"):
            with self.assertRaises(ValueError):
                v.duration(invalid, v.graph(world["edges"]))

    def test_prefix_accounting_reuses_only_the_same_prefix(self):
        run = v.job(v.snapshots("weak"), "T")["runs"][-1]
        billed = [p for _, paths in run["tests"] for p in paths]
        self.assertEqual(billed, ["SA", "SB", "SAC", "SBD"])
        self.assertEqual(run["costs"][1], 4)
        self.assertEqual(run["costs"][3][3]-run["costs"][3][0], 12)
        detour = v.job(v.snapshots("detour"), "F")
        self.assertEqual(detour["runs"][-1]["tests"], [[1, []]])

    def test_travel_minutes_do_not_consume_the_work_budget(self):
        job = v.job(v.snapshots("detour"), "F")
        self.assertEqual(v.tally([job], 0, 3, 3), ([0, 0, 0, 1], 0))
        self.assertEqual(v.tally([job], 0, 3, 4), ([1, 0, 0, 0], 0))
        self.assertEqual(v.tally([job], 0, 3, 14), ([1, 0, 0, 0], 10))

class EvidenceTests(unittest.TestCase):
    def test_recorded_evidence(self):
        record, errors = check()
        self.assertEqual(record["seal"], v.LOCK["seal"])
        self.assertEqual(errors, v.decode(v.read("receipt.json"))["errors"])

    def test_reject_ambiguous_numbers_and_keys(self):
        for raw in ['{"a":1,"a":2}', '[1.0]', '[NaN]', '[Infinity]', '[1e9999]']:
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                v.decode(raw)

    def test_forecast_miss_must_be_disclosed(self):
        self.assertEqual(v.discrepancies({"a": [3]}, {"a": [4]}),
                         [dict(name="a", actual=[3], predicted=[4])])
        receipt = v.decode(v.read("receipt.json"))
        receipt["errors"].append({"name": "fabricated"})
        with self.assertRaisesRegex(ValueError, "receipt.errors"):
            check(**{"receipt.json": encode(receipt)})

    def test_modified_protocol_or_freeze(self):
        with self.assertRaisesRegex(ValueError, "Sealed input"):
            check(**{"PLAN.md": v.read("PLAN.md") + b" "})
        with self.assertRaisesRegex(ValueError, "seal"):
            check(**{"freeze.sha256": v.read("freeze.sha256") + b" "})
        lock = dict(v.LOCK, utc="2026-12-23T19:10:00.001Z")
        with self.assertRaisesRegex(ValueError, "lock.utc"):
            check(**{"lock.json": encode(lock)})

    def test_no_run_before_freeze_or_end_before_start(self):
        start = v.decode(v.read("run-start.json"))
        receipt = v.decode(v.read("receipt.json"))
        with self.assertRaisesRegex(ValueError, "precede"):
            check(**{"run-start.json": encode(dict(start, utc=v.LOCK["utc"])),
                     "receipt.json": encode(dict(receipt, started=v.LOCK["utc"]))})
        with self.assertRaisesRegex(ValueError, "precede"):
            check(**{"receipt.json": encode(dict(receipt, ended=v.LOCK["utc"]))})

    def test_unannounced_change_in_raw_bytes(self):
        with self.assertRaisesRegex(ValueError, "result digest"):
            check(**{"results.json": v.read("results.json") + b" "})

    def test_semantic_forgery_even_with_new_receipt_digest(self):
        # Fake the receipt digest alongside each altered result. The independent
        # reconstruction, rather than only a digest check, must catch each one.
        for path, replacement in [
            (("maps", 0, "steps", 0, "open"), [["SB", 15]]),
            (("maps", 0, "steps", 0, "open", 0, 1), 14),
            (("maps", 0, "steps", 0, "route"), "SAP"),
            (("maps", 0, "best"), 14),
            (("maps", 0, "edges", 0), "SP10"),
            (("jobs", 1, "first"), True),
            (("jobs", 1, "sufficient"), 1),
            (("jobs", 1, "runs", 0, "verdict"), "verified"),
            (("jobs", 1, "runs", 3, "tests", 1, 1), ["SB"]),
            (("jobs", 1, "runs", 3, "costs", 2), 0),
            (("jobs", 1, "runs", 3, "costs", 3, 1), 100),
            (("jobs", 3, "runs", 0, "answer"), "NONE"),
            (("jobs", 1, "runs", 2, "stop"), 1),
            (("queues", 0, "finish", 0), 0),
            (("queues", 16, "order"), "forward"),
            (("observed", "P2", 3, 0), 16),
            (("observed", "P6", 0), 1),
            (("queues",), []),
        ]:
            with self.subTest(path=path):
                result = v.decode(v.read("results.json"))
                slot = result
                for key in path[:-1]:
                    slot = slot[key]
                self.assertNotEqual((type(slot[path[-1]]), slot[path[-1]]),
                                    (type(replacement), replacement))
                slot[path[-1]] = replacement
                raw = encode(result)
                receipt = v.decode(v.read("receipt.json"))
                receipt["results"] = v.digest(raw)
                with self.assertRaisesRegex(ValueError, "results[.]"):
                    check(**{"results.json": raw, "receipt.json": encode(receipt)})


if __name__ == "__main__":
    unittest.main()
