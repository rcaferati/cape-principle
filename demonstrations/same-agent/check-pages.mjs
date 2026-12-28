import {strict as assert} from 'node:assert'
import {accessSync,constants,statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {at,read} from './lock.mjs'
import {checkReview} from './check-review.mjs'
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
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const go=(file,hash='')=>page.goto(at(file+'.html').href+hash)
 const text=s=>page.locator(s).textContent()
 const click=s=>page.locator(s).click()
 const select=(s,v)=>page.selectOption(s,String(v))
 const keys=(s,k)=>page.locator(s).press(k)
 const shot=async name=>{
   if(process.env.AGENT_PREVIEW)await page.screenshot({path:process.env.AGENT_PREVIEW+name+'.png',fullPage:true})
 }
 async function check(name,widths=[320,375,376,390,470,471,640,641,760,761,768,890,891,1010,1011,1130,1131,1320]){
   for(const width of widths){
     await page.setViewportSize({width,height:930})
     const bad=await page.evaluate(async()=>{
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
       return [...document.querySelectorAll('html,main,.row,.filters,.transport,.figure,.graph,.flex,.tiles,.matrix,.stamp,.links,nav,footer,.summary,.buttons,.cards,.arc,button,.arc-check')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.tagName,e.id||e.className,e.scrollWidth,e.clientWidth])
     })
     if(bad.length)errors.push([name,width,bad])
     if([390,1320].includes(width))await shot(name+width)
   }
 }
 for(const f of ['index','ledger','curves','evidence']){
  await go(f)
  if(!process.env.QUICK)await check(f)
 }
 const narrow=[320,390,768,845,1320]
 const setRange=(id,v)=>page.locator(id).evaluate((el,val)=>{el.value=val;el.dispatchEvent(new Event('input'))},v)
 const reload=async()=>{await page.reload();await page.waitForLoadState('domcontentloaded')}
 await go('index')
 assert.match(await text('#brief'),/vase, bust and lyre/)
 const value=id=>page.locator(id).inputValue()
 assert.equal(await value('#round'),'2')
 const reasonCount=await page.evaluate(()=>{
   let count=0
   for(const j of jobs)for(const row of j.rounds)for(const cell of row)for(const run of cell.runs)
     for(const event of run.events)if(event[0]==='-'){if(!explain(j,event))throw Error(event);count++}
   return count
 })
 assert.ok(reasonCount>10000)
 await click('[data-pick="0"]')
 await click('#play')
 await page.waitForFunction(()=>document.querySelector('#time').textContent==='Unit 2 / 8'&&document.querySelector('#play').textContent.includes('Play'))
 assert.match(await text('#heading'),/First difference in evidence/)
 await click('#swap')
 assert.equal(await text('#sides section:first-child h3'),'Grouped')
 await click('#action')
 assert.equal(await value('#clock'),'6')
 assert.match(await text('#sides section:last-child'),/Verified/)
 await click('#finish')
 assert.match(await text('#why'),/Prediction matched.*before seeing A/)
 await reload()
 assert.match(await text('#heading'),/Only Interleaved/)
 await keys('#clock','ArrowLeft')
 assert.equal(await value('#clock'),'7')
 await setRange('#budget',13)
 await setRange('#clock',11)
 assert.match(await text('#sides'),/risks locked idol/)
 await click('[data-id="C1"][data-layout="1"]')
 assert.match(await text('#inspector'),/would disturb/i)
 await click('#finish')
 assert.match(await text('#heading'),/Both/)
 await click('#reset')
 await setRange('#budget',5)
 await click('#finish')
 assert.match(await text('#why'),/one unit before commitment/)
 assert.equal(await page.locator('#sides .good').count(),0)
 await select('#family','ensemble')
 assert.match(await text('#brief'),/phrase/)
 await select('#family','atlas')
 await select('#job','A24')
 await select('#policy',2)
 await select('#compare',2)
 await setRange('#budget',40)
 await click('#finish')
 assert.match(await text('#sides'),/Exhausted/)
 assert.match(await text('#why'),/No legal plan/)
 assert.equal(await page.locator('svg[aria-label*="Frontispiece"]').count(),2)
 await select('#job','A23')
 await click('#finish')
 assert.match(await text('#why'),/exceeds four/)
 await setRange('#budget',0)
 assert.ok(await page.isDisabled('#next'))
 await go('index','#job=constructor&p=41&b=-1&swap=5&t=NaN&r=300&alt=0')
 assert.equal(await value('#job'),'M09')
 assert.equal(await value('#policy'),'0')
 assert.equal(await value('#budget'),'8')
 assert.equal(await value('#clock'),'0')
 console.log('Replay passed, including timed pauses, predictions, swapped sides, keyboard, cutoffs and '+reasonCount+' rejected attempts.')
 await click('nav [data-page="ledger"]')
 const counts=()=>page.locator('#summary strong').allTextContents()
 assert.deepEqual(await counts(),['39','26','150','649'])
 assert.equal(await page.locator('.tile').count(),864)
 await click('#local')
 assert.deepEqual(await counts(),['39','26','26','197'])
 await click('[data-key="gained"]')
 assert.equal(await page.locator('.tile').count(),26)
 await page.locator('.tile').first().click()
 await click('#finish')
 assert.match(await text('#heading'),/Only Grouped/)
 await click('nav [data-page="ledger"]')
 assert.equal(await page.locator('.tile').count(),26)
 assert.equal(await value('#size'),'1')
 await click('#showAll')
 await select('#family','ensemble')
 await select('#size',3)
 assert.equal(await page.locator('.tile').count(),192)
 await select('#compare',2)
 await select('#policy',1)
 await setRange('#budget',0)
 assert.deepEqual(await counts(),['0','0','0','192'])
 await click('[data-key="gained"]')
 assert.equal(await page.locator('.tile').count(),0)
 await click('#primary')
 assert.deepEqual(await counts(),['39','26','150','649'])
 await click('nav [data-page="curves"]')
 assert.equal(await text('#change'),'Interleaved delivers 124 more than Grouped')
 await click('#reverse')
 assert.equal(await value('#budget'),'24')
 assert.equal(await text('#change'),'Grouped delivers 4 more than Interleaved')
 await click('#less')
 assert.equal(await text('#change'),'Interleaved delivers 2 more than Grouped')
 await click('#more')
 await click('#complete')
 assert.deepEqual(await page.locator('#figures small').allTextContents(),Array(4).fill('552 / 864'))
 await click('#narrow')
 assert.equal(await text('#change'),'Grouped delivers 13 more than Interleaved')
 await click('#examples > div:first-child a')
 assert.equal(await value('#budget'),'12')
 await click('nav [data-page="curves"]')
 assert.equal(await value('#size'),'1')
 await click('#primary')
 await click('#plot')
 assert.ok(Math.abs(Number(await value('#budget'))-20)<=2)
 await click('details:first-of-type summary')
 await click('[data-b="8"]')
 assert.equal(await value('#budget'),'8')
 // Re-derive the chart from individual events instead of the signed durations in the UI.
 const curves=await page.evaluate(()=>{
   const result=[]
   for(const f of ['all',...families])for(const n of [0,1,3])for(let p=0;p<3;p++){
     const pairs=pairsFor(selectJobs(f,n),p)
     for(let b=0;b<=40;b++)for(const a of [1,2]){
       const s=tally(pairs,b,a)
       result.push([...s.hits,...s.cuts,...s.outcomes,s.feasible,s.impossible,s.over])
     }
   }
   return result
 })
 const expected=[]
 for(const f of ['all','museum','ensemble','atlas'])for(const n of [0,1,3])for(let p=0;p<3;p++){
   const input=data.jobs.filter(j=>(f==='all'||j.family===f)&&(!n||j.targets.length===n))
   for(let b=0;b<=40;b++)for(const a of [1,2]){
     const counts=Array(13).fill(0)
     for(const j of input)for(const row of j.rounds){
       const flags=row.map((cell,k)=>{
         const events=cell.runs[p].events
         const success=!!events.slice(0,b).at(-1)?.startsWith('!')
         if(success)counts[k]++
         if(events.length>b)counts[k+3]++
         return success
       })
       counts[flags[0]?flags[a]?6:8:flags[a]?7:9]++
       counts[j.min===null?11:j.min>4?12:10]++
     }
     expected.push(counts)
   }
 }
 assert.equal(curves.length,expected.length)
 for(let i=0;i<curves.length;i++)assert.deepEqual(curves[i],expected[i],String(i))
 console.log('All '+curves.length+' chart and ledger settings match raw events. Linked navigation, filtered tiles and reversals passed.')
 await click('nav [data-page="evidence"]')
 assert.match(await text('#arcEffect'),/13.46/)
 await click('[data-study="12D"]')
 await click('#archiveTests summary')
 await click('#archiveSources summary')
 const extract=JSON.parse(read('archive.json'))
 for(const r of extract['12D'].observations){
    await select('#archiveModel',r.agent)
    await select('#archiveCap',r.cap)
    assert.ok((await text('#arcEffect')).includes(r.delta.toFixed(2)))
 }
 await reload()
 assert.equal(await value('#archiveCap'),'512')
 assert.equal(await value('#archiveModel'),'smol')
 assert.match(await text('#archiveTests summary'),/3 missed/)
 await click('#archiveSources summary')
 await click('#archiveTests summary')
 if(!process.env.QUICK)await check('evidence12',narrow)
 await click('[data-study="13E.2"]')
 assert.match(await text('#arcEffect'),/0.83/)
 assert.match(await text('#archiveTests summary'),/1 missed/)
 await click('#reset')
 assert.match(await text('#arcEffect'),/13.46/)
 await go('index','#job=M09&r=2&b=13&t=11&swap=1')
 if(!process.env.QUICK)await check('rejection',narrow)
 await go('index','#job=A09&r=0&b=40&t=40')
 await shot('atlas')
 await go('index','#job=E09&r=0&b=40&t=40')
 await shot('ensemble')
 await checkReview(page,extract)
 if(errors.length)console.log(JSON.stringify(errors))
 assert.deepEqual(errors,[])
 console.log('Offline browser checks passed.')
}finally{await b.close()}
