"""F05 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from statistics import mean

plans = data["plans"]
assert set(plans) == {"stack", "private", "lookup", "retained", "selective"}

def observe(refs, enc):
    assert len(refs) == 20
    events = [data["events"][r] for r in refs]
    ids = [e["setting"] for e in events]
    assert ids[:10] == list(range(1, 11)) and sorted(ids[10:]) == ids[:10]
    cost = 0
    start = 0
    continuous = 20
    ends = []
    for j, event in enumerate(events):
        bit = 1 << (event["setting"]-1)
        assert event["before"] == start
        assert event["published"][-1] == event["target"] == start ^ bit
        if any((state ^ start) & ~bit for state in event["published"]):
            continuous = min(continuous, j)
        start = event["target"]
        cost += event["prices"][enc]
        ends.append(cost)
    return ids[10:], ends, continuous

for i in range(2):
    ledgers = {m:[observe(refs, i) for refs in p["primary"]] for m,p in plans.items()}
    for p in plans.values():
        observe(p["illustration"], i)
    orders = [tuple(x[0]) for x in ledgers["stack"]]
    assert len(orders) == len(set(orders)) == 512
    for order in orders:
        choices = list(range(1,11))
        for decision in order:
            assert decision in (choices[0], choices[-1])
            choices.remove(decision)
    for m, runs in ledgers.items():
        assert [tuple(x[0]) for x in runs] == orders
        assert sum(n < 20 for _, _, n in runs) == (511 if m == "stack" else 0)
        credits = [sum(t <= 448 for t in costs) for _,costs,_ in runs]
        protected = [min(c, row[2]) for c,row in zip(credits,runs)]
        expected = {"stack": [17.9609375, 18.53515625][i], "private": [17.9609375, 18.53515625][i],
                    "lookup": 19, "retained": 20, "selective": 20}
        assert mean(credits) == expected[m]
        assert mean(protected) == (11 if m == "stack" else expected[m])
        print(i, m, "final and continuous at 448", mean(credits), mean(protected))
    if i == 0:
        diff = [sum(t <= 448 for t in private[1])-live[2]
                for private,live in zip(ledgers["private"],ledgers["stack"])]
        assert sum(d > 0 for d in diff) == 511 and diff.count(0) == 1
        lookup, retain = [[e[1] for e in ledgers[m]] for m in ("lookup", "retained")]
        assert mean(x[11]-y[11] for x,y in zip(lookup,retain)) == 0.25
        assert [mean(x[-1] for x in paths) for paths in (lookup, retain)] == [452, 366]
