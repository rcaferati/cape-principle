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
  const fields=['order','layout','profile','policy']
  const settings=async values=>{
    for(let i=0;i<fields.length;i++) await input('#'+fields[i],values[i])
  }
  const step=(mask,tick)=>click('#matrix button[data-mask="'+mask+'"][data-tick="'+tick+'"]')
  async function download(mask){
    const i=results.rows.findIndex(r=>r.order===4&&r.layout===0&&r.profile===0&&r.policy===0&&r.mask===mask)
    assert.notEqual(i,-1)
    const [file]=await Promise.all([page.waitForEvent('download'),click('#export')])
    const saved=JSON.parse(readFileSync(await file.path(),'utf8'))
    assert.deepEqual(saved.row,results.rows[i])
    assert.equal(saved.trace,traces[i])
  }
  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.deepEqual(await page.evaluate(()=>window.S09),{...results,traces})
  await expect('#seal',results.seal)
  for(const [col,key] of [[2,'expected'],[3,'actual']]){
    const values=await page.locator('#forecasts td:nth-child('+col+')').allTextContents()
    assert.deepEqual(values.map(clean),results.forecasts.map(f=>String(f[key])))
  }

  await settings([4,0,0,0])
  await input('#metric','wrong')
  await expect('#tick',3)
  await expect('#delta','+2')
  assert.equal(await page.locator('#matrix button[data-mask][data-tick]').count(),16)
  assert.equal(await page.locator('#grid button[data-order][data-policy]').count(),42)
  for(const mask of [0,1,2,3]){
    for(let t=1;t<=4;t++){
      await step(mask,t)
      await expect('#tick',t)
    }
    assert.equal(await page.isDisabled('#first'),mask!==3)
    await download(mask)
  }
  await click('#first')
  await expect('#tick',3)
  for(const [id,t] of [['prev',2],['next',3],['last',4]]){
    await click('#'+id)
    await expect('#tick',t)
  }
  await click('#play')
  await page.waitForFunction(()=>Number(document.querySelector('#tick').textContent)===1)
  await page.waitForFunction(()=>Number(document.querySelector('#tick').textContent)>1)
  await click('#last')
  await expect('#tick',4)

  for(const [example,profile,policy,metric,value] of [
    ['ghost',2,1,'values',0],['repair',0,5,'wrong',0],['silence',0,6,'wrong',-1]
  ]){
    await click('#'+example)
    await settings([4,0,profile,policy])
    await input('#metric',metric)
    await expect('#delta',value)
    if(example==='ghost'){
      await select('#metric','wrong')
      await expect('#delta','+1')
    }
  }
  await click('#grid button[data-order="4"][data-policy="0"]')
  await settings([4,0,0,0])
  await expect('#delta','+2')
  await click('#bothChecks')
  await settings([4,0,3,3])
  await expect('#lineNo','Line 1220')
  await expect('#delta',0)
  await click('[data-lens="wrong"]')
  await expect('#delta','+1')
  await page.goto(file.href+'?line=1220&lens=values#replay')
  await settings([4,0,3,3])
  await expect('#tick',3)
  await expect('#delta',0)
  await page.goto(file.href)

  // Check every signed outcome against the archive after exercising the selects.
  await page.evaluate(fields=>{
    const el=id=>document.getElementById(id)
    function change(id,value) {
      if(el(id).value===String(value))return
      el(id).value=value
      el(id).dispatchEvent(new Event('change',{bubbles:true}))
    }
    const labels=['Base','A','B']
    const displays=[[0,1,2],[0,1,1],[0,0,2],[0,1,0],[0,0,0]]
    for(const [idx,record] of window.S09.contrasts.entries()){
      for(const key of fields)change(key,record[key])
      for(const metric of ['wrong','values','forbidden','missed','end']){
        change('metric',metric)
        const label=el('delta').textContent.trim().replace('−','-')
        if(!label || Number(label)!==record[metric][4])throw Error(
          'Mismatch for '+metric+' '+fields.map(k=>record[k])+' displayed '+label+' expected '+record[metric][4])
        if(metric==='wrong'||metric==='values'){
          const names=metric==='wrong'?labels:displays[record.profile]
          for(const cell of el('matrix').querySelectorAll('button')){
            const line=4*idx+Number(cell.dataset.mask)
            const step=Number(cell.dataset.tick)-1
            const owners=window.S09.traces[line].split(' ')[step].split(',').slice(1,2+record.layout)
            if(cell.textContent!==owners.map(n=>names[n]).join(' / ')||
                cell.classList.contains('bad')!==Boolean(window.S09.rows[line].steps[step][metric]))
              throw Error('Matrix mismatch on line '+(line+1)+' tick '+(step+1))
          }
        }
      }
    }
  },fields)

  const widths=[1440,1200,1024,920,768,640,490,390,350,320]
  for(const width of widths){
    await page.setViewportSize({width,height:1020})
    await page.reload()
    await page.evaluate(()=>{document.querySelector('#forecast').open=true})
    for(const example of ['default','ghost','repair','silence','switchLayout']){
      if(example!=='default')await click('#'+example)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,.controls,.transport,aside,button,#matrix,#grid,#forecast,.resources'
      )].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(overflow,[],example+' at '+width+'px · '+JSON.stringify(overflow))
      if(process.env.S09_SHOTS&&example==='default'&&[1440,390].includes(width)){
        await page.evaluate(()=>scrollTo(0,0))
        await page.screenshot({path:join(process.env.S09_SHOTS,'top-'+width+'.png')})
        for(const id of ['replay','interaction','map','evidence'])
          await page.locator('#'+id).screenshot({path:join(process.env.S09_SHOTS,id+'-'+width+'.png')})
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline replay passed',widths.length,'widths,',traces.length,'traces,',
    results.contrasts.length*5,'signed contrasts, four downloads, example controls and forecasts')
}finally{
  await browser.close()
}
