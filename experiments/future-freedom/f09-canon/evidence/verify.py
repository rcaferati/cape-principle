"""F09 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from math import comb

assert data["encodings"] == ["o200k_base", "cl100k_base"]
dim = data["dimensions"]
assert dim["single"] == 1000 and dim["gap"] == 140
assert dim["single"] * 7 + dim["gap"] * 6 == 7840 < dim["available"] == 9400
cases = data["sessions"]
assert len(cases) == len({tuple(c["groups"]) for c in cases}) == 128
for policy, expected in [("native", (64, 64)), ("largest", (127, 21)), ("reserve", (128, 128))]:
    complete = []
    for case in cases:
        groups = case["groups"]
        assert all(groups) and "".join(groups) == "ABCDEFGH"
        steps = case["plans"][policy]
        order = sorted(groups, key=len, reverse=True) if policy == "largest" else groups
        actual = [step["group"] for step in steps]
        assert actual == order[:len(steps)] and steps[0]["ok"]
        assert all(step["ok"] for step in steps[:-1])
        assert all(len(s["prices"]) == 2 for s in steps)
        if policy == "native":
            assert steps[-1]["ok"] == (len(groups[0]) > 1)
        if steps[-1]["ok"]:
            assert len(steps) == len(groups)
            costs = [sum(sum(s["prices"][i]) for s in steps) for i in (0, 1)]
            assert costs[0] == 32 + 20 * len(groups)
            assert all(t["prices"][0] == [13 + 4*len(t["group"]), 7] for t in steps)
            complete.append((actual == groups, costs))
    assert (len(complete), sum(ok for ok, _ in complete)) == expected
    for i, encoding in enumerate(data["encodings"]):
        counts = [sum(ok and costs[i] <= b for ok, costs in complete) for b in (120, 132)]
        if i == 0 and policy != "largest":
            gaps = 6 if policy == "native" else 7
            assert counts == [sum(comb(gaps, j) for j in range(n)) for n in (4, 5)]
        print(policy, encoding, "complete, in order, at 120 and 132", *expected, *counts)
