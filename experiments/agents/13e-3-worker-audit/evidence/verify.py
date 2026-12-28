"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "f7692470dcd779eda1d337ef98779a9be8f3d35ab9e18a094a498203d90fe45c", "Evidence bytes changed"
data = json.loads(raw)

from random import Random

def compare(deltas):
    rng = Random(130005)
    assert len(deltas)==12
    draws = sorted(sum(rng.choice(deltas) for _ in range(12)) for _ in range(10000))
    return [round(100*x/480,4) for x in (sum(deltas), draws[249], draws[9749])]

parent = Path(__file__).resolve().parents[2]
instrument = json.loads((parent/"13e-builders/evidence/observations.json").read_text())
menus = ["singles","joined","mixed","lossy","live"]
eligible = instrument["opportunities"]
extra = set(eligible["joined"])-set(eligible["singles"])
assert len(extra)==12 and len(data)==12
delta = []
extra_solves = 0
for block in data:
    assert set(block)==set(menus)
    for key,flags in block.items():
        assert len(flags)==40 and all(type(x) is bool for x in flags)
        delivered = {f"J{i:02}" for i,x in enumerate(flags,1) if x}
        assert delivered <= set(eligible[key])
        if key=="joined":
            extra_solves += len(delivered & extra)
    delta.append(sum(block["joined"])-sum(block["singles"]))
totals = [sum(sum(block[m]) for block in data) for m in menus]
assert sum(delta)<24

assert totals==[1,7,1,5,0] and sum(totals)==14
assert compare(delta)==[1.25,0.4167,2.2917] and extra_solves==0
old = json.loads((parent/"13e-2-direct-worker/evidence/observations.json").read_text())
assert len(old)==len(data)
pairs = [(x,y) for a,b in zip(old,data) for m in menus for x,y in zip(a[m],b[m])]
assert len(pairs)==2400 and sum(x for x,y in pairs)==47
assert [pairs.count(key) for key in [(True,True),(True,False),(False,True)]]==[5,42,9]
difference = [d-sum(b["joined"])+sum(b["singles"]) for d,b in zip(delta,old)]
assert compare(difference)==[2.0833,0.2083,3.9583]
print("Matched interaction",compare(difference))

print("Deliveries",dict(zip(menus,totals)),"Joined minus Single",compare(delta))
