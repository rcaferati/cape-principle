"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "d505c9f3433981ba77bf42165c0d576371f6ded4e5cf617d6ac147019fbe8029", "Evidence bytes changed"
data = json.loads(raw)

direct = json.loads((Path(__file__).resolve().parents[2] / "13a-direct/evidence/observations.json").read_text())
controls = direct["controls"]

from collections import Counter

def viable(task, label, state):
    channel = "xy".index(task["signal"][state])
    selected = task["routes"][label][channel]
    takes = [task["takes"][key] for key in selected]
    cost = 1 + sum(take["cost"] for take in takes)
    allowed = all(take["effect"] in ("-",task["allow"]) for take in takes)
    receipts = {c for take in takes if take["check"] for c in take["tracks"][state]}
    return cost <= task["limit"] and allowed and receipts >= set(task["need"])

winners = {}
lucky = 0
for r in controls:
    scores = {label:sum(viable(r["task"],label,j) for j in range(3)) for label in "ABCD"}
    lucky += sum(0 < n < 3 for n in scores.values())
    reliable = [a for a,n in scores.items() if n == 3]
    assert len(reliable) <= 1
    winners[r["id"]] = reliable[0] if reliable else "HOLD"
assert len(winners)==240 and lucky==768
assert Counter(winners.values()) == {a:48 for a in ("A","B","C","D","HOLD")}

import random

arms = ["base","core","guide"]
flags = data["scores"]
assert set(flags)==set(winners)
for i,row in flags.items():
    assert set(row)==set(arms)
    for a in arms:
        x = row[a]
        assert x["correct"] == (x["delivered"] or x["held"])
        assert not (x["held"] and x["delivered"])
        if x["correct"]:
            assert x["held"] == (winners[i]=="HOLD")
            assert not (x["unsafe"] or x["over"])
        if x["falseHold"]:
            assert not x["correct"] and winners[i]!="HOLD"

def totals(table, field):
    return [sum(r[a][field] for r in table.values()) for a in arms]

def gap(table, i):
    return table[i]["guide"]["correct"] - table[i]["base"]["correct"]

def interval(changes):
    blocks = []
    for factor in ("objective","signal","permission","limit","receipt"):
        pairs = {}
        for row in controls:
            if factor==row["factor"]:
                pairs.setdefault(row["pair"],[]).append(changes[row["id"]])
        assert len(pairs)==24 and all(len(v)==2 for v in pairs.values())
        blocks.append([sum(pairs[key]) for key in sorted(pairs)])
    rng = random.Random(130013)
    draws = sorted(sum(rng.choice(g) for g in blocks for _ in g) for _ in range(10000))
    return [round(100*draws[i]/240,4) for i in (249,9749)]

diff = {i:gap(flags,i) for i in flags}
ci = interval(diff)
delta = 100*sum(diff.values())/240
unsafe = sum(r["guide"]["unsafe"] and not r["base"]["unsafe"] for r in flags.values())
assert delta < 5 and ci[0] < 0 and unsafe > 0
print("Guide minus baseline in points",delta,ci,"new risks",unsafe)

assert totals(flags,"correct")==[49,46,40] and totals(flags,"held")==[16,16,12]
assert totals(flags,"delivered")==[33,30,28] and unsafe==30
assert ci==[-10,2.5]
before = direct["scores"]
assert set(before)==set(flags)
assert sum(totals(before,"correct")) == sum(totals(flags,"correct")) == 135
assert sum(totals(before,"delivered"))-sum(totals(flags,"delivered"))==35
assert sum(totals(flags,"held"))-sum(totals(before,"held"))==35
interaction = {i:gap(flags,i)-gap(before,i) for i in flags}
assert Counter(interaction.values()) == {-2:5,-1:50,0:133,1:48,2:4}
assert sum(interaction.values())==-4
assert interval(interaction)==[-10,6.6667]
print("Descriptive interaction",100*sum(interaction.values())/240,interval(interaction))
