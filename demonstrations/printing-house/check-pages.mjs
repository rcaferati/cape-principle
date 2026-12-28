import {strict as assert} from 'node:assert'
import {accessSync,constants,statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {at,read} from './lock.mjs'
import {checkPricing,checkComparisons} from './check-comparisons.mjs'
const entry=process.env.PLAYWRIGHT_ENTRY
const {chromium}=await import(entry ? pathToFileURL(entry).href : 'playwright')
const executablePath=resolve(process.env.CHROME_PATH || chromium.executablePath())
assert(statSync(executablePath,{throwIfNoEntry:false})?.isFile(), 'Set CHROME_PATH to the Chromium executable')
accessSync(executablePath,constants.X_OK)
const errors=[]
const data=JSON.parse(read('results.json'))
const b=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking','--disable-gpu','--no-first-run','--mute-audio']})
try{
 const page=await b.newPage({offline:true,viewport:{width:1320,height:930}})
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const go=(file,hash='')=>page.goto(at(file+'.html').href+hash)
 const text=s=>page.locator(s).textContent()
 const click=s=>page.locator(s).click()
 const select=(s,v)=>page.selectOption(s,String(v))
 const keys=(s,k)=>page.locator(s).press(k)
 const shot=async name=>{
   if(process.env.PRINT_PREVIEW)await page.screenshot({path:process.env.PRINT_PREVIEW+name+'.png',fullPage:true})
 }
 async function check(name,widths=[320,360,390,475,620,650,651,768,840,841,930,1024,1051,1320]){
   for(const width of widths){
     await page.setViewportSize({width,height:930})
     const bad=await page.evaluate(async()=>{
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
       return [...document.querySelectorAll('html,.page,.order,.cab,.bench,.portfolio,.row,.plot,.presspick,.sheets,.book,.under,.two,#mat,nav,.links,.legend,footer,#swatch,.ranges,.costRows,.pressbar,.axis')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.tagName,e.id||e.className,e.scrollWidth,e.clientWidth])
     })
     if(bad.length)errors.push([name,width,bad])
     if([390,1320].includes(width))await shot(name+width)
   }
 }
 for(const f of ['index','cabinet','cost']){
  await go(f)
  await check(f)
 }
 const narrow=[320,390,768,845,1320]
 const setRange=(id,v)=>page.locator(id).evaluate((el,val)=>{el.value=val;el.dispatchEvent(new Event('input'))},v)
 const reload=async()=>{await page.reload();await page.waitForLoadState('domcontentloaded')}
 await go('index')
 assert.equal(await text('#year'),'1896')
 for(const [i,letter] of ['A','B','C','D'].entries()){
   await click('[data-press="'+letter+'"]')
   await click('#print')
   assert.match(await text('#verdict'),/Verified/)
   assert.equal(await text('#year'),'1897')
   const r=data.sweep.find(x=>x[0]===6&&x[1]===1)[2+i%2]
   assert.deepEqual(JSON.parse(await text('#wire')),r.wire)
   assert.equal(await page.locator('.sheet.repeat').count(),r.restated)
   assert.equal(await page.locator('.sheet.kept').count(),r.retained)
 }
 await check('printed',narrow)
 await click('#before')
 assert.equal(await text('#year'),'1896')
 await click('#after')
 await click('#overlay')
 await click('[data-zoom="4"]')
 assert.match(await text('#zoomNote'),/Gilt diamond/)
 await keys('#close','Escape')
 await select('#fault','lost')
 await click('#print')
 assert.match(await text('#verdict'),/off brief.*Plate IV/)
 assert.equal(await page.locator('.sheet.error').count(),1)
 await reload()
 assert.match(await text('#verdict'),/off brief.*Plate IV/)
 await select('#fault','stale')
 await click('#print')
 assert.match(await text('#verdict'),/Rejected.*Nothing changed/)
 assert.equal(await text('#year'),'1896')
 await click('[data-press="C"]')
 await select('#fault','omit')
 await click('#print')
 assert.match(await text('#verdict'),/Rejected.*every field/)
 await select('#fault','ok')
 await select('#date',1896)
 await click('#print')
 await reload()
 assert.equal(await text('#year'),'1896')
 assert.match(await text('#verdict'),/Year differs/)
 await click('#reset')
 await page.waitForFunction(()=>document.querySelector('#date')?.value==='1897')
 console.log('Proof overlays, preservation, errors, revision, dialog, reset, links and reload pass')
 await click('.links [data-page="cabinet"]')
 await click('#unusual')
 await click('[data-press="A"]')
 assert.match(await text('#canPrint'),/Unavailable on A.*IV/)
 assert.equal(await page.locator('#display .f7').count(),1)
 await click('#old')
 assert.equal(await page.locator('#display .f1').count(),1)
 await click('#new')
 await click('.order [data-page="index"]')
 await click('#print')
 assert.match(await text('#verdict'),/Rejected.*Try C or D/)
 await click('[data-press="D"]')
 assert.match(await text('#verdict'),/Verified/)
 assert.equal(await page.locator('[data-zoom="4"] .f7').count(),1)
 await click('.links [data-page="cabinet"]')
 await click('#restore')
 await keys('#size','End')
 await click('[data-select="12"]')
 for(let i=0;i<8;i++){
   await click('[data-border="'+i+'"]')
   assert.equal(await page.locator('#display .f'+i).count(),1)
 }
 assert.match(await text('#ranges'),/68,719,476,736/)
 await check('large',narrow)
 await click('.order [data-page="index"]')
 await click('#print')
 await check('twelve',narrow)
 await click('.links [data-page="cabinet"]')
 await keys('#size','Home')
 await click('#unusual')
 await click('[data-press="B"]')
 assert.match(await text('#canPrint'),/Unavailable on B.*Plate I /)
 await click('#restore')
 assert.match(await text('#canPrint'),/Printable/)
 console.log('All eight borders, capacity, plate selection, unsupported intent, and cross-view state pass')
 await go('cost')
 await click('[data-metric="bytes"]')
 await setRange('#fields',3)
 assert.match(await text('#priceLegend'),/Replace 24Patch 28/)
 await click('#allFields')
 await click('[data-metric="values"]')
 assert.match(await text('#priceLegend'),/Replace 7Patch 7/)
 await click('#one')
 await setRange('#fee',6)
 assert.match(await text('#result'),/tie at 14/)
 await setRange('#fee',8)
 assert.match(await text('#result'),/Replacement saves 2/)
 await click('#ext')
 assert.match(await text('#result'),/Copy saves 7/)
 await click('#unit')
 assert.match(await text('#result'),/Replacement saves 2/)
 await click('#full')
 await check('copy',narrow)
 const prices=await page.evaluate(()=>{
   const ctrl=(s,v)=>{const el=document.getElementById(s);el.type==='checkbox'?el.checked=!!v:el.value=v;el.dispatchEvent(new Event(el.type==='checkbox'?'change':'input'))}
   const rows=[]
   for(const [k,f,full,ext,c] of record.price){
     for(const [id,value] of [['fields',k],['fee',f],['full',full],['ext',ext],['unit',c]]){
       const el=document.getElementById(id)
       if((el.type==='checkbox'?+el.checked:+el.value)!==value)ctrl(id,value)
     }
     const amounts=Array.from(document.querySelectorAll('#ledger section dl div:last-child dd'),e=>parseInt(e.textContent))
     rows.push([Math.min(amounts[0],amounts[2]??Infinity),amounts[1]])
   }
   return rows
 })
 assert.deepEqual(prices,data.price.map(x=>x.slice(-2)))
 await click('#rangeGraph [data-num="12"]')
 assert.equal(await text('#sizeOut'),'12')
 await click('#costGraph [data-num="2"]')
 assert.equal(await text('#sizeOut'),'2')
 await click('#allFields')
 await click('.under [data-page="index"]')
 await click('#print')
 assert.match(await text('#verdict'),/Verified.*3 values supplied/)
 await go('cabinet','#n=9999&p=constructor&art=BAD&i=12')
 assert.equal(await text('#sizeOut'),'6')
 assert.match(await text('#currentPlate'),/IV/)
 assert.match(await text('#pressName'),/Complete replacement/)
 console.log('Cost controls, all 504 fee settings, resizing and URL validation pass')
 await checkComparisons(page,check)
 await checkPricing(page,data)
 console.log('Layout errors',JSON.stringify(errors))
 assert.deepEqual(errors,[])
}finally{await b.close()}
