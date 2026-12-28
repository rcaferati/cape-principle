"""Post-hoc S13 coverage audit for five coupled writers, outside the frozen score.

For each budget separately, minimize the number of configurations still
undecided. Count configurations equally. No prior or guess is used.
"""

from functools import cache
import json
import sys
from pathlib import Path


def adaptive(labels, width):
    # Each bit in a set denotes a possible hidden configuration.
    universe = (1 << len(labels)) - 1
    passes = sum(1 << x for x, label in enumerate(labels) if label == "P")
    queries = [sum(1 << x for x in range(len(labels)) if x & (1 << bit))
               for bit in range(width)]

    @cache
    def solve(worlds, budget):
        """Return unresolved count and number of optimal first questions."""
        if worlds & passes in (0, worlds):
            return 0, 0
        if budget == 0:
            return worlds.bit_count(), 0
        options = []
        for query in queries:
            on = worlds & query
            if on in (0, worlds):
                continue  # Already answered on this branch.
            off = worlds ^ on
            # Branches contain disjoint sets. Sum their unresolved counts.
            options.append(solve(off, budget - 1)[0] + solve(on, budget - 1)[0])
        minimum = min(options)
        return minimum, options.count(minimum)

    return [solve(universe, budget) for budget in range(width + 1)]


def fixed(labels, width):
    """A fixed subset leaves exactly its mixed answer classes unresolved."""
    groups = [[] for _ in range(width + 1)]
    for mask in range(1 << width):
        passing = {x & mask for x, v in enumerate(labels) if v == "P"}
        failing = {x & mask for x, v in enumerate(labels) if v == "F"}
        # All answer vectors of the same mask have equal-sized preimages.
        budget = mask.bit_count()
        groups[budget].append(len(passing & failing) * (1 << (width - budget)))
    return [(min(g), g.count(min(g))) for g in groups]


def main():
    archive = json.loads(Path(__file__).with_name("results.json").read_bytes())
    table, = (t for t in archive["tables"]
              if (t["n"], t["kind"], t["version"]) == (5, "C", 1))
    labels = table["labels"]
    width = 2 * table["n"]
    total = 1 << width
    assert len(labels) == len(table["paths"]) == total and set(labels) == {"P", "F"}
    optimal = adaptive(labels, width)
    static = fixed(labels, width)
    curves = {"adaptive": [total - x for x, _ in optimal], "fixed": [total - x for x, _ in static]}
    assert static[9] == (min(archive["fixed"]), archive["fixed"].count(min(archive["fixed"])))
    print(f"Post-hoc · five coupled writers · proposed rule · {total} configurations")
    print("Ties count optimal first questions for adaptive trees and optimal subsets for fixed queries.")
    print(" B | named decided | adaptive decided | fixed decided | adaptive open | first ties | subset ties")
    for b, row in enumerate(table["budgets"]):
        named = sum(len(path) > b for path in table["paths"])
        best, roots = optimal[b]
        baseline, subsets = static[b]
        assert named == row["open"] == total - row["pass"] - row["fail"]
        assert best == named, "The frozen tree did not maximize coverage"
        assert best <= min(named, baseline)
        assert (best == 0) == (b >= table["depth"])
        print(f"{b:2} | {total-named:13} | {total-best:16} | {total-baseline:13} |"
              f" {best:13} | {roots:10} | {subsets:11}")
    path = Path(__file__).with_name("coverage.js")
    body = "window.COVERAGE=" + json.dumps(curves, separators=(",", ":")) + ";\n"
    if sys.argv[1:] == ["--record"]:
        with path.open("x") as out:
            out.write(body)
    assert path.read_text() == body, "Follow-up chart differs from the audit"


if __name__ == "__main__":
    main()
