// Exercise the offline publication, including script loading and the controls.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const entry = process.env.PLAYWRIGHT_ENTRY
const { chromium } = await import(entry ? pathToFileURL(resolve(entry)) : 'playwright')
const executablePath = process.env.CHROME_PATH && resolve(process.env.CHROME_PATH)
const browser = await chromium.launch({ headless:true, executablePath })
const url = new URL('../research/mathematics/conditions/index.html',import.meta.url)
const widths = [320,350,355,360,375,390,414,500,501,600,700,701,768,875,876,920,1030,1031,1150,1280,1440]
const errors = []
try {
  const page = await browser.newPage({offline:true})
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',r=>errors.push(r.url()))
  page.on('request',r=>{if (!r.url().startsWith('file:')) errors.push(r.url())})
  const el = s=>page.locator(s)
  const click = s=>el(s).click()
  const match = async (s,re)=>assert.match(await el(s).innerText(),re)
  async function active(id) {
    await el('#'+id).waitFor({state:'visible'})
    assert.equal(await el('section:visible').count(),1)
    assert.equal(await el('nav [aria-current]').getAttribute('href'),'#'+id)
    await match('.record',/Preview won.*24\.64.*18\.74/s)
  }
  async function fits() {
    const issues=await page.evaluate(async()=>{
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
      return [...document.querySelectorAll('html, body, nav a, table, td, th, button, #plot, .controls, figure, .record')]
        // Mobile cards keep a visually hidden header row for screen readers.
        .filter(e=>!e.closest('thead') || e.closest('thead').clientWidth>1)
        .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1)
        .map(e=>[e.tagName,e.id,e.textContent.trim().slice(0,32)])
    })
    assert.deepEqual(issues,[],JSON.stringify([page.url(),page.viewportSize(),issues]))
  }
  for (const view of ['choice','price','prediction']) {
    await page.goto(url.href+'#'+view)
    await page.reload()
    await active(view)
    for (const width of widths) {
      await page.setViewportSize({width,height:870})
      await fits()
    }
  }
  await page.goto(url.href)
  await active('choice')
  await el('summary').press('Enter')
  assert.ok(await el('details p').first().isVisible())
  await el('summary').press('Enter')
  await page.setViewportSize({width:320,height:760})
  await match('#crossings',/43\.95%.*28\.95%/)
  await match('#result',/Preview by 4\.67.*Preview by 3\.63/s)
  await click('#disagree')
  await match('#result',/Preview by 1\.13.*Recovery by 0\.55/s)
  assert.equal(await el('#plot rect').count(),1)
  await match('#ranks',/Preview.*70\.02%.*48\.61%/s)
  await click('#predicted')
  await match('#ranks',/Preview.*70\.91%/s)
  await click('#only')
  await match('#crossings',/71\.58%.*64\.91%/)
  await match('#ranks',/Preview.*66\.97%.*2\.82 pt.*Recovery.*70\.44%.*3\.78 pt/s)
  assert.ok(await el('#retouch').isDisabled())
  await click('#scoreAxis')
  await match('#crossings',/no tie.*no tie/)
  await click('#reset')
  await el('#weight').press('End')
  await match('#result',/Recovery by 5\.96/)
  await match('#ranks',/Preview.*48\.61%.*52\.43%.*Recovery.*54\.57%.*63\.89%/s)
  await el('#weight').press('Home')
  await el('#reprints').press('Home')
  await el('#retouch').press('End')
  await match('#mix',/Retouch 100\.00%/)
  await match('#result',/Preview by 4\.86/)
  await el('#retouch').press('Home')
  await match('#result',/Preview by 12\.63/)
  await click('#mixAxis')
  await fits()
  await click('nav a[href="#price"]')
  await active('price')
  await match('#contract',/305 deliveries/)
  for (const [i,re] of [/4,840 of 4,974/,/4,066 of 4,212/,/3,308 of 3,402/].entries()) {
    await click('[data-fee="'+i+'"]')
    await match('#opportunity',re)
    await match('#fees .selected',[/1\.94 pt/,/2,034/,/3,966/][i])
    await fits()
  }
  await click('#equal')
  await match('#opportunity',/4,840.*4,792.*4,840.*5,111/s)
  assert.equal(await el('#fees .selected').count(),0)
  await click('[data-fee="0"]')
  await match('#opportunity',/3,545.*2,897.*4,840.*4,517/s)
  await click('nav a[href="#prediction"]')
  await active('prediction')
  await match('#estimates',/24\.64.*3\.63.*3\.30.*19\.10.*7\.58.*3\.66.*18\.58.*6\.71.*2\.41/s)
  assert.equal(await el('#matrix sup').count(),7)
  await match('#detail',/0 to 228 of 768.*306 to 228/s)
  for (const key of ['carry','clipped','forecast']) {
    await click('[data-method="'+key+'"]')
    await fits()
    const mismatches=await page.evaluate(key=>{
      const issues=[]
      for(const [i,c] of conditions.cells.entries()){
        const button=document.querySelector('[data-cell="'+i+'"]')
        button.click()
        const numbers=[...document.querySelectorAll('#interval span:last-child')].map(e=>Number(e.textContent))
        const error=(Math.abs(c[key]-c.actual)*100/768).toFixed(2)
        if(numbers[0]!==c.actual || numbers[1]!==c[key] || !button.textContent.startsWith(error) ||
           !document.querySelector('#detail').textContent.includes(error+' points')) issues.push(i)
      }
      return issues
    },key)
    assert.deepEqual(mismatches,[])
  }
  await el('[data-cell="29"]').press('Enter')
  await match('#detail',/12 to 30/)
  await page.goBack()
  await active('price')
  await page.goForward()
  await active('prediction')
  assert.deepEqual(errors,[])
  console.log('The Conditions of Optimality passed offline. Three views, '+widths.length+' widths, 108 cell inspections.')
} finally { await browser.close() }
