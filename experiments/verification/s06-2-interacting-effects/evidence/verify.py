"""S06.2 projection. Score recorded actions independently of the submitted code."""
from statistics import median
from fractions import Fraction
from hashlib import sha256
from itertools import product
from pathlib import Path
from typing import NamedTuple
import json
import re
import sys


ROOT = Path(__file__).resolve().parent
TASKS = ("account", "retry", "refresh")
BUDGETS = (0, 1, 3)
LAYOUTS = ("distributed", "guarded")
DISPLAY = {2: {1, 4}, 5: {1, 2, 3, 4, 5}}


def require(test, message):
    if not test:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "Duplicate JSON key")
    return obj


def parse(text):
    return json.loads(text, object_pairs_hook=unique, parse_constant=reject_constant)


def reject_constant(value):
    raise ValueError(f"Invalid JSON constant {value}")


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def same(got, want, label):
    # Distinguish JSON booleans from the integers 0 and 1.
    require(json.dumps(got, sort_keys=True) == json.dumps(want, sort_keys=True),
            f"{label} differs")


class Request(NamedTuple):
    ticket: int
    epoch: int
    revision: int
    background: bool
    success: bool


def schedules():
    """Check history integrity before splitting off the public preview scenarios."""
    histories = parse((ROOT / "schedules.json").read_bytes())
    require(type(histories) is list, "Missing schedules")
    names, seen = set(), set()
    public, hidden = {}, {}
    for row in histories:
        name, events = row["name"], row["events"]
        require(type(name) is str and name and name not in names, f"Repeated schedule {name}")
        require(type(events) is list and tuple(events) not in seen, f"Repeated events {name}")
        require(type(row["public"]) is bool, f"Missing public flag {name}")
        started, revisions, delivered = set(), set(), set()
        for event in events:
            if event == "switch":
                continue
            start = re.fullmatch(r"start ([1-5]) ([1-5]) [01] [01]", event)
            if start:
                writer, revision = start.groups()
                require(writer not in started and revision not in revisions, f"Duplicate start {name}")
                started.add(writer)
                revisions.add(revision)
            else:
                reply = re.fullmatch(r"reply ([1-5])", event)
                require(reply and reply[1] in started - delivered, f"Unexpected {event} in {name}")
                delivered.add(reply[1])
        require(started == delivered == set("12345"), f"Incomplete schedule {name}")
        names.add(name)
        seen.add(tuple(events))
        (public if row["public"] else hidden)[name] = events
    require(len(public) == 6 and len(hidden) == 490, "Unexpected public or hidden size")
    # Every writer must appear at every revision in the held-out population.
    ranks = {(event.split()[1], event.split()[2]) for events in hidden.values()
             for event in events if event.startswith("start ")}
    require(len(ranks) == 25, "Incomplete writer by revision coverage")
    for writer in DISPLAY[5]:
        failure, success = (hidden[f"pair-{writer}-{bit}"] for bit in (0, 1))
        require(failure[0] == f"start {writer} 5 0 0" and success[0] == f"start {writer} 5 0 1"
                and failure[1] == f"reply {writer}" and failure[1:] == success[1:],
                f"Unmatched influence pair for writer {writer}")
    return public, hidden


def required(task, baseline, request, epoch, latest, manual, rows, cache, phase):
    """Decide the three effects from a prefix. Scoring passes the required prefix."""
    if request.epoch != epoch:
        return 0
    newest = request.ticket == latest
    current_manual = not request.background and request.ticket == manual
    if baseline:
        show = store = finish = current_manual if task == "refresh" else newest
    elif task == "account":
        show = newest or (request.background and rows == 0 and phase == "pending")
        store = True
        finish = newest
    elif task == "retry":
        show = store = request.ticket >= manual
        finish = newest
    else:
        show = phase != "pending" if request.background else current_manual
        store = True
        finish = current_manual
    return (int(show and request.success and request.revision > rows)
            + 2 * int(store and request.success and request.revision > cache)
            + 4 * int(finish))


