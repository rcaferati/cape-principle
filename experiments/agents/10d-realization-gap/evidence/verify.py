"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "b18ea17993c65a84b9253f15efe93bf8b1747b7df1e484f298c849f3b25850ef", "Evidence bytes changed"
data = json.loads(raw)

from statistics import mean, variance
from math import sqrt

points = [0.0] * 3
var = tokens = prior = 0
assert [r["eligible"] for r in data] == [40,20,70,60,10]
assert sum(r["population"] for r in data) == 40320
for row in data:
    xs = row["targets"]
    assert len(xs) == row["eligible"] and all(len(v) == 6 and set(v) <= {0,1} for v in xs)
    w = row["population"] / 40320
    for j in range(3):
        points[j] += 100 * w * mean((x[j*2]+x[j*2+1])/2 for x in xs)
    diffs = [(x[4]+x[5]-x[2]-x[3])*50 for x in xs]
    var += w*w * variance(diffs) / len(xs)
    tokens += w * (row["reasoningMeans"][2] - row["reasoningMeans"][1])
    if row["group"] in ("either","moveOnly"):
        prior += w * mean(diffs) * 40320 / 24553
    if row["group"] == "mixed":
        mix = mean(sum(x[4:])*50 for x in xs)
delta = points[2] - points[1]
lo, hi = delta - 1.96 * sqrt(var), delta + 1.96 * sqrt(var)
assert [round(v,2) for v in [delta,lo,hi,mix,prior,tokens]] == [13.46,8.93,17.99,34.17,-2.98,365.75]
assert delta >= 5 and lo > 0 and mix >= 10 and prior > -5 and tokens > 0 and points[1] > points[0]
print("Weighted delivery", points, "difference", delta, "interval", lo, hi, "all five held")
