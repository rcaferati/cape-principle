// A description has no reference to the destination or the write callback.
function propose(site, desired, fallback) {
    return Object.freeze({ site, desired, fallback });
}
export function replay(line) {
    const columns = line.split(' ');
    const [f, a, p, n, v, gap, m, x] = columns.map(Number);
    const word = columns[5];
    const trace = [];
    const first = f === 0 ? 0 : 1;
    const bit = (i) => Boolean(x & (1 << i));
    const enabled = (site) => Boolean(m & site);
    const disabled = (site) => trace.push(site + '-D0');
    // Local policies are installed separately, one per site. Only local p=1
    // loses a single copy. A shared p=5 instead singles out the same site.
    function install(local, site) {
        if (f === 4) {
            const good = p === 0 || p === 3 || (p !== 2 && bit(n + (local ? site - 1 : 0)));
            return good ? 'sound' : 'unsafe';
        }
        if (p === 3)
            return 'block';
        if (p === 4)
            return 'value';
        if (p === 2 || (p === 1 && (!local || site === first)) || (p === 5 && site === first))
            return 'unsafe';
        return 'sound';
    }
    function display(rev) {
        const differs = f === 2 ? v === 2 : v === 1;
        return rev === 0 ? 0 : rev === 2 && differs ? 8 : 7;
    }
    function decide(rule, desired, fallback, current) {
        if (rule === 'block')
            return -1;
        if (rule === 'unsafe')
            return fallback;
        if (rule === 'value')
            return display(desired) !== display(current) ? desired : -1;
        if (f === 0)
            return gap ? desired : -1;
        if (f === 1)
            return desired;
        if (f === 4)
            return -1;
        return desired > current ? desired : -1;
    }
    function finish(site, route, value, write) {
        if (value < 0)
            trace.push(site + route + 'R0');
        else {
            write(value);
            trace.push(site + route + 'W' + value);
        }
    }
    const sites = new Map();
    function guard(site, desired, fallback, current, write) {
        const rule = install(false, site);
        finish(site, 'G', decide(rule, desired, fallback, current), write);
    }
    function execute(request, current, write) {
        const { site, desired, fallback } = request;
        finish(site, 'P', decide(install(false, site), desired, fallback, current), write);
    }
    // -1 is refusal. Zero is a real owner or revision.
    function offer(site, desired, fallback, current, write) {
        if (a === 0) {
            if (!sites.has(site))
                sites.set(site, install(true, site));
            finish(site, 'L', decide(sites.get(site), desired, fallback, current), write);
        }
        else if (a === 1)
            guard(site, desired, fallback, current, write);
        else
            execute(propose(site, desired, fallback), current, write);
    }
    function pad(t) {
        while (trace.length < t)
            trace.push('.');
        return trace.join(' ');
    }
    if (f === 0) {
        let count = 1;
        for (let layer = 0; layer < n; layer++)
            count = 1 + v * count;
        const queue = [0], records = Array(count).fill(0);
        while (queue.length) {
            const i = queue.shift();
            offer(i, 1, 1, records[i], rev => {
                records[i] = rev;
                for (let j = v * i + 1; j <= v * i + v && j < count; j++) {
                    if ((j === 1 && !(m & 1)) || (j === v + 1 && !(m & 2)))
                        continue;
                    queue.push(j);
                }
            });
        }
        return pad(count);
    }
    if (f === 1) {
        const registers = [0, 0], snapshots = [0, 0, 0], active = [[], []];
        for (const event of word) {
            const site = event.toLowerCase() === 'a' ? 1 : 2;
            if (!enabled(site)) {
                disabled(site);
                continue;
            }
            const key = v * (site - 1), stack = active[key];
            const opens = event === event.toUpperCase();
            if (opens) {
                snapshots[site] = registers[key];
                stack.push(site);
            }
            else
                stack.splice(stack.indexOf(site), 1);
            offer(site, stack.at(-1) ?? 0, opens ? site : snapshots[site], registers[key], owner => { registers[key] = owner; });
        }
        return pad(4);
    }
    if (f === 2) {
        const rev = v ? 2 : 1, state = [0, rev, 1];
        let next = v ? 2 : 1;
        while (next && trace.length < 8) {
            const site = next;
            next = 0;
            if (!enabled(site)) {
                disabled(site);
                break;
            }
            offer(site, rev, rev, state[site], result => {
                state[site] = result;
                next = 3 - site;
            });
        }
        return pad(8);
    }
    if (f === 3) {
        const saved = Array(n + 1).fill(0);
        for (const rev of [1, 2]) {
            const pos = { A: 0, B: 0 };
            for (const letter of word) {
                const site = letter === 'A' ? ++pos.A : ++pos.B;
                if (!enabled(letter === 'A' ? 1 : 2)) {
                    disabled(site);
                    continue;
                }
                offer(site, rev, rev, saved[site], value => { saved[site] = value; });
            }
        }
        return pad(4 * n);
    }
    const cache = { floor: 0, revision: -1 };
    const commit = (rev) => { cache.revision = rev; };
    const schedule = Array.from({ length: n }, (_, i) => i + 1);
    schedule.splice(gap, 0, 0);
    for (const i of schedule) {
        if (!i) {
            commit(1);
            cache.floor = 1;
            trace.push('0-N1');
        }
        else if (!bit(i - 1))
            disabled(i);
        else if (cache.floor > 0)
            trace.push(i + '-F0');
        else if (p >= 3 && bit(n + Number(p === 4) + i - 1))
            finish(i, 'X', 0, commit);
        else
            offer(i, 0, 0, cache.revision, commit);
    }
    return pad(6);
}
