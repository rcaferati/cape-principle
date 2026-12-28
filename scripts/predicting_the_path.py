"""Independent exhaustive audit of The Conductor's retrospective path test."""

import argparse
from collections import Counter
from hashlib import sha256
from itertools import groupby, permutations, product
import json
from math import factorial
from pathlib import Path

ARCHIVE = Path(__file__).resolve().parents[1] / "demonstrations/conductor/results.json"
OPENING = "000000"
ALL = 6
CUES = tuple(product(range(7), "0123"))
RULES = ("arrival", "ensemble", "ordered", "paid")


def check(actual, expected, where):
    if actual != expected:
        raise AssertionError(f"{where}: {actual!r} != {expected!r}")


def apply(word):
    """Record the entire score after each write, even a repeated state."""
    score = OPENING
    path = []
    for track, value in word:
        if track == ALL:
            score = value * 6
        else:
            score = score[:track] + value + score[track + 1:]
        path.append(score)
    return tuple(path)


def tracks(path):
    """Keep local changes from zero, dropping the timing between tracks."""
    return tuple("".join(v for v, _ in groupby(column))
                 for column in zip(OPENING, *path))


def deliveries(word):
    submitted = apply(word)
    for order in permutations(range(len(word))):
        arrived = [word[i] for i in order]
        # Stable partition retains arrival order within each group.
        grouped = sorted(arrived, key=lambda cue: cue[0] != ALL)
        yield apply(arrived), apply(grouped), submitted


def enumerate_programs(archive):
    minima = {rule: {} for rule in RULES}
    possible = {rule: set() for rule in RULES}
    programs, orders, unstable = Counter(), Counter(), Counter()
    for length in range(1, 4):
        for word in product(CUES, repeat=length):
            arrival, ensemble, ordered = zip(*deliveries(word))
            for rule, batch in zip(RULES, (arrival, ensemble, ordered, ordered)):
                if length + int(rule == "paid") > 3:
                    continue
                programs[rule] += 1
                orders[rule] += len(batch)
                paths = set(batch)
                endings = {p[-1] for p in paths}
                possible[rule].update(endings - {OPENING})
                # Retain the opening while deciding stability.
                if len(endings) != 1:
                    unstable[rule] += 1
                    continue
                score = next(iter(endings))
                if score == OPENING:
                    continue
                support = (len(paths), len({tracks(p) for p in paths}), len(endings))
                old = minima[rule].get(score, support)
                minima[rule][score] = tuple(map(min, old, support))

    for rule in RULES:
        counts = (812, 1596) if rule == "paid" else (22764, 133308)
        check((programs[rule], orders[rule]), counts, rule)
        limit = "paid" if rule == "paid" else "ordered"
        check(possible[rule] == set(minima[limit]), True, f"possible scores for {rule}")
    check(dict(unstable), {"arrival": 12528, "ensemble": 6552}, "unstable words")
    for rule, arm in (("arrival", "B"), ("ordered", "D")):
        # The original census also counted the stable empty word and delivery.
        check(dict(programs=programs[rule] + 1, deliveries=orders[rule] + 1,
                   stable=programs[rule] + 1 - unstable[rule],
                   possible=len(possible[rule]), reliable=len(minima[rule])),
              archive["raw"][arm], f"archived {arm}")
    return minima


def verify_classes(minima):
    """Check each target, including exclusions and minimum supports."""
    sparse = [set() for _ in range(4)]
    uniform = [set() for _ in range(3)]
    for digits in product("0123", repeat=6):
        score = "".join(digits)
        h = 6 - score.count("0")
        j = 6 - max(score.count(v) for v in "123")
        if 1 <= h <= 3:
            sparse[h].add(score)
        elif j <= 2:
            uniform[j].add(score)
    check([len(s) for s in sparse[1:] + uniform], [18, 135, 540, 3, 54, 405], "classes")
    common = sparse[1] | uniform[0]
    paid = common | sparse[2] | uniform[1]
    every = paid | sparse[3] | uniform[2]
    check(len(every), 1155, "disjoint classes")
    expected = {
        "arrival": (common, common | sparse[2], common | sparse[2] | sparse[3]),
        "ensemble": (common | uniform[1], paid | uniform[2], every),
        "ordered": (every,) * 3,
        "paid": (paid,) * 3,
    }
    for rule, (one, two, six) in expected.items():
        check(set(minima[rule]) == six, True, f"exact target set for {rule}")
        for score, triple in minima[rule].items():
            # Every order of the necessary distinct writes gives a path.
            parts = 1 if score in one else 2 if score in two else 3
            check(triple, (factorial(parts), 1, 1), f"{rule} {score}")
    check(expected["ensemble"][0] < paid < expected["ensemble"][1], True, "reversal")


