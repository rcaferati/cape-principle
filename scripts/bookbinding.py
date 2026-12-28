"""A4 × 11C. Reconstruct Sprint's paired outcomes from the two printed protocols."""

from collections import Counter
from itertools import permutations, product
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "experiments"
A4 = ROOT / "counterexamples/a4-combined/evidence"
C11 = ROOT / "prediction/11c-interface/evidence"
BRIEFS = list(product((1, 2, 3), range(3), permutations("SVX"), (False, True)))
DISTURBANCES = list(product(range(3), range(2)))  # shift, clear/disrupted
WEIGHTS = [1 if extended else 4 for _, _, _, extended in BRIEFS]


def check(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: {actual!r} != {expected!r}")


def table(folder, heading):
    text = (folder / "FREEZE.md").read_text(encoding="utf-8").split(heading, 1)[1]
    rows = [line.split("|")[1:-1] for line in text.splitlines()
            if line.startswith(("| Stage ", "| Settle "))][:4]
    check([row[0].strip() for row in rows], ["Stage", "Settle 1", "Settle 2", "Settle 3"], heading)
    cells = [dict(zip(product("SVX", range(2)), map(str.strip, row[1:]), strict=True))
             for row in rows]
    for row in cells:
        for plates in row.values():
            check(sorted(plates), list("123456"), heading)
    return cells


def repair_cost(plates):
    """Execute adjacent exchanges until the proof is in order."""
    draft = list(plates)
    steps = 0
    while draft != list("123456"):
        i = next(i for i in range(5) if draft[i] > draft[i+1])
        draft[i], draft[i+1] = draft[i+1], draft[i]
        steps += 1
    return steps


def sprint(table, brief, shift, batch, conditional, price):
    profile, target, order, extended = brief
    choices = [r for r in order if r != "X" or extended or not conditional]

    def visible_score(route):
        aligned = sum(a == b for a, b in zip(table[0][route, batch], "123456"))
        return aligned + ((route == "X") == extended)

    # Python max retains the first tied route. The shift is hidden during selection.
    route = max(choices, key=visible_score)
    check(extended and route != "X", False, "incompatible choice")
    repairs = repair_cost(table[profile][route, batch])
    conversion = price if route == "X" and not extended else 0
    stale = target != (target + shift) % 3
    needed = 2 + repairs + conversion + 2 + 2 * stale
    return route, repairs, needed, int(needed <= 7)


def check_filter(panels):
    """Check the conditional selection against all A4 panels using recorded flags."""
    check(len(panels), 18, "A4 panels")
    for family, agent, budget in product(("print", "export"), ("sprint", "dispatch", "optimal"), (5, 7, 8)):
        masks = panels[family, agent, budget]
        check(len(masks), 648, "A4 paired jobs")
        changes = Counter()
        for i, mask in enumerate(masks):
            extended = BRIEFS[i // 6][3]
            old = (mask >> 7) & 1
            conditional = (mask >> (7 if extended else 3)) & 1
            changes[conditional - old] += 1
        gains = {"print": (54, 162, 144), "export": (27, 90, 90)}
        expected = gains[family][(5, 7, 8).index(budget)] if agent == "sprint" else 0
        check((changes[1], changes[-1]), (expected, 0), (family, agent, budget))


def verify():
    book = table(A4, "**Bookbinding.**")
    check(book, table(C11, "## Bookbinding"), "matching plate tables")
    observed = json.loads((A4 / "results.json").read_bytes())["panels"]
    check(len(observed), 18, "A4 record count")
    panels = {(p["family"], p["agent"], p["budget"]): bytes.fromhex(p["masks"]) for p in observed}
    check_filter(panels)
    flags = panels["print", "sprint", 7]
    experiment = json.loads((C11 / "results.json").read_bytes())
    prices = {p["price"]: p["rows"] for p in experiment["panels"] if p["family"] == "book"}
    check([len(prices[c]) for c in (2, 0)], [648, 648], "matched 11C jobs")
    runs = {}
    for name, filtered, price in (("expanded", False, 2), ("conditional", True, 2), ("bundled", False, 0)):
        rows = []
        for j, brief in enumerate(BRIEFS):
            profile, _, _, extended = brief
            outcomes = []
            for k, (shift, batch) in enumerate(DISTURBANCES):
                i = 6 * j + k
                result = sprint(book, brief, shift, batch, filtered, price)
                if price == 2:
                    arm = 3 if filtered and not extended else 7
                    check(result[-1], (flags[i] >> arm) & 1, ("A4", i, arm))
                if not filtered:
                    record = dict(zip(experiment["columns"], prices[price][i], strict=True))
                    check(result, tuple(record[key] for key in ("route", "repairs", "required", "success")),
                          ("11C", i, price))
                # One admissible rule with a private lookup, without consulting Sprint.
                route = "X" if extended else "S"
                check(4 + repair_cost(book[profile][route, batch]) <= 7, True, ("lookup", i))
                outcomes.append(result[-1])
            rows.append(outcomes)
        runs[name] = rows

    def delivery(rows):
        return sum(w * sum(row) for w, row in zip(WEIGHTS, rows))

    def coverage(rows, threshold, weights):
        return sum(w for w, row in zip(weights, rows) if sum(row) >= threshold)

    check((len(BRIEFS), sum(WEIGHTS)), (108, 270), "brief totals")
    check([delivery(rows) for rows in runs.values()], [432, 1080, 1080], "weighted deliveries")
    for name, rows in runs.items():
        assured = {j for j, row in enumerate(rows) if all(row)}
        expected = {j for j, (profile, _, _, extended) in enumerate(BRIEFS)
                    if profile == 2 and (extended or name == "bundled")}
        check(assured, expected, (name, "assured brief identities"))
    check(coverage(runs["expanded"], 6, WEIGHTS), 18, "expanded baseline")
    a, b = runs["conditional"], runs["bundled"]
    for rows, raw, weighted in ((a, 18, (270, 252, 18)), (b, 36, (270, 180, 90))):
        check(coverage(rows, 6, [1] * 108), raw, "unweighted assurance")
        check([coverage(rows, n, WEIGHTS) for n in range(1, 7)],
              [v for v in weighted for _ in range(2)], "reliability thresholds")
        check([sum(w * x for w, x in zip(WEIGHTS, column)) for column in zip(*rows)],
              [270, 270, 90, 180, 90, 180], "weighted disturbance totals")

    pairs = Counter((x, y) for left, right in zip(a, b) for x, y in zip(left, right))
    check(pairs, {(1, 1): 396, (0, 0): 180, (1, 0): 36, (0, 1): 36}, "paired jobs")
    for (profile, _, _, extended), left, right in zip(BRIEFS, a, b):
        for (shift, batch), x, y in zip(DISTURBANCES, left, right):
            difference = (1, -1, 0)[profile-1] if shift and not batch and not extended else 0
            check(x - y, difference, "identity of switched jobs")
    print("A4 × 11C conditional and bundled: each 1080/1620. Exclusive wins 36 each. "
          "Assured briefs 18 vs 36 of 108, weighted 18 vs 90 of 270.")


if __name__ == "__main__":
    verify()
