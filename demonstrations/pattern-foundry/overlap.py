"""Post-run exploration of overlap. This was outside the frozen predictions."""
import argparse
import json
from math import comb
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "overlap.json"


def memberships():
    """Column j counts exactly the affordable brushes in j (A=1, B=2, C=4)."""
    rows = [[0] * 8 for _ in range(17)]
    # Each occupied pair is either a double, upper-only or lower-only.
    # Choose occupied positions, then doubles, then upper singles. This
    # multiplies each of 165 compositions by its multinomial weight.
    for occupied in range(9):
        for doubles in range(occupied + 1):
            singles = occupied - doubles
            for upper in range(singles + 1):
                weight = comb(8, occupied) * comb(occupied, doubles) * comb(singles, upper)
                # A pays extra for doubles, B for clearing lower partners.
                # C can pay a single switch fee instead of A's extra strokes.
                a = occupied + doubles
                b = occupied + upper
                c = occupied + min(1, doubles)
                for budget, row in enumerate(rows):
                    column = (a <= budget) + 2 * (b <= budget) + 4 * (c <= budget)
                    row[column] += weight
    return rows


def check(rows):
    observed = json.loads((ROOT / "results.json").read_bytes())["curves"]["all"]
    for budget, row in enumerate(rows):
        if sum(row) != 2**16:
            raise ValueError(f"Incomplete partition at {budget}")
        for bit, brush in enumerate("ABC"):
            count = sum(n for j, n in enumerate(row) if j & (1 << bit))
            if count != observed[brush][budget]:
                raise ValueError(f"Marginal mismatch for {brush} at {budget}")
    if rows[4][3] + rows[4][7] != 1075:
        raise ValueError("Unexpected A and B intersection at four operations")
    if any(row[4] for row in rows[:5]) or rows[5][4] != 420:
        raise ValueError("Unexpected first targets affordable only under C")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true", help="Create the post-run table once")
    mode.add_argument("--check", action="store_true", help="Compare against the saved table")
    args = parser.parse_args()
    rows = memberships()
    check(rows)
    data = "[\n    " + ",\n    ".join(map(json.dumps, rows)) + "\n]\n"
    if args.write:
        with OUTPUT.open("x", encoding="ascii") as f:
            f.write(data)
    if OUTPUT.read_bytes() != data.encode("ascii"):
        raise ValueError("The saved overlap table differs from the analytic partition")
    print("Verified the post-run overlap partition at all 17 budgets and all 51 marginals.")
