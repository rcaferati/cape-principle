"""Independent S06.3 replay. Run with python3 -B verify.py [results.json].

The only inputs to the replay are the rules and history families below.
JavaScript supplies the claims to check, including a digest of every trace.
"""
from collections import Counter
from functools import reduce
from hashlib import sha256
from itertools import permutations, product
from operator import or_
from pathlib import Path
import json
import re
import sys


ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


POLICIES = dict(M="m", R="mr", F="mf", S="ms", A="mrfs")
FRAMES = (1, 2, 3, 5)
PUBLIC = 9
RESERVED = 366
EPOCH, SUCCESS, FRESHNESS = 1, 2, 4


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "Duplicate JSON key")
    return obj


def same(actual, expected, label):
    # Python's usual equality would also accept true for 1 and false for 0.
    require(json.dumps(actual) == json.dumps(expected),
            f"{label} differs, expected {expected}, got {actual}")


def freeze(seal):
    manifest = (ROOT / "freeze.sha256").read_bytes()
    lock = re.search(r"""export const seal\s*=\s*['"]([0-9a-f]{64})['"]""",
                     (ROOT / "lock.mjs").read_text())
    require(lock and lock[1] == sha256(manifest).hexdigest() == seal, "Seal mismatch")
    names = set()
    for line in manifest.decode().splitlines():
        digest, name = line.split("  ", 1)
        require(name not in names and Path(name).name == name, f"Invalid input {name}")
        names.add(name)
        require(sha256((ROOT / name).read_bytes()).hexdigest() == published(name, digest),
                f"Changed frozen input {name}")
    require("verify.py" in names, "Verifier missing from freeze")


def history(order, channels, revisions, initial=0, expired="", failed=""):
    # Writer numbers in the spec start at 1. Only replies vary in arrival order.
    replies = []
    for writer in order:
        w = int(writer) - 1
        blocked = (EPOCH if writer in expired else 0) | (SUCCESS if writer in failed else 0)
        replies.append((w, channels[w], int(revisions[w]), blocked))
    return initial, replies


def histories():
    forward, reverse = "12345", "54321"
    channels = ("rrrrr", "fffff", "sssss", "rfsrf", "fsrfs", "srfsr",
                "mmmmm", "mmmmm", "mmmmm")
    for order, indices in ((forward, range(PUBLIC)), (reverse, (0, 1, 2, 6, 7, 8))):
        for i in indices:
            yield history(order, channels[i], "55555" if i == 8 else order,
                          initial=5 if i == 8 else 0,
                          expired=forward if i == 6 else "",
                          failed=forward if i == 7 else "")
    for channel, revs, start, expired, failed in (
        ("mmmmm", "51423", 0, "", ""),
        ("rfsmm", "35421", 0, "", ""),
        ("mmrfs", "54321", 1, "1", "2"),
    ):
        for order in permutations(forward):
            yield history(order, channel, revs, start, expired, failed)


def replay(assignment, suite):
    # Each bit in a writer's eligibility sets represents one whole history.
    rules = [POLICIES[p] for p in assignment]
    eligible = [dict.fromkeys("mrfs", 0) for _ in assignment]
    accepted = [0] * len(assignment)
    omitted = {rule: [0] * len(assignment) for rule in (EPOCH, SUCCESS, FRESHNESS)}
    trace = bytearray()
    for i, (live, replies) in enumerate(suite):
        bit = 1 << i
        writes = 0
        for w, channel, revision, blocked in replies:
            if revision <= live:
                blocked |= FRESHNESS
            if not blocked:
                eligible[w][channel] |= bit
                if channel in rules[w]:
                    accepted[w] |= bit
                    writes |= 1 << w
                    live = revision
            elif blocked in omitted and channel in rules[w]:
                # This check alone prevented a write at the correct pre-state.
                omitted[blocked][w] |= bit
        # Each writer replies once. With the order and revisions fixed, these
        # five actions determine every intermediate revision and visible writer.
        trace.append(writes)

    stats = dict(trace=sha256(trace).hexdigest(), mask=[], wrong=[], extra=[], missed=[])

    def record(extra, missed=0):
        changed = extra | missed
        stats["mask"].append(changed & ((1 << PUBLIC) - 1))
        stats["wrong"].append((changed >> PUBLIC).bit_count())
        stats["extra"].append((extra >> PUBLIC).bit_count())
        stats["missed"].append((missed >> PUBLIC).bit_count())

    # Until the first disagreement both programs have identical state. A local
    # edit has exactly one chance to disagree, even if later writes would hide it.
    for w, original in enumerate(assignment):
        for policy, channels in POLICIES.items():
            if policy != original:
                changed = reduce(or_, (eligible[w][c] for c in channels))
                record(changed & ~accepted[w], accepted[w] & ~changed)
        for sites in omitted.values():
            record(sites[w])
    # Global omissions only relax eligibility. Their first disagreement is
    # always an extra write. A history can contribute to multiple sites.
    for sites in omitted.values():
        record(reduce(or_, sites))
    return stats


