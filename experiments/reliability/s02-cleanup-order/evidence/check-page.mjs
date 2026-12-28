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
   const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,section,header,article,nav,button,.scene,.scrubber,.controls,.grade,footer,details,.track,.bar,.tiles,.heat,.plates')].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.className||el.tagName,el.scrollWidth,el.clientWidth]))
   assert.deepEqual(overflow,[],'Layout at '+width+' '+JSON.stringify(overflow))
 }
 const take=async name=>{
   if(process.env.S02_SHOTS) await page.screenshot({path:join(process.env.S02_SHOTS,name+'.png')})
 }
 const set=async (id,value)=>page.locator('#'+id).selectOption(value)
 for(const width of widths){
   await page.setViewportSize({width,height:990})
   await page.goto(file.href)
   assert.deepEqual(errors,[])
   assert.equal(await label('#forward h4'),'A returns')
   assert.equal(await label('#reverse h4'),'Back to default')
   assert.equal(await page.locator('#predictions .ok').count(),10)
   assert.equal(await label('#woven strong'),'256')
   assert.equal(await label('#pairs strong'),'16')
   if(width===1360 || width===390) await take('order-'+width)
   await check(width)
   await click('#prev')
   assert.equal(await label('#forward h4'),'Cleared too soon')
   assert.equal(await label('#reverse h4'),'A is visible')
   await click('#prev')
   assert.equal(await label('#forward h4'),'B is visible')
   await click('.controls [data-lang="ts"]')
   await click('#code summary')
   assert.match(await label('#source'),/type Plan/)
   await click('#code [data-lang="js"]')
   assert.doesNotMatch(await label('#source'),/type Plan/)
   await click('#next')
   await click('[data-case="owner"]')
   assert.equal(await label('#forward h4'),'C returns')
   await click('[data-case="registry"]')
   assert.match(await label('#forward .grade'),/History ✓/)
   await click('[data-case="reset"]')
   assert.match(await label('#forward .grade'),/End ✓History ×/)
   await click('[data-case="pop"]')
   assert.equal(await label('#forward h4'),'C is visible')
   await click('#reset')
   await click('#sizes [data-n="32"]')
   await click('#trace summary')
   assert.match(await label('#conditionCount'),/33 conditions.*35 hold/)
   await check(width)
   await set('policy','owner')
   assert.match(await label('#conditionCount'),/2 conditions.*35 hold/)
   await set('layout','solo')
   await check(width)
   await click('#forward [data-at="16"]')
   assert.equal(await label('#counter'),'Step 16 / 32')
   assert.equal(await page.locator('#forward .tiles span').count(),32)
   await set('layout','woven')
   await set('policy','reset')
   assert.equal(await page.locator('#forward .tiles .wrong').count(),16)
   await check(width)
   await click('#trace summary')
   if(width===1360){
     await page.locator('#spread').evaluate(e=>e.scrollIntoView())
     await take('exposure')
     await page.locator('#results').evaluate(e=>e.scrollIntoView())
     await take('results')
   }
   await set('heatRule','owner')
   assert.equal(await label('#woven strong'),'136')
   assert.equal(await label('#pairs strong'),'256')
   await click('#scale [data-n="8"]')
   await click('[data-open="woven"]')
   assert.equal(await page.locator('#layout').inputValue(),'woven')
   assert.equal(await label('#counter'),'Step 8 / 8')
   await click('#chart [data-policy="registry"]')
   assert.equal(await label('#counter'),'Step 2 / 2')
   assert.match(await label('#forward .grade'),/History ✓/)
   await check(width)
   assert.deepEqual(errors,[])
 }
 await click('#play')
 assert.equal(await label('#counter'),'Step 0 / 2')
 await page.waitForFunction(()=>document.querySelector('#counter').textContent==='Step 2 / 2',null,{timeout:5000})
 assert.match(await label('#play'),/Replay/)
 await page.locator('#step').fill('1')
 assert.equal(await label('#counter'),'Step 1 / 2')
 const exported=await page.evaluate(()=>JSON.stringify(window.S02)+'\n')
 assert.equal(exported,read('results.json'))
 const counts=await page.evaluate(()=>{
   const demand=(ok,reason)=>{if(!ok) throw Error(reason)}
   const name=i=>i===0?'0':i<=26?String.fromCharCode(64+i):'A'+String.fromCharCode(38+i)
   let snapshots=0, maps=0, cases=0
   for (const lang of ['js','ts']) {
     for (const entry of window.S02.trials) {
       if(entry.order!=='forward') continue
       const {n,layout,policy}=entry
       const pair=window.S02.trials.filter(r=>r.n===n && r.layout===layout && r.policy===policy)
       const description=[n,layout,policy,lang].join('/')
       for (let step=0;step<=n;step++) {
         change({n,layout,policy,lang,step})
         for (const row of pair){
           const article=document.getElementById(row.order)
           const trace=row[lang]
           const expected=step===0?trace.initial:trace.steps[step-1].values
           const values=expected.slice(0,-1)
           const parts=[...article.querySelectorAll('.tiles span,.medal text')]
           demand(parts.length===values.length,description+' width')
           for(const [j,v] of values.entries()){
             const want=Math.max(0,...trace.steps.slice(step).map(s=>s.id).filter(i=>trace.slots[i-1]===j))
             const node=parts[j]
             demand(node.textContent===name(v),description+' displayed ID')
             const bad=node.closest('.wrong,.bad')!==null
             demand(bad===(v!==want),description+' visible fault')
           }
           const grade=article.querySelector('.grade').textContent
           demand(grade.includes('End '+(row.metrics.final?'✓':'×')) &&
             grade.includes('History '+(row.metrics.history?'✓':'×')),description+' grade')
           if(step) snapshots++
           if(step===n) cases++
         }
       }
     }
   }
   for(const n of [2,4,8,16,24,32]) {
     for (const rule of document.querySelectorAll('#heatRule option')) {
       document.querySelector('#heatRule').value=rule.value
       document.querySelector('#scale [data-n="'+n+'"]').click()
       for(const layout of ['pairs','woven']) {
         const {metrics}=window.S02.trials.find(t=>t.order==='forward'&&t.layout===layout&&t.policy===rule.value&&t.n===n)
         const fig=document.getElementById(layout)
         demand(fig.querySelectorAll('.error').length===metrics.badCells,'heat cells')
         demand(Number(fig.querySelector('strong').textContent)===metrics.badCells,'heat score')
         maps++
       }
     }
   }
   return {cases,snapshots,maps}
 })
 assert.deepEqual(counts,{cases:480,snapshots:6880,maps:60})
 console.log(counts)
 assert.deepEqual(errors,[])
 console.log('Passed offline replay, controls, source, data, layout and navigation at',widths)
}finally{await browser.close()}
