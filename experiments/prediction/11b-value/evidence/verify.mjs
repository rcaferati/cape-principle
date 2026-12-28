// Independent audit of the price, observation, rank and sheet histories.
// This checker reads the printed protocol. It has no prediction or score input.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const names = ['Laid', 'Vellum', 'Wove', 'Linen', 'Glassine', 'Rag', 'Cotton', 'Bristol', 'Mulberry']
const presses = ['A', 'B', 'C']
const cures = ['cool', 'normal', 'warm']
const orders = presses.flatMap(a => presses.filter(b => b !== a)
  .map(b => a + b + presses.find(c => c !== a && c !== b)))

function stocks() {
  const source = readFileSync(new URL('./FREEZE.md', import.meta.url), 'utf8')
  const lines = source.split('\n').filter(line => line.startsWith('| '))
  assert.equal(lines.shift(), '| Stock | A | B | C |')
  assert.equal(lines.shift(), '| --- | --- | --- | --- |')
  assert.equal(lines.length, names.length, 'Unexpected number of stocks')
  return lines.map((line, i) => {
    const [name, ...cells] = line.split('|').slice(1, -1).map(text => text.trim())
    assert.equal(name, names[i])
    assert.equal(cells.length, presses.length)
    return cells.map(cell => {
      assert(/^\d+ \d+ \d+ \d+$/.test(cell), 'Malformed process specification')
      const [fresh, rub, reserve, spread] = cell.split(' ').map(Number)
      assert(rub <= fresh && fresh <= 100 && spread <= reserve && rub + reserve + spread <= 100)
      return { fresh, rub, reserve, spread }
    })
  })
}

// The number of offers that outrank a given offer is its zero-based place.
// A tied offer defeats this one only when it occurs earlier in the brief.
function rank(values, priority) {
  const result = []
  for (const [i, value] of values.entries()) {
    let place = 0
    for (const [j, other] of values.entries()) {
      if (other > value || (other === value && priority.indexOf(presses[j]) < priority.indexOf(presses[i]))) place++
    }
    result[place] = presses[i]
  }
  return result.join('')
}

// Derive each position from its pigment and whether the reserve reaches
// that position at the specified cure. Count the final marks to get a score.
function imprint(recipe, condition) {
  const { fresh, rub, reserve, spread } = recipe
  const developed = condition === 'cool' ? reserve - spread
    : condition === 'warm' ? reserve + spread : reserve
  let sheet = '', after = '', count = 0
  for (let position = 1; position <= 100; position++) {
    const printed = position <= fresh
    const permanent = printed && position <= rub
    const activated = position > rub && position - rub <= developed
    sheet += printed ? '1' : '0'
    after += permanent || activated ? '1' : '0'
    if (permanent || activated) count++
  }
  return { sheet, after, count }
}

function inspectRuns(runs, weight, name, priority, chosen, paper, audit, label) {
  assert(Array.isArray(runs) && runs.length === 9, label + ' expected nine executions')
  const outcomes = []
  let offset = 0
  for (const [index, press] of presses.entries()) {
    const values = []
    for (const condition of cures) {
      const id = [weight, name, priority, press, condition].join('/')
      const { sheet, after, count } = imprint(paper[index], condition)
      assert.deepEqual(runs[offset++], {
        id, press, condition, ticks: ['print', 'cure', 'inspect'],
        fresh: sheet, cured: after, receipt: { id, count }, reference: 'intact'
      }, label + ' route ' + press + '/' + condition)
      values.push(count)
      audit.runs++
      audit.receipts++
      audit.ticks += 3
      audit.cells += sheet.length + after.length
      if (press === chosen) audit.chosenOutcomes++
    }
    outcomes.push(values)
  }
  return outcomes
}

function checkDecision(trace, weight, index, papers, audit) {
  const stockIndex = Math.floor(index / orders.length)
  const stock = names[stockIndex], order = orders[index % orders.length]
  const label = 'Weight ' + weight + ', brief ' + index + ' (' + stock + ' ' + order + ')'
  const paper = papers[stockIndex]
  const offers = Array.from(order, press => {
    const { fresh, rub } = paper[presses.indexOf(press)]
    return [press, fresh, rub]
  })
  const perceived = paper.map(({ fresh, rub }) => fresh * 100 + weight * (rub - fresh))
  const ranking = rank(perceived, order), chosen = ranking[0]
  const freshChoice = rank(paper.map(p => p.fresh), order)[0]
  const { runs, ...decision } = trace
  assert.deepEqual(decision, { stock, order, offers, ranking, chosen }, label + ' decision')

  // Prices and outcomes enter the audit only after checking the choice.
  const terminal = inspectRuns(runs, weight, stock, order, chosen, paper, audit, label)
  const means = terminal.map(([cold, standard, hot]) => (cold + standard + hot) / 3)
  const floors = terminal.map(series => Math.min(...series))
  const trueOrder = rank(means, order)
  const signed = means.map((v, i) => perceived[i] - 100 * v)
  let inversions = 0, comparable = 0
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
    const difference = means[i] - means[j]
    if (difference === 0) continue
    comparable++
    if (difference * (ranking.indexOf(presses[i]) - ranking.indexOf(presses[j])) > 0) inversions++
  }
  const selected = presses.indexOf(chosen)
  const s = means[selected], v = Math.max(...means)
  const floor = floors[selected], bestFloor = Math.max(...floors)
  const gap = v - s, freshGap = v - means[presses.indexOf(freshChoice)]
  const disagree = Number(chosen !== trueOrder[0]), inferior = Number(s < v)
  audit.decisions++
  return {
    row: [ranking, trueOrder, freshChoice, perceived, signed, means, terminal,
      inversions, comparable, disagree, inferior, s, v, gap, freshGap, floor, bestFloor],
    contributions: {
      abs100: signed.reduce((sum, x) => sum + Math.abs(x), 0),
      inversions, comparable, disagree, inferior, s, v, gap, freshGap, floor, bestFloor
    },
    label
  }
}

export function verify(panels) {
  assert(Array.isArray(panels) && panels.length === 101, 'Expected 101 weight panels')
  const papers = stocks()
  const audit = { panels: 0, decisions: 0, chosenOutcomes: 0, runs: 0, ticks: 0, receipts: 0, cells: 0 }
  for (const [weight, panel] of panels.entries()) {
    const { traces, rows, totals, ...info } = panel
    const label = 'Weight ' + weight
    assert.deepEqual(info, { weight }, label + ' settings')
    assert(Array.isArray(rows) && rows.length === 54, label + ' expected 54 rows')
    assert(Array.isArray(traces) && traces.length === 54, label + ' expected 54 histories')
    const sums = {}
    for (let index = 0; index < 54; index++) {
      const { row, contributions, label: job } = checkDecision(traces[index], weight, index, papers, audit)
      assert.deepEqual(rows[index], row, job + ' row')
      for (const [key, amount] of Object.entries(contributions)) sums[key] = (sums[key] ?? 0) + amount
    }
    assert.deepEqual(totals, sums, label + ' totals')
    audit.panels++
  }
  return audit
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { checkLock } = await import('./lock.mjs')
  checkLock()
  const { default: model } = await import('./model.js')
  console.log(JSON.stringify(verify(model.sweep())))
}
