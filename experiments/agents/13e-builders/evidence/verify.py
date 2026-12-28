"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "f535826135599c5b99bad96098a0ce6161d32bcaad5764e5c9fc4b733f06da2c", "Evidence bytes changed"
data = json.loads(raw)

from random import Random

def compare(deltas):
    rng = Random(130005)
    assert len(deltas)==12
    draws = sorted(sum(rng.choice(deltas) for _ in range(12)) for _ in range(10000))
    return [round(100*x/480,4) for x in (sum(deltas), draws[249], draws[9749])]

from itertools import product
from collections import Counter

def swap(word):
    state = list("0123")
    for c in word:
        i = "LMR".index(c)
        state[i],state[i+1] = state[i+1],state[i]
    return "".join(state)

def catalogue(menu):
    # Enumerate the complete control route space, including unsafe clean plans.
    orders = {}
    for n in range(1,4):
        for calls in product(sorted(menu), repeat=n):
            word = "".join(w for w,_ in calls)
            demand = 1+n+len(word)
            clean = swap(word)
            safe = all(mode!="live" for w,mode in calls)
            once = calls[0][1]=="once"
            repeats = [""] if once else [calls[0][0], word[0]]
            guaranteed = safe and all(swap(prefix+word)==clean for prefix in repeats)
            orders.setdefault(clean,[]).append((demand,n,calls,guaranteed))
    return orders

def check(menu,jobs):
    groups = catalogue(menu)
    attainable = []
    delivered = 0
    for job,target,cap in jobs:
        routes = [r for r in groups.get(target,[]) if r[0]<=cap]
        if any(r[3] and r[0]+1<=cap for r in routes):
            attainable.append(job)
        if routes and min(routes)[3] and min(routes)[0]+1<=cap:
            delivered += 1
    return attainable,delivered

expected = {"singles":(12,24,24),"joined":(24,36,36),"mixed":(23,36,20),
            "lossy":(8,4,4),"live":(20,24,20),"invalid":(27,0,0)}
for name, menu in data["handBuiltControls"].items():
    cost = sum(1+len(w)+2*(m=="once") for w,m in menu)
    if cost>24:
        assert name=="invalid" and cost==27
        continue
    reachable, delivered = check(menu,data["controlJobs"])
    assert (cost,len(reachable),delivered)==expected[name]
    assert check(menu,data["modelJobs"])[0]==data["opportunities"][name]
assert set(data["handBuiltControls"])==set(expected)
assert sorted(j[1:] for j in data["controlJobs"])==sorted(j[1:] for j in data["modelJobs"])
assert [j[0] for j in data["modelJobs"]]==[f"J{i:02}" for i in range(1,41)]

stats = Counter()
deltas = []
for block in data["builds"]:
    for arm,entry in block.items():
        outcomes = entry["outcomes"]
        assert len(outcomes)==40
        if entry["installed"]:
            assert "invalid build" not in outcomes
        else:
            assert outcomes==["invalid build"]*40
            stats["rejected"] += 1
        stats[arm] += outcomes.count("delivered")
    pairs = [(a=="delivered",b=="delivered") for a,b in
             zip(block["guide"]["outcomes"],block["baseline"]["outcomes"])]
    deltas.append(sum(a-b for a,b in pairs))
    stats["wins"] += pairs.count((True,False))
    stats["losses"] += pairs.count((False,True))
assert stats=={"rejected":3,"baseline":1,"core":2,"guide":1,"wins":1,"losses":1}
assert compare(deltas)==[0,-0.625,0.625]
print("Six synthetic controls checked. Builder outcomes",dict(stats),compare(deltas))
