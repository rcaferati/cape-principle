"""Independent, offline checks for The Promise Before the Read. Python 3.9+."""

import argparse
from collections import Counter, defaultdict
from itertools import combinations_with_replacement, permutations, product
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "experiments/future-freedom/two-bits-at-handoff/evidence/results.json"
# Single-digit identifiers in chronological order. These are possible worlds,
# not observations. In particular, a decoder may not use SECOND as a signal.
WORLDS = tuple(map("".join, permutations("12345678", 6)))
MAXIMUM = {h: int(max(h)) for h in WORLDS}
SECOND = {h: sorted(h)[-2] for h in WORLDS}


def check(actual, expected, where):
    if actual != expected:
        raise AssertionError(f"{where}: got {actual!r}, expected {expected!r}")


def partition(labels, t):
    cells = defaultdict(list)
    for h in WORLDS:
        cells[MAXIMUM[h], labels[h], h[6 - t:]].append(h)
    return cells


def certified(cells):
    """Require a unique answer over the entire observation class. No guessing."""
    audit, withdraw = set(), set()
    for members in cells:
        if len(members) == 1:
            audit.add(members[0])
        if len({SECOND[h] for h in members}) == 1:
            withdraw.update(members)
    return audit, withdraw


def bounds(sizes, k):
    """Optimal counts for a single public maximum, across its suffix cells."""
    available = sum(n if n <= k else k - 1 for n in sizes)
    if max(sizes) <= k:
        return available, sum(sizes), 0
    return available, sum(min(n, k - 1) for n in sizes), sizes.count(k)


def exhaustive():
    """Enumerate encoders, allowing the best P and the best Q to differ."""
    profiles = assignments = 0
    for k, length in product(range(1, 5), repeat=2):
        for sizes in combinations_with_replacement(range(1, 8), length):
            if sum(sizes) > 7:
                continue
            profiles += 1
            best_p = best_q = 0
            for labels in product(range(k), repeat=sum(sizes)):
                assignments += 1
                start = p = 0
                unsafe = set()
                for n in sizes:
                    local = labels[start:start + n]
                    start += n
                    for tag in local:
                        if local.count(tag) == 1:
                            p += 1
                        else:
                            unsafe.add(tag)
                q = sum(tag not in unsafe for tag in labels)
                best_p, best_q = max(best_p, p), max(best_q, q)
            check(bounds(sizes, k), (best_p, best_q, best_p - best_q),
                  f"all encoders for sizes={sizes}, k={k}")
    check((profiles, assignments), (148, 259650), "exhaustive coverage")


def frontier():
    """Construct every rank witness independently of the stored results."""
    cells, rows, gaps = [], [], {}
    for b in range(7):
        groups = partition(dict.fromkeys(WORLDS, 0), b)
        sizes = defaultdict(list)
        ranks = {}
        for (m, _, _), members in groups.items():
            sizes[m].append(len(members))
            # permutations() emits ascending histories. Rank 0 is the largest.
            ranks.update({h: i for i, h in enumerate(reversed(members))})
        histogram = Counter(map(len, groups.values()))
        cells.append(dict(reads=b, sizes={str(n): c for n, c in histogram.items()},
                          bitsForAll=(max(histogram) - 1).bit_length()))
        for bits in range(15):
            k = 2 ** bits
            labels = {h: min(ranks[h], k - 1) for h in WORLDS}
            audit, withdraw = certified(partition(labels, b).values())
            both = audit & withdraw
            q = sum(len(group) for group in partition(labels, 0).values()
                    if both.issuperset(group))
            optimum = tuple(map(sum, zip(*(bounds(s, k) for s in sizes.values()))))
            check((len(both), q, len(both) - q), optimum, f"b={b}, bits={bits}")
            if len(both) != q:
                gaps[b, bits] = (len(both), q,
                                 {m: s.count(k) for m, s in sizes.items()
                                  if max(s) > k and k in s})
            rows.append(dict(reads=b, bits=bits, withdraw=len(withdraw),
                             audit=len(audit), both=len(both), promised=q))
    check(gaps, {(4, 2): (8640, 8280, {7: 360}),
                 (5, 0): (3960, 720, {7: 720, 8: 2520})}, "nonzero optimal gaps")
    archive = json.loads(ARCHIVE.read_text(encoding="utf-8"))
    for key, records in (("cells", cells), ("frontier", rows)):
        check(len(archive[key]), len(records), key)
        for i, record in enumerate(records):
            check(record, archive[key][i], f"archive {key}[{i}]")


def minimality(base):
    """Exhaust the possible binary labelings of every five-read suffix cell."""
    attempts = admissible = forced = 0
    changes = Counter()
    for (m, _, _), members in partition(dict.fromkeys(WORLDS, 0), 5).items():
        old = tuple(base[h] for h in members)
        if len({SECOND[h] for h in members}) > 2:
            forced += 1

        def outcomes(tags):
            return certified([[h for h, label in zip(members, tags) if label == bit]
                              for bit in (0, 1)])

        target = outcomes(old)
        for tags in product((0, 1), repeat=len(old)):
            attempts += 1
            trial = outcomes(tags)
            if trial[0] != target[0]:
                continue
            check(trial[1], target[1], f"withdrawal in {members}")
            admissible += 1
            if tags == old:
                continue
            check(tags, tuple(1 - tag for tag in old), f"complement {members}")
            if m < 8:
                check(len(target[0]), len(old), f"safe maximum {m}")
                continue
            delta = tags.count(0) - old.count(0)
            changes[len(old), delta, tags.count(0) > 1] += 1
    check(forced, 600, "suffixes forcing at least two withdrawal failures")
    check((attempts, admissible), (48720, 19920), "local labelings")
    # Only a complemented triple can spoil bit 0. Each adds one zero, which
    # costs a singleton to offset. Bit 1 was already unsafe. The cheapest
    # histogram-preserving disruption uses exactly one of each.
    check(changes, {(3, 1, True): 4200, (1, -1, False): 2520}, "flip costs")
    check(changes[3, 1, True] * changes[1, -1, False], 10584000, "minimal pairs")


