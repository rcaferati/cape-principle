"""F04 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from itertools import permutations
from collections import Counter

orders = data["orders"]
assert len(orders) == 5040 and set(orders) == {"A"+"".join(seq) for seq in permutations("BCDEFGH")}
assert len(data["books"]) == 2

def ledger(book, order, log, method, retry):
    prices = book["price"]
    parents, lookups = log
    assert len(parents) == 8 and len(lookups) == 7
    total = sum(prices["open"])
    ends = []
    for j, target in enumerate(order):
        source = "-" if j == 0 or method == 0 else order[j-1] if method == 1 else parents[j]
        if j and method:
            assert source in order[:j]
        edge = source + target
        request, response = prices["edge"][edge]
        if method in (2, 3) and j:
            assert request + response == min(sum(prices["edge"][p + target]) for p in order[:j])
        if method == 3 and j:
            total += prices["list"] + lookups[j-1]
        if retry and j == 1:
            state = data["stale"][edge]
            assert state["history"] and not state["pass"] and state["found"] == "A"
            total += request + prices["reject"] + sum(prices["drop"])
        total += request + response
        ends.append(total)
    return ends

for encoding, book in enumerate(data["books"]):
    assert len(book["log"]) == len(orders)
    for retry in (False, True):
        traces = [[ledger(book, o, row, m, retry) for o,row in zip(orders, book["log"])] for m in range(4)]
        counts = [Counter(sum(t <= 768 for t in ends) for ends in group) for group in traces]
        if encoding == 0 and not retry:
            assert counts == [{1:5040}, {3:1584,4:3096,5:360}, {4:2124,5:2916}, {3:3840,4:1200}]
            i = orders.index("ABDCGHFE")
            latest, archive = traces[1][i][-1], traces[2][i][-1]
            assert (latest, archive) == (926, 879) and 1-archive/latest > 0.01
            i = orders.index("AHBGCFDE")
            assert 1-traces[2][i][-1]/traces[1][i][-1] >= 0.1
        if encoding == 1:
            if retry:
                assert counts == [{1:5040},{2:1560,3:1824,4:1380,5:276},{2:720,3:1536,4:1512,5:1272},{2:2160,3:2112,4:768}]
            else:
                assert counts == [{1:5040},{3:840,4:2724,5:1348,6:128},{5:2224,6:2816},{3:480,4:4560}]
        if encoding == 0 and retry:
            assert counts == [{1:5040}, {2:2520,3:1848,4:672}, {2:2160,3:1488,4:1392}, {1:720,2:2640,3:1680}]
        print(encoding, "stale" if retry else "clean", "768-token distributions", counts)
