"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "02f78156a6d97666f13f741e7c01c2ac1f178e00a208368b7ac336c6a32eb85f", "Evidence bytes changed"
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

assert totals==[17,13,0,17,0]
assert compare(delta)==[-0.8333,-2.2917,0.625]
assert extra_solves==1 and sum(totals)==47

print("Deliveries",dict(zip(menus,totals)),"Joined minus Single",compare(delta))
