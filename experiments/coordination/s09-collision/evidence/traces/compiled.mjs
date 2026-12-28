// The installed token is distinct from the displayed value, even when both
// panels request the same value. A saved token of -1 means closed.
export function replay(line) {
    const [order, layout, profile, policy, mask] = line.split(' ').map(Number);
    const schedule = ['AaBb', 'BbAa', 'ABba', 'BAab', 'ABab', 'BAba'][order];
    const values = [[0, 1, 2], [0, 1, 1], [0, 0, 2], [0, 1, 0], [0, 0, 0]][profile];
    const installed = [0, 0];
    const saved = [-1, -1];
    const trace = [];
    for (const op of schedule) {
        const panel = op.toUpperCase() === 'A' ? 1 : 2;
        const self = panel - 1;
        const other = 1 - self;
        const target = layout === 0 ? 0 : self;
        let write = -1;
        if ((mask & panel) !== 0) {
            const current = installed[target];
            if (op === op.toUpperCase()) {
                saved[self] = current;
                if (policy !== 6)
                    write = panel;
            }
            else {
                const capture = saved[self];
                if (capture < 0)
                    throw new Error('Closing an inactive panel');
                saved[self] = -1;
                const survivor = layout === 0 && saved[other] >= 0 ? other + 1 : 0;
                switch (policy) {
                    case 0:
                        write = capture;
                        break;
                    case 1:
                        if (current === panel)
                            write = capture;
                        break;
                    case 2:
                        if (values[current] === values[panel])
                            write = capture;
                        break;
                    case 3:
                        write = 0;
                        break;
                    case 4:
                        if (current !== survivor)
                            write = survivor;
                        break;
                    case 5:
                        if (layout === 0 && saved[other] === panel)
                            saved[other] = capture;
                        if (current === panel)
                            write = capture;
                        break;
                    case 6:
                        break;
                    default:
                        throw new Error('Unknown policy');
                }
            }
            if (write !== -1)
                installed[target] = write;
        }
        trace.push([write, ...installed, ...saved].join(','));
    }
    return trace.join(' ');
}
