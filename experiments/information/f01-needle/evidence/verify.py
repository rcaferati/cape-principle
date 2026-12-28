"""F01 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

for source in ("archive", "anonymous"):
    sample = data[source]
    prices = sample["prices"]
    boards = sample["boards"]
    assert len(prices) == 45 and len(boards) == 93
    assert {(b["size"], b["slot"]) for b in boards} == {
        (n, slot) for n in range(1, 33) for slot in (0, n // 2, n-1)}
    for i, enc in enumerate(("o200k_base", "cl100k_base")):
        fit = {}
        for b in boards:
            end = b["slot"] // 4 + 1
            assert len(b["pages"]) >= end
            charges = [0, sum(page[i] for page in b["pages"][:end]), b["index"][i]]
            counts = [sum(t[i] + charge <= 256 for t in prices) for charge in charges]
            counts.append(45 if b["all"][i] <= 256 else 0)
            fit[b["size"], b["slot"]] = counts
        first, last = fit[32, 0], fit[32, 31]
        if source == "archive" and i == 0:
            assert first[:2] == [45, 45] and last == [45, 0, 0, 0]
            assert [fit[n, n-1][2] for n in (9, 10, 11)] == [30, 8, 0]
            sizes = {b["size"]: b["bytes"] for b in boards}
            assert 29 <= sizes[32] / sizes[1] <= 35
        print(source, enc, "answer / pages / index / all at first and last", first, last)
