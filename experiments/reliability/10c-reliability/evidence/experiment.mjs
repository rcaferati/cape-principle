import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import planner from '../10a-interfaces/model.js'
import model from './model.js'
import {verify} from './verify.mjs'

const modes = ['direct','isolated','verified']
const byMode = f => Object.fromEntries(modes.map(mode => [mode, f(mode)]))

// Validate the fast display aggregation from certified per-target costs.
// Include zero, every integer transition, and one call beyond saturation.
export function measure() {
  const sizes = []
  for (let n = 2; n <= 8; n++) {
    const certificate = verify(model,planner,n)
    const {rows,classes} = model.experiment(n)
    const grouped = new Map()
    for (const {target,d,limits} of rows) {
      if (!grouped.has(d)) grouped.set(d,{d,count:0,target,limits})
      grouped.get(d).count++
    }
    assert.deepEqual(classes, [...grouped.values()].sort((a,b) => a.d-b.d))
    const maximum = Math.max(...classes.flatMap(c => Object.values(c.limits).flatMap(Object.values)))
    let checks = 0
    const profiles = model.masks.map(mask => {
      const refusals = byMode(() => 0)
      const histogram = byMode(() => Array(maximum+1).fill(0))
      for (const row of rows) for (const mode of modes) {
        const bound = row.limits[mask][mode]
        if (bound === null) refusals[mode]++
        else histogram[mode][bound]++
      }
      const counts = byMode(() => 0)
      const full = byMode(() => null)
      const coverage = []
      for (let b=0; b<=maximum+1; b++) {
        const claims = model.at(n,mask,b)
        for (const mode of modes) {
          counts[mode] += histogram[mode][b] || 0
          const success = counts[mode], refused = refusals[mode]
          assert.deepEqual(claims[mode], {success,refused,over:rows.length-success-refused})
          if (success === rows.length && full[mode] === null) full[mode] = b
          checks++
        }
        if (b <= maximum) coverage.push(modes.map(mode => counts[mode]))
      }
      return {mask, full, refusals, coverage}
    })
    sizes.push({n, targets:rows.length, certificate:{...certificate,checks}, maximum,
      edits:classes.map(c => c.count), profiles})
  }
  const total = key => sizes.reduce((s,d) => s + d.certificate[key],0)
  return {
    coverage:'Rows indexed by call budget from zero. Columns follow architectures. Full is null if some targets must be refused.',
    architectures:modes,
    bits:{1:'pause',2:'missing reply or dropped request',4:'concurrent note',8:'permit partial order at pause'},
    totals:Object.fromEntries(['targets','paths','edges','limits','replays','stressRuns','checks'].map(k => [k,total(k)])),
    sizes
  }
}

export function snapshot(result) {
  return JSON.stringify(result,null,2).replace(/\[\s+(\d+),\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2, $3]') + '\n'
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv[2]
  if (process.argv.length > 3 || ![undefined,'--write','--check'].includes(flag))
    throw Error('Usage: node experiment.mjs [--check | --write]')
  const result = measure()
  const text = snapshot(result)
  const file = new URL('results.json',import.meta.url)
  if (!flag) process.stdout.write(text)
  else {
    if (flag === '--write') writeFileSync(file,text)
    else assert.equal(readFileSync(file,'utf8') === text,true,'results.json differs from the verified experiment')
    console.log('Checked CAPE 10C',result.totals)
  }
}
