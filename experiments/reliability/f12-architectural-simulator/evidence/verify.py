"""F12 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from collections import Counter

checks = data["verdicts"]
assert Counter(checks.values()) == {"pass":29, "fail":1}
assert checks["create"] == "fail"
assert len(set(data["unscored"])) == 6
assert set(checks).isdisjoint(data["unscored"])
assert data["attachments"] == [[1,2,3,4]]*4
rows = data["parentingControl"]
assert len(rows) == len({(r["parented"], r["path"]) for r in rows}) == 6
for row in rows:
    assert row["path"] in ("cli","simulator-switch","simulator-no-switch")
    expected = row["parented"] and row["path"] != "simulator-switch"
    assert row["finalMatch"] and row["visits"] == ([1,2,3,4] if expected else [])
print("29 passes, 1 miss, 6 unscored. Four visits per affected fixture. Parenting control excluded from forecasts.")
