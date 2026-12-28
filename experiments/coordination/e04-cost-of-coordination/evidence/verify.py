"""E04 audit. Derive effects from ordered retirements, independently of the runner."""

from dataclasses import dataclass
from hashlib import sha256
from itertools import permutations
from pathlib import Path
import json
import sys


HERE = Path(__file__).resolve().parent
FROZEN = {'FORECAST.md', 'predictions.json', 'protocol.mjs', 'score.mjs',
          'experiment.mjs', 'verify.py'}
WRITERS = frozenset(range(1, 5))
SLOTS = {
    'private': ((1,), (2,), (3,), (4,)),
    'pairs': ((1, 2), (3, 4)),
    'shared': ((1, 2, 3, 4),),
}
VARIANTS = [
    'local', 'guard', 'scoped', 'broad', 'late',
    *(f'local-account-{i}' for i in range(1, 5)), 'guard-account', 'scoped-account',
    *(f'local-live-{i}' for i in range(1, 5)), 'guard-live', 'scoped-live',
    'blind', 'visible',
]


def equal(actual, expected, path):
    """Reject missing or extra data, wrong JSON types and any numerical drift."""
    if type(actual) is not type(expected):
        raise ValueError(f'{path}: expected {type(expected).__name__}, got {type(actual).__name__}')
    if isinstance(expected, dict):
        if actual.keys() != expected.keys():
            raise ValueError(f'{path}: differing fields {actual.keys() ^ expected.keys()}')
        for k in expected:
            equal(actual[k], expected[k], f'{path}.{k}')
    elif isinstance(expected, list):
        if len(actual) != len(expected):
            raise ValueError(f'{path}: expected {len(expected)} entries, got {len(actual)}')
        for j, (a, b) in enumerate(zip(actual, expected)):
            equal(a, b, f'{path}[{j}]')
    elif actual != expected:
        raise ValueError(f'{path}: expected {expected!r}, got {actual!r}')


def unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError('duplicate JSON key')
    return obj


def manifest():
    raw = (HERE / 'freeze.sha256').read_bytes()
    entries = [line.split('  ') for line in raw.decode('ascii').splitlines()]
    equal(sorted(name for digest, name in entries), sorted(FROZEN), 'freeze.sha256 names')
    for digest, name in entries:
        equal(sha256((HERE / name).read_bytes()).hexdigest(), digest, 'commitment ' + name)
    return sha256(raw).hexdigest()


def schedules():
    for layout in SLOTS:
        for ids in permutations('1234'):
            order = ''.join(ids)
            yield layout, order, 'plain', -1, order, -1
            for mode in ('repeat', 'echo', 'peer', 'swap', 'race'):
                for j in range(int(mode == 'peer'), 4):
                    if mode in ('repeat', 'echo'):
                        tape = order[:j+1] + order[j:]
                    elif mode in ('swap', 'race'):
                        tape = order[:j] + '9' + order[j:] + '86'
                    else:
                        tape = order
                    gap = {'echo': j+1, 'race': j+1, 'peer': j}.get(mode, -1)
                    yield layout, order, mode, j, tape, gap


def owner(account, live, slot):
    highest = max(live.intersection(slot), default=0)
    return 4 * account + highest if highest else 0


def fresh_display(account, live, slots):
    return tuple(owner(account, live, members) for members in slots)


@dataclass(frozen=True)
class Observation:
    receipt: str
    publication: str
    live: frozenset
    cells: tuple

    def code(self):
        mask = sum(2**(i-1) for i in self.live)
        return self.receipt + self.publication + format(mask, 'x') + ''.join(map(str, self.cells))


def serialize(trace):
    return '|'.join(item.code() for item in trace)


