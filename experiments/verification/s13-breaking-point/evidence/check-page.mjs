// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
// Offline UI audit of the S13 archive. All interaction stays in an isolated headless page.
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
const {tables,seal,forecasts} = results
const lines = read('cases.txt').trimEnd().split('\n')
const source = read('../S12-the-local-change/cases.txt').trimEnd().split('\n')
assert.equal(hash(read('freeze.sha256')),seal)
assert.equal(read('freeze.lock').trim(),seal)
assert.equal(tables.length,28)
assert.deepEqual(lines,tables.map(t=>[t.n,t.kind,t.version,t.labels].join(' ')))
const table = (n,kind,version=1) => tables.find(t=>t.n===n && t.kind===kind && t.version===version)
const line = t => tables.indexOf(t)+1
const largest = table(5,'C')
const count = s => Number(s.trim().replaceAll(',','').replaceAll('−','-'))

// Recompute the reviewer's candidate set from public labels and answered bits only.
function possible(t,mask,bits) {
  let pass=0, fail=0
  for(let x=0;x<t.labels.length;x++) {
    if ((x&mask)!==bits) continue
    if (t.labels[x]==='P') pass++
    else fail++
  }
  return [pass,fail]
}
const file = process.argv[2]?pathToFileURL(resolve(process.argv[2])):new URL('index.html',import.meta.url)
const shots=process.env.S13_SHOTS
if(shots) mkdirSync(shots,{recursive:true})
const executablePath = process.env.CHROME_PATH
const browser=await chromium.launch({headless:true, executablePath,args:['--disable-background-networking']})
try {
  const page=await browser.newPage({offline:true,acceptDownloads:true})
  page.setDefaultTimeout(10000)
  const errors=[]
  const issue=text=>errors.push(String(text).slice(0,270))
  page.on('pageerror',e=>issue(e.message))
  page.on('console',m=>{if(m.type()==='error')issue(m.text())})
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))issue(r.url())})
  page.on('requestfailed',r=>issue('Failed '+r.url()))
  const click=selector=>page.locator(selector).evaluate(el=>el.click())
  const slide=(id,value)=>page.locator('#'+id).evaluate((el,v)=>{
    el.value=String(v)
    el.dispatchEvent(new Event('input',{bubbles:true}))
  },value)
  async function select(id,value) {
    if(await page.inputValue('#'+id)!==String(value)) {
      assert.deepEqual(await page.selectOption('#'+id,String(value)),[String(value)],id)
    }
  }
  async function choose(t,b) {
    await select('n',t.n)
    await select('kind',t.kind)
    await select('version',t.version)
    await slide('budget',b)
  }
  let budgets=0,paths=0,challenges=0,exports=0
  function checkPlayer(t,state,expectedWorld,expectedTick) {
    const [world,tick,min,max,known,yes,no]=state.map(count)
    const context='line '+line(t)+', case '+world+', question '+tick
    assert.ok(Number.isInteger(world)&&world>=0&&world<t.paths.length,context+' configuration')
    const path=t.paths[world]
    assert.equal(world,expectedWorld??world,context+' selected configuration')
    assert.deepEqual([min,max,tick,known],[0,path.length,expectedTick,expectedTick],context+' path position')
    let mask=0
    for(const b of path.slice(0,tick)) mask|=1<<Number(b)
    assert.deepEqual([yes,no],possible(t,mask,world&mask),context+' possible verdicts')
    paths++
  }
  const player=async (t,x,tick)=>checkPlayer(t,await page.evaluate(()=>{
    const el=id=>document.getElementById(id)
    return [el('world').value,el('tick').value,el('tick').min,el('tick').max,
      ...['known','yes','no'].map(id=>el(id).textContent)]
  }),x,tick)
  async function auditTable(t) {
    await choose(t,0)
    // A single round trip per public context. Each range event uses the actual page controls.
    const samples=await page.evaluate(()=>{
      const el=id=>document.getElementById(id)
      const slider=el('budget')
      return Array.from({length:11},(_,b)=>{
        slider.value=String(b)
        slider.dispatchEvent(new Event('input',{bubbles:true}))
        return {
          fields:['n','kind','version','budget'].map(id=>el(id).value),
          bounds:[slider.min,slider.max],
          counts:['depth','pass','fail','open','fit'].map(id=>el(id).textContent),
          originalLine:Number(new URL(el('source').href).searchParams.get('line')),
          pair:['pairPass','pairFail'].map(id=>el(id).disabled),
          player:[el('world').value,el('tick').value,el('tick').min,el('tick').max,
            ...['known','yes','no'].map(id=>el(id).textContent)]
        }
      })
    })
    for(const [b,s] of samples.entries()) {
      const r=t.budgets[b], context='table '+line(t)+' budget '+b
      assert.deepEqual(s.fields,[t.n,t.kind,t.version,b].map(String),context+' public fields')
      assert.deepEqual(s.bounds,['0','10'],context+' range')
      assert.deepEqual(s.counts.map(count),[t.depth,r.pass,r.fail,r.open,r.fit],context+' coverage')
      assert.deepEqual(s.pair,[r.pair===null,r.pair===null],context+' pair availability')
      const x=Number(s.player[0])
      checkPlayer(t,s.player,x,Math.min(b,t.paths[x].length))
      assert.equal(source[s.originalLine-1],[t.n,t.kind,x,t.n,t.version].join(' '),context+' S12 link')
      budgets++
    }
  }
  async function download(t) {
    const [saved]=await Promise.all([page.waitForEvent('download'),click('#export')])
    const parsed=JSON.parse(readFileSync(await saved.path(),'utf8'))
    assert.deepEqual(Object.keys(parsed).sort(),['line','seal','table'])
    assert.equal(parsed.line,line(t))
    assert.equal(parsed.seal,seal)
    assert.equal(hash(JSON.stringify(parsed.table)),hash(JSON.stringify(t)),'export table '+line(t))
    exports++
  }

  async function adversary(t,budget,order) {
    await choose(t,budget)
    await click('#reset')
    let mask=0, answers=0
    for(let step=0;step<=order.length;step++) {
      const [pass,fail]=possible(t,mask,answers)
      const s=await page.evaluate(()=>({
        counts:['asked','possiblePass','possibleFail'].map(id=>document.getElementById(id).textContent),
        active:[...document.querySelectorAll('#challenge button[data-bit]:enabled')].map(el=>+el.dataset.bit).sort((a,b)=>a-b)
      }))
      const context='game table '+line(t)+' budget '+budget+' after '+step
      assert.deepEqual(s.counts.map(count),[step,pass,fail],context+' candidates')
      const stop=step>=budget||!pass||!fail
      const available=Array.from({length:2*t.n},(_,i)=>i).filter(i=>!(mask&(1<<i)))
      assert.deepEqual(s.active,stop?[]:available,context+' legal questions')
      challenges++
      if(stop) return
      const bit=order[step]
      assert.ok(available.includes(bit),context+' next bit')
      const coupled=t.kind==='C'||bit<2
      const second=!!(mask&(1<<(bit^1)))
      if(coupled && second===!!(bit%2)) answers|=1<<bit
      mask|=1<<bit
      await click('#challenge button[data-bit="'+bit+'"]')
    }
    assert.fail('Incomplete manual sequence')
  }

  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.equal(hash(await page.evaluate(()=>JSON.stringify(window.S13))),hash(JSON.stringify(results)))
  assert.equal((await page.textContent('#seal')).trim(),seal)
  for(const [id,value] of Object.entries({n:5,kind:'C',version:1,budget:5})) {
    assert.equal(await page.inputValue('#'+id),String(value),'default '+id)
  }
  const rows=await page.locator('#forecasts tr').evaluateAll(rows=>rows.map(row=>[...row.cells].map(c=>c.textContent)))
  assert.equal(rows.length,forecasts.length)
  for(const [i,f] of forecasts.entries()) {
    assert.deepEqual(rows[i].slice(-2).map(count),[f.expected,f.actual],f.id)
  }
  for(const t of tables) {
    await auditTable(t)
    if(!t.n || (t.version && t.n===5)) await download(t)
  }
  for(const b of [0,5,9]) {
    await choose(largest,b)
    const [x,y]=largest.budgets[b].pair
    await click('#pairPass')
    await player(largest,x,b)
    await click('#pairFail')
    await player(largest,y,b)
  }
  await slide('budget',10)
  for(const x of [1023,511,0,1]) {
    await select('world',x)
    const end=largest.paths[x].length
    await slide('tick',0)
    await player(largest,x,0)
    await click('#step')
    await player(largest,x,1)
    await click('#back')
    await player(largest,x,0)
    await click('#end')
    await player(largest,x,end)
  }
  const reverse=[9,8,7,6,5,4,3,2,1,0]
  for(const b of [0,5,9,10]) await adversary(largest,b,reverse)
  await adversary(largest,10,[0,3,4,7,8,5,9,2,1,6])
  for(const kind of ['U','P']) await adversary(table(5,kind),10,reverse)
  await adversary(table(5,'C',0),10,[])
  await adversary(table(0,'C'),0,[])
  await page.goto(file.href+'?line=28&b=9&x=511#tree')
  assert.equal(await page.inputValue('#budget'),'9')
  await player(largest,511,9)
  await click('#fork button[data-branch="1023"]')
  await player(largest,1023,10)
  await click('#back')
  await click('#fork button[data-branch="511"]')
  await player(largest,511,10)
  const leaves=await page.locator('#nodes button').evaluateAll(items=>items.map(i=>+i.dataset.leaf))
  assert.equal(leaves.length,63)
  for(const x of leaves) {
    await click('#nodes button[data-leaf="'+x+'"]')
    await player(largest,x,largest.paths[x].length)
  }
  for(let b=0;b<=10;b++) {
    await slide('buy',b)
    const values=await page.locator('#bars strong').allTextContents()
    const best=await page.evaluate(b=>window.COVERAGE.fixed[b],b)
    assert.deepEqual(values.map(count),[best,1024-largest.budgets[b].open])
  }
  await click('#map button[data-n="3"][data-b="5"]')
  assert.equal(await page.inputValue('#n'),'3')
  assert.equal(await page.inputValue('#budget'),'5')
  assert.equal(await page.textContent('#depth'),'6')

  const widths=[1440,1200,1024,920,768,640,490,390,350,320]
  for(const width of widths) {
    await page.setViewportSize({width,height:1020})
    await page.goto(file.href)
    const capture=shots && [1440,390].includes(width)
    const shot=(id,fullPage=false)=>page.screenshot({
      path:join(shots,id+'-'+width+'.png'),fullPage,animations:'disabled'
    })
    if(capture) {
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await shot('top')
      if(width===1440) await shot('full',true)
    }
    await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>{d.open=true}))
    for(const state of ['default','pair','game','empty','original']) {
      if(state==='pair') {
        await slide('budget',9)
        await click('#pairFail')
      }
      if(state==='game') {
        await click('#reset')
        await click('#challenge button[data-bit="9"]')
      }
      if(state==='empty') await choose(table(0,'C'),0)
      if(state==='original') await choose(table(5,'P',0),10)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const wide=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,aside,button,details,#challenge,#tree'
      )].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(wide,[],state+' at '+width+'px '+JSON.stringify(wide.slice(0,5)))
      if(capture && state==='pair') {
        await page.evaluate(()=>document.querySelector('#tree').scrollIntoView({block:'start',behavior:'instant'}))
        await shot('tree')
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline S13 page passed',widths.length,'widths,',budgets,'budget settings,',paths,
    'replay checks,',challenges,'adversary states,',exports,'exports and',forecasts.length,'forecasts.')
} finally {
  await browser.close()
}
