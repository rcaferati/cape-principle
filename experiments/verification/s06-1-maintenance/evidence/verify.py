"""S06 independent replay from the recorded truth tables, using only Python."""

from functools import lru_cache
from hashlib import sha256
from itertools import permutations, product
from pathlib import Path
import json
import sys


WRITERS = "12345"
DISPLAY = {2: "14", 5: WRITERS}
PUBLIC = {
    (0, "00000"): "12345",
    (0, "02030"): "54321",
    (1, "11111"): "31425",
    (1, "01230"): "25143",
}
COUNTS = ("cases", "correct", "final", "unsafe", "stale", "missed", "privateErrors")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "Repeated JSON key")
    return obj


@lru_cache(maxsize=64)
def reference(eligible):
    """The correct display is the greatest eligible ID in each delivered prefix."""
    schedules = []
    for order in permutations(WRITERS):
        peaks = ''.join(max(set(order[:i]) & eligible, default="0") for i in range(1, 6))
        actions = ''.join(new if new != old else "." for new, old in zip(peaks, "0" + peaks))
        schedules.append((''.join(order), actions, peaks))
    return schedules


@lru_cache(maxsize=512)
def replay_group(display, rows, eligible, omit):
    """Reuse a block only when every writer's truth row and required behavior agree."""
    private_goal = ''.join("0" if w in display else w for w in WRITERS)
    records = []
    cases = correct = final = unsafe = stale = missed = private_errors = 0
    for order, required, peaks in reference(eligible):
        if order == omit:
            continue
        shown = "0"
        actions = []
        snapshots = []
        slots = ["0"] * 5
        wrong_permission = out_of_order = False
        for writer in order:
            i = int(writer) - 1
            action = "."
            if writer not in display:
                slots[i] = writer
            elif rows[i][int(shown)] == "1":
                wrong_permission |= writer not in eligible
                out_of_order |= writer <= shown
                shown = action = writer
            actions.append(action)
            snapshots.append(shown)
        actual = ''.join(actions + snapshots + slots)
        records.append(actual)
        cases += 1
        correct += actual == required + peaks + private_goal
        final += shown == peaks[-1]
        unsafe += wrong_permission
        stale += out_of_order
        # Each revision is delivered once, so an omitted action cannot appear later.
        missed += bool(set(required) - set(actions) - {"."})
        private_errors += actual[10:] != private_goal
    return (cases, correct, final, unsafe, stale, missed, private_errors), ''.join(records).encode("ascii")


def evaluate(k, table, baseline=False):
    """Score every nonpublic schedule using a writer × pause × kind × display table."""
    require(type(k) is int and k in DISPLAY, "Invalid display-writer count")
    require(type(baseline) is bool, "Invalid baseline flag")
    require(type(table) is str and len(table) == 240 and set(table) <= {"0", "1"},
            "Expected 240 binary cells")
    display = DISPLAY[k]
    # Each writer occupies eight rows of six display states.
    blocks = [table[i:i+48] for i in range(0, len(table), 48)]
    for w, block in zip(WRITERS, blocks):
        require(w in display or "1" not in block, f"Private writer {w} has a publication rule")

    digest = sha256()
    totals = [0] * len(COUNTS)
    for pause in (0, 1):
        allowed = "0123" if baseline else ("0" if pause else "01")
        for kinds in product("0123", repeat=5):
            eligible = frozenset(w for w, flag in zip(WRITERS, kinds)
                                 if w in display and flag in allowed)
            starts = (pause * 24 + int(flag) * 6 for flag in kinds)
            rows = tuple(block[j:j+6] for block, j in zip(blocks, starts))
            omit = PUBLIC.get((pause, ''.join(kinds)))
            counts, chunk = replay_group(display, rows, eligible, omit)
            digest.update(chunk)
            totals = [a + b for a, b in zip(totals, counts)]
    require(totals[0] == 245756, "Incorrect holdout size")
    return {**dict(zip(COUNTS, totals)), "digest": digest.hexdigest()}


def audit(file):
    data = json.loads(Path(file).read_bytes(), object_pairs_hook=unique)
    rows = data["evaluations"]
    require(type(rows) is list and rows, "Expected nonempty evaluations")
    for i, item in enumerate(rows):
        wanted = evaluate(item["k"], item["table"], item["baseline"])
        got = item["score"]
        require(type(got) is dict and got.keys() == wanted.keys(), f"Evaluation {i} score keys")
        for key, value in wanted.items():
            require(type(got[key]) is type(value) and got[key] == value,
                    f"Evaluation {i} {key} differs, expected {value!r}, found {got[key]!r}")
    return {"evaluations": len(rows), "heldOutPerEvaluation": 245756}


if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    data = json.loads((root / 'data.json').read_bytes(), object_pairs_hook=unique)
    require(audit(root / 'controls.json')['evaluations'] == 40, 'Expected 40 controls')
    require(audit(root / 'data.json')['evaluations'] == 12, 'Expected 12 tables')
    expected = set(product('ABC', ('distributed', 'guarded'), (2,5)))
    used = set()
    total = 0
    for case in data['design']:
        cell = case['arm'], case['layout'], case['k']
        require(cell in expected, 'Duplicate or unexpected design')
        expected.remove(cell)
        for role, outcome in (('initial','firstPass'), ('submitted','finalPass')):
            index = case[role]
            require(type(index) is int and index in range(12), 'Table index')
            used.add(index)
            table = data['evaluations'][index]
            require(table['k'] == case['k'] and not table['baseline'], 'Wrong condition')
            require((table['score']['correct'] == 245756) is case[outcome], 'Mismatched outcome')
            total += int(case[outcome])
    require(not expected and len(used) == 12 and total == 24, 'Incomplete comparison')
    print('12 initial and 12 final passes across 12 sessions, 40 controls')
