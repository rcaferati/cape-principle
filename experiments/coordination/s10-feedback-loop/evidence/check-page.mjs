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
  const fields=['input','c','f','policy','mask']
  const settings=async values=>{
    for(let i=0;i<fields.length;i++)await input('#'+fields[i],values[i])
  }
  const seek=async t=>page.locator('#time').evaluate((slider,t)=>{
    slider.value=String(t)
    slider.dispatchEvent(new Event('input',{bubbles:true}))
  },t)
  async function download(values){
    const i=results.rows.findIndex(row=>fields.every((k,j)=>row[k]===values[j]))
    assert.notEqual(i,-1)
    const [file]=await Promise.all([page.waitForEvent('download'),click('#export')])
    const saved=JSON.parse(readFileSync(await file.path(),'utf8'))
    assert.deepEqual(saved.row,results.rows[i])
    assert.equal(saved.trace,traces[i])
  }
  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.deepEqual(await page.evaluate(()=>window.S10),{...results,traces})
  await expect('#seal',results.seal)
  for(const [col,key] of [[2,'expected'],[3,'actual']]){
    const values=await page.locator('#forecasts td:nth-child('+col+')').allTextContents()
    assert.deepEqual(values.map(clean),results.forecasts.map(f=>String(f[key])))
  }

  const initial=[0,1,1,0,3]
  await settings(initial)
  await input('#time',8)
  await select('#metric','duplicates')
  await expect('#delta','+4')
  await expect('#duplicates',4)
  await expect('#pending',1)
  await expect('#status','recurrent')
  await download(initial)
  for(const [id,t] of [['first',2],['prev',1],['next',2],['last',64]]){
    await click('#'+id)
    await input('#time',t)
  }
  await click('#play')
  await page.waitForFunction(()=>Number(document.querySelector('#time').value)<64)
  await page.waitForFunction(()=>Number(document.querySelector('#time').value)>0)
  await click('#play')
  await seek(0)
  await expect('#deliveries',0)
  await expect('#pending',1)

  for(const [id,values,status,missing] of [
    ['growth',[0,1,2,0,3],'growing',0],
    ['finite',[0,1,2,4,3],'unresolved',0],
    ['resave',[1,1,2,1,3],'settled',1]
  ]){
    await click('#'+id)
    await settings(values)
    await input('#time',8)
    await expect('#status',status)
    await expect('#missed',missing)
    await download(values)
    if(id==='finite'){
      await seek(21)
      await expect('#status','settled')
      await expect('#pending',0)
      await expect('#deliveries',21)
    }
    if(id==='resave'){
      await select('#policy',2)
      await expect('#status','settled')
      await expect('#missed',0)
      await expect('#duplicates',0)
    }
  }

  // Exercise the actual selection and timeline handlers on each archived
  // prefix. Use the both-listener row to check every signed comparison.
  page.setDefaultTimeout(30000)
  const checked=await page.evaluate(fields=>{
    const el=id=>document.getElementById(id)
    const change=(id,value)=>{
      if(el(id).value===String(value))return
      el(id).value=String(value)
      el(id).dispatchEvent(new Event(id==='time'?'input':'change',{bubbles:true}))
    }
    const expect=(id,expected,context)=>{
      const found=el(id).textContent.trim().replace('−','-').replaceAll(',','')
      if(found!==String(expected))throw Error(
        context+' · '+id+' displayed '+found+' expected '+expected)
    }
    const {rows,contrasts}=window.S10
    const index=new Map(contrasts.map(r=>[[r.input,r.c,r.f,r.policy,r.t].join(),r]))
    let prefixes=0,deltas=0
    for(const [i,row] of rows.entries()){
      for(const key of fields)change(key,row[key])
      for(const state of row.prefixes){
        change('time',state.t)
        const context='Row '+(i+1)+' tick '+state.t
        for(const key of ['deliveries','missed','duplicates','pending','status'])
          expect(key,state[key],context)
        prefixes++
        if(row.mask!==3)continue
        const group=index.get([row.input,row.c,row.f,row.policy,state.t].join())
        for(const key of ['duplicates','missed','pending','deliveries']){
          change('metric',key)
          const value=group[key][4]
          expect('delta',value>0?'+'+value:value,context+' '+key)
          deltas++
        }
      }
    }
    return {prefixes,deltas}
  },fields)
  assert.equal(checked.prefixes,results.rows.length*5)
  assert.equal(checked.deltas,results.contrasts.length*4)
  page.setDefaultTimeout(5000)
  for (const [rate,split,drain] of [[1,11,21],[3,31,61]]) {
    await click('[data-rate="'+rate+'"]')
    await click('#diverge')
    await input('#compareTime',split)
    assert.deepEqual(await page.locator('#paired b').allTextContents(),['12','10'])
    await click('#empty')
    await input('#compareTime',drain)
    assert.deepEqual(await page.locator('#paired b').allTextContents(),['22','0'])
  }
  await page.goto(file.href+'?line=24&t=64#replay')
  await expect('#pending',65)
  await expect('#duplicates',42)
  await expect('#status','growing')
  await click('#refresh')
  await input('#mask',2)
  await expect('#pending',0)
  await click('#save')
  await input('#mask',0)
  await page.goto(file.href)

  const widths=[1440,1200,1024,920,768,640,490,390,350,320]
  for(const width of widths){
    await page.setViewportSize({width,height:1020})
    await page.reload()
    await page.evaluate(()=>{document.querySelector('#forecast').open=true})
    for(const example of ['default','growth','finite','resave']){
      if(example!=='default')await click('#'+example)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,.controls,.transport,aside,button,#comparison,#interaction,#forecast,.resources'
      )].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(overflow,[],example+' at '+width+'px · '+JSON.stringify(overflow))
      if(process.env.S10_SHOTS&&example==='default'&&[1440,390].includes(width)){
        await page.evaluate(()=>scrollTo(0,0))
        await page.screenshot({path:join(process.env.S10_SHOTS,'top-'+width+'.png')})
        for(const id of ['replay','comparison','interaction'])
          await page.locator('#'+id).screenshot({path:join(process.env.S10_SHOTS,id+'-'+width+'.png')})
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline replay passed',widths.length,'widths,',traces.length,'traces,',
    checked.prefixes,'prefixes,',checked.deltas,'signed contrasts, four downloads, example controls and forecasts')
}finally{
  await browser.close()
}
