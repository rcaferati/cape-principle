"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "ca81f7dd946804f65d56c86edfdb4cf290bb38d760abc40fa7e14714b5f19d7d", "Evidence bytes changed"
data = json.loads(raw)

folder = Path(__file__).resolve().parents[2] / "10e-1-recognition" / "recognition"
orders = json.JSONDecoder().raw_decode((folder / "data.js").read_text().split("=", 1)[1].lstrip())[0]["orders"]
assert len(orders) == len({o["target"] for o in orders}) == 400

def apply(state, op, i, j):
    assert op in ("SWAP","MOVE") and 1 <= i <= 8 and 1 <= j <= 8
    v = list(state)
    if op == "SWAP":
        v[i-1], v[j-1] = v[j-1], v[i-1]
    else:
        v.insert(j-1, v.pop(i-1))
    return "".join(v)

def play(actions):
    state = "ABCDEFGH"
    for a in actions:
        state = apply(state, *a)
    return state

from collections import Counter

panels = [Counter(), Counter()]
changes = []
for row in orders:
    if len(row["optimal"]) != 4:
        continue
    passed = []
    for j, arm in enumerate(["baseline", "confirmed"]):
        record = row[arm]
        actions, outcome = record["actions"], record["outcome"]
        if actions is None:
            assert outcome in ("incomplete", "false-abstain")
        else:
            ok = play(actions) == row["target"]
            assert outcome == ("over-budget" if len(actions)>4 else "pass" if ok else "wrong")
        panels[j][outcome] += 1
        passed.append(outcome == "pass")
    changes.append(passed[1] - passed[0])
for name, label in [("pass","solved"), ("false-abstain","abstain"), ("incomplete","cutoff")]:
    assert [panel[name] for panel in panels] == data[label]
assert len(changes) == 200 and changes.count(1) == 21 and changes.count(-1) == 38

def draw(source, state, n):
    while True:
        state ^= (state << 13) & 0xffffffff
        state ^= state >> 17
        state ^= (state << 5) & 0xffffffff
        yield source[(n * state) >> 32]

def interval(xs, den):
    xs.sort()
    return [round(100*xs[i]/den, 4) for i in (249, 9749)]

stream = draw(changes,0x10e2026,200)
sims = []
for _ in range(10000):
    sims.append(sum(next(stream) for _ in changes))
    # The next 200 draws belong to the other recognition stratum.
    for _ in changes:
        next(stream)
assert interval(sims,200) == [-16,-1]
print("Change", sum(changes)/2, "points, 95% interval -16 to -1")