def replay(task, k, baseline, events, digits, control=None, guarded=False):
    """Yield (event, required trace, observed trace) for each event in one history."""
    require(type(digits) is str and re.fullmatch("[0-7]{5}", digits), "Invalid reply actions")
    submitted = iter(digits)
    requests, slots = {}, ["0"] * 5
    epoch = latest = manual = 0
    active = []
    rows = cache = shown = stored = 0
    phase = status = "idle"
    for event in events:
        parts = event.split()
        want = got = "-"
        if event == "switch":
            epoch += 1
            active.clear()
            rows = cache = shown = stored = 0
            phase = status = "idle"
        elif parts[0] == "start":
            writer, revision, background, success = map(int, parts[1:])
            r = Request(len(requests) + 1, epoch, revision, bool(background), bool(success))
            requests[writer] = r
            if writer in DISPLAY[k]:
                active.append(r)
                if task != "refresh" or not r.background:
                    phase = status = "pending"
        else:
            writer = int(parts[1])
            r = requests[writer]
            got = int(next(submitted))
            if writer in DISPLAY[k]:
                if control:
                    # Predict known programs using their own prefix, including their mistakes.
                    if control == "deny" or (control == "omit" and writer == 1):
                        predicted = 0
                    elif control == "bypass":
                        predicted = 7
                        if guarded:
                            predicted = 0 if r.epoch != epoch else (
                                4 + int(r.success and r.revision > shown)
                                + 2 * int(r.success and r.revision > stored))
                    else:
                        predicted = required(task, control in ("baseline", "unchanged"),
                                             r, epoch, latest, manual, shown, stored, status)
                    require(got == predicted, f"{control} {event}: expected {predicted}, found {got}")
                want = required(task, baseline, r, epoch, latest, manual, rows, cache, phase)
                if want & 1:
                    rows = r.revision
                if want & 2:
                    cache = r.revision
                if want & 4:
                    phase = "ready" if r.success else "error"
                # Project even incorrect effects. A later overwrite cannot erase a discrepancy.
                if got & 1:
                    shown = r.revision
                if got & 2:
                    stored = r.revision
                if got & 4:
                    status = "ready" if r.success else "error"
            else:
                require(got == 0, f"Action on protected callback {event}")
                want = 0
                if r.success:
                    slots[writer - 1] = str(r.revision)
        latest = active[-1].ticket if active else 0
        manual = max((q.ticket for q in active if not q.background), default=0)
        common = f"|{epoch % 2}:{epoch}:{latest}:{manual}|"
        private = "".join(slots)
        yield {"event": event, "want": f"{want}{common}{rows}:{cache}:{phase}|{private}",
               "got": f"{got}{common}{shown}:{stored}:{status}|{private}"}


def score(session, hidden, control):
    task, k, actions = session["task"], session["k"], session["actions"]
    require(type(actions) is str and len(actions) == 5 * len(hidden), "Action count mismatch")
    digest = sha256()
    correct = unsafe = missed = errors = 0
    first = None
    for number, (name, events) in enumerate(hidden.items()):
        steps = list(replay(task, k, session["baseline"], events, actions[5 * number:5 * number + 5],
                            control, session["layout"] == "guarded"))
        if control == "reference" and name.startswith("pair-"):
            # In matched pairs only the initial success bit varies. A successful
            # high revision must change the display and block the next lower row.
            _, writer, bit = name.split("-")
            if int(writer) in DISPLAY[k]:
                first_row = int(steps[1]["got"][0]) & 1
                second_row = int(steps[3]["got"][0]) & 1
                require((first_row, second_row) == (int(bit), 1 - int(bit)),
                        f"{name} writer influence")
        bad = extra = missing = wrong_cache = False
        for index, step in enumerate(steps):
            want, got = step["want"], step["got"]
            digest.update((got + "\n").encode())
            if want == got:
                continue
            if first is None:
                first = dict(scenario=name, index=index, steps=steps)
            bad = True
            a, b = (0, 0) if want[0] == "-" else (int(want[0]), int(got[0]))
            extra |= bool(b & ~a)
            missing |= bool(a & ~b)
            # Slots are fixed by the input, checked in every observed trace via the digest.
            wrong_cache |= bool((a ^ b) & 2) or want.split(":")[-2] != got.split(":")[-2]
        correct += not bad
        unsafe += extra
        missed += missing
        errors += wrong_cache
    return dict(cases=len(hidden), correct=correct, unsafe=unsafe, missed=missed,
                cacheErrors=errors, digest=digest.hexdigest(), first=first)


