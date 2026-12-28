// Exercise the X05 model and page without a browser dependency or a file digest.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import '../research/mathematics/observation/model.js'

const oracle = fileURLToPath(new URL('observation_window.py', import.meta.url))
const rows = JSON.parse(execFileSync('python3', ['-B', oracle, '--json']))
const [, , , , , , observations, calls] = rows.find(([n, fee, budget, name]) =>
  n === 2 && fee === 1 && budget === 3 && name === 'receipt')

test('X05 cost · dropping setup advances assurance by one paid call', () => {
  const { receipt } = globalThis.observationWindow.compare(2, 1, 3)
  function check(schedule) {
    assert.deepEqual(schedule.byObservation, observations)
    assert.equal(schedule.byCall[2], calls[2], 'Receipt assurance after two charged calls')
    assert.deepEqual(schedule.byCall, calls)
    assert.equal(schedule.overhead, 2, 'Charge setup and write')
  }
  check(receipt)
  // Drop setup, hold the last observation to the deadline. Final coverage stays fixed.
  const free = structuredClone(receipt)
  free.overhead--
  free.byCall = free.byCall.map((_, c) => free.byObservation[Math.max(0, c - free.overhead)])
  assert.throws(() => check(free), {
    name: 'AssertionError', message: /^Receipt assurance after two charged calls\b/,
    actual: 6, expected: 0
  })
  check(receipt)
})

test('X05 display · switching clocks must replace the receipt percentage', () => {
  // Capture the real page's text writes. Layout and input behavior run in Chromium.
  const fields = Object.create(null)
  const document = { getElementById(id) {
    return fields[id] ??= { clientWidth: 320, setAttribute() {}, querySelectorAll: () => [] }
  } }
  const app = new URL('../research/mathematics/observation/app.js', import.meta.url)
  runInNewContext(readFileSync(app, 'utf8'), {
    document, observationWindow: globalThis.observationWindow, ResizeObserver: class { observe() {} }
  })
  const first = fields.qc.textContent
  assert.equal(first, (100 * observations[1] / 8) + '%')
  fields.calls.onclick()
  function check() {
    assert.equal(fields.point.value, 2)
    assert.equal(fields.qc.textContent, (100 * calls[2] / 8) + '%', 'Receipt percentage on call clock')
  }
  check()
  fields.qc.textContent = first
  assert.throws(check, {
    name: 'AssertionError', message: /^Receipt percentage on call clock\b/, actual: '75%', expected: '0%'
  })
  fields.calls.onclick()
  check()
})
