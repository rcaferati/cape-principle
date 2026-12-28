import {strict as assert} from 'node:assert'
import {accessSync,constants,statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {at,read} from './lock.mjs'
import {checkDecisions} from './check-decisions.mjs'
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
   if(process.env.RAIL_PREVIEW)await page.screenshot({path:process.env.RAIL_PREVIEW+name+'.png',fullPage:true})
 }
 async function check(name,widths=[320,360,390,465,466,590,700,701,768,820,821,940,941,1024,1091,1320]){
   for(const width of widths){
     await page.setViewportSize({width,height:930})
     const bad=await page.evaluate(async()=>{
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
       return [...document.querySelectorAll('html,.page,.row,.shift,.cells,.strip,.ticket,.filters,.seg,.mapArea,.jobrow,.ticketdetail,.trace,.mini,.map,.shiftControls,.milestones,.cases,.compare,nav,.links,.legend,footer,.station,.mini,.summary,.proofgrid,.boardgrid,.key,.milestones,.bar,.branch')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.tagName,e.id||e.className,e.scrollWidth,e.clientWidth])
     })
     if(bad.length)errors.push([name,width,bad])
     if([390,1320].includes(width))await shot(name+width)
   }
 }
 for(const f of ['index','proof','timetable']){
  await go(f)
  await check(f)
 }
 const narrow=[320,390,768,845,1320]
 const setRange=(id,v)=>page.locator(id).evaluate((el,val)=>{el.value=val;el.dispatchEvent(new Event('input'))},v)
 const reload=async()=>{await page.reload();await page.waitForLoadState('domcontentloaded')}
 await go('index')
 assert.equal(await text('#route'),'Central → Pier')
 assert.match(await text('#journeyTime'),/14/)
 assert.match(await text('#flip'),/15/)
 const original=await text('#spent')
 await click('[data-brief="T"]')
 assert.equal(await text('#spent'),original)
 await click('#stop')
 assert.match(await text('#verdict'),/Wrong.*11 min/)
 await click('#again')
 await click('#twin')
 await click('#stop')
 assert.match(await text('#verdict'),/Correct, unproved.*14 min/)
 await reload()
 assert.match(await text('#verdict'),/Correct, unproved/)
 await click('#again')
 await keys('#advance','Enter')
 await click('#stop')
 assert.match(await text('#verdict'),/Verified.*14 min/)
 await click('[data-brief="F"]')
 await click('#back')
 await click('#stop')
 assert.match(await text('#verdict'),/Verified.*4 units/)
 await click('#again')
 await select('#network','link')
 await click('#back')
 assert.ok(await page.locator('#stop').isDisabled())
 await click('#advance')
 await click('#stop')
 assert.match(await text('#verdict'),/Wrong.*timely/)
 await select('#network','weak')
 await click('#advance')
 await check('junction',narrow)
 await click('#reset')
 await page.waitForFunction(()=>document.querySelector('#network')?.value==='detour')
 console.log('Twin map, manual choices, keyboard, hindsight, reload and reset passed.')
 await click('[data-brief="T"]')
 await click('.links [data-page="proof"]')
 assert.equal(await text('#point'),'Still unresolved')
 await keys('#scrub','ArrowRight')
 assert.equal(await text('#point'),'Enough evidence')
 assert.match(await text('#checked'),/0 new bound checks, 1 reused/)
 await select('#strategy','first')
 assert.match(await text('#phase'),/After stop/)
 assert.match(await text('#runResult'),/Wrong at step 1/)
 await click('#milestone2')
 assert.match(await text('#phase'),/stops here/)
 await click('#hard')
 assert.match(await text('#costs'),/15 units/)
 await click('[data-price="0"]')
 assert.match(await text('#costs'),/11 units/)
 await click('#easy')
 assert.match(await text('#costs'),/4 units/)
 await click('[data-price="3"]')
 assert.match(await text('#costs'),/10 units/)
 await click('[data-rule="fixed"]')
 await check('proofCustom',narrow)
 const checks=await page.evaluate(()=>{
  const observations=[]
  for(const world of record.maps)for(const ticket of ['F','T'])for(const stop of rules)for(const price of prices){
    id=world.id;brief=ticket;rule=stop;b=price;step=selectedRun().stop;draw()
    const cost=Number.parseInt(document.querySelector('#costs h2').textContent)
    observations.push([cost,document.querySelector('#runResult strong').textContent,document.querySelectorAll('.routes .time').length])
  }
  return observations
 })
 const labels={verified:'Verified',wrong:'Wrong',unproved:'Correct, unproved'}
 assert.deepEqual(checks,data.jobs.flatMap((j,i)=>j.runs.flatMap(r=>r.costs[3].map(v=>[v,labels[r.verdict]+' at step '+r.stop+'.',data.maps[Math.floor(i/2)].edges.length]))))
 console.log('All 256 proof bills, stopping verdicts and leg counts passed.')
 await go('timetable')
 assert.match(await text('#leader'),/Sufficient evidence leads with 10/)
 await click('#reverse')
 assert.match(await text('#leader'),/Exhaustive leads with 6/)
 await click('#expensive')
 assert.match(await text('#leader'),/Exhaustive leads with 16/)
 await select('#order','ferry')
 await keys('#budget','Home')
 assert.equal(await page.locator('.cell.unfinished').count(),64)
 await keys('#budget','End')
 assert.equal(await page.locator('.cell.unfinished').count(),0)
 await click('#original')
 await click('[data-rule="2"][data-job="late-F"]')
 assert.match(await text('#story'),/2 units of this 5-unit/)
 await click('#inspect')
 assert.equal(await page.locator('#strategy').inputValue(),'all')
 assert.equal(await page.locator('#network').inputValue(),'late')
 await click('.links [data-page="timetable"]')
 assert.match(await text('#story'),/No answer/)
 await click('[data-compare="3"]')
 assert.match(await text('#story'),/Verified/)
 await setRange('#budget',192)
 await check('endShift',narrow)
 const snapshots=await page.evaluate(()=>{
   const out=[]
   for(const o of orders)for(const price of prices)for(const n of [0,1,59,60,61,97,123,128,192]){
     order=o;b=price;budget=n;draw()
     out.push(...all('#totals tr').map(tr=>Array.from(tr.querySelectorAll('td'),d=>Number(d.textContent))))
   }
   return out
 })
 const expected=[]
 for(const o of ['forward','reverse','ferry'])for(let b=0;b<4;b++)for(const limit of [0,1,59,60,61,97,123,128,192]){
   for(const q of data.queues.filter(q=>q.order===o&&q.b===b)){
     const jobs=o==='forward'?data.jobs:o==='reverse'?data.jobs.toReversed():['F','T'].flatMap(t=>data.jobs.filter(j=>j.id.endsWith(t)))
     const verdicts=q.finish.map((v,i)=>v<=limit?jobs[i].runs.find(r=>r.rule===q.rule).verdict:'unfinished')
     expected.push([...['verified','unproved','wrong','unfinished'].map(v=>verdicts.filter(x=>x===v).length),Math.max(0,limit-q.finish.at(-1))])
   }
 }
 assert.deepEqual(snapshots,expected)
 await go('index','#map=constructor&step=1000&brief=bad&b=9')
 assert.equal(await page.locator('#network').inputValue(),'detour')
 assert.equal(await text('#route'),'Central → Pier')
 console.log('432 shift totals, queue reversal, partial work, transfer links and invalid input passed.')
 await checkDecisions(page,data)
 if(errors.length)console.log(JSON.stringify(errors))
 assert.deepEqual(errors,[])
 console.log('Offline requests, accessibility controls and responsive checks passed.')
}finally{await b.close()}
