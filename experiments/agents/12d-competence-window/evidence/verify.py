"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "6c58d49d98dee0b8b9b54fe720061250e903a0cac295f7f6de40ec7ecccf4e14", "Evidence bytes changed"
data = json.loads(raw)

import array

seed = 0x12d2026
expected = [[20.963542, 16.276042, 25.651042], [19.921875, 16.276042, 23.567708], [15.885417, 9.375, 22.135417], [14.322917, 5.729167, 22.65625], [-1.822917, -6.25, 2.473958], [1.822917, -1.171875, 4.817708], [6.770833, 1.041667, 12.239583], [5.729167, -1.302083, 12.5]]
verdicts = [True, True, True, True, False, False, True, False]
blocks = [[i-1 for i in group] for group in data["strata"]]
assert len(blocks)==8 and sorted(sum(blocks,[]))==list(range(384))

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
