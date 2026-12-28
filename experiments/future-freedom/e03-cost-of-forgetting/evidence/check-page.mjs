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

  const twinText=()=>p.locator('#twins .outcome h3').allTextContents()
  assert.deepEqual(await twinText(),['6','Refuse'])
  assert.match(await read('twins'),/72 require 6/)
  assert.equal(await p.locator('#twins .tiles > div').count(),192)
  assert.equal(await p.locator('#twins article:nth-child(2) .tiles > div').evaluateAll(nodes=>nodes.filter(n=>n.style.background==='var(--rust)').length),24)
  assert.match(await read('twins'),/24 require 5/)
  assert.equal(await p.evaluate(()=>JSON.stringify(window.E03)+'\n'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  const widths=[1340,1060,1024,960,835,822,720,640,600,390,320]
  const checkWidth=async width=>{
    const over=await p.evaluate(()=>{
      const els=document.querySelectorAll('main,nav,header,section,article,.twins,.score,button,.head,.plate,.examples,.settings,details,footer,.outcome,.state,.legend,.result,.tiles,.compare')
      return [document.documentElement,...els].filter(el=>el.scrollWidth-el.clientWidth>3).map(el=>el.id||el.className||el.nodeName)
    })
    if(over.length)issues.push([width,over])
  }
  for(const width of widths){
    await p.setViewportSize({width,height:1010})
    if(process.env.E03_SHOTS&&[1340,390].includes(width)){
      for(const id of ['top','coverage','choice']){
        await el(id).evaluate(el=>el.scrollIntoView())
        await p.screenshot({path:join(tmpdir(),'cape-e03-'+width+'-'+id+'.png')})
      }
      await p.evaluate(()=>window.scrollTo(0,0))
    }
    await checkWidth(width)
  }
  await el('action').click()
  assert.deepEqual(await twinText(),['6','6'])
  await preset(0);assert.deepEqual(await twinText(),['Refuse','Refuse'])
  await el('action').click();assert.deepEqual(await twinText(),['2','3'])
  await preset(2);assert.deepEqual(await twinText(),['Refuse','Refuse'])
  await el('action').click();assert.deepEqual(await twinText(),['8 · 7 · 6 · 5 · 4 · 3','8 · 7 · 6 · 5 · 3 · 4'])
  await checkWidth(320)
  await preset(3);assert.deepEqual(await twinText(),['5','5'])
  await el('nextPair').click()
  assert.equal((await twinText())[1],'Refuse')
  await el('store').selectOption('bulk')
  assert.match(await read('twins'),/Missed/)
  await el('reset').click()
  await p.locator('summary').nth(1).click()
  await el('orderA').fill('111')
  await p.locator('#custom button').click()
  assert.equal(await el('invalid').isVisible(),true)
  await el('orderA').fill('357');await el('orderB').fill('635')
  await p.locator('#custom button').click()
  assert.equal(await el('invalid').isVisible(),false)
  await el('sync').click();assert.equal(await el('size').inputValue(),'3')
  await el('tie').click();assert.match(await read('mixStory'),/tie on average/)
  await el('equal').click();assert.match(await read('mixStory'),/Index leads/)
  const checked=await p.evaluate(()=>{
    const get=id=>document.getElementById(id)
    let checked=0
    const set=(id,v)=>get(id).value=v
    for(const [n,b,t,store,ok,lost,priced,spent,bulk,bulkSpent] of E03.views){
      set('size',n);set('cap',b);set('request',t)
      get('cap').dispatchEvent(new Event('input'))
      const sum=ok+lost+priced
      const check=(k,count,cost)=>{
        const row=document.querySelectorAll('#summary .result')[k]
        if(row.querySelector('strong').textContent!==Number((100*count/sum).toFixed(2))+'%'||
           row.querySelector('.micro').textContent!==cost.toLocaleString('en-US')+' reads')throw Error('Coverage drift '+[n,b,t,store])
      }
      check(['max','log','index'].indexOf(store),ok,spent)
      if(store==='log')check(3,bulk,bulkSpent)
      checked++
    }
    let examples=0
    for(let k=0;k<4;k++){
      document.querySelector('[data-case="'+k+'"]').click()
      for(const task of ['withdraw','audit','arrive'])for(const store of ['max','index','log','bulk'])for(let b=0;b<=6;b++){
        set('task',task);set('store',store);set('budget',b)
        get('budget').dispatchEvent(new Event('input'))
        if(!get('twins').textContent||get('twins').textContent.includes('undefined'))throw Error('Missing answers')
        examples++
      }
    }
    return {checked,examples}
  })
  assert.deepEqual(checked,{checked:315,examples:336})
  await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true))
  await checkWidth(320)
  assert.equal(await p.locator('#scores .score:not(.lab)').count(),12)
  const data=p.waitForEvent('download')
  await el('download').click()
  const saved=await data
  assert.equal(readFileSync(await saved.path(),'utf8'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  assert.deepEqual(issues,[])
  console.log({settings:checked,widths,source:file.pathname,download:'identical',network:'offline'})
}finally{await browser.close()}
