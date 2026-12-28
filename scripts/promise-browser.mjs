// Offline UI regression for the mathematical companion. Same setup as browser.mjs.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'

const entry = process.env.PLAYWRIGHT_ENTRY
const { chromium } = await import(entry ? pathToFileURL(resolve(entry)) : 'playwright')
const executablePath = process.env.CHROME_PATH && resolve(process.env.CHROME_PATH)
const browser = await chromium.launch({ headless: true, executablePath })
const url = new URL('../research/mathematics/promise/index.html', import.meta.url)
const views = ['choices', 'changes', 'timing']
const widths = [320, 360, 375, 390, 414, 480, 600, 601, 768, 820, 821, 900, 1000, 1001, 1280, 1440]
const fmt = n => n.toLocaleString('en-US')
const errors = []
try {
  const page = await browser.newPage({ offline: true })
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.url()))
  page.on('request', r => { if (!r.url().startsWith('file:')) errors.push(r.url()) })
  const el = s => page.locator(s)
  const click = s => el(s).click()
  const texts = s => el(s).allTextContents()
  const active = async id => {
    await el('#' + id).waitFor({ state: 'visible' })
    assert.equal(await el('section:visible').count(), 1)
    assert.equal(await el('nav [aria-current]').getAttribute('href'), '#' + id)
  }
  async function fits() {
    const issues = await page.evaluate(() =>
      [...document.querySelectorAll('html,nav a,button,dt,dd,select,.flow,.logline,.key,.counter,.toggle')]
        .filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
        .map(e => [e.tagName, e.className, e.textContent.trim().slice(0, 35)]))
    assert.deepEqual(issues, [], JSON.stringify([page.url(), page.viewportSize(), issues]))
  }
  for (const view of views) {
    await page.goto(url.href + '#' + view)
    await page.reload()
    await active(view)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 880 })
      if (view === 'choices') {
        for (const units of ['rate', 'count']) {
          await click('[data-unit="' + units + '"]')
          await fits()
        }
      } else await fits()
    }
  }

  await page.goto(url.href)
  await active('choices')
  await el('summary').first().press('Enter')
  assert.ok(await el('header details p').first().isVisible())
  await el('summary').first().press('Enter')
  assert.deepEqual(await texts('.score'), ['58.33%', '25.00%', '25.00%', '25.00%'])
  for (const [i, code] of ['rank', 'parity', 'four', 'control'].entries()) {
    await click('[data-code="' + code + '"]')
    const plate = '#plates [aria-pressed="true"]'
    assert.equal(await el(plate + ' rect[rx]').count(), 168)
    assert.equal(await el(plate + ' rect[fill^="url"]').count(), i ? 56 : 0)
    assert.deepEqual(await texts('#reading dd'), ['76.19%', '58.33%', i ? '25.00%' : '58.33%'])
  }
  await click('[data-unit="count"]')
  assert.deepEqual(await texts('#reading dd'), ['30,720 / 40,320', '11,760 / 20,160', '5,040 / 20,160'])
  await click('#budgets summary')
  const path = '../experiments/future-freedom/two-bits-at-handoff/evidence/results.json'
  const { frontier } = JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
  for (const { reads, bits, both, promised } of frontier) {
    await el('#reads').selectOption(String(reads))
    await el('#bits').selectOption(String(bits))
    assert.deepEqual(await texts('#bound strong'), [fmt(both), fmt(promised)])
  }
  for (const [i, gap] of ['360', '3,240'].entries()) {
    await el('[data-example]').nth(i).click()
    assert.ok((await el('#bound').innerText()).includes('gap is ' + gap))
  }
  await page.setViewportSize({ width: 320, height: 760 })
  await fits()
  await click('a[href="#changes"]')
  await active('changes')
  for (const [code, logs] of [
    ['four', ['123458','623458','723458','812345']],
    ['control', ['182345','682345','782345','812345']]
  ]) {
    await click('[data-edit="' + code + '"]')
    assert.deepEqual(await texts('.digits'), logs)
    assert.deepEqual(await texts('.flow span:last-child'), ['6,718 / 6,720', '2 / 8,400'])
    for (let i = 0; i < logs.length; i++) {
      await el('#logs button').nth(i).click()
      assert.equal(await el('.target b').innerText(), 'Bit ' + Number(i >= 2))
      assert.ok((await el('#explain').textContent()).includes(logs[i].slice(1)))
      await fits()
    }
    await el('#rate').press('End')
    for (let bp = 10000; bp >= 9990; bp--) {
      assert.equal(await el('#admission strong').innerText(), bp >= 9998 ? '5,040' : '11,760')
      assert.equal(await el('#percent').innerText(), (bp / 100).toFixed(2) + '%')
      await el('#rate').press('ArrowLeft')
    }
  }
  await click('a[href="#timing"]')
  await active('timing')
  const promise = [
    [11760, 5040, 5040, 5040], [11760, 11760, 10919, 10920],
    [11760, 11760, 11639, 11640], [11760, 11760, 11739, 11740],
    [11760, 11760, 11755, 11758], [11760, 11760, 11760, 11760]
  ]
  assert.ok(await el('#back').isDisabled())
  for (const [t, counts] of promise.entries()) {
    if (t) await click('#next')
    assert.deepEqual(await texts('.counter strong'), [String(t), String(5 - t)])
    assert.deepEqual(await texts('#series b'), counts.map(fmt))
    for (const [i, value] of counts.entries()) {
      await el('[data-series]').nth(i).click()
      const withdrawal = i === 2 ? [720,3480,7440,10420,13556,18960] : [720,4320,7560,10440,13560,18960]
      assert.deepEqual(await texts('#current dd'), [value, [0,0,0,0,360,11760][t], withdrawal[t]].map(fmt))
      assert.equal(await el('#graph circle[r="7"]').count(), 4)
    }
    await fits()
  }
  assert.ok(await el('#next').isDisabled())
  await click('#back')
  assert.equal(await el('#left').innerText(), '1')
  await el('#time').press('Home')
  assert.equal(await el('#left').innerText(), '5')
  await page.goBack()
  await active('changes')
  await page.goto(url.href + '#unrecognized')
  await active('choices')
  assert.deepEqual(errors, [])
  console.log('All three views passed offline at', widths.length, 'widths. Verified 105 budgets, 8 edited logs, both threshold sweeps and 24 timing states.')
} finally {
  await browser.close()
}