def contract(tape, slots, silent=False):
    """Each display is derived anew from the eligible deliveries of its prefix."""
    trace = []
    for step, digit in enumerate(tape):
        prefix = tape[:step+1]
        account = int('9' in prefix)
        deliveries = prefix.split('9')[-1]
        valid = {int(c) - 4*account for c in deliveries} & WRITERS
        live = WRITERS if silent else WRITERS - valid
        cells = fresh_display(account, live, slots)
        if digit == '9':
            receipt, publication = 's', '*'
        else:
            earlier = trace[-1].live if trace else WRITERS
            before = trace[-1].cells if trace else fresh_display(0, WRITERS, slots)
            receipt = 'y' if earlier != live else 'n'
            changed = [str(b) for a, b in zip(before, cells) if a != b]
            publication = changed[0] if changed else '-'
        trace.append(Observation(receipt, publication, live, cells))
    return trace


@dataclass(frozen=True)
class History:
    account: int
    removals: tuple
    cells: tuple

    @property
    def live(self):
        return WRITERS.difference(self.removals)

    def stamp(self, policy, slot, members):
        if policy == 'visible':
            return self.account, self.cells[slot]
        if policy == 'broad':
            return self.account, len(self.removals)
        # Derive a slot's version from the actual acceptance history. Even an
        # erroneous duplicate receipt contributes to the count.
        return self.account, sum(w in members for w in self.removals)


def errors(actual, expected):
    bad = cells = bits = receipts = missing = extra = wrong = 0
    for a, e in zip(actual, expected, strict=True):
        bad += a != e
        cells += sum(i != j for i, j in zip(a.cells, e.cells, strict=True))
        bits += len(a.live ^ e.live)
        receipts += a.receipt != e.receipt
        missing += e.publication.isdigit() and a.publication == '-'
        extra += a.publication.isdigit() and e.publication == '-'
        wrong += (e.publication.isdigit() and a.publication.isdigit() and
                  a.publication != e.publication)
    last, target = actual[-1], expected[-1]
    return [bad, cells, bits, receipts, missing, extra, wrong,
            int(last.live != target.live or last.cells != target.cells),
            int(last.cells != target.cells)]


def execute(slots, mode, tape, gap, expected, variant):
    """Read from an immutable commitment history. Never simulate pending plans."""
    policy, *fault = variant.split('-')
    pure = policy not in ('local', 'guard')
    slot_of = {writer: k for k, members in enumerate(slots) for writer in members}
    history = [History(0, (), fresh_display(0, WRITERS, slots))]
    trace = []
    inspections = []
    for i, digit in enumerate(tape):
        now = history[-1]
        if digit == '9':
            after = History(1, (), fresh_display(1, WRITERS, slots))
            receipt, publication = 's', '*'
        else:
            origin, zero_based = divmod(int(digit)-1, 4)
            writer = zero_based + 1
            target = slot_of[writer]
            members = slots[target]
            stale = i == gap and pure and policy != 'late'
            seen = history[i - int(stale)]
            attempts = [seen]
            if policy != 'blind' and seen.stamp(policy, target, members) != now.stamp(policy, target, members):
                attempts.append(now)
            omitted = fault[0] if fault and (len(fault) == 1 or int(fault[1]) == writer) else None
            for view in attempts:
                permitted = omitted == 'account' or origin == view.account
                inspections.append((omitted != 'account', permitted and omitted != 'live', len(members)))
            view = attempts[-1]
            approved = permitted and (omitted == 'live' or writer in view.live)
            receipt = 'y' if approved else 'n'
            publication = '-'
            cells = list(now.cells)
            if approved and writer == max(view.live.intersection(members), default=0):
                cells[target] = owner(view.account, view.live - {writer}, members)
                publication = str(cells[target])
            after = History(now.account, now.removals + ((writer,) if approved else ()), tuple(cells))
        history.append(after)
        trace.append(Observation(receipt, publication, after.live, after.cells))

    commands = len(tape) - tape.count('9')
    stamps = commands if pure and policy != 'blind' else 0
    versions = len(slots) if policy in ('scoped', 'late') else int(policy == 'broad')
    peak = 1 + int(policy != 'late' and mode in ('peer', 'echo')) if pure else 0
    meters = [
        sum(a for a, _, _ in inspections),
        sum(l for _, l, _ in inspections),
        stamps, commands,
        sum(width+2 for _, _, width in inspections) if pure else 0,
        4 * len(inspections) if pure else 0,
        5 + len(slots) + versions,
        peak, len(inspections) - commands,
        sum(item.receipt == 'y' for item in trace),
        sum(item.publication.isdigit() for item in trace),
    ]
    return [serialize(trace), meters, errors(trace, expected)]


