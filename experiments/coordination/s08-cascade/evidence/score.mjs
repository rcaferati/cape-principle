import assert from 'node:assert/strict'

// Scoring reads trace entries. It never calls the implementations' policy functions.
function measure(c, line) {
  const events = line.split(' ').map(entry => entry.split(',').map(Number))
  const size = Array.from({length:c.d + 1}, (_, j) => c.b ** j).reduce((x,y) => x + y)
  const seen = new Set()
  let writes = 0, depth = -1, writeDepth = -1, firstId = -1, firstTick = -1
  let direct = 0, downstream = 0, persisted = 0, correct = 0
  for (const [index, event] of events.entries()) {
    const [id,parent,level,value] = event
    assert(event.length === 4 && event.every(Number.isInteger))
    assert(id >= 0 && id < size && !seen.has(id))
    assert(id === 0 ? parent === -1 : seen.has(parent))
    assert(level >= 0 && level <= c.d && [0,1,2].includes(value))
    seen.add(id)
    depth = Math.max(depth, level)
    if (value === 0) continue
    writes++
    writeDepth = Math.max(writeDepth, level)
    if (value === 2 && c.reply === 2) {
      correct++
      continue
    }
    if (firstId === -1) {
      firstId = id
      firstTick = index + 1
    }
    if (id === 0) direct++
    else downstream++
    if (level === 2) persisted++
  }
  return {...c, deliveries:events.length, writes, refusals:events.length - writes,
    depth, writeDepth, firstId, firstTick, direct, downstream, forbidden:direct + downstream,
    persisted, after:firstTick === -1 ? 0 : events.length - firstTick,
    missed:c.reply === 2 ? size - correct : 0}
}

function contrast(neither, first, second, both, key) {
  const cells = [neither, first, second, both].map(row => row[key])
  return [...cells, cells[3] - cells[1] - cells[2] + cells[0]]
}

export function score(cases, lines) {
  assert.equal(cases.length, lines.length)
  const singles = new Map(), contrasts = [], rows = []
  let base
  for (const [i,c] of cases.entries()) {
    const row = measure(c, lines[i])
    if (c.cut === 0) {
      base = row
      singles.clear()
    }
    row.removed = base.deliveries - row.deliveries
    row.prevented = base.forbidden - row.forbidden
    row.addedMisses = row.missed - base.missed
    rows.push(row)
    if (c.second === 0) {
      singles.set(c.cut, row)
    } else {
      // The first link remains when the second is cut, and vice versa.
      const {b,d,reply,policy} = c
      const cells = [row, singles.get(c.second), singles.get(c.cut), base]
      contrasts.push({b,d,reply,policy,kind:c.second === 2 ? 'parallel' : 'series',
        forbidden:contrast(...cells, 'forbidden'), missed:contrast(...cells, 'missed')})
    }
  }
  return {rows, contrasts}
}

export function verdicts(predictions, {rows,contrasts}, differences) {
  const intact = rows.filter(r => r.cut === 0)
  const large = r => r.b === 3 && r.d === 4
  const at = (policy,reply=1,cut=0) => rows.find(r => large(r) && r.policy === policy &&
    r.reply === reply && r.cut === cut && r.second === 0)
  const series = reply => contrasts.find(r => large(r) && r.kind === 'series' &&
    r.policy === 0 && r.reply === reply)
  const sum = (condition, value) => intact.filter(condition).reduce((s,r) => s + value(r),0)
  const results = {
    inventory:sum(r => r.reply === 2 && r.policy === 0,r => r.writes),
    descendants:at(0).downstream,
    durable:at(0).persisted,
    valid:sum(r => r.reply === 2 && r.policy !== 4,r => r.forbidden + r.missed),
    unwired:Math.max(...rows.filter(r => r.reply === 1 && r.cut === -1).map(r => r.forbidden)),
    lost:at(0,2,-1).missed,
    screen:sum(r => r.reply === 1 && r.policy === 1,r => r.writes),
    deny:sum(r => r.reply === 2 && r.policy === 4,r => r.missed),
    storage:at(2).after,
    protected:sum(r => r.reply === 1 && r.policy === 2,r => r.persisted),
    partial:at(3).writes,
    ineffective:rows.filter(r => large(r) && r.policy === 3 && r.reply === 1 &&
      r.cut > 0 && r.second === 0 && r.prevented === 0).length,
    branch:at(0,1,1).prevented,
    series:series(1).forbidden[4],
    cost:series(2).missed[4],
    parallel:contrasts.filter(r => r.kind === 'parallel').flatMap(r =>
      [r.forbidden[4],r.missed[4]]).filter(n => n !== 0).length,
    agreement:differences
  }
  assert.deepEqual(predictions.map(p => p.id),Object.keys(results))
  return predictions.map(p => ({...p,actual:results[p.id]}))
}
