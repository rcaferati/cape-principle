"""Independent calculation on the published selection. No collection or network access."""
import hashlib
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run the checks with assertions enabled")
raw = Path(__file__).with_name("observations.json").read_bytes()
assert hashlib.sha256(raw).hexdigest() == "ad50fbb3c81f6576d8959de549dc30584e48ece0d5dc61a341bb716ed40ee000", "Evidence bytes changed"
data = json.loads(raw)

from collections import Counter

table = {(i,t,c,s):o for i,t,c,s,o in data}
assert len(table) == len(data) == 192
assert Counter(table.values()) == {"pass":165, "incomplete":4, "wrong":23}
for task, cap in [("copy",4096), ("rank",256), ("rank",1024), ("rank",4096)]:
    for scope in ["strings", "titles", "rows", "list"]:
        pairs = [(table[i,task,cap,scope] == "pass", table[i,task,cap,"titles"] == "pass")
                 for i in range(1, 13)]
        print(task, cap, scope, "passes, paired wins, losses", sum(a for a,b in pairs),
              pairs.count((True,False)), pairs.count((False,True)))
