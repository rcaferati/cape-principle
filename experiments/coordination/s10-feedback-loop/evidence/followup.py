"""Post-run comparison of identical observable prefixes and different futures."""
from verify import read, require, verify

results = verify()
traces = read("traces/js.txt").decode().splitlines()
bank = {(r["input"], r["c"], r["f"], r["policy"], r["mask"]):
        (r, [slot.split(",") for slot in traces[i].split()])
        for i, r in enumerate(results["rows"])}


def observable(frame):
    # Deliveries, writes, both revisions, clock and ordered queue. Only the
    # internal remaining credit balance is excluded from this comparison.
    return frame[:4] + frame[5:]


for c, split, drained in [(1, 11, 21), (3, 31, 61)]:
    always, a = bank[0, c, 2, 0, 3]
    fuse, b = bank[0, c, 2, 4, 3]
    first = next(t for t, (x, y) in enumerate(zip(a, b), 1)
                 if observable(x) != observable(y))
    require(first == split and a[first - 1][6] != b[first - 1][6], "divergence")
    require(all(x[4] != y[4] for x, y in zip(a, b)), "credit distinction")
    require(fuse["prefixes"][-1]["settledAt"] == drained, "fuse termination")
    require(always["prefixes"][-1]["status"] == "growing", "growth")
    print(f"Interval {c}. Same observable transitions through tick {first-1}. "
          f"Queues diverge at {first}. Fuse drains at {drained}.")

for t in (8, 64):
    def totals(copies):
        trace = bank[0, 1, copies, 0, 3][1][:t]
        return sum(frame[1] == "2" for frame in trace), len(trace[-1][6])
    counts = (totals(1), totals(2))
    expected = ((4, 1), (3, 9)) if t == 8 else ((32, 1), (42, 65))
    require(counts == expected, "duplicate and queue totals")
    print(f"Tick {t}. (Duplicates, pending) with one and two copies {counts}")
