// Supply both dependencies to every frozen harness before it can use an old fallback.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { accessSync, constants, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const demos = fileURLToPath(new URL('../demonstrations/', import.meta.url))
execFileSync(process.execPath, [fileURLToPath(new URL('check.mjs', import.meta.url))], { stdio: 'inherit' })
const checks = [
  ['search-desk', 'check-page.mjs'],
  ['search-desk', 'check-atlas.mjs'],
  ...['pattern-foundry', 'conductor', 'observatory', 'last-cut',
    'printing-house', 'shortest-crossing', 'same-agent'].map(name => [name, 'check-pages.mjs'])
]

function tool(path, access, hint) {
  try {
    if (statSync(path).isFile()) {
      accessSync(path, access)
      return path
    }
  } catch { /* Report the same actionable message for a missing or inaccessible file. */ }
  throw new Error(hint)
}

let entry = process.env.PLAYWRIGHT_ENTRY
if (!entry) {
  try {
    entry = fileURLToPath(import.meta.resolve('playwright'))
  } catch {
    throw new Error('Install Playwright locally or set PLAYWRIGHT_ENTRY to its index.mjs file.')
  }
}
const PLAYWRIGHT_ENTRY = tool(resolve(entry), constants.R_OK, 'Check PLAYWRIGHT_ENTRY. Expected a readable Playwright module.')
const { chromium } = await import(pathToFileURL(PLAYWRIGHT_ENTRY))
const CHROME_PATH = tool(resolve(process.env.CHROME_PATH || chromium.executablePath()),
  constants.X_OK, 'Install Chromium for Playwright or set CHROME_PATH to the browser executable.')

for (const [name, script] of checks) {
  console.log('Checking', name, script)
  execFileSync(process.execPath, [script], {
    cwd: join(demos, name), stdio: 'inherit',
    env: { ...process.env, PLAYWRIGHT_ENTRY, CHROME_PATH }
  })
}
console.log('Passed', checks.length, 'browser checks')

// Test the active starter separately from the eight demonstrations.
const browser = await chromium.launch({ headless: true, executablePath: CHROME_PATH })
try {
  const page = await browser.newPage({ offline: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(new URL('../demonstrations/_template/index.html', import.meta.url).href)
  const totals = page.locator('article strong')
  const status = page.locator('article p').last()
  assert.deepEqual(await totals.allTextContents(), ['32 / 64', '63 / 64'])
  assert.match(await status.innerText(), /fits in 6/)
  await page.getByRole('button', { name: 'F', exact: true }).click()
  assert.match(await status.innerText(), /needs 7/)
  await page.locator('#budget').press('End')
  assert.deepEqual(await totals.allTextContents(), ['32 / 64', '64 / 64'])
  assert.match(await status.innerText(), /fits in 7/)
  await page.locator('#budget').press('Home')
  assert.deepEqual(await totals.allTextContents(), ['1 / 64', '1 / 64'])
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  assert.deepEqual(errors, [])
  console.log('Passed the six-cell press starter')
} finally {
  await browser.close()
}
