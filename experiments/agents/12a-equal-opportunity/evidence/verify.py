"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "2a27fc6314a3d832e49a02a2b81f6fa3723da4e6cedbd39c1dd9e3a41b7d0362", "Evidence bytes changed"
data = json.loads(raw)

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

tasks = data["menus"]
blocks = strata(tasks,[4,6,8])
seed = 0x12a2026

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

def scripted(t, agent, view):
    a, *b = t["hits"]
    order = t["order"] if view=="mixed" else [list(range(1,t["n"]+1))]*5
    gaps = [(j,k) for j,k in enumerate(order[0]) if k not in a]
    def value(i):
        sequence = order[i+1]
        if agent == "slot":
            return sum(sequence[j] in b[i] for j,_ in gaps)
        return sum(k in b[i] and (agent=="key" or abs(sequence.index(k)-j)<=1)
                   for j,k in gaps)
    choice = max(range(4), key=value)
    return len(set(a+b[choice]))==t["n"]

for rule,expected in [("key",120),("window",61),("slot",27)]:
    assert sum(scripted(t,rule,"mixed") for t in tasks)==expected
    assert all(scripted(t,rule,"aligned") for t in tasks)

flags = {(i,a,r,v):ok for i,a,r,v,ok in data["observations"]}
assert len(flags)==len(data["observations"])==960
for model,expected in [("qwen",[-1.666667,-8.333333,5]), ("smol",[0.833333,-3.333333,5])]:
    change = [sum(flags[i,model,r,"aligned"] - flags[i,model,r,"mixed"] for r in (1,2))
              for i in range(1,121)]
    actual = estimate(change,2)
    assert actual == expected and actual[0] < 5
    print(model, "paired alignment change and 95% interval", actual)
