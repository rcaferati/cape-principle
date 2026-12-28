"""F07 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from collections import Counter

rows = data["drafts"]
assert set(rows) == set("ABCDEFGH") and len(data["scenarios"]) == 12
assert [s[1] for s in data["scenarios"]] == [1, 1, 1, None] + list(range(2, 10))
policies = ["stop", "repeat", "checkpoint", "inspect", "fence", "keyed"]
prices = []
for m in policies + ["inspect"+str(t) for t in range(3, 10)]:
    cases = [r for g in rows.values() for r in g[m][1:]]
    assert len(cases) == 88 and all(g[m][0]["outcome"] == "verified" for g in rows.values())
    for case in cases:
        times = [e[0] for e in case["events"]]
        assert times == sorted(times) and max(times) <= 10
        assert case["events"][-1][2] == case["effects"]
        assert (case["decision"] == "unknown") == (case["outcome"] == "held")
        assert case["writes"] in (1, 2)
        if case["outcome"] in ("lucky", "verified"):
            assert case["effects"] == 1
        assert (case["outcome"] == "false") == (case["effects"] > 1)
    counts = Counter(r["outcome"] for r in cases)
    fit = [sum(r["outcome"] == "verified" and r["end"] <= 3 and sum(r["tokens"][i]) <= 40 for r in cases) for i in (0, 1)]
    if m in policies:
        j = policies.index(m)
        assert counts["verified"] == [0, 0, 16, 24, 88, 88][j]
        assert counts["false"] == [0, 80, 0, 56, 0, 0][j]
        assert fit[0] == [0, 0, 16, 24, 24, 88][j]
    if m.startswith("inspect"):
        prices.append(sum(sum(r["tokens"][0]) for r in cases))
    print(m, dict(counts), "verified at tick 3 and 40 tokens", fit)
assert all(x-y == 168 for x, y in zip(prices, prices[1:]))
assert (prices[0]-prices[-1]) / (88 * 7) > 1.6
