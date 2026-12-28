import {policies, metrics} from './protocol.mjs'
import {isDeepStrictEqual as same} from 'node:util'

export function measure(job, steps) {
  const open = job.scene !== 'unmount'
  const changes = steps.filter(x => x.wrote)
  const right = changes.filter(x => x.reply === 'B')
  const desired = open ? 'B:' + job.b : null
  return {
    final: steps.at(-1).value === desired,
    history: same(changes.map(x => x.value), open ? [desired] : []),
    stale: open ? changes.length - right.length : 0,
    afterClose: open ? 0 : changes.length,
    duplicate: Math.max(0, right.length - 1),
    missed: Number(open && !right.length),
    writes: changes.length
  }
}
const count = (rows, name) => rows.reduce((sum, row) => sum + Number(row.metrics[name]), 0)
const byPolicy = (rows, fn) => Object.fromEntries(policies.map(p => [p,fn(rows.filter(t => t.policy === p))]))
export function summarize(rows) {
  return byPolicy(rows, group => Object.fromEntries(metrics.map(m => [m,count(group,m)])))
}

export function observations({compiler, trials, totals}) {
  const report = (...keys) => Object.fromEntries(keys.map(p => [p,metrics.map(m => totals[p][m])]))
  const base = trials.filter(t => t.scene === 'route' && t.a === 'ok' && t.b === 'ok' && !t.repeat)
  const sample = byPolicy(base, g => [count(g,'final'),count(g,'history')])
  return {
    P1: compiler,
    P2: {pairs: trials.length, differences: trials.filter(t => !same(t.js, t.ts)).length},
    P3: {always: sample.always, guarded: sample.guarded},
    P4: report('always','mounted'), P5: report('route','identity'), P6: report('success'),
    P7: report('current'), P8: report('distributed','guarded'), P9: report('silent'),
    P10: byPolicy(trials, group => [
      group.filter(t => t.metrics.final && !t.metrics.history).length,
      group.filter(x => x.order === 'AB' && x.metrics.history && group.some(y => y.metrics.history &&
        y.order === 'BA' && x.scene === y.scene && x.a === y.a && x.b === y.b && x.repeat === y.repeat)).length,
      group.filter(t => !t.repeat && t.scene !== 'unmount' && t.metrics.history).length
    ])
  }
}

export function score(result, predictions) {
  const observed = observations(result)
  return Object.fromEntries(Object.keys(predictions).map(id => [id,same(observed[id], predictions[id])]))
}
