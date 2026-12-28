"""F12B · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from itertools import product

limits, thresholds = data["limits"], data["thresholds"]
assert data["unscored"] == 24
assert limits["actions"] == [0,1,2] and set(thresholds) == {"quiet","after","both"}
observed = {q["tokens"] for arms in thresholds.values() for rows in arms.values() for q in rows.values()}
assert limits["tokens"] == sorted({0} | observed)

def reach(group, actions, budget):
    return [{k for k,v in thresholds[group][m].items()
             if v["tokens"] <= budget and v["actions"] <= actions} for m in "BCD"]

checks = 0
for group, actions, budget in product(thresholds, limits["actions"], limits["tokens"]):
    b,c,d = reach(group, actions, budget)
    assert b <= c
    assert b <= (c | d)
    checks += 2
assert checks == 378
assert [len(x) for x in reach("both",2,350)] == [0,5,5]
assert [len(x) for x in reach("after",2,350)] == [5,5,5]
assert [len(x) for x in reach("quiet",1,131)] == [1,1,3]
print(checks, "inclusions hold. At 2 submissions and 350 tokens under both fault timings, B/C/D guarantee 0/5/5.")