def verify_prices(archive, minima):
    """Cross-check the frozen price vectors before comparing the larger budget."""
    scores = ["".join(d) for d in product("0123", repeat=6)]
    ordered, arrival = {}, {}
    for score in scores:
        changed = 6 - score.count("0")
        ordered[score] = min(changed, 7 - max(score.count(v) for v in "123"))
        arrival[score] = 1 if len(set(score)) == 1 and changed else changed
    for prices, arm in ((ordered, "D"), (arrival, "B")):
        check(sha256(bytes(prices.values())).hexdigest(), archive["digests"][arm]["reliable"],
              f"indexed {arm} prices")
    for budget, expected in ((3, (156, 54, 540, 750)), (5, (2829, 636, 540, 4005))):
        free = {g for g in scores if g != OPENING and arrival[g] <= budget}
        paid = {g for g in scores if g != OPENING and ordered[g] + 1 <= budget}
        if budget == 3:
            check(free == set(minima["arrival"]) and paid == set(minima["paid"]),
                  True, "prices against enumeration")
        check((len(paid & free), len(paid - free), len(free - paid), len(free | paid)),
              expected, f"shared, gained, lost, optional at budget {budget}")
        for mode, result in (("mandatory", paid), ("optional", paid | free)):
            check([len(free), len(result)], archive["fees"][mode][1][budget][1::2],
                  f"archived {mode} B and D at budget {budget}")


def examples(archive):
    word = ((ALL, "1"), (3, "0"), (5, "2"))
    arrival, ensemble, ordered = zip(*deliveries(word))
    for arm, runs in (("B", arrival), ("D", ordered)):
        check([p[-1] for p in runs], archive["example"][arm], f"example {arm}")
    check(set(ensemble), {("111111", "111011", "111012"),
                          ("111111", "111112", "111012")}, "two exception paths")
    check({tracks(p) for p in ensemble}, {("01", "01", "01", "010", "01", "012")},
          "local histories")
    pair = ((0, "1"), (1, "1"))
    check({e for _, e, _ in deliveries(pair)}, {("100000", "110000"), ("010000", "110000")},
          "two individual writes")
    noop = ((0, "1"), (1, "0"))
    check({a for a, _, _ in deliveries(noop)}, {("100000", "100000"), (OPENING, "100000")},
          "unchanged states")
    check([a for a, _, _ in deliveries((pair[0],) * 2)], [("100000", "100000")] * 2,
          "identical indexed writes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="emit minimum support by score")
    args = parser.parse_args()
    archive = json.loads(ARCHIVE.read_bytes())
    minima = enumerate_programs(archive)
    verify_classes(minima)
    verify_prices(archive, minima)
    examples(archive)
    if args.json:
        print(json.dumps({rule: [[g, *row] for g, row in sorted(rows.items())]
                          for rule, rows in minima.items()}))
    else:
        print("Verified 22,764 nonempty programs and 133,308 indexed deliveries.")
        print("Full-path limits of 1, 2 and 6. Both other projections have minimum support one.")
        for rule, rows in minima.items():
            print(rule, *(sum(full <= cap for full, _, _ in rows.values()) for cap in (1, 2, 6)))
        print("Verified original prices and examples, plus mandatory and optional fees at budgets 3 and 5.")


if __name__ == "__main__":
    main()
