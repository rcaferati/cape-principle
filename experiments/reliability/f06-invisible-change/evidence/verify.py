"""F06 · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

layouts, faults = data["layouts"], data["faults"]
assert len(layouts) == 150 and all(len(row) == 6 for row in layouts)
assert all(not correct or visual for row in layouts for visual, correct in row)
visual = [sum(pair[0] for pair in m) for m in zip(*layouts)]
passes = [sum(pair[1] for pair in m) for m in zip(*layouts)]
assert visual == [150, 0, 1, 150, 150, 150]
assert passes == [150, 0, 1, 150, 0, 0]
assert len(faults) == 2048 and {mask for mask, _ in faults} == set(range(2048))
assert all(ok == (mask == 0) for mask, ok in faults)
escapes = [sum(not ok and mask & ((1 << n)-1) == 0 for mask, ok in faults) for n in (0, 3, 10, 11)]
assert escapes == [2047, 255, 1, 0]
print("Visual matches", sum(visual), "contract failures among matches", sum(visual)-sum(passes), "probe misses", escapes)
