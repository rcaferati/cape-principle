import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import lengths from '../10a-interfaces/model.js'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure() {
  return Array.from({length: 7}, (_, i) => {
    const n = i + 2
    const {targets, memberships} = verify(model, n)
    const {start, budgets} = model.experiment(n)
    const summary = model.summary(n)
    const {stats, compare} = lengths.experiment(n)

    // Each mixed-only budget for an order represents one action saved
    // against choosing its cheaper single tool in advance.
    assert.equal(summary.mixedSum, compare.saved)
    for (const mode of lengths.modes) {
      assert.equal(summary.full[mode], stats[mode].worst)
      assert.deepEqual(budgets.map(d => d.added[mode]), stats[mode].histogram)
    }
    return {n, targets, start, memberships, ...summary, distinctMixed: compare.mixed, budgets}
  })
}

export function snapshot(sizes) {
  return JSON.stringify(sizes, null, 2) + '\n'
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv[2]
  if (process.argv.length > 3 || ![undefined, '--write', '--check'].includes(flag))
    throw Error('Usage: node experiment.mjs [--check | --write]')
  const file = new URL('results.json', import.meta.url)
  const sizes = measure()
  const text = snapshot(sizes)
  if (!flag) process.stdout.write(text)
  else {
    if (flag === '--write') writeFileSync(file, text)
    else assert.ok(readFileSync(file, 'utf8') === text, 'results.json differs from the verified experiment')
    const sum = f => sizes.reduce((total, size) => total + f(size), 0)
    console.log('Verified', sum(d => d.targets), 'targets across', sum(d => d.budgets.length),
      'size/budget combinations and', sum(d => d.memberships), 'membership checks.')
  }
}
