// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)
import {existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {read} from './toolchain.mjs'
const executablePath = process.env.CHROME_PATH
const file=process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('index.html',import.meta.url)
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try{
 const page=await browser.newPage({offline:true})
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 const click=q=>page.locator(q).evaluate(el=>el.click())
 const label=q=>page.locator(q).textContent()
 const widths=[1360,1024,835,720,390,320]
 const check=async width=>{
   const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,section,header,article,nav,button,.screen,.scrubber,.controls,.grade,footer,details,.track,.grid,.policy, .tick')].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.className||el.tagName,el.scrollWidth,el.clientWidth]))
   assert.deepEqual(overflow,[],'Layout at '+width+' '+JSON.stringify(overflow))
 }
 for(const width of widths){
   await page.setViewportSize({width,height:975})
   await page.goto(file.href)
   assert.deepEqual(errors,[])
   assert.equal(await label('#left h3'),'Genome A')
   assert.equal(await label('#right h3'),'Genome B')
   assert.equal(await label('#chart [data-policy="current"] span:last-child'),'40/64')
   assert.equal(await page.locator('.auditrow .ok').count(),10)
   if(process.env.S01_SHOTS&&[1360,390].includes(width)){
     await page.screenshot({path:join(process.env.S01_SHOTS,'reply-'+width+'.png')})
   }
   await check(width)
   await click('[data-order="AB"]')
   assert.equal(await label('#left h3'),'Genome B')
   assert.match(await label('#left .grade'),/Final passes.*History fails/)
   await click('#prev')
   assert.equal(await label('#left h3'),'Genome A')
   assert.equal(await label('#right h3'),'Waiting')
   await click('.controls [data-lang="ts"]')
   await click('#code summary')
   assert.match(await label('#source'),/request: Request/)
   await click('#code [data-lang="js"]')
   assert.doesNotMatch(await label('#source'),/request: Request/)
   await click('#code [data-lang="ts"]')
   assert.match(await label('#runLabel'),/Strict checks passed/)
   assert.equal(await label('#right h3'),'Waiting')
   await click('#next')
   await click('#repeat')
   await click('#failB')
   assert.equal(await label('#right h3'),'Error B')
   await click('#failA')
   await click('#trace summary')
   assert.equal(await page.locator('.logrow').count(),4)
   await page.locator('#scene').selectOption('unmount')
   assert.equal(await label('#right h3'),'Closed')
   await page.locator('#slice').selectOption('scene')
   assert.equal(await label('#denominator'),'16 cases')
   await click('#auditTitle')
   await click('#method details:last-child summary')
   await check(width)
   await click('[data-case="double"]')
   assert.match(await label('#left .grade'),/Final passes.*History fails/)
   await click('[data-case="error"]')
   assert.equal(await label('#left h3'),'Error A')
   await click('[data-case="user"]')
   assert.equal(await label('#left h3'),'Account A')
   await click('[data-case="hidden"]')
   await click('#reset')
   assert.equal(await label('#left h3'),'Genome A')
   await page.locator('#slice').selectOption('base')
   assert.equal(await label('#chart [data-policy="always"] span:last-child'),'0/2')
   await click('[data-policy="silent"]')
   assert.equal(await label('#left h3'),'Waiting')
   await check(width)
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(window.S01)),read('results.json').trim())
 assert.deepEqual(await page.evaluate(()=>window.S01_SOURCE),{js:read('fixture.mjs'),ts:read('fixture.ts')})
 const audited=await page.evaluate(()=>{
   const q=s=>document.querySelector(s)
   const trigger=(s,v)=>{
     const el=q(s)
     const prop=typeof v==='boolean'?'checked':'value'
     if(el[prop]!==v){el[prop]=v;el.dispatchEvent(new Event('change'))}
   }
   let count=0
   for(const lang of ['js','ts']){
     q('.controls [data-lang="'+lang+'"]').click()
     for(const trial of window.S01.trials){
       trigger('#scene',trial.scene)
       const order=q('[data-order="'+trial.order+'"]')
       if(order.getAttribute('aria-pressed')!=='true')order.click()
       trigger('#failA',trial.a==='error')
       trigger('#failB',trial.b==='error')
       trigger('#repeat',trial.repeat)
       trigger('#left select',trial.policy)
       const root=q('#left')
       const enabled=Array.from(root.querySelectorAll('.grade span'),s=>s.classList.contains('ok'))
       const ticks=Array.from(root.querySelectorAll('.tick'),s=>s.textContent)
       const value=trial[lang].at(-1).value
       const title=root.querySelector('h3').textContent
       if(enabled[0]!==trial.metrics.final||enabled[1]!==trial.metrics.history||
         ticks.length!==trial[lang].length||ticks.some((t,i)=>t.includes('ignored')===trial[lang][i].wrote)||
         (value?!title.endsWith(' '+value[0]):!['Closed','Waiting'].includes(title))||
         !q('#cases pre').textContent.includes("'"+trial.policy+"'"))throw new Error('Trace mismatch at '+count)
       count++
     }
   }
   return count
 })
 assert.equal(audited,1152)
 await click('#reset')
 await click('#play')
 await page.waitForFunction(()=>document.querySelector('#play').textContent.includes('Replay'))
 assert.equal(await label('#left h3'),'Genome A')
 assert.deepEqual(errors,[])
 console.log('Offline controls and complete evidence matched at',widths.join(', '),file.href)
}finally{await browser.close()}
