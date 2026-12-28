import assert from 'node:assert/strict'
import {at} from './lock.mjs'

// Exercise the packed pages strictly through their controls. Expected values
// come from the independently audited record outside the browser.
export async function checkDecisions(page,data){
 const open=async file=>{
   await page.goto('about:blank')
   await page.goto(at(file).href)
 }
 const click=selector=>page.locator(selector).click()
 const nav=dest=>click('.links [data-page="'+dest+'"]')
 const text=selector=>page.locator(selector).textContent()
 const state=()=>Object.fromEntries(new URLSearchParams(new URL(page.url()).hash.slice(1)))
 await open('index.html#map=link&brief=F&step=1')
 assert.match(await page.locator('.ticket').ariaSnapshot(),/15 minutes/)
 assert.doesNotMatch(await text('header p'),/You have a route/)
 assert.equal(await page.isDisabled('#stop'),true)
 assert.match(await text('#quote'),/Find a complete route/)
 await open('index.html#map=detour&brief=T&step=2&b=0')
 assert.equal(await text('#quote strong'),'6 units')
 await click('[data-price="3"]')
 assert.equal(await text('#quote strong'),'9 units')
 await click('#stop')
 const committed=state()
 assert.equal(committed.commit,'1')
 await nav('proof')
 await nav('timetable')
 await page.reload()
 await nav('index')
 assert.deepEqual(state(),committed)
 assert.match(await text('#verdict'),/Verified.*1 check × 3.*9 units/)
 await click('#again')
 assert.equal(state().step,'2')
 await click('#stop')
 await click('#back')
 assert.equal(state().step,'1')
 assert.equal(state().commit,'0')
 await click('#stop')
 assert.ok(await page.isDisabled('#back'))
 await nav('proof')
 await page.locator('#scrub').press('ArrowRight')
 await nav('index')
 assert.equal(state().commit,'0')
 assert.ok(await page.isVisible('#decision'))

 await open('proof.html#map=link&brief=T&step=1&rule=all&budget=0')
 const origin=state()
 await nav('timetable')
 await nav('proof')
 assert.deepEqual(state(),origin)
 assert.equal(await text('#point'),'No route yet')
 await nav('timetable')
 await click('#inspect')
 assert.equal(state().step,'5')
 await nav('timetable')
 await click('#original')
 await click('[data-rule="1"][data-job="link-T"]')
 const picked=state()
 for(const [price,order] of [[1,'reverse'],[0,'ferry'],[3,'forward']]){
   await click('[data-price="'+price+'"]')
   assert.deepEqual(state(),{...picked,b:String(price)})
   await page.selectOption('#order',order)
   picked.order=order
   assert.deepEqual(state(),{...picked,b:String(price)})
   assert.ok(await page.isVisible('[data-rule="1"][data-job="link-T"][aria-pressed="true"]'))
 }
 console.log('Accessible deadline, price previews, replay, Back, manual commitment and passenger selection passed.')
 for(const view of ['index','proof','timetable']){
   await open(view+'.html')
   const counts=await page.evaluate(sweep,{view,data})
   console.log(view,counts)
 }
}