def two_changes(base):
    """Holding only aggregate success fixed permits a cheaper disruption."""
    altered = {h: tag ^ (h in ("123458", "812345")) for h, tag in base.items()}
    signals = partition(altered, 0)
    check({k: len(g) for k, g in signals.items()},
          {k: len(g) for k, g in partition(base, 0).items()},
          "two changes preserve signal counts")
    before = certified(partition(base, 5).values())
    after = certified(partition(altered, 5).values())
    for old, new in zip(before, after):
        check(old - new, {"723458"}, "two changes, lost certification")
        check(new - old, {"623458"}, "two changes, gained certification")
    both = after[0] & after[1]
    check(sum(len(g) for g in signals.values() if both.issuperset(g)), 5040,
          "two changes, advance promises")


def variants():
    # At five reads, the first ID is the only missing one. Construct the
    # binary rank directly from feasible completions of the suffix.
    rank = {}
    for h in WORLDS:
        candidates = set("12345678"[:MAXIMUM[h]]) - set(h[1:])
        rank[h] = int(h[0] != max(candidates))
    minimality(rank)
    two_changes(rank)
    flips = dict(rank=set(), parity={h for h in WORLDS if int(h[-1]) % 2 == 0},
                 four={"123458", "623458", "723458", "812345"},
                 control={"182345", "682345", "782345", "812345"})
    promises = dict(rank=[11760] * 6, parity=[5040] + [11760] * 5,
                    four=[5040, 10919, 11639, 11739, 11755, 11760],
                    control=[5040, 10920, 11640, 11740, 11758, 11760])
    reference = {}
    rows = []
    for code, flipped in flips.items():
        labels = {h: bit ^ (h in flipped) for h, bit in rank.items()}
        terminal = certified(partition(labels, 5).values())
        both = terminal[0] & terminal[1]
        check(tuple(map(len, terminal)), (11760, 18960), f"{code} final")
        check(sum(map(len, terminal)) * 21, 16 * 2 * len(WORLDS), f"{code} A")
        previous = (set(), set(), set())
        for t in range(6):
            where = f"{code}, t={t}"
            cells = partition(labels, t)
            audit, withdraw = certified(cells.values())
            promised = {h for group in cells.values() if both.issuperset(group)
                        for h in group}
            check(audit <= promised <= both, True, f"{where} sandwich")
            for before, after in zip(previous, (audit, withdraw, promised)):
                check(before <= after, True, f"{where} monotonicity")
            previous = audit, withdraw, promised
            sizes = {key: len(v) for key, v in cells.items()}
            if code == "rank":
                reference[t] = (audit, withdraw, sizes)
            if t == 5 or code in ("parity", "control"):
                check((audit, withdraw) == reference[t][:2], True,
                      f"{where} per-history certification")
            if code in ("rank", "control") and t == 4:
                answers = [{SECOND[h] for h in cells[8, bit, "2345"]} for bit in (0, 1)]
                check(answers, [set("567"), set("56" if code == "rank" else "57")],
                      f"{where} ambiguous withdrawal answers")
            if code == "parity" and t == 0:
                check(sizes != reference[t][2], True, "parity signal counts differ")
            if (code == "control" and t <= 4) or (code == "four" and t == 0):
                check(sizes == reference[t][2], True, f"{where} signal counts")
            w = ([720, 3480, 7440, 10420, 13556, 18960] if code == "four"
                 else [720, 4320, 7560, 10440, 13560, 18960])
            check((len(audit), len(withdraw), len(promised)),
                  ([0, 0, 0, 0, 360, 11760][t], w[t], promises[code][t]), where)
            groups = []
            if t == 0:
                groups = [[m, tag, len(g), len(both.intersection(g))]
                          for (m, tag, _), g in sorted(cells.items())]
                if code in ("four", "control"):
                    check(groups[-2:], [[8, 0, 6720, 6718], [8, 1, 8400, 2]], where)
                    threshold = sum(n for _, _, n, p in groups if 1000 * p >= 999 * n)
                    check(threshold, 11760, f"{where} 99.9% conditional coverage")
            rows.append(dict(code=code, t=t, promise=len(promised),
                             audit=len(audit), withdraw=len(withdraw), groups=groups))
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="emit the 24 view records")
    args = parser.parse_args()
    exhaustive()
    frontier()
    rows = variants()
    if args.json:
        print(json.dumps(rows))
    else:
        print("Advance promises verified. 105 frontier points, 259,650 small encoders, "
              "48,720 local labelings and 24 read stages across four encoders.")


if __name__ == "__main__":
    main()
