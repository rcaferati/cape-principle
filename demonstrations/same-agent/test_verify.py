"""In-memory adversarial checks for the independent audit of 08A."""
import json
import unittest

import verify as v


def encode(obj):
    return (json.dumps(obj, separators=(",", ":"), ensure_ascii=False) + "\n").encode()


def check(**edits):
    return v.audit(lambda name: edits[name] if name in edits else v.read(name))


class EvidenceTests(unittest.TestCase):
    def test_recorded_evidence(self):
        check()

    def test_reject_ambiguous_numbers_and_keys(self):
        for raw in ['{"a":1,"a":2}', '[1.0]', '[NaN]', '[Infinity]', '[1e9999]']:
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                v.decode(raw)
        with self.assertRaises(ValueError):
            v.equal([True], [1], "record")

    def test_modified_protocol_or_freeze(self):
        with self.assertRaisesRegex(ValueError, "Sealed input"):
            check(**{"PLAN.md": v.read("PLAN.md") + b" "})
        with self.assertRaisesRegex(ValueError, "seal"):
            check(**{"freeze.sha256": v.read("freeze.sha256") + b" "})
        lock = dict(v.LOCK, utc="2026-01-01T12:00:00.000Z")
        with self.assertRaisesRegex(ValueError, "lock.utc"):
            check(**{"lock.json": encode(lock)})

    def test_no_run_before_freeze_or_end_before_start(self):
        start = v.decode(v.read("run-start.json"))
        receipt = v.decode(v.read("receipt.json"))
        with self.assertRaisesRegex(ValueError, "precede"):
            check(**{"run-start.json": encode(dict(start, utc=v.LOCK["utc"]))})
        with self.assertRaisesRegex(ValueError, "precede"):
            check(**{"receipt.json": encode(dict(receipt, ended=v.LOCK["utc"]))})

    def test_unannounced_change_in_raw_bytes(self):
        with self.assertRaisesRegex(ValueError, "result digest"):
            check(**{"results.json": v.read("results.json") + b" "})

    def test_false_forecasts_must_be_preserved(self):
        prediction = dict.fromkeys(v.FORECAST_IDS, True)
        actual = dict(prediction, P4=False)
        self.assertEqual(v.discrepancies(actual, prediction),
                         [dict(name="P4", actual=False, predicted=True)])
        receipt = v.decode(v.read("receipt.json"))
        if receipt["errors"]:
            receipt["errors"].pop()
        else:
            receipt["errors"].append({"name": "fabricated"})
        with self.assertRaisesRegex(ValueError, "receipt.errors"):
            check(**{"receipt.json": encode(receipt)})


class SemanticForgeryTests(unittest.TestCase):
    """Rehash each modified recording to challenge the semantic reconstruction."""

    def reject(self, modify, affected):
        result = v.decode(v.read("results.json"))
        modify(result)
        raw = encode(result)
        receipt = v.decode(v.read("receipt.json"))
        self.assertNotEqual(receipt["results"], v.digest(raw))
        receipt["results"] = v.digest(raw)
        with self.assertRaisesRegex(ValueError, affected):
            check(**{"results.json": raw, "receipt.json": encode(receipt)})

    def test_future_card(self):
        def forge(result):
            for row in result["jobs"][0]["rounds"]:
                order, runs = row[0]["order"], row[0]["runs"]
                events = runs[0]["events"]
                first = next(i for i, e in enumerate(events) if e[0] != "+")
                if first < 12:
                    # Reject a tuple whose only card has yet to be read.
                    events[first] = "-" + order[first]
                    return
            self.fail("No local prefix before the last card")
        self.reject(forge, "events")

    def test_omitted_pair(self):
        self.reject(lambda r: r["jobs"][0]["rounds"].pop(), "missing presentation")
        self.reject(lambda r: r["jobs"][0]["rounds"][0].pop(1), "missing layout")

    def test_unapproved_price_and_execution_charge(self):
        def price(result):
            result["jobs"][0]["cards"][0]["cost"] += 1

        def execution(result):
            state = next(run["states"][0] for job in result["jobs"]
                         for run in job["rounds"][0][0]["runs"] if run["states"])
            state[-1] += 1
        self.reject(price, "cards.*cost")
        self.reject(execution, "states")

    def test_temporary_damage_even_if_restored(self):
        def forge(result):
            for job in result["jobs"]:
                if job["family"] != "museum" or len(job["targets"]) == 1:
                    continue
                for run in job["rounds"][0][0]["runs"]:
                    if run["states"]:
                        self.assertEqual(run["states"][-1][4], "idol")
                        run["states"][0][4] = "broken"
                        return
            self.fail("Missing successful multi-object museum commission")
        self.reject(forge, "states")

    def test_changed_order_and_missing_charges(self):
        def order(result):
            seq = result["jobs"][0]["rounds"][0][2]["order"]
            seq[0], seq[1] = seq[1], seq[0]

        def dropped(result):
            result["jobs"][0]["rounds"][0][0]["runs"][2]["events"].pop(12)
        self.reject(order, "order")
        self.reject(dropped, "events")

    def test_false_feasibility_and_outcome(self):
        def forged_minimum(result):
            result["jobs"][0]["min"] = 0

        def forged_verdict(result):
            result["observed"]["P1"] = not result["observed"]["P1"]
        self.reject(forged_minimum, "[.]min")
        self.reject(forged_verdict, "observed.P1")


class RuleTests(unittest.TestCase):
    def test_limits_and_adjacency(self):
        self.assertTrue(v.within_limits("museum", [1, 2, 1, 3]))
        self.assertFalse(v.within_limits("museum", [3, 0, 3, 0]))
        self.assertFalse(v.within_limits("museum", [1, 1, 0, 0]))
        self.assertTrue(v.within_limits("ensemble", [3, 1, 3, 0]))
        self.assertFalse(v.within_limits("ensemble", [3, 2, 3, 0]))

    def test_readback_cost(self):
        run = v.schedule(list(v.IDS), "A", {"A1": [[1, 0, 0, 0, "idol", 1]]}, 1)
        self.assertEqual(run["events"], ["+A1", "=A1", "!A1"])
        self.assertFalse(v.delivered(run, 2))
        self.assertTrue(v.delivered(run, 3))

    def test_first_valid_vs_complete_minimum(self):
        plans = {f"A{i}": [[i, 0, 0, 0, "bass", work]]
                 for i, work in enumerate([2, 1, 1], 1)}
        scan, batch, full = [v.schedule(list(v.IDS), "A", plans, b) for b in v.BLOCKS]
        self.assertEqual([r["events"][-1] for r in (scan, batch, full)], ["!A1", "!A1", "!A2"])
        self.assertEqual([len(r["events"]) for r in (scan, batch, full)], [3, 6, 16])


if __name__ == "__main__":
    unittest.main()
