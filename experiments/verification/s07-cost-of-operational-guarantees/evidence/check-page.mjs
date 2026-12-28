// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)

const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url),'utf8'))
const file=process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('index.html',import.meta.url)
const executablePath = process.env.CHROME_PATH
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try{
  const page=await browser.newPage({offline:true})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
  page.on('requestfailed',r=>errors.push('Failed '+r.url()))
  const click=q=>page.locator(q).evaluate(el=>el.click())
  const label=q=>page.locator(q).textContent()
  const values=q=>page.locator(q).allTextContents()
  const select=(q,v)=>page.selectOption(q,String(v))
  const task=t=>click(`#replay [data-task="${t}"]`)
  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.deepEqual(await page.evaluate(()=>window.S07),data)
  assert.equal(await label('#digest'),data.seal)
  const local=data.rows.filter(r=>r.task==='writers' && r.arch==='local' && r.site>0)
  const failures=local.reduce((sum,r)=>sum+r.extra+r.missed,0)
  const hidden=local.reduce((sum,r)=>sum+r.wrong-r.finalWrong,0)
  const threshold=await label('#threshold')
  assert(threshold.includes((100*hidden/failures).toFixed(2)+'%'))
  for(const n of [failures,hidden])assert(threshold.includes(n.toLocaleString('en-US')))
  assert.deepEqual(await values('#forecasts td:nth-child(3)'),data.forecasts.map(r=>String(r.actual)))
  assert.deepEqual(await values('#forecasts td:last-child'),data.forecasts.map(r=>r.expected===r.actual?'Match':'Miss'))

  const widths=[1360,1080,980,920,850,770,690,590,490,390,350,320]
  for(const width of widths){
    await page.setViewportSize({width,height:1020})
    await page.evaluate(()=>{for(const el of document.querySelectorAll('details'))el.open=false; scrollTo(0,0)})
    if(process.env.S07_SHOTS && [1360,390].includes(width)){
      await page.screenshot({path:join(process.env.S07_SHOTS,`top-${width}.png`)})
      for(const id of ['replay','cost','forecast'])
        await page.locator('#'+id).screenshot({path:join(process.env.S07_SHOTS,`${id}-${width}.png`)})
    }
    await page.evaluate(()=>{for(const el of document.querySelectorAll('details'))el.open=true})
    for(const t of ['writers','late']){
      await task(t)
      const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'nav,header,main,section,footer,.controls,.switch,button,.matrix,.transport,#steps,#screens,#screens article,.chart,.log,.predictions,pre'
      )].filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>[el.id||el.className||el.textContent.slice(0,30),el.scrollWidth,el.clientWidth]))
      assert.deepEqual(overflow,[],`${t} at ${width}px · ${JSON.stringify(overflow)}`)
    }
  }
  await page.setViewportSize({width:1360,height:960})
  for(const p of data.probes){
    await click(`[data-boundary="${p.boundary}"]`)
    const cell=`[data-lang="${p.lang}"][data-name="${p.name}"]`
    await click(cell)
    assert.equal(await label(cell),p.accepted?'Accept':'Reject')
    assert.equal(await label('#source'),p.source.trimEnd())
    assert.equal(await label('#response'),p.accepted?p.output:p.diagnostic)
  }

  // Compare all visible values, publication decisions and history indicators to the export.
  const inspected=await page.evaluate(()=>{
    const $=q=>document.querySelector(q)
    const pick=(q,v)=>{$(q).value=String(v);$(q).dispatchEvent(new Event('change'))}
    const press=q=>$(q).click()
    const assert=(ok,label)=>{if(!ok)throw Error(label)}
    const visible=(s,task)=>{
      if(task==='late')return s.writer?['','A','B'][s.writer]+(s.rev===1?' data':' error'):'Empty'
      return (s.writer?'W'+s.writer:'Initial')+' · r'+s.rev
    }
    let count=0
    for(const ex of window.S07.examples){
      const id=`${ex.task}/${ex.fault}/${ex.site}`
      press(`#replay [data-task="${ex.task}"]`)
      pick('#fault',ex.fault)
      if(ex.site)pick('#site',ex.site)
      const paths=ex.local?['correct','local','guarded']:['correct','guarded']
      const first=paths.map(k=>ex[k].findIndex((s,i)=>JSON.stringify(s)!==JSON.stringify(ex.correct[i]))+1)
      const focus=first.filter(Boolean).sort((a,b)=>a-b)[0]||ex.events.length
      assert($('#steps [aria-pressed=true]').dataset.step===String(focus),id+' focus')
      assert(document.querySelectorAll('#log tr').length===ex.events.length,id+' log')
      for(let step=0;step<=ex.events.length;step++){
        press(`[data-step="${step}"]`)
        const panels=document.querySelectorAll('#screens article')
        assert(panels.length===paths.length,id+' panel count')
        paths.forEach((k,j)=>{
          const s=step?ex[k][step-1]:{writer:0,rev:ex.initial}
          const read=q=>panels[j].querySelector(q).textContent
          assert(read('strong')===visible(s,ex.task),id+' display')
          assert(read('.action')===(!step?'Waiting':s.wrote?'Published':'Ignored'),id+' action')
          assert(read('.fine').includes('Mismatch')===Boolean(first[j]&&first[j]<=step),id+' history')
        })
        count++
      }
      press('#jump')
      assert($('#steps [aria-pressed=true]').dataset.step===String(focus),id+' jump')
    }
    return count
  })
  for(const t of ['late','writers']){
    await task(t)
    assert.deepEqual(await values('.minimum b'),data.costs.filter(r=>r.task===t).map(r=>String(r.minimum)))
    for(let i=1;i<=(t==='late'?2:5);i++){
      await select('#chart-site',i)
      for(const metric of ['wrong','extra','missed','finalWrong','writes']){
        await select('#metric',metric)
        const expected=data.rows.filter(r=>r.task===t&&(!r.site||r.site===i))
          .sort((a,b)=>a.fault-b.fault).map(r=>r[metric].toLocaleString('en-US'))
        assert.deepEqual(await values('#bars .value'),expected)
      }
    }
    await click('#bars [data-fault="2"]')
    assert.equal(await page.inputValue('#fault'),'2')
    assert.equal(await page.inputValue('#site'),t==='late'?'2':'5')
  }
  await click('#try-stale')
  assert.equal(await page.inputValue('#site'),'1')
  await click('[data-step="0"]')
  await page.locator('#next').press('Enter')
  assert.equal(await page.locator('[data-step="1"]').getAttribute('aria-pressed'),'true')
  await click('#prev')
  assert.equal(await page.locator('[data-step="0"]').getAttribute('aria-pressed'),'true')
  const [download]=await Promise.all([page.waitForEvent('download'),click('#download')])
  assert.deepEqual(JSON.parse(readFileSync(await download.path(),'utf8')),data)
  assert.deepEqual(errors,[])
  console.log(`Offline page passed ${widths.length} widths, ${data.probes.length} probes, ${data.examples.length} examples, ${inspected} replay steps, all counts, minima, forecasts and JSON export`)
}finally{
  await browser.close()
}
