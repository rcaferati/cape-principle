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
 const widths=[1360,1024,880,835,720,655,390,320]

 const size=async width=>{
   const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,section,header,article,nav,button,.controls,footer,details,.context,.track,table,.matrix,.pair,.strip,.dots')].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.id||el.className||el.textContent.slice(0,20),el.scrollWidth,el.clientWidth]))
   assert.deepEqual(overflow,[],width+'px overflow '+JSON.stringify(overflow))
 }
 await page.goto(file.href)
 assert.deepEqual(errors,[])
 assert.ok(await page.evaluate(()=>JSON.stringify(window.S05)+'\n')===read('results.json'))
 const scores=async expected=>assert.deepEqual(await page.locator('.score strong').allTextContents(),expected.map(String))
 const shot=async(name,q)=>{
   if(process.env.S05_SHOTS){
     const path=join(process.env.S05_SHOTS,name+'.png')
     if(q) await page.locator(q).screenshot({path})
     else await page.screenshot({path})
   }
 }
 await scores([120,24,24])
 assert.equal(await page.locator('.dots button').count(),360)
 assert.equal(await page.locator('.matrix button').count(),90)
 assert.equal(await page.locator('#predictions details').count(),10)
 for(const width of widths){
   await page.setViewportSize({width,height:960})
   await page.evaluate(()=>{document.querySelectorAll('details').forEach(e=>e.open=false);scrollTo(0,0)})
   await click('#reset')
   if(width===1360||width===390)await shot('top-'+width)
   await click('[data-example="long"]')
   if(width===1360||width===390)for(const id of ['replay','budget','probes'])await shot(id+'-'+width,'#'+id)
   await page.evaluate(()=>document.querySelectorAll('details').forEach(e=>e.open=true))
   await size(width)
 }
 await page.evaluate(()=>document.querySelectorAll('details').forEach(e=>e.open=false))
 await click('[data-preset="equal"]')
 await scores([48,24,24])
 await click('[data-example="equal"]')
 assert.equal(await label('#queue'),'AEBCD')
 await click('[data-swap="0"]')
 await click('[data-swap="1"]')
 assert.equal(await label('#queue'),'EABCD')
 await click('[data-example="long"]')
 await scores([120,120,24])
 assert.equal(await page.locator('.recover[data-jump]').count(),96)
 assert.equal(await label('#stage'),'10 / 10')
 await click('#back')
 await click('#back')
 assert.equal(await label('#stage'),'8 / 10')
 await click('#advance')
 await click('#play')
 await page.waitForFunction(()=>document.getElementById('play').textContent==='Replay')
 assert.equal(await label('#stage'),'10 / 10')
 await click('#play')
 await click('#play')
 assert.equal(await label('#play'),'Resume')
 await click('#paths .track:first-child [data-step="2"]')
 assert.equal(await label('#stage'),'2 / 10')
 await page.locator('#event').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('input'))})
 assert.equal(await label('#stage'),'4 / 10')
 await click('[data-preset="weak"]')
 await scores([30,30,24])
 assert.match(await label('#lesson'),/48 to 60/)
 await click('[data-preset="idle"]')
 await scores([24,24,24])
 await click('[data-example="weak"]')
 assert.equal(await label('#queue'),'CABDE')
 await click('[data-example="early"]')
 assert.equal(await label('#queue'),'EABCD')
 await click('#outcomes article:first-child [data-jump="119"]')
 assert.equal(await label('#queue'),'EDCBA')
 await click('#next')
 assert.equal(await label('#queue'),'ABCDE')
 await click('#previous')
 assert.equal(await label('#queue'),'EDCBA')
 await page.locator('#rank').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('change'))})
 assert.equal(await label('#queue'),JSON.parse(read('results.json')).rankings[3])
 await click('#grids article:first-child [data-budget="3,4"]')
 await scores([120,72,24])
 await click('[data-field=clean]')
 assert.deepEqual(await page.locator('#grids [aria-pressed=true]').allTextContents(),['120','24','24'])
 await click('#reset')
 await click('#code summary')
 for(const lang of ['js','ts']){
   await click('#replay [data-lang='+lang+']')
   assert.equal(await label('#source'),read(lang==='js'?'fixture.mjs':'fixture.ts'))
   await page.selectOption('#file','proposal')
   for(const c of JSON.parse(read('results.json')).candidates){
     await click('[data-candidate="'+c.id+'"]')
     assert.equal(await label('#source'),JSON.parse(read('modules.json'))[c.key][lang])
     assert.equal(await label('#heldout .stats div:first-child strong'),c.holdout.correct.toLocaleString('en-US'))
   }
   await page.selectOption('#file','fixture')
 }
 const checked=await page.evaluate(()=>{
   let arms=0
   const set=(k,v)=>document.querySelector('[data-'+k+'="'+v+'"]').click()
   for(const lang of ['js','ts']){
     set('lang',lang)
     for(const scope of ['history','endpoint']){
       set('scope',scope)
       for(const policy of ['follow','ignore']){
         set('policy',policy)
         for(let w=1;w<=5;w++){
           set('writes',w)
           for(let q=0;q<=5;q++){
             set('checks',q)
             const records=window.S05.cells.filter(c=>c.scope===scope&&c.policy===policy&&c.writes===w&&c.checks===q)
             for(const [i,c] of records.entries()){
               const article=document.querySelectorAll('#outcomes article')[i]
               if(+article.querySelector('strong').textContent!==c.metrics.success)throw Error('wrong total')
               for(const mark of article.querySelectorAll('[data-jump]')){
                 const applied=c[lang][+mark.dataset.jump].match(/![A-E]/g)
                 const cls=applied.at(-1)!=='!E'?'fail':applied.length>1?'recover':'clean'
                 if(!mark.classList.contains(cls))throw Error('wrong order')
               }
               const tokens=[...document.querySelectorAll('.track')[i].querySelectorAll('.token')].map(t=>
                 t.classList.contains('round')?'?'+t.firstChild.textContent+(t.classList.contains('ok')?'+':'-'):'!'+t.firstChild.textContent)
               if(tokens.join('')!==c[lang][0])throw Error('wrong replay')
               arms++
             }
           }
         }
       }
     }
   }
   return arms
 })
 assert.equal(checked,720)
 await click('#method > details:last-of-type > summary')
 const [download]=await Promise.all([page.waitForEvent('download'),click('#download')])
 const {readFileSync}=await import('node:fs')
 assert.equal(download.suggestedFilename(),'S05-results.json')
 assert.ok(readFileSync(await download.path(),'utf8')===read('results.json'))
 assert.deepEqual(errors,[])
 console.log(file.pathname,'passed',widths.length,'widths,',checked,'arms, 86400 marks, interactions, code and exact offline JSON export')
} finally{await browser.close()}
