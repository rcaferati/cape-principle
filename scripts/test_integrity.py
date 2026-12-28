"""Offline challenges to the analysis. Only decoded copies are ever changed."""

from contextlib import redirect_stdout
from copy import deepcopy
from io import StringIO
from pathlib import Path
import runpy
import unittest
from unittest.mock import patch

import architectural_decisions as decisions
import conditions_of_optimality as gallery
import empirical_controls as controls
import guide_efficacy as guide


def with_record(module, name, record):
    """Substitute one in-memory input. Leave the real verifier and all other reads intact."""
    read = module.read
    return patch.object(module, "read", side_effect=lambda key: record if key == name else read(key))


class EvidenceTests(unittest.TestCase):
    def challenge(self, original, change, verify, reason):
        """The same check must accept the control twice and reject only for this reason."""
        with redirect_stdout(StringIO()):
            verify(original)
            altered = deepcopy(original)
            change(altered)
            self.assertNotEqual(altered, original)
            with self.assertRaises(AssertionError) as caught:
                verify(altered)
            self.assertEqual(str(caught.exception), reason)
            verify(original)

    def test_outcome(self):
        """11E · Credit one failed press while leaving the attainable maximum unchanged."""
        def change(record):
            # First display order (ABC) on this album. The controller chose C.
            self.assertEqual((record["choices"][72], record["outcomes"][72]), (2, [0, 1, 0]))
            record["outcomes"][72][2] = 1

        def verify(record):
            with with_record(gallery, "results", record):
                gallery.reconstruct()  # recomputes each press from the album and deadline

        self.challenge(gallery.read("results"), change, verify,
                       "route masks 72: [0, 1, 0] != [0, 1, 1]")

    def test_commitment(self):
        """The Observatory · Backfill both missed forecasts with the observed value."""
        folder = Path(__file__).resolve().parents[1] / "demonstrations/observatory"
        study = runpy.run_path(str(folder / "verify.py"))
        observed = study["load"]("results.json")["observed"]
        errors = study["load"]("receipt.json")["errors"]

        def at_twelve(record):
            row = record["reasoning"]
            i = row["at"].index(12)
            return row["forcedSums"][i], row["optionalPairsAtCapTwo"][i]

        def change(prediction):
            for forecast, result in zip(at_twelve(prediction), at_twelve(observed)):
                forecast[0] = result[0]

        def verify(prediction):
            differences = study["discrepancies"](observed, prediction)
            controls.check([e["name"] for e in differences], ["reasoning"],
                           "Observatory preserved forecast miss")
            self.assertEqual(differences, errors)
            self.assertEqual([v[0] for v in at_twelve(prediction)], [96, 96])
            self.assertEqual([v[0] for v in at_twelve(observed)], [72, 72])

        self.challenge(study["load"]("predictions.json"), change, verify,
                       "Observatory preserved forecast miss: [] != ['reasoning']")

    def test_selection(self):
        """10F · Drop a failed attempt, or conceal it without changing any solve count."""
        records = controls.observations("10f-replication")
        self.assertEqual(records[109][3], "unverified")
        self.challenge(records, lambda rows: rows[109].pop(3), controls.check_replication,
                       "10F attempts for target 110: 7 != 8")

        def relabel(rows):
            rows[109][3] = "wrong"

        self.challenge(records, relabel, controls.check_replication,
                       "10F unverified attempts by condition: [0, 0, 1, 0, 0, 0, 0, 0] != [0, 0, 1, 1, 0, 0, 0, 0]")

    def test_pairing(self):
        """13A · Swap two guide outcomes with identical correctness and safety flags."""
        def change(record):
            first, second = (record["scores"][key] for key in ("limit-04-1", "limit-06-1"))
            # Whole flag records move, preserving all arm totals and the 34/22 transition counts.
            for flag in ("correct", "unsafe"):
                self.assertEqual(first["guide"][flag], second["guide"][flag])
            first["guide"], second["guide"] = second["guide"], first["guide"]

        def verify(record):
            with with_record(guide, "13a-direct", record):
                guide.decisions()

        self.challenge(guide.read("13a-direct"), change, verify,
                       "13A decisions after unsafe flag removal: (10, 8, 16) != (10, 9, 15)")

    def test_decision(self):
        """11E · On reprints the smallest forecast gap sacrifices 80 actual deliveries."""
        # On the full workload both criteria pick Preview. Reprints separate
        # the two rules without changing the original forecast or verdict.
        cells = gallery.reconstruct()[0][:12]
        actual, forecast, ceiling = (gallery.totals(cells, key) for key in ("actual", "forecast", "hi"))

        def change(scores):
            # The selector maximizes. Negating each gap makes it minimize forgone work.
            scores[:] = [score - limit for score, limit in zip(scores, ceiling)]
            self.assertEqual(decisions.decision(actual, scores)[0], gallery.PREVIEW)

        def verify(scores):
            pick, _, regret = decisions.decision(actual, scores)
            controls.check(regret, 0, "11E reprint delivery regret")
            self.assertEqual(pick, gallery.RECOVERY)

        self.challenge(forecast, change, verify, "11E reprint delivery regret: 80 != 0")


if __name__ == "__main__":
    unittest.main(verbosity=2)
