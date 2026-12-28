"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "4f7fc54260ca4bb829349d2836075d25c09dad30368a98517cac9a62a133001b", "Evidence bytes changed"
data = json.loads(raw)

def size(node):
    return 1 + sum(map(size, node[1:]))

assert len(data["directories"]) == len(data["traceIndex"]) == len(data["trees"]["indices"]) == 4
for tree, trace in zip(data["trees"]["indices"], data["traceIndex"]):
    root = data["trees"]["templates"][tree]
    costs = [size(row) - 1 for row in root[1:] if row[0] == "row"]
    assert len(costs) == 10
    expected = []
    for mask in range(1, 1024):
        selected = [c for j, c in enumerate(costs) if mask & (1 << j)]
        expected.append([sum(selected), size(root) - len(selected)])
    assert expected == data["traces"][trace]
print("4,092 selections matched both excess scan counts")
