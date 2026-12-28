"""Post-run audit of the overlap of two incomplete observation strategies."""
from collections import Counter
from verify import verify, require, read, DISPLAYS

data = verify()
lines = read("traces/js.txt").decode().splitlines()
counts = Counter()
witnesses = []
for i, row in enumerate(data["rows"]):
    if row["mask"] != 3 or not data["contrasts"][i // 4]["collision"]:
        continue
    table = DISPLAYS[row["profile"]]
    owners = [list(map(int, slot.split(",")[1:3])) for slot in lines[i].split()]
    required = [step["required"] for step in row["steps"]]
    require(owners != required, "Expected an incorrect ownership history")
    correct_end = owners[-1] == [0, 0]
    same_values = all([table[x] for x in actual] == [table[x] for x in expected]
                      for actual, expected in zip(owners, required))
    counts[correct_end, same_values] += 1
    if correct_end and same_values:
        witnesses.append((i + 1, row["policy"]))

require(counts == {(True, True): 8, (True, False): 14,
                   (False, True): 10, (False, False): 18}, "Observation overlap")
require({rule for _, rule in witnesses} == {3}, "Unexpected rule in overlap")
print("Collision counts by (correct final owner, correct display throughout)")
print(dict(counts))
print("Missed by both checks, all Reset. One-based lines", [i for i, _ in witnesses])
