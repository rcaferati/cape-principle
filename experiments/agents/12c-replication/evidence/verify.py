"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "7c2cf3114df83c78970cb2f56d889da56c37b6647999e3040c5e5acf4b19f107", "Evidence bytes changed"
data = json.loads(raw)

import array

seed = 0x12c2026
expected = [[3.645833, -4.166667, 11.979167], [-1.5625, -8.854167, 5.208333], [0.520833, -9.895833, 10.9375], [-2.604167, -12.5, 7.291667]]
verdicts = [False, False, False, False]
blocks = [[i-1 for i in group] for group in data["strata"]]
assert len(blocks)==8 and sorted(sum(blocks,[]))==list(range(192))

from itertools import product
import array

def strata(tasks, sizes):
    blocks = [[] for n in sizes for c in range(4)]
    for i, t in enumerate(tasks):
        assert t["id"] == i+1
        universe = set(range(1,t["n"]+1))
        assert all(set(p) == universe for p in t["order"])
        answers = [j for j,hit in enumerate(t["hits"][1:]) if set(t["hits"][0]+hit) == universe]
        assert len(answers) == 1
        blocks[sizes.index(t["n"])*4+answers[0]].append(i)
    assert all(blocks) and sum(map(len,blocks)) == len(tasks)
    return blocks

assert strata(data["menus"],[6,8]) == blocks
def identity(hits):
    return tuple(sorted(tuple(r) for r in hits))
old = {identity(h) for h in data["excluded"]}
fresh = {identity(t["hits"]) for t in data["menus"]}
assert len(data["excluded"])==240 and len(fresh)==192 and old.isdisjoint(fresh)

def resample(blocks, state):
    for _ in range(10000):
        for group in blocks:
            for _ in group:
                state = (1664525*state + 1013904223) % 2**32
                yield group[(state*len(group)) >> 32]

indices = array.array("H", resample(blocks, seed))
n = sum(map(len, blocks))
def estimate(vector, factor=1):
    assert len(vector) == n
    totals = sorted(sum(map(vector.__getitem__, indices[i:i+n])) for i in range(0,len(indices),n))
    return [round(100*x/(n*factor),6) for x in (sum(vector),totals[249],totals[9749])]

bits = {(i,a,v,c):int(ok) for i,a,v,c,ok,*rest in data["rows"]}
assert len(bits)==len(data["rows"])==4*n*len(data["caps"])
measurements = {}
for agent in ["qwen","smol"]:
    def column(view, cap):
        return [bits[i,agent,view,cap] for i in range(1,n+1)]
    m0,a0 = column("mixed",0), column("aligned",0)
    for cap in data["caps"]:
        m,a = column("mixed",cap), column("aligned",cap)
        deltas = [x-y for x,y in zip(a,m)]
        interaction = [d-x+y for d,x,y in zip(deltas,a0,m0)]
        overall = [x+y-u-v for x,y,u,v in zip(a,m,a0,m0)]
        margin = [2*(x+y)-1 for x,y in zip(a,m)]
        measurements[agent,cap] = {"delta":(deltas,1), "interaction":(interaction,1),
                                    "workGain":(overall,2), "above":(margin,4)}
        print(agent,cap,"mixed",sum(m),"aligned",sum(a),"interaction",100*sum(interaction)/n)
for j,test in enumerate(data["tests"]):
    values = measurements[test["agent"],test["cap"]][test["metric"]]
    result = estimate(*values)
    held = result[0]>=5 and result[1]>0
    assert result==expected[j] and held==verdicts[j], (j,result,expected[j])
    print("P"+str(j+1), test["agent"],test["metric"],result,"held" if held else "missed")
