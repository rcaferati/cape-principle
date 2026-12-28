"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "9fed0773f3aec029fb3fbc9d7eb44ff9fac97d5a1bf35ebd4c3da15793791a94", "Evidence bytes changed"
data = json.loads(raw)

def draw(source, state, n):
    while True:
        state ^= (state << 13) & 0xffffffff
        state ^= state >> 17
        state ^= (state << 5) & 0xffffffff
        yield source[(n * state) >> 32]

def interval(xs, den):
    xs.sort()
    return [round(100*xs[i]/den, 4) for i in (249, 9749)]

assert len(data) == 178 and all(len(row)==8 for row in data)
assert sum(row.count("unverified") for row in data) == 2
values = [[int(x=="pass") for x in row] for row in data]
assert list(map(sum,zip(*values))) == [20,20,43,47,49,56,47,51]
full = [r for r,v in zip(values,data) if "unverified" not in v]
assert len(full) == 176 and sum(v[7]-v[3] for v in full)==5
assert sum((r[3]=="cutoff")-(r[7]=="cutoff") for r in data)==70
changes = [(r[7]-r[3], r[7]-r[3]-r[6]+r[2], r[7]-r[5]) for r in values]
stream = draw(changes,0x10f2026,178)
sims = [[],[],[]]
for _ in range(10000):
    columns = zip(*(next(stream) for _ in changes))
    for samples,col in zip(sims,columns):
        samples.append(sum(col))
for j,expected in enumerate([[-6.18,10.67],[-12.92,12.92],[-11.24,5.62]]):
    ci = [round(x,2) for x in interval(sims[j],178)]
    assert ci == expected
    print(["Confirmed gain", "Interaction", "Late change"][j],sum(c[j] for c in changes)*100/178,ci)
