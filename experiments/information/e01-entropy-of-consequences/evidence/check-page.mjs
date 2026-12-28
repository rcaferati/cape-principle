// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)
import {existsSync,readFileSync} from 'node:fs'
import {homedir,tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const executablePath = process.env.CHROME_PATH
const file=process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('index.html',import.meta.url)
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try{
  const p=await browser.newPage({offline:true,viewport:{width:1340,height:1010}})
  p.setDefaultTimeout(5000)
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())})
  await p.goto(file.href)
  const el=id=>p.locator('#'+id)
  const choose=(id,i)=>el(id).locator('button').nth(i).click()
  const read=id=>el(id).textContent()
  assert.deepEqual(issues,[])
  assert.equal(await read('hy'),'5.237')
  assert.equal(await p.evaluate(()=>JSON.stringify(window.E01)+'\n'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  const widths=[1340,1060,960,822,720,600,390,320]
  for(const width of widths){
    await p.setViewportSize({width,height:1010})
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
    if(process.env.E01_SHOTS&&[1340,390].includes(width)){
      for(const id of ['top','next']){
        await p.locator('#'+id).evaluate(el=>el.scrollIntoView())
        await p.screenshot({path:join(tmpdir(),'cape-e01-'+width+'-'+id+'.png')})
      }
      await p.evaluate(()=>window.scrollTo(0,0))
    }
    const over=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,nav,header,section,figure,aside,article,button,.head,.plate,.seq,details,.tokens,footer,.item,.switch,.controls,.trace')].filter(el=>el.scrollWidth-el.clientWidth>3).map(el=>el.id||el.className||el.nodeName))
    if(over.length)issues.push([width,over])
  }
  await p.setViewportSize({width:1210,height:980})
  await el('map').click({position:{x:15,y:15}})
  assert.equal(await el('group').inputValue(),'1')
  await el('nextGroup').click();assert.equal(await el('rank').inputValue(),'2')
  await el('prev').click();await el('another').click()
  await el('split').click()
  assert.equal(await el('views').locator('[aria-pressed=true]').textContent().then(t=>t.startsWith('Publications')),false)
  await el('reset').click()
  await choose('memory',3);assert.match(await read('witness'),/No conflict/)
  await choose('branch',1);assert.match(await read('witness'),/Shortest/)
  await el('preset').click();assert.match(await read('witness'),/closed/)
  const before=await read('mirror');await el('pairnext').click();assert.notEqual(await read('mirror'),before)
  await choose('views',3);await el('group').fill('40320');await el('group').press('Enter')
  assert.equal(await el('rank').inputValue(),'40320')
  await el('reset').click()
  const count=await p.evaluate(()=>{
    let checked=0
    const choose=(id,j)=>document.querySelectorAll('#'+id+' button')[j].click()
    const t=id=>document.getElementById(id).textContent
    for(let i=0;i<6;i++){
      choose('size',i)
      for(let m=0;m<2;m++){
        choose('mode',m)
        const cell=E01.cells[2*i+m]
        for(let j=0;j<3;j++){
          choose('prior',j)
          const met=cell.metrics[['uniform','early','late'][j]]
          for(let k=0;k<4;k++){
            choose('views',k)
            if(t('hy')!==met.views[k].h.toFixed(3)||+document.querySelector('#rank').max!==met.views[k].groups)throw Error([i,m,j,k])
            checked++
          }
        }
        for(let h=0;h<2;h++){
          choose('branch',h)
          for(let j=0;j<5;j++){
            choose('memory',j)
            const probe=cell.probes[h*5+j]
            if(t('witness').includes('Shortest')!==Boolean(probe.witness))throw Error('Wrong next move')
          }
        }
      }
    }
    return checked
  })
  assert.equal(count,144)
  assert.equal(await p.locator('#ledger .item.miss').count(),1)
  assert.match(await p.locator('#ledger .item.miss').textContent(),/^P7/)
  const data=p.waitForEvent('download')
  await el('download').click()
  const saved=await data
  assert.equal(readFileSync(await saved.path(),'utf8'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  assert.deepEqual(issues,[])
  console.log({views:count,probes:120,widths,source:file.pathname,download:'identical',network:'offline'})
}finally{await browser.close()}
