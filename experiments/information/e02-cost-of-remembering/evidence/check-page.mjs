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
  p.on('pageerror',e=>issues.push(e.stack))
  p.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())})
  await p.goto(file.href)
  const el=id=>p.locator('#'+id)
  const read=id=>el(id).textContent()
  assert.deepEqual(issues,[])

  const preset=i=>p.locator('[data-case="'+i+'"]').click()
  const winner=()=>p.locator('#winner h2').textContent()
  assert.equal(await winner(),'Index')
  assert.equal(await p.evaluate(()=>JSON.stringify(window.E02)+'\n'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  const widths=[1340,1060,1024,960,835,822,720,640,600,390,320]
  for(const width of widths){
    await p.setViewportSize({width,height:1010})
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
    if(process.env.E02_SHOTS&&[1340,390].includes(width)){
      for(const id of ['top','miss']){
        await p.locator('#'+id).evaluate(el=>el.scrollIntoView())
        await p.screenshot({path:join(tmpdir(),'cape-e02-'+width+'-'+id+'.png')})
      }
      await p.evaluate(()=>window.scrollTo(0,0))
    }
    const over=await p.evaluate(()=>{
      const els=document.querySelectorAll('main,nav,header,section,figure,aside,.head,.bill,.state,.score,button,.head,.plate,.examples,.settings,label,details,footer')
      const list=[document.documentElement,...els].filter(el=>el.scrollWidth-el.clientWidth>3).map(el=>el.id||el.className||el.nodeName)
      return list
    })
    if(over.length)issues.push([width,over])
  }
  await el('swap').click()
  assert.equal(await winner(),'Maximum')
  assert.match(await read('totalsBody'),/4,712/)
  await preset(1)
  assert.equal(await winner(),'Rescan')
  await el('swap').click()
  assert.equal(await winner(),'Index')
  assert.match(await read('totalsBody'),/2,536/)
  await preset(2);assert.equal(await winner(),'Rescan')
  await el('swap').click();assert.equal(await winner(),'Index')
  await preset(3)
  assert.match(await read('comparison'),/\+176.+−237/)
  await el('q').press('ArrowRight');assert.equal(await winner(),'Index')
  assert.match(await read('alt'),/\+6, −5, −1, \+17/)
  await el('interpolate').press('ArrowLeft')
  assert.match(await read('alt'),/\+14, \+4, \+9, \+28/)
  await el('tryTiming').click()
  assert.equal(await el('timing').inputValue(),'early')
  const loops=await p.evaluate(()=>{
    const get=id=>document.getElementById(id)
    const ids=['size','order','mode','timing','mix','access','price','q']
    let count=0
    for(const row of window.E02.curves){
      const l=E02.logs[row[0]],q=count%33
      const vals=[l.n,l.order,...row.slice(1,6),q]
      ids.forEach((id,j)=>get(id).value=vals[j])
      get('q').dispatchEvent(new Event('input'))
      const costs=Array.from(get('totalsBody').rows,r=>Number(r.cells[1].textContent.replaceAll(',','')))
      if(row.slice(6,9).some((series,k)=>series[q]!==costs[k]))throw Error('Cost disagreement '+count)
      if(get('timing').disabled!==(row[1]==='static'))throw Error('Wrong timing state')
      count++
    }
    return count
  })
  assert.equal(loops,2160)
  assert.equal(await p.locator('#scores .miss').count(),2)
  await el('size').selectOption('64')
  await el('mode').selectOption('periodic')
  await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true))
  await p.waitForFunction(()=>document.querySelector('#resourceData').rows.length===7)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
  const data=p.waitForEvent('download')
  await el('download').click()
  const saved=await data
  assert.equal(readFileSync(await saved.path(),'utf8'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  assert.deepEqual(issues,[])
  console.log({settings:loops,widths,source:file.pathname,download:'identical',network:'offline'})
}finally{await browser.close()}
