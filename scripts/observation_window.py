"""Enumerate X05 document transcripts and certify deferred verdicts offline."""

import argparse
from collections import defaultdict
from itertools import product
import json
from pathlib import Path

ARCHIVE = (Path(__file__).resolve().parents[1]
           / "experiments/information/x05-observation/evidence/results.json")


def check(value, expected, context):
    if value != expected:
        raise AssertionError(f"{context}: got {value!r}, expected {expected!r}")


def transcript(world, design, fee, budget):
    """One entry per call. None marks setup and write calls without evidence."""
    title, accent, *rest = world
    if design == "reads":
        calls = (None, title, accent, *rest)
    elif design == "receipt":
        calls = (None,) * fee + (None, (title, accent + sum(rest)), accent)
    else:
        raise ValueError(design)
    return calls[:budget]


def verdicts(world):
    title, accent, *rest = world
    return (title and not any((accent, *rest)), title and not accent)


def partition(signals, depth):
    cells = defaultdict(set)
    for world, history in signals.items():
        cells[history[:depth]].add(world)
    return cells.values()


def evaluate(n, fee, budget, design, count=len):
    worlds = list(product((False, True), repeat=n + 1))
    calls = {w: transcript(w, design, fee, budget) for w in worlds}
    seen = {w: tuple(x for x in row if x is not None) for w, row in calls.items()}

    # At the deadline both a unanimous pass and a unanimous fail earn credit.
    # Check the two questions separately, with the same preparation.
    certified = (set(), set())
    for cell in partition(calls, budget):
        possible = {verdicts(w) for w in cell}
        for j, success in enumerate(certified):
            if len({pair[j] for pair in possible}) == 1:
                success.update(cell)
    both = certified[0] & certified[1]
    delivery = sum(map(count, certified))
    where = (n, fee, budget, design)
    check(2 * count(both) <= delivery <= 2 * count(worlds), True, (where, "P <= A"))

    def promises(signals, last):
        # A promise concerns the eventual capacity to answer, even if
        # different worlds in the current cell will give different answers.
        previous = set()
        curve = []
        for depth in range(last + 1):
            safe = set()
            for cell in partition(signals, depth):
                if cell <= both:
                    safe.update(cell)
            check(previous <= safe <= both, True, (where, "nested promises", depth))
            curve.append(count(safe))
            previous = safe
        check(previous, both, (where, "terminal promise"))
        return curve

    by_observation = promises(seen, n + 1)
    by_call = promises(calls, budget)
    return [n, fee, budget, design, delivery, count(both), by_observation, by_call]


def verify_accent_weights():
    # Keep all eight worlds in every evidence test. Only the final tally
    # separates the coefficients of p (intact) and 1-p (changed).
    for changed in (False, True):
        def count(group):
            return sum(world[1] == changed for world in group)

        reads = evaluate(2, 1, 3, "reads", count)
        receipt = evaluate(2, 1, 3, "receipt", count)
        where = "Accent changed" if changed else "Accent intact"
        check(reads[7], [0, 0, 2, 4 if changed else 2], (where, "read promises"))
        check(receipt[7], [0, 0, 0, 3], (where, "receipt promises"))
        check((reads[4], receipt[4]), (8 if changed else 6, 7), (where, "delivery"))


def verify():
    # Reconcile the single-receipt boundary with the original X05 record.
    # No archived scores participate in the transcript enumeration.
    archive = json.loads(ARCHIVE.read_text(encoding="utf-8"))
    record = archive["methods"].index("record")
    ambiguous = {(c["n"], c["goal"]): c["ambiguous"][record] for c in archive["cases"]}
    rows = []
    for n, fee, budget in product(range(1, 9), range(5), range(1, 11)):
        reads = evaluate(n, fee, budget, "reads")
        rows.append(reads)
        if budget < fee + 2:
            continue
        receipt = evaluate(n, fee, budget, "receipt")
        rows.append(receipt)
        if budget == fee + 2:
            total = 2 ** (n + 1)
            check(ambiguous[n, "all"], 0, (n, "X05 all"))
            check(receipt[5], total - ambiguous[n, "accent"], (n, "X05 accent"))
            check(receipt[4], total + receipt[5], (n, "X05 delivery"))
        if (n, fee, budget) == (2, 1, 3):
            check(reads[4:], [14, 6, [0, 4, 6, 6], [0, 0, 4, 6]], "known read case")
            check(receipt[4:], [14, 6, [0, 6, 6, 6], [0, 0, 0, 6]], "known receipt case")
    check(len(rows), 680, "feasible schedules")
    verify_accent_weights()
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="emit raw counts for both clocks")
    args = parser.parse_args()
    rows = verify()
    if args.json:
        print(json.dumps(rows))
    else:
        print(f"X05 deferred verdicts verified on {len(rows)} feasible schedules. "
              "Each row checks both clocks against terminal evidence.")


if __name__ == "__main__":
    main()
