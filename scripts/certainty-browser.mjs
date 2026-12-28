// Offline browser checks for The Price of Certainty. Same setup as browser.mjs.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const entry = process.env.PLAYWRIGHT_ENTRY
const { chromium } = await import(entry ? pathToFileURL(resolve(entry)) : 'playwright')
const executablePath = process.env.CHROME_PATH && resolve(process.env.CHROME_PATH)
const browser = await chromium.launch({ headless: true, executablePath })
const url = new URL('../research/mathematics/certainty/index.html', import.meta.url)
const views = ['paths', 'reversal', 'properties']
const widths = [320, 360, 375, 390, 414, 480, 600, 601, 768, 820, 821, 900, 1000, 1001, 1280, 1440]
const rules = ['arrival', 'ensemble', 'ordered', 'paid']
const errors = []
try {
  const page = await browser.newPage({ offline: true })
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.url()))
  page.on('request', r => { if (!r.url().startsWith('file:')) errors.push(r.url()) })
  const el = s => page.locator(s)
  const click = s => el(s).click()
  const active = async id => {
    await el('#' + id).waitFor({ state: 'visible' })
    assert.equal(await el('section:visible').count(), 1)
    assert.equal(await el('nav [aria-current]').getAttribute('href'), '#' + id)
  }
  async function fits() {
    const issues = await page.evaluate(() =>
      [...document.querySelectorAll('html,nav a,button,select,#trace,#diagram,#coverage,#ledger,#totals,.key')]
        .filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
        .map(e => [e.tagName, e.id || e.className, e.textContent.trim().slice(0, 35)]))
    assert.deepEqual(issues, [], JSON.stringify([page.url(), page.viewportSize(), issues]))
  }
  async function totals(id, expected) {
    assert.equal(await el(id + ' [data-total]').count(), rules.length)
    for (const [i, rule] of rules.entries()) {
      const count = await el(id + ' [data-total="' + rule + '"]').innerText()
      assert.equal(count.trim(), expected[i].toLocaleString('en-US'), id + ' ' + rule)
    }
  }
  // Test direct links and reloads before interacting through the navigation.
  for (const view of views) {
    await page.goto(url.href + '#' + view)
    await page.reload()
    await active(view)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 880 })
      await fits()
    }
  }
  await page.goto(url.href)
  await active('paths')
  await el('summary').press('Enter')
  assert.ok(await el('header details p').first().isVisible())
  await el('summary').press('Enter')
  await page.setViewportSize({ width: 320, height: 760 })

  // Fixed submissions, including a deliberately redundant write. The minimum
  // path count over other programs for the same target can be smaller.
  const examples = [
    ['111012', 6, [6, 2, 1, 0], ['111012', '111012', '111112', '111111', '111011', '111111']],
    ['110000', 2, [2, 2, 1, 1]],
    ['123000', 6, [6, 6, 1, 0]],
    ['111011', 2, [2, 1, 1, 1], ['111011', '111111']],
    ['111111', 1, [1, 1, 1, 1]],
    ['100000', 2, [2, 2, 1, 1]]
  ]
  for (const [target, arrivals, counts, endings] of examples) {
    await el('#example').selectOption(target)
    for (const [i, rule] of rules.entries()) {
      await click('#rules button[data-rule="' + rule + '"]')
      await fits()
      const label = target + ' ' + rule
      if (counts[i] === 0) {
        assert.match(await el('#trace').innerText(), /over budget/i, label)
        continue
      }
      const paths = (await el('#pathTitle').innerText()).match(/\b(\d+)\s+(?:distinct\s+)?paths?\b/i)
      assert.equal(Number(paths?.[1]), counts[i], label)
      assert.ok(await el('#diagram svg').first().isVisible(), label)
      const orders = el('#orders button')
      assert.equal(await orders.count(), arrivals, label)
      for (let j = 0; j < arrivals; j++) {
        await orders.nth(j).click()
        assert.equal(await orders.nth(j).getAttribute('aria-pressed'), 'true', label)
        assert.equal(await el('#orders button[aria-pressed="true"]').count(), 1, label)
        const score = rule === 'arrival' && endings ? endings[j] : target
        const trace = await el('#trace').innerText()
        assert.ok(trace.includes(score), label + ' order ' + (j + 1) + ' expected ' + score + ', got ' + trace)
      }
    }
  }

  await click('nav a[href="#reversal"]')
  await active('reversal')
  await el('#cap').press('Home')
  for (let cap = 1; cap <= 6; cap++) {
    if (cap > 1) await el('#cap').press('ArrowRight')
    assert.equal(await el('#cap').inputValue(), String(cap))
    assert.equal(await el('#match b').nth(1).innerText(), cap === 1 ? '75' : '210')
    assert.ok((await el('#exclusive').innerText()).includes(String(cap === 1 ? 135 : cap === 6 ? 945 : 405)))
    await totals('#coverage', cap === 1 ? [21, 75, 1155, 210] :
      cap === 6 ? [696, 1155, 1155, 210] : [156, 615, 1155, 210])
    await fits()
  }
  // Independent cost test for the entire menu. No formula from model.js is loaded here.
  const expected = []
  for (let i = 1; i < 4096; i++) {
    const score = i.toString(4).padStart(6, '0')
    const occurrences = v => [...score].filter(d => d === v).length
    if (occurrences('0') >= 3 || ['1','2','3'].some(v => occurrences(v) >= 4)) expected.push(score)
  }
  assert.equal(expected.length, 1155)
  const menu = await el('#target option').evaluateAll(options => options.map(o => o.value))
  assert.deepEqual(menu.sort(), expected)
  for (const target of ['110000', '111012', '123000']) {
    await click('[data-demo="' + target + '"]')
    assert.equal(await el('#target').inputValue(), target)
    assert.equal(await el('.picks [aria-pressed=true]').count(), 1)
  }
  for (const target of ['110000', '111012', '100000', '010002', '330333']) {
    await el('#target').selectOption(target)
    await el('#follow').press('Enter')
    await active('paths')
    assert.equal(await el('#example').inputValue(), target)
    if (target === '100000') assert.equal(await el('#cues span').count(), 1)
    await click('#rules button[data-rule="ordered"]')
    assert.ok((await el('#trace').innerText()).includes(target))
    await fits()
    await click('nav a[href="#reversal"]')
    await active('reversal')
  }
  await click('nav a[href="#properties"]')
  await active('properties')
  for (const property of ['final', 'tracks', 'path']) {
    const button = el('button[data-property="' + property + '"]')
    await button.press('Enter')
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    assert.equal(await el('#projections [aria-pressed="true"]').count(), 1)
    await totals('#totals', property === 'path' ? [21, 75, 1155, 210] : [696, 1155, 1155, 210])
    assert.match(await el('#forecast').innerText(), property === 'path' ? /\b2 forecasts\b/i : /\b1 forecast\b/i)
    await fits()
  }
  await page.goBack()
  await active('reversal')
  assert.deepEqual(errors, [])
  console.log('All three views passed offline at', widths.length, 'widths. Verified six programs, four rules, six limits, 1,155 targets and three forecast properties.')
} finally {
  await browser.close()
}
