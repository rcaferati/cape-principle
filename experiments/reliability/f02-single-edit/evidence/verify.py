"""F02 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

assert data["methods"] == ["blind", "target", "full", "scoped"]
assert data["cases"] == ["clean", "reverted", "property", "near", "far", "transient", "bypass", "bypassTransient"]
assert len(data["boards"]) == 32
within = []
for n, b in enumerate(data["boards"], 1):
    matrix = b["matrix"]
    assert b["size"] == n and len(matrix) == 4 and all(len(v) == 8 for v in matrix)
    assert b["layers"] == 1 + len(data["shapes"][0]) + sum(len(data["shapes"][j % 3 + 1]) for j in range(n-1))
    for field, expected in [("final", [5, 4, 0, 1]), ("throughout", [7, 6, 2, 2])]:
        assert [sum(r["accept"] and not r[field] for r in v) for v in matrix] == expected
    assert sum(r["denied"] > 0 for r in matrix[3]) == 4
    assert all(r["accept"] and not r["throughout"] for r in matrix[3][6:])
    assert all(r["reads"] == b["layers"] for r in matrix[2])
    if b["layers"] <= 4096:
        within.append(n)
assert within == list(range(1, 21))
print("32 matrices agree. False accepts by method, final 5/4/0/1, throughout 7/6/2/2.")
