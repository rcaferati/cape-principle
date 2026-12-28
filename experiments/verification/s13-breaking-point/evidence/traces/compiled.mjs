// The solver receives only a public truth table. Every partial assignment
// has an address in base three, least significant digit = first route.
export function replay(line) {
    const [width, , , labels] = line.split(' ');
    const bits = 2 * Number(width);
    const total = 3 ** bits;
    const weight = Array.from({ length: bits }, (_, i) => 3 ** i);
    const depth = new Uint8Array(total);
    const records = new Array(total);
    // Each answer increases the address, so all children are already solved.
    for (let s = total - 1; s >= 0; s--) {
        let choice = -1, best = bits + 1, x = 0;
        let terminal = '';
        for (let bit = 0; bit < bits; bit++) {
            const step = weight[bit];
            const digit = Math.floor(s / step) % 3;
            if (digit !== 0) {
                if (digit === 2)
                    x |= 1 << bit;
                continue;
            }
            const off = s + step, on = off + step;
            // A split into identical constant children proves a constant parent.
            if (!depth[off] && records[off] === records[on]) {
                terminal = records[off];
                break;
            }
            const cost = 1 + Math.max(depth[off], depth[on]);
            if (cost < best) {
                best = cost;
                choice = bit;
            }
        }
        if (terminal)
            records[s] = terminal;
        else if (choice === -1)
            records[s] = '0' + labels[x];
        else {
            depth[s] = best;
            records[s] = (best === 10 ? 'A' : String(best)) + String(choice);
        }
    }
    return records.join('');
}
