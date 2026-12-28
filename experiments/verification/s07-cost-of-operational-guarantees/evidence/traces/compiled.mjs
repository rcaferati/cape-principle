function eligible(late, r, row, omit) {
    if (omit !== 1 && r.epoch !== 2)
        return false;
    if (omit !== 2 && !(late ? r.writer === 2 : r.ok))
        return false;
    return omit === 3 || (late ? !row.settled : r.rev > row.rev);
}
function propose(c, r, row) {
    if (c.fault === 4)
        return false;
    if (c.fault === 5)
        return true;
    const mode = c.late || r.mode === 0 || r.policy === 4 || r.mode === r.policy;
    if (c.guarded)
        return mode;
    const site = c.late ? r.rev : r.writer;
    return mode && eligible(c.late, r, row, site === c.site ? c.fault : 0);
}
export function replay(line) {
    const [task, arch, fault, site, initial, ...events] = Array.from(line, Number);
    const c = Object.freeze({ late: task === 0, guarded: arch === 1, fault, site });
    let row = Object.freeze({ writer: 0, rev: initial, settled: false });
    let out = '';
    for (let i = 0; i < events.length; i += 6) {
        const [writer, mode, epoch, success, rev, policy] = events.slice(i, i + 6);
        const r = Object.freeze({ writer, mode, epoch, ok: success === 1, rev, policy });
        const proposal = propose(c, r, row);
        const write = proposal && (!c.guarded || eligible(c.late, r, row, fault >= 6 ? fault - 5 : 0));
        if (write)
            row = Object.freeze({ writer, rev, settled: row.settled || (c.late && writer === 2) });
        out += Number(write).toString() + row.rev + row.writer;
    }
    return out;
}
