// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
// Headless, offline QA of either the local page or a standalone copy passed as argv[2].
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)

const raw=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const sha=data=>createHash('sha256').update(data).digest('hex')
const results=JSON.parse(raw('results.json'))
const traces=raw('traces/js.txt').trimEnd().split('\n')
const lines=raw('cases.txt').trimEnd().split('\n')
assert.equal(lines.length,results.groups.length*4)
assert.equal(traces.length,lines.length)
for(const lang of ['ts','kk'])assert.equal(sha(raw('traces/'+lang+'.txt')),sha(raw('traces/js.txt')))
assert.equal(results.seal,raw('freeze.lock').trim())
assert.equal(results.seal,sha(raw('freeze.sha256')))
const initial=[4,4,'AAAABBBB',0,2,3]
const examples={
  double:[2,2,'AABB',1,2,3],
  remote:[2,1,'BBAA',2,2,3],
  paired:[32,32,'AB'.repeat(32),0,2,3],
  batch:[32,32,'A'.repeat(32)+'B'.repeat(32),0,2,3]
}
const file=process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('index.html',import.meta.url)
const executablePath = process.env.CHROME_PATH
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try{
  const page=await browser.newPage({offline:true,acceptDownloads:true})
  page.setDefaultTimeout(5000)
  const errors=[]
  const report=message=>errors.push(String(message).slice(0,240))
  page.on('pageerror',e=>report(e.message))
  page.on('console',m=>{if(m.type()==='error')report(m.text())})
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))report(r.url())})
  page.on('requestfailed',r=>report('Failed '+r.url()))
  const click=q=>page.locator(q).evaluate(el=>el.click())
  const choose=(id,v)=>page.selectOption('#'+id,String(v))
  const slide=(id,v)=>page.locator('#'+id).evaluate((el,v)=>{
    el.value=String(v)
    el.dispatchEvent(new Event('input',{bubbles:true}))
  },v)
  const tick=async t=>assert.equal(await page.inputValue('#tick'),String(t),'replay tick')
  const clean=s=>s.trim().replaceAll('−','-').replaceAll(',','').replace(/^\+/,'')
  let checks=0,downloads=0
  async function check(values,metric='duplicates',download=false){
    const [n,k,,, ,mask]=values
    const i=lines.indexOf(values.join(' '))
    assert.notEqual(i,-1,values.join(' '))
    const group=results.groups[Math.floor(i/4)]
    const state=await page.evaluate(()=>{
      const el=id=>document.getElementById(id)
      return {
        inputs:['n','k','order','cut','policy','mask','metric'].map(id=>el(id).value),
        cuts:Array.from(el('cut').options,o=>Number(o.value)).sort(),
        bounds:[el('tick').min||'0',el('tick').max,el('k').max],
        disabled:el('first').disabled,
        totals:['line','writes','duplicates','missed','contrast'].map(id=>el(id).textContent),
        ticks:Array.from(document.querySelectorAll('#history button[data-slot]'),b=>Number(b.dataset.slot)),
        marks:Array.from(document.querySelectorAll('#history button'),b=>[...b.querySelectorAll('.mark')].map(mark=>[
          Number(mark.textContent),mark.classList[1],
          mark.nextElementSibling?.matches('.receipt') ? Number(mark.nextElementSibling.textContent)||0 : null
        ])),
        policies:Array.from(document.querySelectorAll('#policyRows tr'),r=>[+r.cells[1].textContent,+r.cells[2].textContent]),
        growth:Array.from(document.querySelectorAll('#growth svg g'),g=>+g.querySelector('text:last-of-type').textContent),
        arms:Array.from(document.querySelectorAll('#arms strong'),el=>+el.textContent)
      }
    })
    const context='history '+(i+1)+' '+values.join(' ')
    assert.deepEqual(state.inputs,[...values,metric].map(String),context)
    assert.deepEqual(state.cuts,[0,...(k>0?[1]:[]),...(k<n?[2]:[])],context+' cut options')
    assert.deepEqual(state.bounds,['0',String(2*n),String(n)],context+' bounds')
    assert.equal(state.disabled,group.firsts[mask]===-1,context+' first duplicate')
    assert.deepEqual(state.ticks,Array.from({length:2*n},(_,j)=>j+1),context+' slots')
    const get=(cut,policy,arm)=>lines.indexOf([n,k,values[2],cut,policy,arm].join(' '))
    const columns=values[3]?[traces[get(0,values[4],mask)],traces[i]]:[traces[i]]
    const expected=columns.map(trace=>{
      const written=[]
      return trace.split(' ').map(token=>{
        const id=Number(token.slice(1))
        const kind=token[0]==='W'?(written.includes(id)?'duplicate':'saved'):token[0]==='R'?'refused':'skipped'
        if(token[0]==='W')written.push(id)
        return [id,kind,values[4]===2?written.at(-1)||0:null]
      })
    })
    assert.deepEqual(state.marks,expected[0].map((_,j)=>expected.map(col=>col[j])),context+' receipt and store comparison')
    const matched=[0,1,2,3,4].map(p=>results.groups[Math.floor(get(values[3],p,mask)/4)])
    assert.deepEqual(state.policies,matched.map(g=>[g.duplicates[mask],g.missed[mask]]),context+' rules')
    assert.deepEqual(state.growth,matched.map(g=>results.groups[Math.floor(get(0,g.policy,3)/4)].duplicates[3]),context+' intact curves')
    assert.deepEqual(state.arms,group[metric].slice(0,4),context+' contrasts')
    assert.deepEqual(state.totals.map(clean),
      [i+1,group.writes[mask],group.duplicates[mask],group.missed[mask],group[metric][4]].map(String),context)
    if(download){
      const [d]=await Promise.all([page.waitForEvent('download'),click('#export')])
      const saved=JSON.parse(readFileSync(await d.path(),'utf8'))
      assert.deepEqual(Object.keys(saved).sort(),['group','line','mask','seal','trace'])
      assert.deepEqual(saved,{line:i+1,group,mask,trace:traces[i],seal:results.seal},context+' download')
      downloads++
    }
    checks++
    return group
  }

  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.equal(sha(await page.evaluate(()=>JSON.stringify(window.S11))),sha(JSON.stringify({...results,traces})))
  assert.equal((await page.textContent('#seal')).trim(),results.seal)
  assert.equal(await page.locator('#policyRows tr').count(),5)
  assert.equal(await page.locator('#growth svg').count(),1)
  assert.ok(await page.locator('#growth svg').isVisible())
  assert.ok(await page.locator('#history').isVisible())
  const forecasts=await page.locator('#forecasts tr').evaluateAll(rows=>
    rows.map(row=>[...row.cells].map(c=>c.textContent.trim())))
  assert.equal(forecasts.length,results.forecasts.length)
  for(const [i,f] of results.forecasts.entries()){
    const numbers=forecasts[i].map(clean).filter(s=>/^-?\d+$/.test(s))
    assert.deepEqual(numbers.slice(-2),[String(f.expected),String(f.actual)],'forecast '+f.id)
  }

  const start=await check(initial,'duplicates',true)
  await slide('tick',0)
  await tick(0)
  await click('#first')
  await tick(start.firsts[3])
  await click('#history button[data-slot="2"]')
  await tick(2)
  await click('#play')
  await page.waitForFunction(()=>Number(document.querySelector('#tick').value)>2)
  await click('#play')
  await slide('tick',8)
  await tick(8)
  const buckets=results.groups.filter(g=>g.n===4&&g.k===4&&g.policy===2&&g.cut===0)
  assert.equal(buckets.length,70)
  for(const value of new Set(buckets.map(g=>g.duplicates[3]))){
    await click('.distribution button[data-value="'+value+'"]')
    const order=await page.inputValue('#order')
    const chosen=await check([4,4,order,0,2,3])
    assert.equal(chosen.duplicates[3],value,'distribution bucket')
  }
  for(const [id,values] of Object.entries(examples)){
    await click('#'+id)
    await check(values,'duplicates',true)
    if(id==='remote'||id==='double'){
      await choose('cut',0)
      await check([...values.slice(0,3),0,2,3])
    }
  }

  // Cross all masks and rules at an interior overlap with both cuts available.
  await choose('n',3)
  await slide('k',2)
  await choose('order','BAABAB')
  for(const policy of [0,1,2,3,4]){
    await choose('policy',policy)
    for(const mask of [0,1,2,3]){
      await choose('mask',mask)
      for(const cut of [0,1,2]){
        await choose('cut',cut)
        await check([3,2,'BAABAB',cut,policy,mask])
      }
    }
  }
  await choose('cut',0)
  for(const metric of ['writes','missed','duplicates']){
    await choose('metric',metric)
    await check([3,2,'BAABAB',0,4,3],metric)
  }
  await slide('k',0)
  await check([3,0,'BAABAB',0,4,3])
  await click('#batch')
  for(const n of [1,2,3,4,8,16,32]){
    await choose('n',n)
    await slide('sweep',n)
    await check([n,n,'A'.repeat(n)+'B'.repeat(n),0,2,3])
  }
  await click('#remote')
  await click('#policyRows button[data-rule="3"]')
  await click('#arms button[data-mask="1"]')
  await check([2,1,'BBAA',2,3,1])
  for(const line of [1,lines.indexOf(examples.remote.join(' '))+1,lines.length]){
    await page.goto(file.href+'?line='+line+'#replay')
    const values=lines[line-1].split(' ').map((x,i)=>i===2?x:Number(x))
    await check(values,'duplicates',line===1)
  }

  const widths=[1440,1200,1024,920,768,640,490,390,350,320]
  for(const width of widths){
    await page.setViewportSize({width,height:1020})
    await page.goto(file.href)
    const shots=process.env.S11_SHOTS&&[1440,390].includes(width)
    const shot=(id,fullPage=false)=>page.screenshot({
      path:join(process.env.S11_SHOTS,id+'-'+width+'.png'),fullPage,animations:'disabled'
    })
    if(shots){
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await shot('top')
      if(width===1440)await shot('full',true)
    }
    await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>{el.open=true}))
    for(const id of ['default','double','remote','paired','batch']){
      if(id!=='default')await click('#'+id)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,aside,button,.controls,.transport,details,#growth,.distribution'
      )].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(overflow,[],id+' at '+width+'px '+JSON.stringify(overflow.slice(0,5)))
      if(shots&&(id==='remote'||id==='batch')){
        await page.locator('#replay').scrollIntoViewIfNeeded()
        await page.evaluate(()=>document.querySelector('#replay').scrollIntoView({behavior:'instant',block:'start'}))
        await shot(id==='batch'?'large':id)
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline S11 page passed',widths.length,'widths,',traces.length,'archived traces,',
    checks,'UI state checks,',downloads,'downloads and',forecasts.length,'forecast rows.')
}finally{
  await browser.close()
}
