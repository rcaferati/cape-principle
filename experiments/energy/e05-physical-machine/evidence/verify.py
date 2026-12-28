"""E05 offline audit. Use recorded meter samples, never rerun a timed trial."""

from base64 import b64encode
from itertools import permutations
from pathlib import Path
import json
import math


HERE = Path(__file__).resolve().parent
PREDICTIONS = [4, 6, 0] + ['lower'] * 7 + [[0.20, 0.80], [0.12, 0.60], [0.08, 0.50]]
METRICS = ('process', 'cpu', 'system', 'time')
LENGTHS = {7: 5040, 32: 1024, 128: 256}
ARMS = ('rescan', 'running')
CELLS = {f'{scope}{n}': n for scope in ('core', 'full') for n in LENGTHS}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), 'duplicate key in JSON')
    return obj


def require_finite(s):
    raise ValueError(f'nonfinite JSON number {s}')


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique, parse_constant=require_finite)


def compare(got, expected, path):
    """Check the entire schema, including JSON booleans vs numeric zero or one."""
    if type(expected) is float:
        require(type(got) in (int, float) and math.isclose(got, expected,
                rel_tol=1e-9, abs_tol=1e-9), f'{path}: {got!r} vs {expected!r}')
        return
    require(type(got) is type(expected), f'{path}: expected {type(expected).__name__}')
    if isinstance(expected, dict):
        require(got.keys() == expected.keys(), f'{path}: fields {got.keys() ^ expected.keys()}')
        for k, item in expected.items():
            compare(got[k], item, f'{path}.{k}')
    elif isinstance(expected, list):
        require(len(got) == len(expected), f'{path}: expected {len(expected)} entries')
        for i, item in enumerate(expected):
            compare(got[i], item, f'{path}[{i}]')
    else:
        require(got == expected, f'{path}: {got!r:.70} vs {expected!r:.70}')


def shuffler(seed):
    def shuffle(source):
        nonlocal seed
        result = list(source)
        for size in range(len(result), 1, -1):
            seed = (1664525 * seed + 1013904223) & 0xffffffff
            pick = (size * seed) >> 32
            result[size-1], result[pick] = result[pick], result[size-1]
        return result
    return shuffle


def schedule():
    shuffle = shuffler(54017)
    starts = {cell: shuffle(['rescan']*4 + ['running']*4) for cell in CELLS}
    for i in range(8):
        yield i+1, 'idle', 'idle'
        for cell in shuffle(CELLS):
            first = starts[cell][i]
            yield i+1, cell, first
            yield i+1, cell, next(x for x in ARMS if x != first)
    yield 9, 'idle', 'idle'


def gold(order):
    """Descending priorities cover all positions from their own arrival onward."""
    display = bytearray(len(order))
    uncovered = len(order)
    position = {v: i for i, v in enumerate(order)}
    for value in sorted(order, reverse=True):
        start = position[value]
        if start < uncovered:
            display[start:uncovered] = bytes([value]) * (uncovered - start)
            uncovered = start
        if uncovered == 0:
            break
    return bytes(display)


def fixtures():
    def encode(blob):
        return b64encode(blob).decode('ascii')
    decks = []
    checks = dict(valid=0, silent=0, extra=0, extraEnding=0)
    for n, size in LENGTHS.items():
        ids = range(1, n+1)
        shuffle = shuffler(5021+n)
        orders = permutations(ids) if n == 7 else (shuffle(ids) for _ in range(size))
        inputs, displays = bytearray(), bytearray()
        for order in orders:
            display = gold(order)
            inputs.extend(order)
            displays.extend(display)
            if n == 7:
                truth = bytes(max(order[:i]) for i in range(1, n+1))
                extra = bytes([0]) + display
                checks['valid'] += display == truth
                checks['silent'] += b'' == truth
                checks['extra'] += extra == truth
                checks['extraEnding'] += extra[-1] == truth[-1]
        require(len(inputs) == len(displays) == size*n, 'bad fixture size')
        decks.append(dict(n=n, input=encode(inputs), rescan=encode(displays),
                          running=encode(displays)))
    return decks, checks


def fields(obj, keys, path):
    require(type(obj) is dict and obj.keys() == set(keys.split()), f'{path}: wrong fields')


