// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

import {sites,channels,labels} from './design.mjs'
// Pure payload function extracted from program.mjs without loading the compiler.
const checks=['r.epoch === v.epoch','r.ok','r.rev > v.rev']
const suffix=letter=>[...channels[letter]].map(c=>'r.mode === "'+c+'"').join(' || ')
const common=skip=>checks.filter((_,i)=>skip!==i).join(' && ')
export const term=(letter,layout,skip=-1)=>layout==='guarded'?suffix(letter):
  common(skip)+' && ('+suffix(letter)+')'

export function payload(id,layout,grouped){
  const frequency=l=>[...id].filter(k=>l===k).length
  const first=labels.reduce((a,b)=>frequency(a)>=frequency(b)?a:b)
  const edit=grouped?{all:term(first,layout)}:{}
  for(const i of sites)if(!grouped||first!==id[i])edit['w'+(i+1)]=term(id[i],layout)
  return JSON.stringify(edit)
}

const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url),'utf8'))
const {rows,verdicts,byCount}=data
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
 const values=q=>page.locator(q).allTextContents()

 const format=(n,d=2)=>n.toLocaleString('en-US',{maximumFractionDigits:d})
 await page.goto(file.href)
 assert.deepEqual(errors,[])
 assert.deepEqual(JSON.parse(await label('#archive')),data)
 assert.equal(await label('#digest'),data.seal)
 assert.equal(await page.inputValue('#assignment'),'RRRFS')
 assert.deepEqual(await values('#forecasts td:nth-child(3)'),verdicts.map(v=>format(v.observed,4)))
 assert.deepEqual(await values('#forecasts td:last-child'),verdicts.map(v=>v.match?'Match':'Miss'))
 const widths=[1360,1080,980,920,850,770,690,590,490,390,350,320]
 for(const width of widths){
   await page.setViewportSize({width,height:1020})
   await page.evaluate(()=>{document.querySelectorAll('details').forEach(el=>el.open=false);scrollTo(0,0)})
   if(process.env.S063_SHOTS&&[1360,390].includes(width)){
     await page.screenshot({path:join(process.env.S063_SHOTS,'top-'+width+'.png')})
     for(const id of ['objective','inspect','length','forecast'])
       await page.locator('#'+id).screenshot({path:join(process.env.S063_SHOTS,id+'-'+width+'.png')})
   }
   await page.evaluate(()=>document.querySelectorAll('details').forEach(t=>t.open=true))
   const bad=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
      'nav,header,main,section,footer,.controls,.switch,button,.chart-row,.best,.writers,.placement,.specimen,.inspector,.transport'
   )].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.id||el.className||el.textContent.slice(0,24),el.scrollWidth,el.clientWidth]))
   assert.deepEqual(bad,[],width+'px overflow '+JSON.stringify(bad))
 }
 await page.setViewportSize({width:1360,height:960})
 for(const group of byCount){
   await click('[data-d="'+group.policies+'"]')
   assert.equal(await page.locator('#assignment option').count(),group.objectives)
   const id=await page.inputValue('#assignment')
   for(const layout of ['distributed','guarded']){
     assert.equal(await label('#'+layout+'Payload'),payload(id,layout,true))
     assert.equal(await label('[data-d="'+group.policies+'"] .'+layout+' .value'), format(group[layout].min))
   }
 }
 await click('#reset')
 for(const id of ['RRRFS','RRFSR','MMMMM','RRRRF']){
   await click('[data-example="'+id+'"]')
   assert.equal(await page.inputValue('#assignment'),id)
   assert.equal(await page.inputValue('#budget'),'2')
   assert.equal(await page.inputValue('#architecture'),'guarded')
   const covered=await label('#sets .guarded .score')
   assert.equal(covered.startsWith('20 / 20'),id==='RRFSR'||id==='RRRRF')
 }
 await click('#reset')
 await click('#arrange')
 assert.equal(await page.inputValue('#assignment'),'RRFSR')
 assert.match(await label('#sets .guarded > :first-child .micro'),/2 previews/)
 await page.selectOption('#writer1','M')
 assert(await page.locator('#warning').isVisible())
 await page.selectOption('#writer2','M')
 await page.selectOption('#writer5','M')
 assert.equal(await page.inputValue('#assignment'),'MMFSM')
 assert(!await page.locator('#warning').isVisible())
 await click('#reset')
 for(let b=0;b<=9;b++){
   await click('[data-bin="'+b+'"]')
   assert.equal(await page.inputValue('#budget'),String(b))
   for(const metric of ['certified','caught']){
     await click('[data-metric="'+metric+'"]')
     const scores=[]
     for(const s of byCount){
       const group=rows.filter(r=>new Set(r.id).size===s.policies)
       for(const a of ['distributed','guarded']){
         const score=metric==='certified'?s[a].certified[b]/s.objectives:
           group.reduce((n,r)=>n+r.mask.slice(0,35).filter((m,i)=>(a==='distributed'||i%7<4)&&Boolean(m&r[a].best[b])).length,0)/(a==='distributed'?35:20)/s.objectives
         scores.push(format(100*score)+'%')
       }
     }
     assert.deepEqual(await values('#bars .value'),scores)
   }
 }
 for(const b of [0,1,3]){
   await click('[data-budget="'+b+'"]')
   assert.equal(await page.inputValue('#budget'),String(b))
 }
 await click('#reset')
 const row=rows.find(r=>r.id==='RRRFS')
 // Match every public display for one example, including vetoes and common faults.
 for(const a of ['distributed','guarded']){
   await page.selectOption('#architecture',a)
   const errors=await page.evaluate(({row,a})=>{
     const set=(id,value)=>{
       const el=document.querySelector('#'+id)
       el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}))
     }
     const bad=[]
     for(let i=0;i<(a==='guarded'?38:35);i++){
       set('fault',i)
       const blocked=a==='guarded'&&i<35&&i%7>=4
       for(let p=0;p<9;p++){
         set('preview',p)
         const diff=document.querySelectorAll('#actual .diff').length
         if(document.querySelectorAll('#mobileTrace .diff').length!==diff)bad.push(['mobile',a,i,p])
         const count=!blocked&&(row.mask[i]&(1<<p))?(i>=35?5:1):0
         if(diff!==count)bad.push([a,i,p,diff,count])
       }
     }
     return bad
   },{row,a})
   assert.deepEqual(errors,[])
 }
 await click('[data-global="35"]')
 assert.equal(await page.inputValue('#preview'),'6')
 await click('#exception')
 assert.match(await label('#finding'),/exposes/)
 await click('[data-budget="0"]')
 await click('#survivor')
 assert.match(await label('#finding'),/exposes/)
 const [download]=await Promise.all([page.waitForEvent('download'),click('#download')])
 assert.deepEqual(JSON.parse(readFileSync(await download.path(),'utf8')),data)
 assert.deepEqual(errors,[])
 console.log('Passed 12 widths, overview and all budgets, placement, token payloads, 657 fault inspections, forecasts and JSON export')
}finally{await browser.close()}
