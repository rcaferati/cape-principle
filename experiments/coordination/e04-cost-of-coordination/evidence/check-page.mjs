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

  const screen=()=>p.locator('#twins .screen strong').allTextContents()
  assert.deepEqual(await screen(),['A2','A3'])
  assert.equal(await p.evaluate(()=>JSON.stringify(window.E04)+'\n'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  const widths=[1340,1060,1024,960,835,822,720,640,600,390,320]
  const checkWidth=async width=>{
    const over=await p.evaluate(()=>{
      const els=document.querySelectorAll('main,nav,header,section,article,.twins,.score,button,.head,.barrow,.track,.settings,label,.owners,.screen,details,footer,.damage,#ledger,.row')
      return [document.documentElement,...els].filter(el=>el.scrollWidth-el.clientWidth>3).map(el=>el.id||el.className||el.nodeName)
    })
    if(over.length)issues.push([width,over])
  }
  for(const width of widths){
    await p.setViewportSize({width,height:1010})
    if(process.env.E04_SHOTS&&[1340,390].includes(width)){
      for(const id of ['top','work','faults']){
        await el(id).evaluate(el=>el.scrollIntoView())
        await p.screenshot({path:join(tmpdir(),'cape-e04-'+width+'-'+id+'.png')})
      }
      await p.evaluate(()=>window.scrollTo(0,0))
    }
    await checkWidth(width)
  }
  await el('next').click()
  assert.deepEqual(await screen(),['Empty','Empty'])
  await el('back').click()
  await el('twin').click()
  assert.deepEqual(await screen(),['A2','A2'])
  await el('twin').click()
  assert.deepEqual(await screen(),['A2','A3'])
  await preset(1)
  assert.deepEqual(await screen(),['A4','A4'])
  assert.match(await read('twins'),/Refused/)
  assert.match(await read('twins'),/Accepted/)
  await preset(2);assert.equal(await p.locator('#twins .owner.fault').count(),1)
  await el('jump').click();assert.deepEqual(await screen(),['B3','B3'])
  await preset(3);assert.match(await read('lesson'),/different setting/)
  await el('showSum').click();assert.deepEqual(await screen(),['B4','B3'])
  await el('jump').click();assert.deepEqual(await screen(),['B4','Empty'])
  await el('showOld').click()
  await el('layout').selectOption('private')
  await p.evaluate(()=>document.querySelectorAll('details').forEach(x=>x.open=true))
  await checkWidth('320 expanded')
  const checked=await p.evaluate(()=>{
    const $=id=>document.getElementById(id)
    const pick=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('change'))}
    let cases=0,metrics=0,links=0
    for(const [l,o,m,j,tape,g,expected,runs] of E04.cases){
      const k=(cases%18)<2?cases%18:cases%18+1
      $('layout').value=l;$('order').value=o;$('policy').value=k
      if($('mode').value!==m)pick('mode',m)
      pick('pos',j)
      const steps=Array.from($('steps').children)
      if(steps.length!==tape.length+1)throw Error('Tape length drift '+cases)
      const gold=expected.split('|'),actual=runs[k][0].split('|')
      for(let i=1;i<=tape.length;i++){
        if(steps[i].classList.contains('wrong')!==(gold[i-1]!==actual[i-1]))throw Error('Step drift '+cases)
      }
      cases++
    }
    for(const l of ['all','private','pairs','shared']){
      $('scope').value=l
      for(const t of ['all','plain','peer','swap','repeat','echo','race']){
        $('subset').value=t
        const rows=E04Read.casesFor(E04,l,t)
        for(let i=0;i<12;i++){
          pick('metric',i)
          const costs=Array.from(document.querySelectorAll('#bars strong'),s=>Number(s.textContent.replaceAll(',','')))
          for(let k=0;k<5;k++){
            const vals=rows.map(r=>r[7][k][1][i])
            const result=i===11?(k===0?4:1):(i===6||i===7)?Math.max(...vals):vals.reduce((a,b)=>a+b)
            if(result!==costs[k])throw Error('Wrong price '+[l,t,i,k,result,costs[k]])
          }
          metrics++
        }
      }
      $('spread').value=l
      for(const f of ['account','live','stamp']){
        pick('fault',f)
        for(const btn of document.querySelectorAll('#faultTable button:enabled')){
          btn.click()
          if(!$('steps').querySelector('.wrong')||$('policy').value!==btn.dataset.variant)throw Error('Missing failure')
          links++
        }
      }
    }
    return {cases,metrics,links}
  })
  assert.equal(checked.cases,1440);assert.equal(checked.metrics,336)
  assert.equal(await p.locator('#scores .miss').count(),2)
  const data=p.waitForEvent('download')
  await el('download').click()
  const saved=await data
  assert.equal(readFileSync(await saved.path(),'utf8'),readFileSync(new URL('results.json',import.meta.url),'utf8'))
  assert.deepEqual(issues,[])
  console.log({checked,widths,source:file.pathname,download:'identical',network:'offline'})
}finally{await browser.close()}