function sweep({view,data}){
 const one=selector=>document.querySelector(selector)
 const list=selector=>Array.from(document.querySelectorAll(selector))
 const set=(selector,value,event='change')=>{
   const el=one(selector)
   el.value=value
   el.dispatchEvent(new Event(event))
 }
 const price=b=>one('[data-price="'+b+'"]').click()
 const assert=(ok,what)=>{if(!ok)throw Error(what+' at '+location.hash)}
 const names={verified:'Verified',unproved:'Correct, unproved',wrong:'Wrong',unfinished:'Unfinished'}
 let states=0,unavailable=0,tickets=0
 if(view==='timetable'){
   for(const order of ['forward','reverse','ferry']){
     set('#order',order)
     const jobs=order==='forward'?data.jobs:order==='reverse'?data.jobs.slice().reverse():
       ['F','T'].flatMap(t=>data.jobs.filter(j=>j.id.endsWith(t)))
     for(let b=0;b<=3;b++){
       price(b)
       for(let cap=0;cap<=192;cap++){
         set('#budget',cap,'input')
         const strips=list('#grid .strip'),totals=list('#totals tr')
         const key=list('#curveKey b'),dots=list('#curve circle'),selected=list('#jobs .jobrow')
         const active=one('.cell[aria-pressed=true]').dataset.job
         const scores=[]
         for(let i=0;i<4;i++){
           const cells=strips[i].querySelectorAll('.cell')
           const count={verified:0,unproved:0,wrong:0,unfinished:0}
           let left=cap
           states++
           for(const [index,job] of jobs.entries()){
             const run=job.runs[i],[edges,checks,legs]=run.costs
             const cost=edges+checks*b+legs,spent=Math.min(cost,left)
             const outcome=spent<cost?'unfinished':run.verdict
             left-=spent
             count[outcome]++
             const cell=cells[index]
             assert(cell.dataset.job===job.id&&Number(cell.dataset.rule)===i,'Passenger order')
             assert(cell.classList.contains(outcome)&&cell.classList.contains('partial')===(spent>0&&spent<cost),'Ticket outcome')
             if(job.id===active){
               const spans=selected[i].querySelectorAll('span')
               assert(spans[1].textContent===spent+' / '+cost&&spans[2].textContent===names[outcome],'Selected passenger bill')
             }
             tickets++
           }
           scores.push(count.verified)
           const values=Array.from(totals[i].querySelectorAll('td'),el=>Number(el.textContent))
           assert(values.join()===[...Object.values(count),left].join(),'Shift totals')
           assert(strips[i].querySelector('.striplabel p').textContent===(cap-left)+' spent · '+left+' left','Spend')
           assert(+key[i].textContent===count.verified&&+dots[i].getAttribute('cy')===193-11*count.verified,'Score chart')
         }
         assert(one('#leader').textContent.includes(' '+Math.max(...scores)+' verified'),'Leader')
       }
     }
   }
   assert(states===9264&&tickets===148224,'Incomplete queue sweep')
   return {shifts:states,tickets}
 }
 for(const m of data.maps)for(const brief of ['F','T']){
   set('#network',m.id)
   one('[data-brief="'+brief+'"]').click()
   const job=data.jobs.find(j=>j.id===m.id+'-'+brief)
   if(view==='index'&&job.first>1)one('#back').click()
   for(const [i,s] of m.steps.entries()){
     const t=i+1,u=s.time,l=Math.min(...s.open.map(v=>v[1]))
     const direct=brief==='F'&&u!==null&&u<=15
     const sufficient=u!==null&&(brief==='F'?direct||l>15:u<=l)
     if(view==='proof'){
       for(const run of job.runs){
         set('#strategy',run.rule)
         set('#scrub',t,'input')
         for(let b=0;b<=3;b++){
           price(b)
           states++
           const point=u===null?'No route yet':sufficient?'Enough evidence':'Still unresolved'
           assert(one('#point').textContent===point,'Evidence')
           assert(parseInt(one('#costs h2').textContent)===run.costs[3][b],'Planner price')
           assert(one('#runResult strong').textContent===names[run.verdict]+' at step '+run.stop+'.','Planner verdict')
           const marks=[job.first,job.sufficient,run.stop].map(v=>'Step '+v)
           assert(list('#milestones strong').map(e=>e.textContent).join()===marks.join(),'Milestones')
           const bounds=[u,l,...(brief==='F'?[15]:[])].map(v=>v===null?'—':v===Infinity?'∞':v+' min')
           assert(list('#limitChart b').map(e=>e.textContent).join()===bounds.join(),'Bounds')
           const phase=t>run.stop?'After stop · replay':t===run.stop?'Planner stops here':'Before stop'
           assert(one('#phase').textContent===phase,'Phase')
           if(s.open.length)assert(list('#branches .branch').length===s.open.length,'Frontier')
         }
       }
       continue
     }
     if(i)one('#advance').click()
     for(let b=0;b<=3;b++){
       price(b)
       assert(!one('#verdict').textContent&&one('#verdict').hidden,'Premature verdict')
       if(!s.route){
         assert(one('#stop').disabled&&!one('#quote strong'),'Missing candidate')
         unavailable++
         continue
       }
       const correct=brief==='F'?direct||m.best>15:u===m.best
       const legs=brief==='F'&&!direct?0:s.route.length-1,checks=direct?0:s.open.length
       const total=(s.work+checks*b+legs)+' units'
       const parts=s.work+' search + '+checks+(checks===1?' check':' checks')+' × '+b+' + '+legs+' validation'
       assert(one('#quote strong').textContent===total&&one('#quote .parts').textContent===parts,'Price before commitment')
       one('#stop').click()
       states++
       assert(one('#verdict h3').textContent===names[correct?(sufficient?'verified':'unproved'):'wrong'],'Manual verdict')
       assert(one('.bill').textContent===parts+' = '+total,'Manual charges')
       one('#again').click()
     }
   }
 }
 assert(view==='proof'?states===960:states===232&&unavailable===8,'Incomplete state sweep')
 return view==='proof'?{states}:{bills:states,unavailable}
}
