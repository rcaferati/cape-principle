"""F10 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from itertools import accumulate, permutations, product
from collections import Counter

population = set(product(range(3), ["".join(o) for o in permutations("ABCD")], ["quiet","lost","edit","both"]))
assert len(data) == 288 and {(r["pack"],r["order"],r["event"]) for r in data} == population
assert all(r["runs"]["C"] == r["runs"]["B"] for r in data)
for i in (0, 1):
    for method in "AISBC":
        steps = [r["runs"][method][i] for r in data]
        assert all(len(s) == 9 and min(s) > 0 for s in steps)
        totals = [list(accumulate(s)) for s in steps]
        counts = Counter(sum(row[j] <= 512 for j in (0,1,2,3,5,6)) for row in totals)
        shared = sum(row[-1] <= 512 for row in totals)
        renewed = sum(max(s) <= 512 for s in steps)
        assert renewed == 288 and shared == (0 if method in "AI" else 288)
        if method == "A":
            assert counts == [{2:126,3:162}, {2:124,3:164}][i]
        elif method == "I":
            assert counts == {2:102,3:186}
        else:
            assert counts == {6:288}
        if i == 0 and method in "AB":
            bounds = min(s[-1] for s in totals), max(s[-1] for s in totals)
            assert bounds == ((974, 1328) if method == "A" else (261, 330))
        print(i, method, "drafts, shared and renewed promotions", dict(counts), shared, renewed)
paired = [(r["runs"]["A"][0], r["runs"]["B"][0]) for r in data]
ratio = sorted(sum(a)/sum(b) for a,b in paired)[143]
assert round(ratio, 4) == 3.9091 and not (1.8 <= ratio <= 3.5)
assert sum(a[0] < b[0] for a,b in paired) == 24 < len(paired) * 0.1
