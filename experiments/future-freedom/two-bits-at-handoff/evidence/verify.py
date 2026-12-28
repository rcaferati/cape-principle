"""Read-only audit of the memory experiment. Run with python3 -B verify.py.

The candidate uses complete ordered histories and tag assignments. This
audit counts suffix sets, prices one copy of each hidden tail, and multiplies
by the number of orders of the suffix. F09 has a separate geometry check.
"""

import hashlib
import itertools
import json
import math
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parent
E03 = (ROOT.parent / "explorations" / "Case Study 3 Energy" /
       "E03-the-cost-of-forgetting" / "results.json")
E03_HASH = "1432b1de5da73db8b163c75be02c2732fcdb23aa8cd76d5cced1db9e0316a1d9"
N = 6
TOTAL = math.perm(8, N)


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def isolated(size, labels):
    # With fewer labels than members, one label must absorb the excess.
    return size if size <= labels else labels - 1


def check_small_cells():
    # Exhaust every encoding of a small cell, including unused labels.
    for size in range(1, 7):
        for labels in range(1, 5):
            optimal = max(sum(n == 1 for n in Counter(code).values())
                          for code in itertools.product(range(labels), repeat=size))
            require(optimal == isolated(size, labels), ("cell bound", size, labels))


def cells_for(reads):
    """Count ordered suffixes by (leader, compatible orders, constant tail)."""
    classes = Counter()
    hidden = N - reads
    for leader in range(N, 9):
        ids = range(1, leader + 1)
        for seen in itertools.combinations(ids, reads):
            unused = [i for i in ids if i not in seen]
            if leader in seen:
                size = math.perm(len(unused), hidden)
            elif hidden:
                # Place the missing leader first, then fill the other positions.
                size = hidden * math.perm(len(unused) - 1, hidden - 1)
            else:
                continue

            # The encoder isolates lexicographically largest prefixes first.
            # The pooled label therefore covers a segment starting at the
            # smallest legal prefix. How long does its runner-up stay fixed?
            runner = None
            run = 0
            for prefix in itertools.permutations(unused, hidden):
                if leader not in seen and leader not in prefix:
                    continue
                answer = max(i for i in prefix + seen if i != leader)
                if runner is None:
                    runner = answer
                if answer != runner:
                    break
                run += 1
            require(1 <= run <= size, ("constant tail", seen, leader))
            classes[leader, size, run] += math.factorial(reads)
    return classes


def derive():
    cells, frontier = [], []
    for reads in range(N + 1):
        classes = cells_for(reads)
        sizes = Counter()
        for (_, size, _), frequency in classes.items():
            sizes[size] += frequency
        require(sum(c * n for c, n in sizes.items()) == TOTAL, ("population", reads))
        cells.append(dict(reads=reads, sizes={str(c): n for c, n in sizes.items()},
                          bitsForAll=(max(sizes) - 1).bit_length()))

        for bits in range(15):
            labels = 1 << bits
            # A single oversized cell for this leader makes its final tag
            # unsafe to promise before reading, even on smaller suffix cells.
            uncertain = {m for m, size, _ in classes if size > labels}
            withdraw = audit = promised = 0
            for (m, size, run), frequency in classes.items():
                singles = isolated(size, labels)
                audit += frequency * singles
                pooled = size - singles
                withdraw += frequency * (size if pooled <= run else singles)
                safe = size if m not in uncertain else min(size, labels - 1)
                promised += frequency * safe
            # Any exact chronology determines its runner-up.
            require(promised <= audit <= withdraw <= TOTAL, ("nesting", reads, bits))
            frontier.append(dict(reads=reads, bits=bits, withdraw=withdraw,
                                 audit=audit, both=audit, promised=promised))
    return cells, frontier


def check_original(frontier):
    raw = E03.read_bytes()
    require(hashlib.sha256(raw).hexdigest() == E03_HASH, "E03 record has changed")
    rows = [(max(order), w, a) for order, _, _, _, w, a in json.loads(raw)["rows"]
            if len(order) == N]
    require(len(rows) == TOTAL, "E03 population")
    for row in frontier:
        if row["bits"]:
            continue
        b = row["reads"]
        failed = {m for m, w, a in rows if max(w, a) > b}
        expected = dict(reads=b, bits=0, withdraw=sum(w <= b for _, w, _ in rows),
                        audit=sum(a <= b for _, _, a in rows),
                        both=sum(max(w, a) <= b for _, w, a in rows),
                        promised=sum(m not in failed for m, _, _ in rows))
        require(row == expected, ("E03 without a tag", row, expected))


def verify(report):
    check_small_cells()
    cells, frontier = derive()
    check_original(frontier)
    for key, expected in (("cells", cells), ("frontier", frontier)):
        actual = report[key]
        require(isinstance(actual, list) and len(actual) == len(expected), key)
        for i, (got, want) in enumerate(zip(actual, expected)):
            # Reject booleans masquerading as integer counts.
            require(json.dumps(got, sort_keys=True) == json.dumps(want, sort_keys=True),
                    (key, i, got, want))
    return dict(histories=TOTAL, budgets=len(cells), configurations=len(frontier),
                exhaustiveSmallCells=24, originalLogChecks=N + 1)


if __name__ == "__main__":
    print(json.dumps(verify(json.loads((ROOT / "results.json").read_bytes()))))
