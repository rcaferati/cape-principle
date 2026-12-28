"""Retrospective checks for repeated access. Run after audit.py."""
import json
from pathlib import Path


def load(name):
    return json.loads(Path(__file__).with_name(name).read_bytes())


def main():
    world = load("map.json")
    prices = world["prices"]
    cases = {case["id"]: case for case in load("results.json")["cases"]}
    groups = {}
    for brief in load("briefs.json"):
        groups.setdefault(brief["family"], []).append(brief)
    caps = [max(1 + sum(k for k, _ in b["stages"]) for b in group)
            for group in groups.values()]
    print("Family leg caps", dict(zip(groups, caps)))
    counts = []
    total_floor = 0
    for i, bound in enumerate(load("bounds.json")):
        if bound["mode"] != "repeat":
            continue
        maxima = []
        for group in groups.values():
            rows = [cases[b["id"]] for b in group]
            gains = [r["base"][0] - r["runs"][i][0] for r in rows]
            if min(gains) != 0:
                raise ValueError("The price comparison below requires zero minima")
            maxima.append(max(gains))

        # The rule buys below half the ceiling. A family with maximum h
        # strictly prefers buying below h/2 and skipping above it.
        def errors(ceilings):
            misses = 0
            for h, u in zip(maxima, ceilings):
                for p in prices:
                    buy = 2 * p < u
                    if (buy and 2 * p > h) or (not buy and 2 * p < h):
                        misses += 1
            return misses

        def common(u):
            return errors([u] * len(groups))

        by_leg = bound["byLeg"]
        row = (common(bound["upper"]), common(by_leg[max(caps) - 1]),
               errors([by_leg[n - 1] for n in caps]))
        print(bound["cache"], "maxima", maxima, "errors (frozen, common, family)", row)
        counts.append(row)

        # The better of the two shared actions at each price gives a lower
        # bound for any rule that cannot identify the family at decision time.
        conflicts = {}
        for p in prices:
            buy_errors = sum(2 * p > h for h in maxima)
            skip_errors = sum(2 * p < h for h in maxima)
            if buy_errors and skip_errors:
                conflicts[p] = min(buy_errors, skip_errors)
        floor = sum(conflicts.values())
        best, threshold = min((common(2 * t), t) for t in [*prices, max(prices) + 1])
        if best != floor:
            raise ValueError("No single threshold attained the lower bound")
        total_floor += floor
        print("  unavoidable by price", conflicts, "floor", floor, "buy below", threshold)
    print("Total errors (frozen, common, family)", tuple(map(sum, zip(*counts))))
    print("Minimum errors with shared choices in hindsight", total_floor)


if __name__ == "__main__":
    main()
