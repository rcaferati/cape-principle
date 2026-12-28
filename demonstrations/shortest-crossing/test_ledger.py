"""Compare every passenger in the sealed JavaScript ledger to a Python replay."""
import subprocess
import unittest

import verify


SOURCE = """
import {readFileSync} from 'node:fs'
import {ledger} from './rail.mjs'
const {jobs, queues} = JSON.parse(readFileSync('results.json', 'utf8'))
const swap = process.argv[1] === 'swap'
if (swap) {
  const a = jobs.findIndex(j => j.id === 'twin-F')
  const b = jobs.findIndex(j => j.id === 'tie-F')
  ;[jobs[a], jobs[b]] = [jobs[b], jobs[a]]
}
for (const queue of queues) {
  if (swap && queue.order !== 'ferry') continue
  for (let budget = 0; budget <= 192; budget++)
    console.log(JSON.stringify(ledger(jobs, queue, budget)))
}
"""


def expected_ledger(passengers, rule, fee, budget):
    """Spend in order, computing each start and finish without JS thresholds."""
    remaining = budget
    elapsed = 0
    rows = []
    count = dict(verified=0, unproved=0, wrong=0, unfinished=0)
    for passenger in passengers:
        run = passenger["runs"][rule]
        edges, checks, legs, _ = run["costs"]
        cost = edges + fee * checks + legs
        spent = min(remaining, cost)
        verdict = run["verdict"] if spent == cost else "unfinished"
        rows.append(dict(id=passenger["id"], run=run, start=elapsed,
                         finish=elapsed + cost, spent=spent, verdict=verdict))
        count[verdict] += 1
        remaining -= spent
        elapsed += cost
    return dict(rows=rows, count=count, spent=budget - remaining, left=remaining)


class PassengerLedger(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        record, _ = verify.audit()
        cls.orders = dict(zip(verify.ORDERS, verify.orders(record["jobs"])))

    def compare_shifts(self, swap=False):
        # Stream one shift at a time. Only the system under test sees the swap.
        cmd = ["node", "--input-type=module", "-e", SOURCE, "swap" if swap else "original"]
        tickets = 0
        with subprocess.Popen(cmd, cwd=verify.ROOT, stdout=subprocess.PIPE) as node:
            for order, passengers in self.orders.items():
                if swap and order != "ferry":
                    continue
                for fee in verify.FEES:
                    for i, rule in enumerate(verify.RULES):
                        for budget in range(193):
                            case = f"{order}/{fee}/{rule}/{budget}"
                            actual = verify.decode(node.stdout.readline())
                            expected = expected_ledger(passengers, i, fee, budget)
                            if swap:
                                # Both passengers have identical bills and answers.
                                # The full comparison must still reject the ledger.
                                with self.assertRaisesRegex(ValueError, r"rows\[1\]\.id"):
                                    verify.equal(actual, expected, case)
                                rows = actual["rows"]
                                rows[1]["id"], rows[3]["id"] = rows[3]["id"], rows[1]["id"]
                            verify.equal(actual, expected, case)
                            tickets += len(actual["rows"])
            self.assertEqual(node.stdout.read(), b"")
            self.assertEqual(node.wait(), 0)
        return tickets

    def test_all_passengers_including_partial_and_unstarted_jobs(self):
        self.assertEqual(self.compare_shifts(), 148224)

    def test_twin_and_tie_swap_preserves_totals_but_fails_identity(self):
        self.assertEqual(self.compare_shifts(swap=True), 16 * 193 * 16)


if __name__ == "__main__":
    unittest.main()