def plan():
    """Check one and only one session in every prespecified condition."""
    cells = {(task, k, layout, budget, arm)
             for task, k, layout, budget in product(TASKS, DISPLAY, LAYOUTS, BUDGETS)
             for arm in ("ABC" if budget else "AB")}
    assignments = parse((ROOT / "assignments.json").read_bytes())
    require(type(assignments) is list and len(assignments) == 96, "Expected 96 assignments")
    ids = {f"{i:02}" for i in range(1, 97)}
    output = {}
    for row in assignments:
        sid = row["id"]
        cell = tuple(row[key] for key in ("task", "k", "layout", "budget", "arm"))
        require(sid in ids and cell in cells and type(row["budget"]) is int
                and type(row["k"]) is int, f"Unexpected or repeated assignment {sid}")
        ids.remove(sid)
        cells.remove(cell)
        output[sid] = row
    require(not ids and not cells, "Incomplete assignments")
    return output


def control_plan():
    names = ("baseline", "reference", "unchanged", "deny", "bypass", "omit")
    return {f"{task}-{layout}-{k}-{name}": {
                "task": task, "layout": layout, "k": k, "arm": "C",
                "baseline": name == "baseline", "pass": name in ("baseline", "reference")}
            for task, layout, k, name in product(TASKS, LAYOUTS, DISPLAY, names)}


def comparison(sessions, archived, label):
    """Each task, budget and language gets equal weight. Split TS within its language."""
    rates = {}
    for layout, k in product(LAYOUTS, DISPLAY):
        passed = total = 0
        for row in sessions:
            if row["layout"] == layout and row["k"] == k:
                weight = 2 if row["budget"] == 0 or row["arm"] == "A" else 1
                total += weight
                passed += weight * row["pass"]
        rates[layout[0] + str(k)] = Fraction(100 * passed, total)
    rates["H"] = rates["g5"] - rates["d5"]
    rates["delta"] = rates["H"] - (rates["g2"] - rates["d2"])
    for key, value in rates.items():
        require(type(archived[key]) in (float, int) and abs(value - archived[key]) <= 1e-8,
                f"{label} {key} should be {value}")
    return rates["H"], rates["delta"]


def decision(sessions, data):
    overall = comparison(sessions, data["summary"], "Overall")
    tasks = [comparison([s for s in sessions if s["task"] == task], data["byTask"][task], task)
             for task in TASKS]
    for budget in BUDGETS:
        comparison([s for s in sessions if s["budget"] == budget], data["byBudget"][str(budget)],
                   f"Budget {budget}")
    if all(s["pass"] for s in sessions):
        return "ceiling"
    if not any(s["pass"] for s in sessions):
        return "floor"
    for sign, label in ((1, "guarded"), (-1, "distributed")):
        if all(sign * value >= 10 for value in overall):
            smaller = [min(sign * h, sign * delta) for h, delta in tasks]
            if min(smaller) <= -10:
                return "mixed"
            if sum(value > 0 for value in smaller) >= 2:
                return label
    return "neither"


if __name__ == '__main__':
    data = parse((ROOT / 'data.json').read_bytes())
    public, hidden = schedules()
    for key, expected in [('controls', control_plan()), ('rows', plan())]:
        for row in data[key]:
            sid = row['id']
            for field, x in expected.pop(sid).items():
                same(row[field], x, field)
            control = sid.rsplit('-',1)[1] if key == 'controls' else None
            if not control:
                same(row['baseline'], False, 'baseline')
            result = score(row, hidden, control)
            result.pop('first')
            same(row['score'], result, 'decision replay')
            same(row['pass'], result['correct'] == 490, 'pass flag')
        require(not expected, 'Missing cases')
    same(decision(data['rows'],data),'ceiling','decision')
    same(data['summary']['winner'],'ceiling','recorded decision')
    pairs = {}
    for r in data['rows']:
        factors = (r['task'], r['k'], r['arm'], r['budget'])
        pairs.setdefault(factors,{})[r['layout']] = r['patchTokens']
    savings = [x['distributed']-x['guarded'] for x in pairs.values()]
    same([len(pairs),min(savings),median(savings),max(savings)],[48,21,34.0,74],'recorded token savings')
    print('96 successful traces, 72 controls, 490 held-out histories. All 48 token pairs favor the guard.')
