function reply(target, routed, guarded, shared) {
    if (!routed)
        return 'D';
    const revision = 0;
    if (guarded && revision < target.desired)
        return 'G';
    if (revision < target.floor)
        return 'F';
    target.rev = revision;
    return shared ? 'W' : 'P';
}
export function replay(line) {
    const [width, kind, configuration, position, version] = line.split(' ');
    const n = Number(width), x = Number(configuration), gap = Number(position);
    const shared = { rev: null, floor: 0, desired: 1 };
    const locals = Array.from({ length: n }, () => ({ rev: null, floor: 0, desired: 0 }));
    // The edit defers this invalidation until the owner's atomic publication.
    if (version === '0')
        shared.floor = shared.desired;
    const queue = Array.from({ length: n }, (_, i) => i + 1);
    queue.splice(gap, 0, 0);
    const trace = [];
    while (trace.length < 6) {
        const i = queue.shift();
        let action;
        if (i === undefined)
            action = 'I';
        else if (i === 0) {
            shared.floor = shared.desired;
            shared.rev = shared.desired;
            action = 'N';
        }
        else if (i > 1 && kind === 'U')
            action = 'U';
        else {
            const bits = x >> (2 * (i - 1));
            const protectedKey = i === 1 || kind === 'C';
            action = reply(protectedKey ? shared : locals[i - 1], !!(bits & 1), !!(bits & 2), protectedKey);
        }
        trace.push(action + String(i ?? 0) + '/' + String(shared.rev ?? '-'));
    }
    return trace.join(' ');
}
