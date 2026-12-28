"""Reconstruct 10D's four-action population and vary the workload, offline."""

from collections import Counter
from fractions import Fraction as Q
from itertools import combinations
import json
from math import factorial, sqrt
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "experiments/agents/10d-realization-gap/evidence/observations.json"
OLD = ("either", "moveOnly")
NEW = ("swapOnly", "mixed")
ALL = OLD + NEW + ("out",)


def compose(orders):
    """An order is a tuple of source positions. Compose every pair of orders."""
    return {tuple(first[i] for i in second) for first in orders for second in orders}


def population():
    # Split four calls into two blocks. Including identity pads every shorter plan.
    initial = tuple(range(8))
    swap, move = {initial}, {initial}
    for i, j in combinations(initial, 2):
        left, middle, right = initial[:i], initial[i + 1:j], initial[j + 1:]
        swap.add(left + (j,) + middle + (i,) + right)
        move.add(left + middle + (j, i) + right)
        move.add(left + (j, i) + middle + right)
    s, m, c = (compose(compose(menu)) for menu in (swap, move, swap | move))
    assert s | m <= c
    return dict(either=len(m & s), moveOnly=len(m - s), swapOnly=len(s - m),
                mixed=len(c - (m | s)), out=factorial(8) - len(c))


def summarize(row):
    flags = row["targets"]
    n = len(flags)
    assert n == row["eligible"] and all(len(r) == 6 and set(r) <= {0, 1} for r in flags)
    # Two trials in each arm. Count the target once, retaining the pairing.
    changes = Counter(c + d - a - b for _, _, a, b, c, d in flags)
    passes = tuple(sum(r[j] + r[j + 1] for r in flags) for j in (0, 2, 4))
    assert sum(k * f for k, f in changes.items()) == passes[2] - passes[1]
    # Target score difference in percentage points is 50 times the count difference.
    gain = Q(50 * (passes[2] - passes[1]), n)
    variance = sum(f * (50 * k - gain)**2 for k, f in changes.items()) / (n * (n - 1))
    return (n, passes, tuple(changes[i] for i in range(-2, 3))), (gain, variance)


def interval(gain, variance):
    radius = 1.96 * sqrt(variance)
    return tuple(round(float(gain) + x, 2) for x in (-radius, 0, radius))


def main():
    rows = json.loads(DATA.read_bytes())
    strata = {row["group"]: row for row in rows}
    sizes = population()
    assert len(rows) == 5 and sizes == {k: row["population"] for k, row in strata.items()}
    assert tuple(sizes[k] for k in ALL) == (6603, 17950, 2477, 11680, 1610)
    # Target counts, successful attempts by menu, paired changes from -2 to +2.
    expected = {
        "either": (40, (74, 71, 73), (0, 4, 30, 6, 0)),
        "moveOnly": (70, (0, 119, 112), (1, 14, 46, 9, 0)),
        "swapOnly": (20, (34, 0, 35), (0, 0, 1, 3, 16)),
        "mixed": (60, (0, 0, 41), (0, 0, 30, 19, 11)),
        "out": (10, (0, 0, 0), (0, 0, 10, 0, 0)),
    }
    stats = {}
    for name in ALL:
        summary, stats[name] = summarize(strata[name])
        assert summary == expected[name], (name, summary)

    def combine(groups):
        total = sum(sizes[k] for k in groups)
        return tuple(sum(Q(sizes[k], total)**(i + 1) * stats[k][i] for k in groups)
                     for i in (0, 1))

    old, new = combine(OLD), combine(NEW)
    assert interval(*old) == (-8.67, -2.98, 2.71)
    assert interval(*new) == (35.19, 43.50, 51.81)
    assert interval(*combine(ALL)) == (8.93, 13.46, 17.99)

    def mix(w):
        return ((1 - w) * old[0] + w * new[0], (1 - w)**2 * old[1] + w**2 * new[1])

    a, b = old[0], new[0] - old[0]
    assert (round(float(a), 3), round(float(b), 3)) == (-2.983, 46.481)
    for target, percent in ((0, 6.42), (5, 17.17)):
        w = (target - a) / b
        assert 0 < w < 1 and mix(w)[0] == target and round(float(w * 100), 2) == percent
    for w, bounds in ((Q(1, 10), (-3.52, 1.67, 6.85)), (Q(1, 5), (1.47, 6.31, 11.16))):
        assert interval(*mix(w)) == bounds
    reachable = mix(Q(14157, 38710))
    assert reachable == combine(OLD + NEW) and interval(*reachable) == (9.30, 14.02, 18.73)
    assert tuple(x * Q(38710, 40320)**(i + 1) for i, x in enumerate(reachable)) == combine(ALL)
    means = []
    for groups, costs in ((OLD, (621.33, 647.53)), (NEW, (409.48, 1256.59)), (ALL, (538.67, 904.42))):
        total = sum(sizes[k] for k in groups)
        tokens = [sum(sizes[k] * strata[k]["reasoningMeans"][i] for k in groups) / total for i in (1, 2)]
        assert tuple(round(x, 2) for x in tokens) == costs
        means.append(tokens)
    for w, costs in ((0.1, (600.14, 708.44)), (0.2, (578.96, 769.35))):
        assert tuple(round((1 - w) * a + w * b, 2) for a, b in zip(*means[:2])) == costs
    print(f"10D: 200 paired targets, 40,320 orders. Change in points = {float(a):.3f} + {float(b):.3f}w. "
          "Zero and five-point crossings, paired intervals and reasoning means verified.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run the checks with assertions enabled.")
    main()
