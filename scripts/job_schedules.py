"""Exact 08A schedule sensitivity. No simulation, external dependencies or worker imports."""

from collections import Counter, defaultdict
from fractions import Fraction
from functools import lru_cache
from itertools import permutations, product
import json
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "demonstrations/same-agent/results.json"
FAMILIES = ("museum", "ensemble", "atlas")
SCHEDULES = 2592
CAPS = (8, 24)


def check(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: {actual!r} != {expected!r}")


def passing_plans(job):
    """Write one digit per target, in target order. Check each successive prefix."""
    choices = defaultdict(list)
    for c in job["cards"]:
        t = c["target"]
        if (c["permit"] and not c["damage"] and c["requires"] == 0
                and str(c["value"]) in job["accept"].get(t, "")):
            choices[t].append(c)
    plans = set()
    for cards in product(*(choices[t] for t in job["targets"])):
        state = {}
        price = 0
        for c in cards:
            obj, value = c["target"], c["value"]
            price += c["cost"]
            if price > 4:
                break
            if job["family"] == "museum":
                if list(state.values()).count(value) + (value == 3) >= 2:
                    break
                if state.get(chr(ord(obj) - 1)) == value:
                    break
            state[obj] = value
            if job["family"] == "ensemble" and sum(state.values()) > 7:
                break
        else:
            plans.add(tuple(state.values()))
    return plans


def attempts(targets, order):
    """Continue Scan past any successes to obtain the cost of each possible first pass."""
    seen = {t: [] for t in targets}
    work = 0
    for t, digit in order:
        work += 1
        if t not in seen:
            continue
        d = int(digit)
        seen[t].append(d)
        seen[t].sort()
        for plan in product(*([d] if s == t else seen[s] for s in targets)):
            work += 1  # Charge even a provably invalid plan.
            yield plan, work + 1  # Include final commitment only in the quoted cost.


def verify_frozen(jobs, plans):
    totals = {b: Counter() for b in (*CAPS, 40)}
    traces = 0
    family_net = Counter()
    single = 0
    for job, valid in zip(jobs, plans):
        check(job["targets"], "".join(sorted(set(job["targets"]))), "canonical targets")
        check(len(job["rounds"]), 12, "rotations")
        recorded = Counter()
        for rounds in job["rounds"]:
            check(len(rounds), 3, "layouts")
            for arm, record in enumerate(rounds):
                trace = record["runs"][0]["events"]
                time = next((cost for plan, cost in attempts(job["targets"], record["order"])
                             if plan in valid), None)
                check(time, len(trace) if trace[-1].startswith("!") else None, job["id"])
                for budget, counts in totals.items():
                    counts[arm] += int(time is not None and time <= budget)
                recorded[arm] += int(time is not None and time <= 8)
                traces += 1
        family_net[job["family"]] += recorded[0] - recorded[1]
        if len(job["targets"]) == 1 and valid:
            check((len(valid), recorded[0], recorded[1]), (1, 5, 5), "single object")
            single += 1
        if len(job["targets"]) == 3:
            check(recorded[1], 0, "third object arrives too late")
    check(single, 13, "feasible one-object jobs")
    check(family_net, dict(zip(FAMILIES, (31, 42, 51))), "eight-unit family gains")
    check(traces, 2592, "recorded Scan traces")
    check([(c[0], c[1]) for c in totals.values()], [(189, 65), (483, 487), (552, 552)],
          "recorded deliveries I, G")


def matrices():
    """One representative from each set of twelve rotations."""
    variants = list(permutations("123"))
    for tail in permutations("BCD"):
        for digits in product([v for v in variants if v[0] == "1"], variants, variants, variants):
            yield tuple(tuple(t + d for d in row) for t, row in zip(("A", *tail), digits))


def layouts(matrix):
    for row, col in product(range(4), range(3)):
        rows = matrix[row:] + matrix[:row]
        rotated = [r[col:] + r[:col] for r in rows]
        yield tuple(c for column in zip(*rotated) for c in column), sum(rotated, ())


def panels(jobs, plans):
    """Score all jobs on each common schedule, retaining job-level differences."""
    by_target = defaultdict(list)
    for i, (job, valid) in enumerate(zip(jobs, plans)):
        if valid:
            by_target[job["targets"]].append((i, valid))

    @lru_cache(maxsize=None)
    def windows(targets, order):
        possible = [set(), set()]
        for plan, cost in attempts(targets, order):
            if cost > 24:
                break
            if cost <= 8:
                possible[0].add(plan)
            possible[1].add(plan)
        return possible

    covered = set()
    for matrix in matrices():
        net = [[0] * len(jobs) for _ in CAPS]
        for pair in layouts(matrix):
            covered.add(pair[1])  # A grouped order uniquely identifies the rotated matrix.
            for targets, group in by_target.items():
                # A non-target card costs one read regardless of its identity.
                left, right = (windows(targets, tuple(c if c[0] in targets else "--" for c in order))
                               for order in pair)
                for row, a, b in zip(net, left, right):
                    for i, valid in group:
                        row[i] += valid.isdisjoint(b) - valid.isdisjoint(a)
        yield net
    check(len(covered), 24 * 6**4, "distinct starting matrices")


def combine(histograms):
    """Integer coefficients for sums of independent draws."""
    counts = Counter({0: 1})
    for h in histograms:
        updated = Counter()
        for k, v in counts.items():
            for d, frequency in h.items():
                updated[k + d] += v * frequency
        counts = updated
    return counts


def probability(counts, predicate):
    return Fraction(sum(n for k, n in counts.items() if predicate(k)), sum(counts.values()))


def clears(net):
    return 10 * abs(net) >= 288


def millionths_percent(p):
    return round(p * 100_000_000)


def report(jobs, nets, cap):
    shared, independent, quals = [], [], []
    expected_means = {8: (263, 406, 448), 24: (-39, -110, 62)}  # Divisors 9 and 18
    expected_chances = {8: (54418119, 99995118, 100000000), 24: (0, 0, 0)}
    for i, family in enumerate(FAMILIES):
        indices = [k for k, j in enumerate(jobs) if j["family"] == family]
        counts = combine(Counter(row[k] for row in nets) for k in indices)
        shared_net = [sum(row[k] for k in indices) for row in nets]
        check(sum(counts.values()), SCHEDULES**24, family)
        mean = Fraction(sum(shared_net), SCHEDULES)
        check(Fraction(sum(k * n for k, n in counts.items()), SCHEDULES**24),
              mean, "shared and independent mean")
        check(mean, Fraction(expected_means[cap][i], 9 if cap == 8 else 18), family)
        if cap == 24:
            check(any(map(clears, counts)), False, "24 units, maximum family effect")
        elif family == "atlas":
            check(min(counts), 36, "minimum atlas lead")
        hits = sum(n for k, n in counts.items() if clears(k))
        chance = Fraction(hits, SCHEDULES**24)
        check(millionths_percent(chance), expected_chances[cap][i], "ten points")
        print(f"08A at {cap}, {family}: I-G {float(100*mean/288):+.4f} pp, "
              f"chance of clearing ten points {float(100*chance):.6f}%")
        quals.append({1: hits, 0: SCHEDULES**24 - hits})
        shared.append(shared_net)
        independent.append(counts)

    # A shared draw uses the same column in all three families.
    fixed = Counter(sum(map(clears, t)) for t in zip(*shared))
    check(fixed, {3: 1386, 2: 1194, 1: 12} if cap == 8 else {0: SCHEDULES}, "shared")
    # Under independent draws the family events factor. Keep counts integral.
    qualifying = combine(quals)
    check(sum(qualifying.values()), SCHEDULES**72, "family combinations")
    two = probability(qualifying, lambda k: k >= 2)
    three = probability(qualifying, lambda k: k == 3)
    check((millionths_percent(two), millionths_percent(three)),
          (99997775, 54415462) if cap == 8 else (0, 0), "two vs three families")
    total = combine(independent)
    check(sum(total.values()), SCHEDULES**72, "independent schedules")
    check((min(total), max(total)), (62, 211) if cap == 8 else (-40, 32), "pooled range")
    mean = Fraction(sum(k * n for k, n in total.items()), SCHEDULES**72)
    check(mean, Fraction(1117, 9) if cap == 8 else Fraction(-29, 6), "pooled mean")
    sign = [probability(total, f) for f in (lambda d: d > 0, lambda d: d == 0, lambda d: d < 0)]
    check(tuple(map(millionths_percent, sign)),
          (100000000, 0, 0) if cap == 8 else (11485896, 4911979, 83602125), "winner")
    print(f"08A at {cap}, independent: at least two families {float(100*two):.6f}%, "
          f"all three {float(100*three):.6f}%, I-G {float(100*mean/864):+.4f} pp. "
          "I leads, tie, G leads " + ", ".join(f"{float(100*p):.6f}%" for p in sign))


def main():
    jobs = json.loads(SOURCE.read_bytes())["jobs"]
    check(len({j["id"] for j in jobs}), 72, "distinct jobs")
    check(Counter(j["family"] for j in jobs), dict.fromkeys(FAMILIES, 24), "fixed jobs")
    plans = list(map(passing_plans, jobs))
    verify_frozen(jobs, plans)
    grid = list(panels(jobs, plans))
    check(len(grid), SCHEDULES, "unique schedules")
    for cap, nets in zip(CAPS, zip(*grid)):
        report(jobs, nets, cap)


if __name__ == "__main__":
    main()
