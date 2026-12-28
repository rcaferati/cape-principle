// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
// Post-run audit. Only the isolated offline document receives events.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)

const read = name => readFileSync(new URL(name,import.meta.url),'utf8')
const hash = text => createHash('sha256').update(text).digest('hex')
const results = JSON.parse(read('results.json'))
const {runs,tables,seal,forecasts} = results
const inputs = read('cases.txt').trimEnd().split('\n')
const traces = read('traces/js.txt').trimEnd().split('\n')
const archive = hash(JSON.stringify({...results,inputs,traces}))
const index = new Map(inputs.map((line,i) => [line,i]))
assert.equal(hash(read('freeze.sha256')),seal)
assert.equal(read('freeze.lock').trim(),seal)
assert.equal(index.size,results.histories)
assert.equal(traces.length,inputs.length)
assert.equal(tables.length,72)
const count = s => Number(s.trim().replaceAll(',','').replaceAll('−','-'))

// Recompute both verdict counts using only the questions already answered.
function possibilities(table,x,budget) {
  const prefix = table.paths[x].slice(0,budget)
  let known = 0, pass = 0, fail = 0
  for (const digit of prefix) known |= 1 << parseInt(digit,16)
  for (const [y,label] of Array.from(table.labels).entries()) {
    if ((x ^ y) & known) continue
    if (label === 'P') pass++
    else fail++
  }
  return [table.d,pass,fail,table.bits-prefix.length]
}

