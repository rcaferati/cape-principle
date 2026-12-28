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
 const widths=[1360,1024,880,835,720,390,320]
 const check=async width=>{
   const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,section,header,article,nav,button,.curve,.controls,#board,#score,#proof,footer,details,.context,.panels,#files')].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.id||el.className||el.textContent.slice(0,20),el.scrollWidth,el.clientWidth]))
   assert.deepEqual(overflow,[],'Layout at '+width+' '+JSON.stringify(overflow))
 }
 const shot=async (width,name)=>{
   if(process.env.S03_SHOTS&&[1360,390].includes(width)){
     if(name!=='top')await page.locator('#'+name).evaluate(el=>el.scrollIntoView())
     await page.screenshot({path:join(process.env.S03_SHOTS,name+'-'+width+'.png')})
   }
 }
 const curves=()=>page.locator('.curve strong').allTextContents()
 const input=key=>page.locator('#'+key).inputValue()
 for(const width of widths){
   await page.setViewportSize({width,height:980})
   await page.goto(file.href)
   assert.deepEqual(errors,[])
   assert.deepEqual(await curves(),['5,040','5,040','64'])
   assert.equal(await page.locator('#predictions .ok').count(),10)
   assert.equal(await page.locator('#files g').count(),64)
   assert.equal(await page.locator('#board .invalid').count(),7)
   assert.equal(await label('#frequency'),'720 / 5,040')
   for(const name of ['top','replay','atlas']) await shot(width,name)
   await click('#witness summary')
   await check(width)
   await click('[data-axis="n"]')
   assert.deepEqual(await curves(),['6','2','2'])
   assert.equal(await page.locator('#files g').count(),256)
   await click('[data-value="8"]')
   assert.equal(await page.locator('#files g').count(),8)
   await click('[data-axis="w"]')
   assert.deepEqual(await curves(),['5,040','2','2'])
   await click('[data-order="cache"]')
   assert.deepEqual(await page.locator('.writer').allTextContents(),[...'3456712'])
   await click('[data-value="2"]')
   assert.deepEqual(await curves(),['2','2','2'])
   await click('#next')
   assert.equal(await input('rank'),'2')
   await click('#previous')
   assert.equal(await input('rank'),'1')
   await click('[data-axis="k"]')
   await click('[data-value="1"]')
   assert.deepEqual(await curves(),['5,040','1','1'])
   assert.equal(await page.locator('#board .invalid').count(),0)
   await click('[data-tour="k"]')
   await click('.controls [data-lang="ts"]')
   await click('#code summary')
   assert.match(await label('#source'),/type Port/)
   await page.locator('#file').selectOption('cache-7')
   assert.match(await label('#source'),/port.save/)
   await click('#code [data-lang="js"]')
   assert.doesNotMatch(await label('#source'),/type Port/)
   await check(width)
   await click('[data-order="up"]')
   assert.equal(await input('rank'),'1')
   await click('[data-swap="0"]')
   await click('[data-swap="1"]')
   assert.deepEqual(await page.locator('.writer').allTextContents(),[...'2134567'])
   await click('#board .invalid[data-step="2"][data-action="1"]')
   assert.match(await label('#explain'),/obsolete revision/)
   assert.equal(await input('rank'),'721')
   await click('[data-value="4"]')
   assert.equal(await input('rank'),'721')
   await click('[data-order="cache"]')
   assert.deepEqual(await page.locator('.writer').allTextContents(),[...'5672134'])
   await click('[data-value="7"]')
   await click('[data-order="down"]')
   assert.equal(await input('rank'),'5040')
   await click('#long')
   assert.equal(await label('#frequency'),'1 / 5,040')
   await click('#jump')
   assert.equal(await input('rank'),'1')
   await click('[data-k="3"]')
   assert.equal(await page.locator('[data-column]').count(),4)
   await click('[data-column="1"]')
   assert.equal(await label('#path'),'1 → 3')
   await click('#jump')
   assert.deepEqual(await curves(),['5,040','6','4'])
   await check(width)
   assert.deepEqual(errors,[])
 }
 await click('[data-axis="n"]')
 await page.locator('#scrub').fill('4')
 assert.equal(await input('rank'),'4')
 await click('#play')
 assert.match(await label('#play'),/Pause/)
 await page.waitForFunction(()=>document.querySelector('#play').textContent.includes('Replay'))
 const exported=await page.evaluate(()=>JSON.stringify(window.S03)+'\n')
 assert.equal(exported,read('results.json'))
 const counts=await page.evaluate(()=>{
   const demand=(ok,explain)=>{if(!ok)throw Error(explain)}
   let sampled=0,maps=0,traces=0,patterns=0
   for(const language of ['js','ts']){
     document.querySelector('.controls [data-lang="'+language+'"]').click()
     for(const cell of window.S03.cells){
       const {n,w,k}=cell
       const [dim,v]=w===7?['k',k]:w===3?['n',n]:['w',w]
       load(dim,v)
       const orders=window.S03.orders[w]
       const roles=[...document.querySelectorAll('#files [data-role]')].map(el=>el.dataset.role).join('')
       demand(roles===cell[language+'Roles'],'module map')
       maps++
       for(const p of cell.policies){
         const histories=new Set()
         for(const [index,trace] of p[language].entries()){
           const path=publicPath(trace,w)
           histories.add(path)
           if(p.name==='newest')demand(required(cell,orders[index]).join('')===trace.slice(w),'required output')
           traces++
         }
         demand(histories.size===p.metrics.histories,'history count')
       }
       for(const index of new Set([0,1,Math.floor(orders.length/2),orders.length-1])){
         gotoOrder(index)
         const printed=[...document.querySelectorAll('#board [data-action]')]
         for(const [j,p] of cell.policies.entries()){
           const entries=printed.slice(j*w,(j+1)*w)
           const seq=entries.map(b=>b.dataset.action).join('')+entries.map(b=>b.dataset.visible).join('')
           demand(seq===p[language][index],'board '+dim+' '+v)
           sampled++
         }
       }
     }
     for(let k=1;k<=7;k++){
       atlas(k)
       let sum=0
       for(const b of document.querySelectorAll('[data-column]')){
         b.click()
         const path=document.getElementById('path').textContent.split(' → ').join('')
         const keys=[...b.querySelectorAll('i')].flatMap((el,i)=>el.classList.contains('filled')?[i+1]:[]).join('')
         demand(keys===path,'matrix pattern')
         sum+=Number(document.getElementById('frequency').textContent.split(' / ')[0].replace(',',''))
         patterns++
       }
       demand(sum===5040,'partition')
     }
   }
   return {maps,sampled,traces,patterns}
 })
 assert.deepEqual(counts,{maps:34,sampled:396,traces:217092,patterns:254})
 assert.deepEqual(errors,[])
 console.log('Passed offline browser checks',widths,counts)
}finally{await browser.close()}