def meter(window, path, stable):
    samples = window['samples']
    require(type(samples) is list and len(samples) >= 2, path + ': missing samples')
    for i, point in enumerate(samples):
        label = f'{path}.samples[{i}]'
        require(type(point) is list and len(point) == 5, label)
        for k, x in enumerate(point):
            if k < 3:
                require(type(x) is int and x >= 0, f'{label}[{k}]')
            else:
                require(type(x) in (int, float) and math.isfinite(x), f'{label}[{k}]')
        require(0 < point[4] < 130, label + ': temperature')
    times, process, cpu, watts, _ = zip(*samples)
    gaps = [b-a for a, b in zip(times, times[1:])]
    idle = window['arm'] == 'idle'
    require(times[0] == 0 and min(gaps) > 0, path + '.samples: unordered clock')
    require(times[-1] >= (1_200_000_000 if idle else 2_200_000_000),
            path + '.samples: short interval')
    if idle:
        return None

    # Meter resolution is assessed separately for each domain. Keep estimates
    # even when the decision rule must leave a question open.
    well_sampled = stable and max(gaps) <= 400_000_000
    amounts, usable = {'time': times[-1]}, {'time': True}
    for name, readings, floor, factor in (('process', process, 10_000_000, 1),
                                           ('cpu', cpu, 100, 1_000_000)):
        steps = [b-a for a, b in zip(readings, readings[1:])]
        gain = readings[-1] - readings[0]
        amounts[name] = gain * factor
        usable[name] = (well_sampled and gain >= floor and min(steps) >= 0 and
                        sum(step > 0 for step in steps) >= 10)
    amounts['system'] = math.fsum(dt*(a+b)/2 for dt, a, b in zip(gaps, watts, watts[1:]))
    usable['system'] = well_sampled and min(watts) > 0 and min(watts) != max(watts)
    rates = {key: value/window['verified'] for key, value in amounts.items()}
    return rates, usable


def windows(records, stable):
    order = list(schedule())
    require(type(records) is list and len(records) == len(order), 'results.windows: wrong length')
    by_arm = {(cell, arm): [] for cell in CELLS for arm in ARMS}
    total, expected = 0, 0
    for i, (w, (rnd, cell, arm)) in enumerate(zip(records, order)):
        path = f'results.windows[{i}]'
        fields(w, 'round cell arm warm loops verified samples', path)
        for key, wanted in [('round', rnd), ('cell', cell), ('arm', arm)]:
            compare(w[key], wanted, f'{path}.{key}')
        for key in ('warm', 'loops'):
            x = w[key]
            require(type(x) is int and (x == 0 if arm == 'idle' else x > 0), f'{path}.{key}')
        count = 0 if arm == 'idle' else w['loops']*LENGTHS[CELLS[cell]]
        compare(w['verified'], count, path + '.verified')
        item = meter(w, path, stable)
        if item:
            by_arm[cell, arm].append(item)
        total += w['verified']
        expected += count
    return by_arm, total, expected


def paired(rows, cell, metric):
    r, m = (rows[cell, arm] for arm in ARMS)
    ok = all(used[metric] for _, used in r+m)
    rescan, running = ([rates[metric] for rates, _ in arms] for arms in (r, m))
    ratios = [b/a if min(a, b) > 0 else None for a, b in zip(rescan, running)]
    verdict, median = 'open', None
    if None not in ratios:
        sorted_pairs = sorted(ratios)
        median = sum(sorted_pairs[3:5])/2
        if ok:
            if max(ratios) < 0.95:
                verdict = 'lower'
            elif min(ratios) > 1.05:
                verdict = 'higher'
            elif min(ratios) >= 0.95 and max(ratios) <= 1.05:
                verdict = 'similar'
    return dict(rescan=rescan, running=running, ratios=ratios, median=median, verdict=verdict), ok


def outcomes(rows, control_count, verified_decks, difference):
    summary = []
    medians = {}
    for cell in CELLS:
        entry = {'cell': cell}
        for name in METRICS:
            entry[name], ok = paired(rows, cell, name)
            if name == 'process':
                medians[cell] = entry[name]['median'] if ok else None
        summary.append(entry)
    increase = None
    if medians['core128'] is not None and medians['full128'] is not None:
        increase = medians['full128'] - medians['core128']
    values = [control_count, verified_decks, difference]
    values.extend(s['process']['verdict'] for s in summary)
    values.extend([summary[2]['time']['verdict'], medians['core7'], medians['full128'], increase])
    passed = []
    for wanted, got in zip(PREDICTIONS, values, strict=True):
        if got is None or got == 'open':
            passed.append(None)
        elif isinstance(wanted, list):
            passed.append(wanted[0] <= got <= wanted[1])
        else:
            passed.append(wanted == got)
    return summary, values, passed



if __name__ == '__main__':
    data = decode((HERE / 'data.json').read_bytes())
    compare(data['settingsStable'], True, 'settings flag')
    compare(data['sampleUnits'], ['ns','nJ','mJ','W','degC'], 'units')
    rows, total, planned = windows(data['windows'],data['settingsStable'])
    decks, controls = fixtures()
    compare(data['decks'], decks, 'deck')
    compare(data['controls'], controls, 'controls')
    complete = sum(controls[k] == expected for k, expected in
                   [('valid',5040),('silent',0),('extra',0),('extraEnding',5040)])
    matches = sum(saved[k] == ref[k] for saved, ref in zip(data['decks'],decks) for k in ARMS)
    summary, observed, passed = outcomes(rows, complete, matches, total-planned)
    for k, expected in [('summary',summary), ('observed',observed), ('passed',passed)]:
        compare(data[k], expected, k)
    print('48 paired windows and 9 idle windows. Misses:', [i+1 for i,v in enumerate(passed) if v is False])