const file = process.argv[2] ? pathToFileURL(resolve(process.argv[2])) : new URL('index.html',import.meta.url)
const shots = process.env.S14_SHOTS
if (shots) mkdirSync(shots,{recursive:true})
const executablePath = process.env.CHROME_PATH
const browser = await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try {
  const page = await browser.newPage({offline:true})
  const errors = []
  const issue = msg => errors.push(String(msg).slice(0,300))
  page.on('pageerror',err=>issue(err.message))
  page.on('console',msg=>{if(msg.type()==='error') issue(msg.text())})
  page.on('request',req=>{if(!/^(file|blob|data):/.test(req.url())) issue(req.url())})
  page.on('requestfailed',req=>issue('Failed '+req.url()))
  page.setDefaultTimeout(10000)
  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.equal(hash(await page.evaluate(()=>JSON.stringify(window.S14))),archive,'Loaded archive')
  assert.equal(await page.locator('#forecast tbody tr').count(),forecasts.length)
  assert.equal(await page.inputValue('#writers'),'5')
  assert.deepEqual(await page.evaluate(()=>['family','size','variant','word','policy','mask'].map(
    id=>document.getElementById(id).value)),['0','4','3','0','1','3'],'Default controls')
  // Check the diagram classification against the independently verified aggregate
  // for every history, including all possible listener interleavings.
  assert.equal(await page.evaluate(()=>{
    const original=current
    const mismatches=window.S14.runs.filter((run,i)=>{
      const [f,a,p,n,v,w,m]=window.S14.inputs[i].split(' ')
      current={f:+f,a:+a,p:+p,n:+n,v:+v,w,m:+m}
      const marks=events(window.S14.traces[i].split(' '))
      return marks.filter(s=>s.status==='bad').length!==run[0]
    })
    current=original
    return mismatches.length
  }),0)

  // Dispatch both native select events, including when the preceding choice
  // has rebuilt the available options. Avoid foreground UI and pointer input.
  async function set(fields) {
    await page.evaluate(fields=>{
      for (const [id,v] of Object.entries(fields)) {
        const e = document.getElementById(id)
        if (e.value===String(v)) continue
        e.value=String(v)
        if(e.value!==String(v)) throw Error(id+' missing option '+v)
        e.dispatchEvent(new Event('input',{bubbles:true}))
        if(e.type!=='range') e.dispatchEvent(new Event('change',{bubbles:true}))
      }
    },fields)
  }
  const click = id => page.evaluate(id=>document.getElementById(id).click(),id)
  const tick = async () => Number(await page.inputValue('#tick'))
  let examples=0, prefixes=0
  async function auditRun(f,n,v,w,p,m,initial=false) {
    const fields = {family:f}
    if(f===0 || f===3) fields.size=n
    fields.variant=v
    if(f!==2) fields.word=w
    fields.policy=p
    fields.mask=m
    if(!initial) await set(fields)
    const ids = [0,1,2].map(a=>index.get([f,a,p,n,v,w,m,0].join(' ')))
    const context = JSON.stringify(fields)
    assert(ids.every(i=>i>=0 && i<runs.length),context)
    const end = traces[ids[0]].split(' ').length
    const first = Math.min(...ids.map(i=>runs[i][3]||Infinity))
    if(!initial) await set({tick:end})
    const state = await page.evaluate(()=>{
      const slider=document.getElementById('tick')
      return {
        range:[slider.min,slider.max,slider.value].map(Number),
        disabled:document.getElementById('first').disabled,
        rows:[...document.querySelectorAll('#comparison .arch')].map(el=>[
          el.dataset.line,el.querySelector('.harm').textContent,el.querySelector('.missed').textContent
        ])
      }
    })
    assert.deepEqual(state.range,[1,end,end],context+' time axis')
    assert.equal(state.disabled,!Number.isFinite(first),context+' breach availability')
    assert.deepEqual(state.rows.map(row=>row.map(count)),ids.map(i=>[i+1,...runs[i].slice(0,2)]),context+' totals')
    if(!state.disabled) {
      await click('first')
      assert.equal(await tick(),first,context+' earliest breach')
    }
    if(end>1) {
      await set({tick:1})
      await click('next')
      assert.equal(await tick(),2,context+' next')
      await click('prev')
      assert.equal(await tick(),1,context+' previous')
      await set({tick:end})
      assert.equal(await tick(),end,context+' final')
    }
    examples++
  }
  await auditRun(0,4,3,0,1,3,true)
  const samples = [
    [0,0,1,1,0,3],[0,4,3,1,3,3],[0,3,2,0,2,1],[0,2,2,1,5,2],
    [1,0,0,'ABab',1,3],[1,0,1,'ABab',1,3],[1,0,0,'BAab',3,2],[1,0,0,'AaBb',0,3],
    [2,0,0,0,1,3],[2,0,1,0,4,3],[2,0,2,0,4,3],[2,0,0,0,2,0],
    [3,1,0,'AB',1,3],[3,3,1,'BBABAA',5,3],[3,5,0,'ABABABABAB',4,3],
    [3,5,1,'BBBBBAAAAA',2,1],[3,5,0,'AAAAABBBBB',3,3],[3,5,0,'BABAABABAB',0,3]
  ]
  for (const sample of samples) await auditRun(...sample)

  // Include an actual worst-case path and a potentially shorter path in
  // each public context. Path digits are hexadecimal, including bit ten.
  for(const t of tables) {
    const longest=t.paths.findIndex(s=>s.length===t.d)
    const short=t.paths.findIndex(s=>s.length<t.d)
    await set({writers:t.n,architecture:t.a,trust:t.p})
    for(const x of new Set([longest,short<0?t.paths.length-1:short])) {
      await set({world:x})
      const budgets=[...new Set([0,Math.max(0,t.d-1),t.d,11])]
      const states=await page.evaluate(budgets=>{
        const el=id=>document.getElementById(id)
        return budgets.map(b=>{
          const budget=el('budget')
          budget.value=String(b)
          budget.dispatchEvent(new Event('input',{bubbles:true}))
          return {
            fields:['writers','architecture','trust','world','budget'].map(id=>Number(el(id).value)),
            range:[budget.min,budget.max],
            counts:['bound','passCount','failCount','unknown'].map(id=>el(id).textContent),
            evidence:['facts','witness'].map(id=>!!el(id).textContent.trim())
          }
        })
      },budgets)
      for(const [j,s] of states.entries()) {
        const b=budgets[j]
        const fields=[t.n,t.a,t.p,x,b]
        const context='Inspection '+fields.join('/')
        const expected=possibilities(t,x,b)
        assert.deepEqual(s.fields,fields,context)
        assert.deepEqual(s.range,['0','11'],context)
        assert.deepEqual(s.counts.map(count),expected,context)
        if(expected[1] && expected[2]) assert.deepEqual(s.evidence,[true,true],context+' unresolved evidence')
        prefixes++
      }
    }
  }
  for (const [line,t] of [[1700,2],[2060,3],[2540,2],[22340,2]]) {
    await page.goto(file.href+'?line='+line+'&t='+t+'#replay')
    assert.equal(await tick(),t)
    assert.equal(await page.locator('.arch[data-line="'+line+'"]').count(),1)
  }
  for (const [line,x] of [[79080,63],[85224,1087]]) {
    await page.goto(file.href+'?line='+line+'&b=10#inspection')
    assert.equal(await page.inputValue('#world'),String(x))
    assert.equal(await page.locator('#decision').textContent(),'Still open')
    await set({budget:11})
    assert.equal(await page.locator('#decision').textContent(),x===63?'Safe in every order':'Unsafe in some order')
  }
  const widths=[1440,736,390,320]
  for(const width of widths) {
    await page.setViewportSize({width,height:1020})
    await page.goto(file.href)
    const capture=shots && [1440,390].includes(width)
    const shot=(name,fullPage=false)=>page.screenshot({
      path:join(shots,name+'-'+width+'.png'),fullPage,animations:'disabled'
    })
    if(capture) {
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await shot('top')
      if(width===1440) await shot('full',true)
    }
    await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>{d.open=true}))
    for(const state of ['default','bypass','stores','empty']) {
      if(state==='bypass') {
        const t=tables.find(t=>t.n===5 && t.a===2 && t.p===4)
        await set({writers:5,architecture:2,trust:4,world:t.paths.findIndex(s=>s.length===t.d),budget:10})
      }
      if(state==='stores') await set({family:3,size:5,variant:0,word:'ABABABABAB',policy:4,mask:3})
      if(state==='empty') await set({writers:0,architecture:0,trust:0,budget:0})
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const wide=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,aside,button,details,#comparison,.arch,#facts,#witness'
      )].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(wide,[],state+' at '+width+'px '+JSON.stringify(wide.slice(0,5)))
      if(capture && state==='bypass') {
        await page.evaluate(()=>document.getElementById('inspection').scrollIntoView({block:'start',behavior:'instant'}))
        await shot('inspection')
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline S14 page passed',widths.length,'widths,',examples,'matched replays,',
    tables.length,'inspection contexts,',prefixes,'prefix checks and',forecasts.length,'forecast rows.')
} finally {
  await browser.close()
}
