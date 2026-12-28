"""Printing House controls. Any altered bytes live only in memory."""
import json
import unittest

import verify as v


def encode(obj):
    return (json.dumps(obj, separators=(",", ":")) + "\n").encode()


def check(**changes):
    def fetch(name):
        return changes[name] if name in changes else v.read(name)
    return v.audit(fetch)


class GrammarTests(unittest.TestCase):
    def test_missing_values_preserve_plate_iv_only_on_named_routes(self):
        base = v.approved(6)
        target = (1897, 0, 0, 0, 1, 0, 0)
        for request in (["P", 1, [0, 1897]], ["X", 1, 1, [0, 1897]]):
            self.assertEqual(v.outcome(request, 2, base, target), ("pass", target))
        self.assertEqual(v.outcome(["R", 1, 1897], 2, base, target), ("incomplete", base))
        mistaken = ["R", 1, 1897, 0, 0, 0, 0, 0, 0]
        self.assertEqual(v.outcome(mistaken, 2, base, target),
                         ("wrong", (1897, 0, 0, 0, 0, 0, 0)))

    def test_rejected_requests_do_not_apply_even_a_valid_first_field(self):
        base, target = v.approved(6), v.correction(6, 1)
        for packet, problem in [
            (["P", 1, [0, 1897], [4, 7]], "range"),
            (["P", 1, [0, 1897], [7, 1]], "field"),
            (["P", 1, [0, 1897], [0, 1897]], "order"),
            (["X", 1, 1, [4, 0], [0, 1897]], "order"),
            (["X", 1, 0, [0, 1897]], "source"),
            (["P", 0, [0, 1897], [7, 1]], "stale"),
        ]:
            with self.subTest(packet=packet):
                self.assertEqual(v.outcome(packet, 2, base, target), (problem, base))

    def test_bad_packets_and_boolean_substitutions_are_rejected_atomically(self):
        base, target = v.approved(6), v.correction(6, 1)
        for packet, problem in [
            (None, "format"), ({"route": "P"}, "format"),
            ([], "stale"), (["P"], "stale"), (["Y", 1], "method"),
            (["P", True, [0, 1897]], "stale"), (["P", 0, None], "stale"),
            (["X", 1], "source"), (["X", 1, True, [0, 1897]], "source"),
            (["P", 1, [False, 1897]], "field"),
            (["P", 1, [0, 1897], [4, True]], "range"),
            (["R", 1, 1897, 0, 0, 0, True, 0, 0], "range"),
            (["P", 1, [0, 1897], [1]], "format"),
            (["P", 1, [0, 1897], None], "format"),
            (["P", 1, [0, 1897], [1, 0, 0]], "format"),
            (["P", 1, [4, 2], [7, 1]], "range"),
        ]:
            with self.subTest(packet=packet):
                status, final = v.outcome(packet, 2, base, target)
                self.assertEqual(status, problem)
                self.assertIs(final, base)

    def test_boolean_brief_cannot_match_numeric_border(self):
        base = v.approved(6)
        target = (1897, 0, 0, 0, True, 0, 0)
        self.assertEqual(v.outcome(["P", 1, [0, 1897]], 2, base, target)[0], "wrong")

    def test_histogram_is_over_editions_not_request_forms(self):
        # One plate with eight borders and two possible years gives sixteen states.
        self.assertEqual(v.expected_histogram(8, 1, "P"), [1, 8, 7])
        self.assertEqual(v.expected_histogram(8, 1, "X"), [1, 8, 7])
        self.assertEqual(v.expected_histogram(8, 1, "R"), [0, 0, 16])

    def test_byte_cost_can_reverse_the_value_ranking(self):
        row = next(r for r in v.sweep() if r[:2] == [6, 3])
        _, _, replace, patch, _ = row
        self.assertLess(patch["values"], replace["values"])
        self.assertGreater(patch["bytes"], replace["bytes"])

    def test_copy_tie_keeps_the_unextended_route(self):
        row = next(r for r in v.prices() if r[:5] == [6, 0, 1, 1, 0])
        self.assertEqual(row[5:], ["R", 14, 13])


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
        lock = dict(v.LOCK, utc="2026-12-23T18:55:00.001Z")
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
        # Change the observations AND recompute the receipt to defeat a hash-only audit.
        for path, replacement in [
            (("scope", 0, 3), 0),                  # boolean changed to integer
            (("scope", 2, 3), False),              # deny available exception
            (("sweep", 0, 3, "wire", 2, 0), 1),   # misdirect the year change
            (("sweep", 0, 3, "bytes"), 15),       # erase a delimiter
            (("sweep", 0, 4, "copied"), 0),       # hide executor work
            (("sweep", 20, 2, "final", 4), 0),    # lose the approved exception
            (("exhaustive", 1, 6), [0, 3, 1]),    # redistribute minima, keep total
            (("price", 0, 6), 13),                # misstate replacement price
            (("controls", 0, 1), "pass"),         # silently accept collateral change
            (("controls", 3, 2, 0), 1897),         # partially execute a stale request
            (("observed", "sweep", "targets"), 89),
            (("price",), []),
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
                receipt = dict(v.decode(v.read("receipt.json")), results=v.digest(raw))
                with self.assertRaisesRegex(ValueError, "results[.]"):
                    check(**{"results.json": raw, "receipt.json": encode(receipt)})


if __name__ == "__main__":
    unittest.main()
