"""Independent check of the F09 projection linked from the handoff calculation."""
import json
import sys
from pathlib import Path


def require(ok, label):
    if not ok:
        raise ValueError(label)


data = json.loads(Path(sys.argv[1]).read_bytes())
require(data["encodings"][0] == "o200k_base", "Wrong token comparison")
rows = json.loads(Path("results.json").read_bytes())["f09"]
seen = set()
bins = [dict(groups=i, sequences=0, native=0, reserve=0, completeCost=32 + 20*i) for i in range(1,9)]
budgeted = dict(native=0, reserve=0)
for session in data["sessions"]:
    groups = session["groups"]
    require(all(groups) and "".join(groups) == "ABCDEFGH", "Invalid queue")
    require(tuple(groups) not in seen, "Repeated queue")
    seen.add(tuple(groups))
    row = bins[len(groups)-1]
    row["sequences"] += 1
    for arm in budgeted:
        steps = session["plans"][arm]
        require([e["group"] for e in steps] == groups[:len(steps)] and steps[0]["ok"], "Wrong grouping")
        done = len(steps) == len(groups) and all(e["ok"] for e in steps)
        require(done == (arm == "reserve" or len(groups[0]) > 1), "Completion")
        if len(groups[0]) == 1:
            require(sum(steps[0]["prices"][0]) == 24, "Price of first singleton")
        if done:
            cost = sum(sum(e["prices"][0]) for e in steps)
            require(cost == row["completeCost"], "Wrong completion price")
            row[arm] += 1
            budgeted[arm] += int(cost <= 132)
require(len(seen) == 128 and bins == rows, "Queue totals")
require(budgeted == dict(native=57, reserve=99), "132-token limit")
print("Verified F09 projection at unrestricted and 132-token budgets.")
