"""F08 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from collections import Counter

groups = data["runs"]
cases = data["cases"]
assert len(groups) == 6 and len(cases) == 95 and all(len(g) == 95 for g in groups)
assert cases[0][0] == "quiet" and Counter(c[0] for c in cases[1:]) == {"early": 47, "late": 47}
assert len({tuple(r) for r in cases}) == 95
rates = {}
for j, m in enumerate(["replace", "patch", "board", "section", "fields", "dependencies", "split", "atomic"]):
    assert all(g[0][m]["outcome"] == "delivery" for g in groups)
    dist = [(c, r[m]) for g in groups for c, r in zip(cases[1:], g[1:])]
    assert len(dist) == 564
    for c, r in dist:
        assert (r["outcome"] == "loss") == bool(r["lost"])
        if r["outcome"] in ("delivery", "review"):
            assert (c[2] == "custom") == (r["outcome"] == "review")
    counts = Counter(r["outcome"] for c, r in dist)
    assert counts["delivery"] == [12, 180, 0, 12, 84, 84, 276, 372][j]
    assert counts["review"] == [0, 0, 192, 192, 192, 192, 96, 192][j]
    assert counts["loss"] == [552, 288, 0, 0, 0, 0, 144, 0][j]
    rates[m] = [sum(sum(r["prices"][i]) for _, r in dist) / (counts["delivery"] + counts["review"]) for i in (0, 1)]
    print(m, dict(counts), "per resolution", rates[m])
ratio = rates["split"][0] / rates["atomic"][0]
assert abs(ratio - 47/31) < 1e-9 and ratio > 1.5
