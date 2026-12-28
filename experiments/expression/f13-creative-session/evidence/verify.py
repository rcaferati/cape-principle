"""F13 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from itertools import accumulate

assert len(data["runs"]) == 4
assert data["verdicts"] == {"P"+str(j): j != 4 for j in range(1,9)}
totals = {}
for r in data["runs"]:
    lost = r["fault"] == "lost"
    assert set(r["prices"]) == {"o200k_base","cl100k_base"}
    assert r["stages"] == ["setup","inspect","first","batch","combine","refine"] + (["recover"] if lost else []) + ["promote"]
    for enc, methods in r["prices"].items():
        assert set(methods) == {"direct","compact","prepared"}
        for method, prices in methods.items():
            assert len(prices) == len(r["stages"])
            assert (prices[5][1] == 0) == lost
            costs = list(accumulate(sum(row) for row in prices))
            totals[r["client"],r["fault"],enc,method] = costs[-1]
            if method == "direct" and enc == "o200k_base":
                assert sum(w for j,w in [(2,1),(3,5),(4,1)] if costs[j] <= 3072) == 7
                assert (costs[-2] <= 3072) == (costs[-1] <= 3072) == (r["client"] == "cli")
for j,history in enumerate(("quiet","lost")):
    def result(method, enc="o200k_base"):
        return [totals[c,history,enc,method] for c in ("mcp","cli")]
    direct = result("direct")
    compact = result("compact")
    prepared = result("prepared")
    assert direct == [[4086,1368],[4170,1379]][j]
    assert result("direct","cl100k_base") == [[4034,1353],[4116,1364]][j]
    assert compact == [[2386,1368],[2473,1379]][j]
    assert prepared == [[228,204],[235,211]][j] and max(prepared) <= 512
    assert 2*(compact[0]-compact[1]) < direct[0]-direct[1]
    print(history, "direct, compact and prepared", direct, compact, prepared)
