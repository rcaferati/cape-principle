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
 const check=async width=>{
   const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,section,header,article,nav,button,.controls,#board,footer,details,.context,#architectures,.row,.bar,table')].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.id||el.className||el.textContent.slice(0,20),el.scrollWidth,el.clientWidth]))
   assert.deepEqual(overflow,[],'Layout at '+width+' '+JSON.stringify(overflow))
 }
 const shot=async (width,name,section)=>{
   if(process.env.S04_SHOTS&&[1360,390].includes(width)){
     if(section)await page.locator('#'+section).evaluate(el=>el.scrollIntoView())
     await page.screenshot({path:join(process.env.S04_SHOTS,name+'-'+width+'.png')})
   }
 }
 const totals=()=>page.locator('article strong').allTextContents()
 const input=key=>page.locator('#'+key).inputValue()
 for(const width of widths){
   await page.setViewportSize({width,height:1000})
   await page.goto(file.href)
   assert.deepEqual(errors,[])
   assert.deepEqual(await totals(),['40,320','40,320','40,320'])
   assert.equal(await page.locator('#predictions .ok').count(),10)
   assert.equal(await page.locator('#board .invalid').count(),6)
   assert.equal(await input('rank'),'3601')
   assert.match(await label('#explain'),/suppressed 5 required updates/)
   await shot(width,'top')
   await check(width)
   await click('[data-mode=miss]')
   assert.deepEqual(await totals(),['1,260','13,068','13,068'])
   await shot(width,'missing')
   await shot(width,'replay','replay')
   await shot(width,'faults','faults')
   await check(width)
   await page.selectOption('#site','6')
   assert.deepEqual(await totals(),['2,520','13,068','13,068'])
   assert.equal(await page.locator('#board .invalid').count(),24)
   await click('[data-mode=deny]')
   assert.deepEqual(await totals(),['2,520','5,040','5,040'])
   assert.equal(await input('foreign'),'0')
   assert.equal(await page.locator('#foreign').isDisabled(),true)
   await click('#sizes [data-size="1"]')
   assert.deepEqual(await totals(),['1','1','1'])
   await click('[data-mode=miss]')
   await check(width)
   await click('#faultSizes [data-size="5"]')
   await click('#bars [data-id="3"]')
   assert.equal(await input('foreign'),'3')
   assert.equal(await input('site'),'3')
   assert.equal(await page.locator('.writer').first().textContent(),'○ 3')
   await click('#costSizes [data-size="7"]')
   await click('[data-mode=fixed]')
   await click('.controls [data-lang="ts"]')
   await click('#code summary')
   assert.match(await label('#source'),/type Reply/)
   await page.selectOption('#file','pure')
   assert.match(await label('#source'),/function transition/)
   await click('#code [data-lang="js"]')
   assert.doesNotMatch(await label('#source'),/type Reply/)
   assert.match(await label('#source'),/function execute/)
   await check(width)
   await click('[data-case=last]')
   assert.equal(await input('rank'),'4321')
   assert.match(await label('#explain'),/still wrong/)
   await click('#reset')
   await click('#next')
   assert.equal(await input('rank'),'3602')
   await click('#previous')
   assert.equal(await input('rank'),'3601')
   await click('[data-swap="0"]')
   await click('[data-swap="1"]')
   assert.deepEqual(await page.locator('.writer').allTextContents(),['1','○ 6','2','3','4','5','7'])
   await click('#board .invalid[data-step="2"]')
   assert.match(await label('#explain'),/previous account/)
   await page.selectOption('#foreign','0')
   assert.equal(await page.locator('#board .invalid').count(),0)
   await check(width)
   assert.deepEqual(errors,[])
 }
 await click('#sizes [data-size="2"]')
 await page.locator('#scrub').fill('2')
 assert.equal(await input('rank'),'2')
 await click('#play')
 assert.match(await label('#play'),/Pause/)
 await page.waitForFunction(()=>document.querySelector('#play').textContent.includes('Replay'))
 const archived=await page.evaluate(()=>JSON.stringify(window.S04)+'\n')
 assert.ok(archived===read('results.json'),'Embedded record differs from original bytes')
 const counts=await page.evaluate(()=>{
   const demand=(ok,explain)=>{if(!ok)throw Error(explain)}
   let ordersRead=0, rendered=0, recordings=0, examined=0
   for(const language of ['js','ts']){
     document.querySelector('.controls [data-lang="'+language+'"]').click()
     for(const cell of window.S04.cells){
       const {n,orders}=cell
       for(const [di,d] of cell.designs.entries()){
         for(const v of d.variants){
           const {kind,site}=v
           const source=window.S04_SOURCE[[d.name,n,kind,site].join('-')][language]
           demand(source.includes('function create('),'source')
           for(const condition of v.conditions){
             const f=condition.foreign
             const raw=condition[language]
             let leaks=0,writes=0
             for(let idx=0;idx<orders.length;idx++){
               const row=recording(cell,d,kind,site,f,language,idx)
               demand(row.actions+row.values===raw.slice(idx*2*n,(idx+1)*2*n),'recording boundary')
               if(f && row.actions.includes(String(f)))leaks++
               writes+=row.actions.replaceAll('.','').length
               ordersRead++
             }
             demand(leaks===condition.metrics.invalidWrites&&writes===condition.metrics.writes,'metrics')
             recordings++
             const view=kind==='prior'?'fixed':kind
             if(kind==='deny'&&f!==0)throw Error('out of grid')
             const idx=Math.trunc(orders.length/2)
             // Render a middle order for every recorded condition and both controls.
             select({width:n,kind:view,at:site||1,other:f,order:orders[idx]})
             const cells=[...document.querySelectorAll('#board [data-action]')]
             const line=kind==='prior'?0:1+di
             const row=cells.slice(n*line,n*(line+1))
             const trace=row.map(b=>b.dataset.action).join('')+row.map(b=>b.dataset.visible).join('')
             demand(trace===raw.slice(2*n*idx,2*n*(idx+1)),'render '+kind+' '+di)
             rendered++
             examined+=n
           }
         }
       }
     }
   }
   return {ordersRead,rendered,recordings,examined}
 })
 assert.equal(counts.ordersRead,1292362)
 assert.equal(counts.rendered,counts.recordings)
 assert.deepEqual(errors,[])
 console.log('Passed offline browser checks',widths,counts)
}finally{await browser.close()}