def covers(masks):
    # Bit j denotes the jth harmful edit, including edits with identical masks.
    caught = [sum(1 << j for j, mask in enumerate(masks) if mask & (1 << test))
              for test in range(PUBLIC)]
    coverage = [0] * (1 << PUBLIC)
    best = [0] * (PUBLIC + 1)
    for subset in range(1, 1 << PUBLIC):
        low = subset & -subset
        coverage[subset] = coverage[subset ^ low] | caught[low.bit_length() - 1]
        size = subset.bit_count()
        # Increasing numeric order breaks ties between subsets of equal size.
        if coverage[subset].bit_count() > coverage[best[size]].bit_count():
            best[size] = subset
    for budget in range(1, PUBLIC + 1):
        if coverage[best[budget - 1]].bit_count() >= coverage[best[budget]].bit_count():
            best[budget] = best[budget - 1]
    minimum = next((b for b, s in enumerate(best) if coverage[s].bit_count() == len(masks)), None)
    return minimum, best


def audit(path):
    data = json.loads(path.read_bytes(), object_pairs_hook=unique)
    freeze(data["seal"])
    suite = list(histories())
    require(len(suite) == PUBLIC + RESERVED, "Wrong history count")
    pending = {"".join(p) for p in product(POLICIES, repeat=5) if len(set(p)) in FRAMES}
    rows = data["rows"]
    require(type(rows) is list and len(rows) == len(pending) == 1925, "Wrong assignment count")
    frames = Counter()
    for row in rows:
        key = row["id"]
        require(key in pending, f"Unexpected or repeated assignment {key}")
        pending.remove(key)
        counts = Counter(key)
        frames[len(counts)] += 1
        same(row["entries"], 1 + 5 - max(counts.values()), key + " entries")
        stats = replay(key, suite)
        for field, expected in stats.items():
            same(row[field], expected, key + " " + field)
        harmful = [j for j, n in enumerate(stats["wrong"]) if n]
        require(all(stats["mask"][j] for j in harmful), f"{key} invisible harmful edit")
        # Shared controls do not enter either budget. A fixed guard neutralizes
        # all three local check omissions, leaving only the four substitutions.
        for layout in ("distributed", "guarded"):
            masks = [stats["mask"][j] for j in harmful
                     if j < 35 and (layout == "distributed" or j % 7 < 4)]
            minimum, best = covers(masks)
            same(row[layout]["min"], minimum, f"{key} {layout} min")
            same(row[layout]["best"], best, f"{key} {layout} best")
            if layout == "guarded":
                # Charge the guarded layout for auditing the common checks too.
                audit_min, _ = covers(masks + stats["mask"][35:])
                same(row[layout]["auditMin"], audit_min, key + " guarded auditMin")
    require(not pending, "Incomplete assignment frame")
    return dict(assignments=len(rows), frames=dict(sorted(frames.items())),
                historiesPerAssignment=len(suite), mutationRecords=38 * len(rows),
                budgetSelections=2 * (PUBLIC + 1) * len(rows), auditMinima=len(rows))


if __name__ == "__main__":
    require(len(sys.argv) <= 2, "Usage: python3 -B verify.py [results.json]")
    print(json.dumps(audit(Path(sys.argv[1]) if len(sys.argv) == 2 else ROOT / "results.json")))
