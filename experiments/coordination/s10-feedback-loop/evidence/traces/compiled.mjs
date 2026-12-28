// Only the incoming payload is forwarded. There is no other source of events.
export function replay(line) {
    const [input, cadence, fanout, policy, mask] = line.split(' ').map(Number);
    const incoming = input === 0 ? 1 : 2;
    const value = (rev) => rev === 2 && input === 2 ? 8 : 7;
    const queue = [input === 0 ? 'S' : 'V'];
    let screen = incoming;
    let store = 1;
    let credits = policy === 4 ? 10 : -1;
    let cooldown = 0;
    const history = [];
    for (let tick = 1; tick <= 64; tick++) {
        let head = '-';
        let write = 0;
        if (cooldown > 0) {
            cooldown--;
        }
        else if (queue.length > 0) {
            head = queue.shift();
            const refresh = head === 'S';
            const listener = refresh ? 1 : 2;
            const target = refresh ? screen : store;
            const accept = policy === 1 ? value(incoming) !== value(target)
                : policy === 2 ? incoming > target : true;
            if ((mask & listener) !== 0 && accept) {
                write = listener;
                if (refresh)
                    screen = incoming;
                else
                    store = incoming;
                const silent = policy === 3 && refresh;
                if (!silent && credits !== 0) {
                    for (let copy = 0; copy < fanout; copy++)
                        queue.push(refresh ? 'V' : 'S');
                    if (credits > 0)
                        credits--;
                }
            }
            cooldown = queue.length ? cadence - 1 : 0;
        }
        history.push([head, write, screen, store, credits, cooldown, queue.join('') || '-'].join(','));
    }
    return history.join(' ');
}
