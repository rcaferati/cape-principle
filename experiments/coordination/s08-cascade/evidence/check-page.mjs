// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)

const raw=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const results=JSON.parse(raw('results.json'))
const traces=raw('traces/js.txt').trimEnd().split('\n')
assert.equal(traces.length,results.rows.length)
for(const lang of ['ts','kk'])assert.equal(raw('traces/'+lang+'.txt'),raw('traces/js.txt'))
assert.equal(results.seal,raw('freeze.lock').trim())
assert.equal(results.seal,createHash('sha256').update(raw('freeze.sha256')).digest('hex'))

const file=process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('index.html',import.meta.url)
const executablePath = process.env.CHROME_PATH
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try{
  const page=await browser.newPage({offline:true,acceptDownloads:true})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())})
  page.on('requestfailed',r=>errors.push('Failed '+r.url()))

  const click=q=>page.locator(q).evaluate(el=>el.click())
  const select=(q,v)=>page.selectOption(q,String(v))
  const input=async(q,v)=>assert.equal(await page.inputValue(q),String(v),q)
  const clean=s=>s.trim().replaceAll('−','-').replaceAll(',','')
  const expect=async(q,v)=>assert.equal(clean(await page.locator(q).textContent()),String(v),q)
  const count=n=>expect('#count',n)
  async function checkDownload(reply,policy,cut){
    const i=results.rows.findIndex(r=>r.b===3&&r.d===4&&r.reply===reply&&r.policy===policy&&r.cut===cut&&r.second===0)
    assert.notEqual(i,-1)
    const [download]=await Promise.all([page.waitForEvent('download'),click('#export')])
    const saved=JSON.parse(readFileSync(await download.path(),'utf8'))
    assert.deepEqual(saved.row,results.rows[i])
    assert.equal(saved.trace,traces[i])
  }
  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.deepEqual(await page.evaluate(()=>window.S08),{...results,traces})
  await expect('#seal',results.seal)
  for(const [col,key] of [[2,'expected'],[3,'actual']]){
    const values=await page.locator('#forecasts td:nth-child('+col+')').allTextContents()
    assert.deepEqual(values.map(clean),results.forecasts.map(f=>String(f[key])))
  }
  await input('#b',3)
  await input('#d',4)
  await input('#policy',0)
  await input('#cut','0,0')
  await count(121)
  const ids=await page.locator('#tree [data-id]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.id)))
  assert.deepEqual(ids.sort((a,b)=>a-b),Array.from({length:121},(_,i)=>i))

  for(const [control,tick] of [['first',1],['before',0],['after',1],['end',121]]){
    await click('#'+control)
    await input('#tick',tick)
    await count(tick)
  }
  await click('#branch')
  await input('#cut','1,0')
  await count(81)
  await expect('#saved',40)
  await expect('#lost',40)
  await checkDownload(1,0,1)
  await click('#restore')
  await input('#cut','0,0')
  await count(121)
  await select('#policy',2)
  await count(4)
  await select('#policy',3)
  await count(31)
  await click('#branch')
  await expect('#saved',0)
  await expect('#lost',40)
  await click('#restore')
  await click('[data-reply="2"]')
  await count(121)
  await click('[data-reply="1"]')
  await count(31)

  // A single record and a chain exercise both ends of the branching controls.
  await select('#policy',0)
  await select('#b',1)
  await count(5)
  await select('#d',0)
  await count(1)
  await click('#seriesExample')
  await input('#b',3)
  await input('#d',4)
  await input('#policy',0)
  await expect('#delta','+13')
  assert.equal(await page.locator('#arms button').count(),4)
  await click('[data-kind="parallel"]')
  await expect('#delta',0)
  await click('#costExample')
  await expect('#delta',-13)
  await count(121)
  await checkDownload(2,0,0)

  await click('#seriesExample')
  await page.locator('#tree [data-id="4"] [data-jump]').dispatchEvent('click')
  await input('#tick',5)
  await click('#cutHere')
  await input('#cut','4,0')
  await count(108)
  await click('#restore')
  await click('#play')
  await page.waitForFunction(()=>Number(document.querySelector('#tick').value)>1)
  await click('#play')
  await expect('#play','Play')
  await click('#end')
  await click('#arms button:first-child')
  await input('#cut','1,4')
  await count(81)
  await click('#policyRows [data-rule="1"]')
  await count(0)
  await input('#cut','0,0')
  await input('#policy',1)

  // Exercise every measured contrast, plus every policy/shape/reply menu.
  const problems=await page.evaluate(()=>{
    const el=id=>document.getElementById(id)
    function change(id,v) {
      el(id).value=v
      el(id).dispatchEvent(new Event('change'))
    }
    const issues=[]
    for (const r of window.S08.rows.filter(row=>!row.cut)) {
      change('b',r.b)
      change('d',r.d)
      change('policy',r.policy)
      document.querySelector('[data-reply="'+r.reply+'"]').click()
      const rows=window.S08.rows.filter(x=>x.b===r.b && x.d===r.d && x.policy===r.policy && x.reply===r.reply)
      if (Number(el('count').textContent)!==r.writes ||
        rows.map(x=>x.cut+','+x.second).join('|')!==[...el('cut').options].map(x=>x.value).join('|')) issues.push(r)
      for (const item of window.S08.contrasts.filter(c=>c.b===r.b && c.d===r.d && c.policy===r.policy && c.reply===r.reply)) {
        document.querySelector('[data-kind="'+item.kind+'"]').click()
        const values=[...el('arms').querySelectorAll('b')].map(cell=>parseInt(cell.textContent,10))
        values.push(Number(el('delta').textContent.replace('−','-')))
        if (values.join()!==(r.reply===1?item.forbidden:item.missed).join()) issues.push(item)
      }
    }
    return issues
  })
  assert.deepEqual(problems,[])

  const widths=[1440,1200,1024,920,768,640,490,390,350,320]
  for(const width of widths){
    await page.setViewportSize({width,height:1020})
    for(const example of ['seriesExample','costExample']){
      await click('#'+example)
      await page.evaluate(()=>{document.querySelector('#forecast').open=true})
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,.controls,.transport,.tree-wrap,.cut-comparison,aside,button,#interactionGrid,#policyPlot,#arms,#forecast,.resources'
      )].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(overflow,[],example+' at '+width+'px · '+JSON.stringify(overflow))
      if(process.env.S08_SHOTS&&example==='seriesExample'&&[1440,390].includes(width)){
        await page.evaluate(()=>scrollTo(0,0))
        await page.screenshot({path:join(process.env.S08_SHOTS,'top-'+width+'.png')})
        for(const id of ['replay','interaction','evidence'])
          await page.locator('#'+id).screenshot({path:join(process.env.S08_SHOTS,id+'-'+width+'.png')})
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline replay passed',widths.length,'widths,',traces.length,'trace records, forecasts, cut comparisons, interactions and downloads')
}finally{
  await browser.close()
}
