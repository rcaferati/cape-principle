"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "3e4d936c172db2c523dbdb1b116b97cd1f04b10e1cd4ef938d127be02e7ffe99", "Evidence bytes changed"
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

def radius_two(start):
    ball = {start}
    for _ in range(2):
        ball.update({apply(s,op,i,j) for s in ball for op in ("MOVE","SWAP")
                     for i in range(1,9) for j in range(1,9)})
    return ball

initial = radius_two("ABCDEFGH")
hits, missing = [0,0], [0,0]
samples = [[],[]]
for row in orders:
    witness = row["optimal"]
    target = row["target"]
    assert play(witness) == target
    # If distance is at most three, one move from the target enters the start ball.
    assert all(apply(target,op,i,j) not in initial for op in ("MOVE","SWAP")
               for i in range(1,9) for j in range(1,9))
    k = int(initial.isdisjoint(radius_two(target)))
    assert len(witness) == data["classes"][k]
    ok = row["recognize"] == ["hit","correct-no"][k]
    hits[k] += ok
    missing[k] += row["recognize"] == "incomplete"
    samples[k].append(ok)
assert hits == data["correct"] and missing == data["incomplete"]
assert list(map(len,samples)) == [200,200] and sum(hits)/4 == 63.25

def draw(source, state, n):
    while True:
        state ^= (state << 13) & 0xffffffff
        state ^= state >> 17
        state ^= (state << 5) & 0xffffffff
        yield source[(n * state) >> 32]

def interval(xs, den):
    xs.sort()
    return [round(100*xs[i]/den, 4) for i in (249, 9749)]

indices = draw(range(200),0x10e2026,200)
scores = [sum(group[next(indices)] for group in samples for _ in group) for _ in range(10000)]
assert interval(scores,400) == [59.5,67]
print("Balanced accuracy 63.25%, 95% interval 59.5 to 67")
