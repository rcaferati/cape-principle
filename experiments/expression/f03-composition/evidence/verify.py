"""F03 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

assert len(data) == 230
assert {(t["n"], t["feature"]) for t in data} == {(n, f) for n in range(1, 21) for f in range(-1, n)}
for t in data:
    assert len(t["runs"]) == 3
    assert all(r["calls"] == 7 + 6*t["n"] for r in t["runs"])
for i in range(2):
    for featured in (False, True):
        rows = [t["runs"] for t in data if (t["feature"] >= 0) == featured]
        def affordable(budget):
            return [sum(m["pass"] and m["tokens"][i] <= budget for m in method) for method in zip(*rows)]
        assert affordable(float("inf")) == ([210, 0, 210] if featured else [20]*3)
        if i == 0:
            assert affordable(512) == ([10, 0, 210] if featured else [4, 20, 20])
            if featured:
                assert [affordable(b)[2] for b in (484, 485)] == [190, 210]
        print(i, "featured" if featured else "ordinary", "at 512", affordable(512))
