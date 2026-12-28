"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "a93f46e19428f6c72100349d32dac3f44703b9a19283919ed26b265056348256", "Evidence bytes changed"
data = json.loads(raw)

from statistics import mean

assert set(data) == {"anonymous", "archive"}
for source, encodings in data.items():
    assert set(encodings) == {"o200k_base", "cl100k_base"}
    for encoding, tables in encodings.items():
        assert len(tables) == 4
        for name, table in tables.items():
            assert len(table["answers"]) == 1023
            masks = [i for i in range(1, 1024) if bin(i).count("1") == 8]
            assert len(masks) == 45
            means = []
            for mode in ["titles", "rows"]:
                weights = table[mode]
                totals = [sum(x for j, x in enumerate(weights) if i & (1 << j)) for i in masks]
                assert len(weights) == 10 and sum(totals) == 36 * sum(weights)
                means.append(mean(totals))
            means.extend([table["list"], mean(table["answers"][i-1] for i in masks)])
            if name == "Studies" and source == "archive" and encoding == "o200k_base":
                assert [round(v, 1) for v in means] == [5323.2, 38973.6, 51263, 139.6]
                assert round(means[2] / means[3]) == 367
            print(source, encoding, name, means)