def replay():
    cases = []
    controls = [[0, 0] for _ in range(3)]
    for layout, order, mode, j, tape, gap in schedules():
        slots = SLOTS[layout]
        expected = contract(tape, slots)
        extra = Observation('n', '0', WRITERS, (0,)*len(slots))
        for scores, control in zip(controls, (expected, contract(tape, slots, True), [extra]+expected)):
            last, target = control[-1], expected[-1]
            scores[0] += last.live == target.live and last.cells == target.cells
            scores[1] += control == expected
        runs = [execute(slots, mode, tape, gap, expected, variant) for variant in VARIANTS]
        cases.append([layout, order, mode, j, tape, gap, serialize(expected), runs])
    return cases, controls


def score(cases, controls):
    total = len(cases)
    p = {f'P{k}': 0 for k in range(1, 14)}
    p['P1'] = sum(a == b for a, b in zip(controls, [[total, total], [0, 0], [total, 0]]))
    for layout, _, mode, _, _, _, _, runs in cases:
        table = dict(zip(VARIANTS, runs, strict=True))
        damage = {v: row[2] for v, row in table.items()}
        p['P2'] += sum(damage[v][0] > 0 for v in VARIANTS[:5])
        p['P3'] += table['local'][:2] != table['guard'][:2]
        p['P4'] += any(table['guard-'+check][0] != table['scoped-'+check][0]
                       for check in ('account', 'live'))
        if mode == 'peer':
            p['P5'] += table['broad'][1][8] - table['scoped'][1][8]
            p['P7'] += damage['blind'][0] > 0
            p['P8'] += damage['visible'][0] > 0
            p['P9'] += damage['visible'][0] > 0 and damage['visible'][7] == 0
        p['P6'] += table['scoped'][1][8]
        if layout == 'shared':
            p['P10'] += sum(damage[f'local-account-{i}'][1] for i in WRITERS) - damage['guard-account'][1]
        p['P11'] += damage['guard-account'][0] > 0 and damage['guard-account'][8] == 0
        if mode == 'echo':
            p['P12'] += damage['blind'][0] > 0 and damage['blind'][7] == 0
        p['P13'] += damage['guard-live'][0] > 0 and damage['guard-live'][1] == 0
    return p


def verify(directory):
    seal = manifest()
    raw = (directory / 'results.json').read_bytes()
    evidence = json.loads(raw, object_pairs_hook=unique)
    equal(evidence['seal'], seal, 'seal')
    cases, controls = replay()
    observed = score(cases, controls)
    ranges = json.loads((HERE / 'predictions.json').read_bytes(), object_pairs_hook=unique)
    equal(sorted(ranges), sorted(observed), 'prediction IDs')
    passed = {k: lo <= observed[k] <= hi for k, (lo, hi) in ranges.items()}
    expected = dict(seal=seal, variants=VARIANTS, cases=cases, controls=controls,
                    observed=observed, passed=passed)
    equal(evidence, expected, 'results')
    if (directory / 'evidence.js').read_bytes() != b'window.E04=' + raw.removesuffix(b'\n') + b';\n':
        raise ValueError('evidence.js differs from verified results')
    return dict(cases=len(cases), runs=len(cases)*len(VARIANTS),
                steps=sum(len(case[4]) for case in cases)*len(VARIANTS),
                misses=[k for k in passed if not passed[k]], seal=seal)


if __name__ == '__main__':
    if len(sys.argv) > 2:
        sys.exit('usage: python3 -B verify.py [evidence-directory]')
    print(json.dumps(verify(Path(sys.argv[1]) if sys.argv[1:] else HERE)))
