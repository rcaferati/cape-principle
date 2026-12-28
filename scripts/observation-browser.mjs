// Offline checks of the displayed X05 comparison. Same setup as browser.mjs.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const entry = process.env.PLAYWRIGHT_ENTRY
const { chromium } = await import(entry ? pathToFileURL(resolve(entry)) : 'playwright')
const executablePath = process.env.CHROME_PATH && resolve(process.env.CHROME_PATH)
const browser = await chromium.launch({ headless: true, executablePath })
const url = new URL('../research/mathematics/observation/index.html', import.meta.url)
const widths = [320, 360, 390, 410, 411, 600, 760, 761, 990, 991, 1280, 1440]
const errors = []
try {
  const page = await browser.newPage({ offline: true })
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', r => errors.push(r.url()))
  page.on('request', r => { if (!r.url().startsWith('file:')) errors.push(r.url()) })
  const el = selector => page.locator(selector)
  const click = selector => el(selector).click()
  const scores = async (reads, receipt) => {
    assert.deepEqual(await el('.scores strong').allTextContents(), [reads, receipt])
  }
  const controls = async (clock, ...settings) => {
    assert.equal(await el('.switch [aria-pressed="true"]').getAttribute('id'), clock)
    const ids = ['neighbors', 'fee', 'budget', 'point']
    assert.deepEqual(await Promise.all(ids.map(id => el('#' + id).inputValue())), settings.map(String))
  }
  async function fits() {
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('html,button,.controls,.chart,.scores,#plot,#counts,#map')]
        .filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
        .map(e => e.id || e.className || e.tagName))
    assert.deepEqual(overflow, [], JSON.stringify([page.viewportSize(), overflow]))
  }

  await page.goto(url.href)
  await controls('obs', 2, 1, 3, 1)
  await scores('50%', '75%')
  assert.deepEqual(await el('.controls td').allTextContents(), ['87.5%', '87.5%', '75%', '75%'])
  await el('.chart summary').press('Enter')
  assert.ok(await el('#counts table').first().isVisible())
  for (const width of widths) {
    await page.setViewportSize({ width, height: 840 })
    await fits()
  }
  await click('#calls')
  await controls('calls', 2, 1, 3, 2)
  await scores('50%', '0%')
  // A stale first-observation percentage must fail the same visible score check.
  await el('#qc').evaluate(node => { node.textContent = '75%' })
  await assert.rejects(scores('50%', '0%'), {
    name: 'AssertionError', actual: ['50%', '75%'], expected: ['50%', '0%']
  })
  await click('#calls')
  await scores('50%', '0%')
  await el('#point').press('End')
  await scores('75%', '75%')
  await click('#reverse')
  await controls('obs', 3, 1, 3, 1)
  await scores('50%', '62.5%')
  await click('#probe')
  await controls('obs', 3, 1, 4, 0)
  await scores('0%', '100%')
  await click('#cost')
  assert.equal(await el('#qc').innerText(), '—')

  // Check which settings reverse, since the total alone cannot detect swapped cells.
  assert.equal(await el('#map button').count(), 40)
  const marked = await el('#map button.flip').evaluateAll(buttons =>
    buttons.map(b => b.dataset.n + '/' + b.dataset.fee))
  const region = []
  for (let n = 3; n <= 8; n++)
    for (let f = 1; f <= 4 && f < n; f++) region.push(n + '/' + f)
  assert.deepEqual(marked.sort(), region.sort())
  await click('#map button[data-n="3"][data-fee="1"]')
  await controls('obs', 3, 1, 3, 1)
  await scores('50%', '62.5%')
  await page.setViewportSize({ width: 320, height: 800 })
  await el('#neighbors').press('End')
  await el('#fee').press('End')
  await el('#budget').press('End')
  await el('#point').press('Home')
  await controls('obs', 8, 4, 10, 0)
  await scores('100%', '100%')
  await fits()
  await el('#budget').press('Home')
  await scores('0%', '—')
  await fits()
  await click('#example')
  await controls('obs', 2, 1, 3, 1)
  await scores('50%', '75%')
  assert.deepEqual(errors, [])
  console.log('X05 passed offline at', widths.length, 'widths. Both clocks, all presets, fee and budget limits, and 21 reversals verified.')
} finally {
  await browser.close()
}
