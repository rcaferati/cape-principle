"""F02B · Recalculate the published subset offline."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run with assertions enabled.")
data = json.loads(Path(__file__).with_name("data.json").read_text(encoding="utf-8"))

from statistics import median

assert len(data["boards"]) == 32
for n, board in enumerate(data["boards"], 1):
    assert set(board) == set("ABC")
    layers = 208 + sum((202, 197, 201)[j % 3] for j in range(n-1))
    for name, variant in board.items():
        assert len(variant["edits"]) == 2
        for row in variant["edits"]:
            assert row["postScans"] == 3
            assert row["lookup"] == (layers-1 if name == "A" else 0)
            if name == "A":
                assert row["preflight"] == layers
            else:
                assert row["preflight"] == 27
        assert variant["preview"] == (layers*2 if name == "C" else 0)
    assert board["B"]["edits"] == board["C"]["edits"]
assert 1 - 27 / layers >= 0.90
timings = data["receiptsMs"]
assert len(timings) == 7
for tag, blocks in timings.items():
    assert len(blocks) == 2
    med = {m: [median(b[m][j] for b in blocks) for j in (0, 1)] for m in "ABC"}
    assert med["C"][0] < med["B"][0] < med["A"][0]
    assert med["B"][1] < min(med["A"][1], med["C"][1])
    held = med["A"][1] < med["C"][1]
    assert held == (tag in ("wrapper", "direct", "shared", "default"))
    print(tag, "receipt medians in ms", {m: [round(t, 2) for t in med[m]] for m in med}, "L1", "held" if held else "missed")
