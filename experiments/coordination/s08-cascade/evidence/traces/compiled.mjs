// Revision 0 is B0. The active genome stays B even if the screen is wrong.
function allowed(policy, event, b) {
    switch (policy) {
        case 0: return true;
        case 1: return event.depth !== 0 || event.value === 2;
        case 2: return event.depth !== 2 || event.value === 2;
        case 3: return event.id !== event.parent * b + 1 || event.depth === 0 || event.value === 2;
        case 4: return event.depth !== 0;
        default: throw new Error('Unknown policy');
    }
}
export function replay(line) {
    const [b, d, reply, policy, cut, second] = line.split(' ').map(Number);
    if (reply !== 1 && reply !== 2)
        throw new Error('Unknown revision');
    let size = 1;
    for (let level = 0; level < d; level++)
        size = 1 + b * size;
    const records = new Array(size).fill(0);
    const queue = [{ id: 0, parent: -1, depth: 0, value: reply }];
    const trace = [];
    for (let tick = 0; tick < size && queue.length; tick++) {
        const event = queue.shift();
        const { id, parent, depth } = event;
        if (allowed(policy, event, b)) {
            records[id] = event.value;
            if (depth < d && cut !== -1) {
                for (let slot = 1; slot <= b; slot++) {
                    const child = id * b + slot;
                    if (child === cut || child === second)
                        continue;
                    queue.push({ id: child, parent: id, depth: depth + 1, value: records[id] });
                }
            }
        }
        trace.push([id, parent, depth, records[id]].join(','));
    }
    if (queue.length)
        throw new Error('Pending deliveries at horizon');
    return trace.join(' ');
}
