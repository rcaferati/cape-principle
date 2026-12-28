// The revision is the same for every request in a history. Index by physical
// store, never by listener. Only successful publications update receipt state.
export function replay(line) {
    const [width, overlap, order, intervention, rule, enabled] = line.split(' ');
    const n = Number(width), k = Number(overlap);
    const cut = Number(intervention), policy = Number(rule), mask = Number(enabled);
    const stores = new Array(2 * n + 1).fill(0);
    const cursor = { A: 0, B: 0 };
    const history = [];
    let last = 0;
    for (const who of order) {
        if (who !== 'A' && who !== 'B')
            throw new Error('Unknown listener');
        const j = ++cursor[who];
        const store = who === 'A' || j <= k ? j : n + j;
        const bit = who === 'A' ? 1 : 2;
        const removed = who === 'B' && ((cut === 1 && j === 1) || (cut === 2 && j === n));
        let action;
        if (!(mask & bit))
            action = 'D';
        else if (removed)
            action = 'C';
        else {
            let accept;
            switch (policy) {
                case 0:
                    accept = true;
                    break;
                case 1:
                    accept = store === 1 || stores[store] === 0;
                    break;
                case 2:
                    accept = last !== store;
                    break;
                case 3:
                    accept = stores[store] === 0;
                    break;
                case 4:
                    accept = last === 0;
                    break;
                default: throw new Error('Unknown policy');
            }
            if (accept) {
                action = 'W';
                stores[store]++;
                last = store;
            }
            else
                action = 'R';
        }
        history.push(action + String(store));
    }
    if (cursor.A !== n || cursor.B !== n)
        throw new Error('Incomplete schedule');
    return history.join(' ');
}
