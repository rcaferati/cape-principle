"""Retrospective magnitude controls from the 08A event logs, A4 masks and 10D flags."""

from collections import Counter
from fractions import Fraction
from itertools import product
import json
from math import comb, exp, log, sqrt
from pathlib import Path
from statistics import mean, variance

ROOT = Path(__file__).resolve().parents[1]


def check(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: {actual!r} != {expected!r}")


def read(path):
    return json.loads((ROOT / path).read_bytes())


def precision():
    """Check the proposed design before sampling. Differences lie in [-1, 1]."""
    n, repeats, delta = 100, 20, 0.10
    case_error = sampling_error = 0.025

    def radius(m):
        return sqrt(2 * log(2 * n / case_error) / m)

    def classify(x, h, threshold):
        lo, hi = max(-1, x - h), min(1, x + h)
        return lo >= threshold or hi <= -threshold, lo <= -threshold or hi >= threshold

    h = radius(repeats)
    a = sqrt(log(2 / sampling_error) / (2 * n))
    check((round(h, 6), round(a, 6)), (0.948008, 0.148021), "two radii")
    # Over the continuous domain the largest |x|-h is 1-h, the smallest |x|+h is h.
    check((1 - h < delta, h >= delta), (True, True), "no mean can resolve a case")
    outcomes = {classify(k / repeats, h, delta) for k in range(-repeats, repeats + 1)}
    check(outcomes, {(False, True)}, "all means of paired binary outcomes")
    low, high = outcomes.pop()
    check((max(0, low - a), min(1, high + a)), (0, 1), "uninformative prevalence")
    check((round(1 - a, 6), round(a, 6)), (0.851979, 0.148021), "sampling limits")

    # Cross-check the clipped intervals at all signed cutoffs with exact arithmetic.
    grid = [Fraction(i, 10) for i in range(-10, 11)]
    for x, r, d in product(grid, grid[10:], grid[11:]):
        inside = [abs(y) >= d for y in grid if abs(y - x) <= r]
        check(classify(x, r, d), (all(inside), any(inside)), "inclusive boundaries")

    # Search in repeat counts. Check the two sides independently by inverting the bound.
    perfect = next(m for m in range(1, 2001) if classify(1, radius(m), delta)[0])
    zero = next(m for m in range(1, 2001) if not classify(0, radius(m), delta)[1])
    check((perfect, zero), (23, 1798), "first informative counts")
    for m in (perfect - 1, perfect, zero - 1, zero):
        for x in (-1, 0, 1):
            definite, possible = classify(x, radius(m), delta)
            check(definite, abs(x) >= delta and 2 * n * exp(-m * (abs(x) - delta)**2 / 2) <= case_error,
                  "definite effect")
            check(not possible, abs(x) < delta and 2 * n * exp(-m * (delta - abs(x))**2 / 2) < case_error,
                  "effect excluded")
    print(f"100 cases x 20 pairs: h={h:.6f}, a={a:.6f}, prevalence [0, 1]. "
          f"First informative counts for extreme and zero means: {perfect}, {zero}.")


def identification():
    """Count score sequences directly, independently of the untouched-switch proof."""
    settings = 2**20
    laws = []
    rates = []
    for parity, expected in enumerate((431910, 616666)):
        weights = {k: comb(21, k) for k in range(parity, 22, 2)}
        check(sum(weights.values()), settings, "population size")
        large = sum(w for k, w in weights.items() if Fraction(k, 105) >= Fraction(1, 10))
        check(large, expected, "cases with an effect of at least ten points")
        rates.append(f"{large/settings:.2%}")
        check(large * 2 >= settings, bool(parity), "prevalence at least half")

        # Given k, every ordered path with s successes has the same probability.
        # Count its numerator over the common denominator 2**20 * 105**m.
        paths = {}
        for m in range(1, 22):
            paths[m] = [sum(w * k**s * (105 - k)**(m - s) for k, w in weights.items())
                        for s in range(m + 1)]
            check(sum(comb(m, s) * count for s, count in enumerate(paths[m])),
                  settings * 105**m, "total mass of ordered paths")
        laws.append(paths)
    even, odd = laws
    for m in range(1, 21):
        check(even[m], odd[m], f"identical score laws at {m} repeats")
    check(odd[21][-1] > even[21][-1], True, "21 successes distinguish this pair")
    check(rates, ["41.19%", "58.81%"], "reported prevalence")
    print(f"Identical score laws through 20 repeats. Large effects in {rates[0]} vs {rates[1]} of cases.")


def check_starting_rows(jobs, families):
    """Compare the two first draws in the 08A specification with the saved rows."""
    objects = "ABCD"
    offsets = Counter()
    for job in jobs:
        if len(job["targets"]) != 3:
            continue
        family = families.index(job["family"])
        seed = 831079 + 1000 * family + 7919 * (int(job["id"][1:]) - 1)
        # The first shuffle swap fixes the fourth object in each list.
        omitted, last = [(1664525 * s + 1013904223) % (2**32) // (2**30)
                         for s in (seed, seed + 70000)]
        check(set(objects) - set(job["targets"]), {objects[omitted]}, "08A omitted object")
        rows = []
        for interleaved, grouped, _ in job["rounds"]:
            order = [card[0] for card in interleaved["order"][:4]]
            check(order, [card[0] for card in grouped["order"][::3]], "08A paired rows")
            rows.append(order[-1])
        check(rows[0], objects[last], "08A last starting row")
        check(Counter(rows), dict.fromkeys(objects, 3), "08A rotated last rows")
        offsets[(last - omitted) % 4] += 1
    check(offsets, {0: 22, 1: 26}, "08A initial row relative to omitted object")


def scan():
    """Scan ignores the allowance. Reprice its recorded prefix through commitment."""
    jobs = read("demonstrations/same-agent/results.json")["jobs"]
    families = ("museum", "ensemble", "atlas")
    check(Counter(j["family"] for j in jobs), dict.fromkeys(families, 24), "08A jobs")
    check(len({j["id"] for j in jobs}), 72, "distinct job IDs")
    check_starting_rows(jobs, families)

    def delivered(layout, cap, extra):
        run = layout["runs"][0]  # Scan, excluding Batch and Full
        events = [e[0] for e in run["events"]]
        check(set(events) <= set("+-=!"), True, "event alphabet")
        check(events.count("!"), int(bool(run["states"])), "verified commit")
        if not run["states"]:
            return False
        check(events[-2:], ["=", "!"], "passing test and final commit")
        return len(events) + sum(e in extra for e in events) <= cap

    # The two test markers price failed and successful tests identically.
    for cap, extra, expected in [
        (8, "", (31, 42, 51)), (8, "-=", (24, 31, 46)), (8, "!", (20, 28, 40)),
        (8, "+", (9, 10, 16)), (40, "", (0, 0, 0)),
    ]:
        pairs, gains, sizes, per_job = Counter(), Counter(), Counter(), Counter()
        for job in jobs:
            check(len(job["rounds"]), 12, "matched presentations")
            net = 0
            for interleaved, grouped, _ in job["rounds"]:
                a, b = delivered(interleaved, cap, extra), delivered(grouped, cap, extra)
                pairs[a, b] += 1
                net += a - b
            gains[job["family"]] += net
            sizes[len(job["targets"])] += net
            per_job[net] += 1
        nets = tuple(gains[f] for f in families)
        check(nets, expected, f"08A net by family, {cap}, {extra}")
        if cap == 8 and not extra:
            check(pairs, {(1, 1): 39, (1, 0): 150, (0, 1): 26, (0, 0): 649}, "08A paired")
            check(sizes, {1: 0, 3: 124}, "net by target count")
            check(per_job, {0: 41, 1: 7, 2: 1, 3: 3, 4: 9, 5: 5, 6: 3, 9: 3}, "net per job")
            print(f"08A Scan at 8: {pairs[1,0]} interleaved only, {pairs[0,1]} grouped only. "
                  f"Across 12 presentations each, {72-per_job[0]} jobs gain, {per_job[0]} tie, none lose.")
        elif cap == 40:
            check(pairs, {(1, 1): 552, (0, 0): 312}, "40-unit plateau")
            print(f"08A Scan at 40: both orders deliver the same {pairs[1,1]} of 864.")
        label = {"": "recorded", "-=": "double test", "!": "double commit", "+": "double read"}[extra]
        passed = sum(10 * n >= 288 for n in nets)
        print(f"08A Scan {cap:2} {label:13} interleaved minus grouped {nets} / 288, "
              f"{passed}/3 families at least 10 pp")


def features():
    """Compare all directed 0→1 edits with the eight-arm range on each scripted panel."""
    panels = read("experiments/counterexamples/a4-combined/evidence/results.json")["panels"]
    scripted = [p for p in panels if p["agent"] != "optimal"]
    expected = product(("export", "print"), ("sprint", "dispatch"), (5, 7, 8))
    check(Counter((p["family"], p["agent"], p["budget"]) for p in scripted),
          Counter(expected), "A4 scripted panels")
    edges = {4: {}, 1: {}}
    for panel_id, panel in enumerate(scripted):
        masks = bytes.fromhex(panel["masks"])
        check(len(masks), 648, "jobs per panel")
        # The format alternates every six jobs, after three shifts × two batch states.
        by_format = [[sum((m >> arm) & 1 for i, m in enumerate(masks) if i // 6 % 2 == fmt)
                      for arm in range(8)] for fmt in (0, 1)]
        for weight, changes in edges.items():
            wins = [weight * x + y for x, y in zip(*by_format)]
            if weight == 4:
                check(wins, [r["wins"] for r in panel["ledger"]], "weighted mask totals")
            denominator = 324 * (weight + 1)
            check(20 * (max(wins) - min(wins)) >= denominator, True, "range at least 5 pp")
            for arm, bit in product(range(8), (1, 2, 4)):
                if not (arm & bit):
                    changes[panel_id, arm, bit] = wins[arm | bit] - wins[arm]

    for weight, expected in [(4, (56, 42, 46, 86, 60)), (1, (77, 21, 46, 83, 60))]:
        d = edges[weight].values()
        denominator = 324 * (weight + 1)
        counts = (sum(x > 0 for x in d), sum(x < 0 for x in d), sum(x == 0 for x in d),
                  sum(abs(x) * 20 >= denominator for x in d), sum(abs(x) * 10 >= denominator for x in d))
        check(counts, expected, "A4 signed and absolute effects")
        print(f"A4 {weight}:1 plain to extended, 12/12 ranges ≥5 pp. "
              f"Help, harm, tie, |effect| ≥5 and ≥10 pp: {counts} / {len(d)}")
    shifts = Counter()
    for key, before in edges[4].items():
        after = edges[1][key]
        old, new = (before > 0) - (before < 0), (after > 0) - (after < 0)
        if old != new:
            shifts[key[2], old, new] += 1
    check(shifts, {(4, -1, 1): 19, (4, -1, 0): 2, (4, 0, 1): 2}, "A4 sign changes")
    print("A4 transformation only: 19 harms become gains, 2 harms become ties, 2 ties become gains.")


def paired():
    """Use paired targets as the sampling units. Renormalize weights within each subgroup."""
    records = read("experiments/agents/10d-realization-gap/evidence/observations.json")
    groups = {h["group"]: h for h in records}
    layout = {"either": (6603, 40), "moveOnly": (17950, 70), "swapOnly": (2477, 20),
              "mixed": (11680, 60), "out": (1610, 10)}
    check(len(records), 5, "10D strata")
    check({g: (h["population"], len(h["targets"])) for g, h in groups.items()}, layout, "10D panel")
    scores = {}
    for g, h in groups.items():
        rows = h["targets"]
        check(all(len(r) == 6 and set(r) <= {0, 1} for r in rows), True, "10D outcome flags")
        scores[g] = [(Fraction(m1 + m2, 2), Fraction(c1 + c2, 2)) for _, _, m1, m2, c1, c2 in rows]
    old, new = ("either", "moveOnly"), ("swapOnly", "mixed")
    for name, strata, exact, bounds in [
        ("full", tuple(layout), Fraction(325537, 2419200), (8.93, 17.99)),
        ("previously reachable", old, Fraction(-29297, 982120), (-8.67, 2.71)),
        ("newly reachable", new, Fraction(147793, 339768), (35.19, 51.81)),
    ]:
        population = sum(groups[g]["population"] for g in strata)
        change = var = 0
        for g in strata:
            w = Fraction(groups[g]["population"], population)
            diffs = [c - m for m, c in scores[g]]
            change += w * mean(diffs)
            var += w**2 * variance(diffs) / len(diffs)
        check(change, exact, f"10D {name} paired change")
        interval = tuple(round(100 * (float(change) + z * sqrt(var)), 2) for z in (-1.96, 1.96))
        check(interval, bounds, f"10D {name} normal interval")
        print(f"10D {name}: {100*float(change):+.2f} pp, 95% normal interval {interval}")

    # Ratio of population means, using the published stratum token means only.
    for i, menu, expected in [(0, "Move", (52.38, 538.669, 0.972)),
                              (1, "Combined", (65.83, 904.419, 0.728))]:
        delivery = sum(h["population"] * mean(r[i] for r in scores[g])
                       for g, h in groups.items()) / 40320
        tokens = sum(h["population"] * h["reasoningMeans"][i + 1] for h in records) / 40320
        rate = 1000 * float(delivery) / tokens
        check((round(100 * float(delivery), 2), round(tokens, 3), round(rate, 3)), expected, menu)
        print(f"10D {menu}: {100*float(delivery):.2f}% delivery, {tokens:.3f} mean reported "
              f"reasoning tokens, {rate:.3f} deliveries per thousand")


if __name__ == "__main__":
    precision()
    identification()
    scan()
    features()
    paired()
