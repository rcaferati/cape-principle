"""Post-hoc S11 cross-check. Descriptive counts only, outside the frozen score."""

import json
from collections import Counter
from math import comb
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read_last_receipt():
    """Identify duplicate and missed destinations directly from both-enabled writes."""
    traces = {}
    with (ROOT / "cases.txt").open() as cases, (ROOT / "traces/js.txt").open() as lines:
        for case, line in zip(cases, lines, strict=True):
            n, k, order, cut, policy, mask = case.split()
            if (policy, mask) != ("2", "3"):
                continue
            n, k = int(n), int(k)
            writes = Counter(int(t[1:]) for t in line.split() if t.startswith("W"))
            required = set(range(1, n+1)) | set(range(n+k+1, 2*n+1))
            duplicates = {s for s, count in writes.items() if count > 1}
            key = n, k, order, int(cut)
            assert key not in traces and writes.keys() <= required
            traces[key] = duplicates, required - writes.keys(), line.strip()

    groups = json.loads((ROOT / "results.json").read_text())["groups"]
    scores = {}
    for g in groups:
        if g["policy"] != 2:
            continue
        key = g["n"], g["k"], g["order"], g["cut"]
        duplicates, missing, _ = traces[key]
        assert key not in scores and len(missing) == g["missed"][3], key
        assert len(duplicates) == g["duplicates"][3] == g["duplicates"][4], key
        scores[key] = g["duplicates"][3]
    assert scores.keys() == traces.keys()
    return traces, scores


def check_totals(n, scores):
    # Adjacent visits to j require j-1 of each letter before the pair,
    # AB or BA in the middle, and n-j of each letter after it.
    words = comb(2*n, n)
    totals = []
    for k in range(n+1):
        counts = [d for (size, shared, _, cut), d in scores.items()
                  if (size, shared, cut) == (n, k, 0)]
        adjacent = sum(2 * comb(2*j-2, j-1) * comb(2*n-2*j, n-j) for j in range(1, k+1))
        assert len(counts) == words and sum(counts) == k*words - adjacent, (n, k)
        totals.append(sum(counts))
    # At full overlap, every pair must be adjacent, with two orientations each.
    assert counts.count(0) == 2**n, n
    # Between separated visits to one store, at least one visit has its
    # own partner outside that interval. It too gives a duplicate.
    assert 1 not in counts, n
    print(f"n={n}   sums at k=0..{n} {totals}   full overlap zero {counts.count(0)}/{words}")


def check_cuts(n, cut, traces):
    removed = 1 if cut == 1 else 2*n
    pairs = remote = new_duplicates = new_misses = 0
    for (size, k, order, code), (after, missed, trace) in traces.items():
        if (size, code) != (n, cut):
            continue
        before, initial_misses, original = traces[n, k, order, 0]
        protected = (before - after) - {removed}
        pairs += 1
        remote += bool(protected)
        new_duplicates += bool(after - before)
        new_misses += bool(missed - initial_misses)
        # Removing one intervening visit can only join its two neighbors.
        # B1 must separate A2 and B2. Private Bn must separate B(n-1) and A(n-1).
        if cut == 1:
            expected = {2} if k >= 2 and order.startswith("AABB") else set()
        else:
            expected = {n-1} if k == n-1 and order.endswith("BBAA") else set()
        assert protected == expected and not (after - before), (n, k, order, cut)
        assert not initial_misses and missed == (set() if cut == 1 else {2*n})
        if n == 2 and protected:
            print(f"  k={k} {order}   {original} -> {trace}   prevented {sorted(before-after)}"
                  f"   elsewhere {sorted(protected)}   missed {sorted(missed)}")
    assert pairs == n * (comb(2*n, n) if n <= 4 else 4)
    if 2 <= n <= 4:
        assert remote == comb(2*n-4, n-2) * (n-1 if cut == 1 else 1)
    label = "shared B1" if cut == 1 else "private Bn"
    print(f"n={n:2} {label:10}   elsewhere {remote}/{pairs}   new duplicates {new_duplicates}/{pairs}"
          f"   new misses {new_misses}/{pairs}")


if __name__ == "__main__":
    print("Post-hoc · Last receipt · both enabled · all small orders")
    traces, scores = read_last_receipt()
    for n in range(1, 5):
        check_totals(n, scores)
    # The no-singleton deduction is specific to intact, fully shared routes.
    assert scores[2, 1, "BBAA", 0] == 1
    assert all(count != 1 for (n, k, _, cut), count in scores.items() if k == n and not cut)
    print("No single duplicate at full overlap in any recorded intact Last receipt run.")
    print("Each denominator counts eligible (overlap, order) pairs for one cut.")
    for n in (1, 2, 3, 4, 8, 16, 32):
        if n == 8:
            print("Four selected schedules only at each larger size.")
        for cut in (1, 2):
            check_cuts(n, cut, traces)
