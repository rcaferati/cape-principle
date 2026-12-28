// Single-digit wire format, corresponding to replay.kk. Refuse to run any
// proposal able to mutate the caller's object by freezing the snapshots.
type Call = Readonly<{ late:boolean, guarded:boolean, fault:number, site:number }>
type Reply = Readonly<{ writer:number, mode:number, epoch:number, ok:boolean, rev:number, policy:number }>
type Row = Readonly<{ writer:number, rev:number, settled:boolean }>

function eligible(late:boolean, r:Reply, row:Row, omit:number):boolean {
  if (omit !== 1 && r.epoch !== 2) return false
  if (omit !== 2 && !(late ? r.writer === 2 : r.ok)) return false
  return omit === 3 || (late ? !row.settled : r.rev > row.rev)
}

function propose(c:Call, r:Reply, row:Row):boolean {
  if (c.fault === 4) return false
  if (c.fault === 5) return true
  const mode = c.late || r.mode === 0 || r.policy === 4 || r.mode === r.policy
  if (c.guarded) return mode
  const site = c.late ? r.rev : r.writer
  return mode && eligible(c.late, r, row, site === c.site ? c.fault : 0)
}

export function replay(line:string):string {
  const [task, arch, fault, site, initial, ...events] = Array.from(line, Number)
  const c:Call = Object.freeze({late:task === 0, guarded:arch === 1, fault, site})
  let row:Row = Object.freeze({writer:0, rev:initial, settled:false})
  let out = ''
  for (let i = 0; i < events.length; i += 6) {
    const [writer, mode, epoch, success, rev, policy] = events.slice(i, i+6)
    const r:Reply = Object.freeze({writer, mode, epoch, ok:success === 1, rev, policy})
    const proposal = propose(c, r, row)
    const write = proposal && (!c.guarded || eligible(c.late, r, row, fault >= 6 ? fault - 5 : 0))
    if (write) row = Object.freeze({writer, rev, settled:row.settled || (c.late && writer === 2)})
    out += Number(write).toString() + row.rev + row.writer
  }
  return out
}
