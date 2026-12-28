// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
// Offline UI audit against the independently verified archive.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const hash = data => createHash('sha256').update(data).digest('hex')
const results = JSON.parse(read('results.json'))
const lines = read('cases.txt').trimEnd().split('\n')
const traces = read('traces/js.txt').trimEnd().split('\n')
const byLine = new Map(lines.map((line,i) => [line,i]))
const worlds = results.worlds
const get = (n,kind,x) => worlds.find(w => w.n===n && w.kind===kind && w.x===x)
const index = (w,gap) => byLine.get([w.n,w.kind,w.x,gap,0].join(' '))
assert.equal(lines.length, byLine.size)
assert.equal(lines.length, worlds.reduce((n,w) => n + 2*(w.n+1),0))
assert.equal(lines.length,traces.length)
assert.equal(results.seal,read('freeze.lock').trim())
assert.equal(results.seal,hash(read('freeze.sha256')))
for (const lang of ['ts','kk']) assert.equal(hash(read('traces/'+lang+'.txt')),hash(read('traces/js.txt')))
const file = process.argv[2] ? pathToFileURL(resolve(process.argv[2])) : new URL('index.html',import.meta.url)
const shots = process.env.S12_SHOTS
if (shots) mkdirSync(shots,{recursive:true})
const executablePath = process.env.CHROME_PATH
const browser = await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})
try {
  const page = await browser.newPage({offline:true,acceptDownloads:true})
  page.setDefaultTimeout(8000)
  const errors = []
  const issue = text => errors.push(String(text).slice(0,280))
  page.on('pageerror',err=>issue(err.message))
  page.on('console',m=>{if (m.type()==='error') issue(m.text())})
  page.on('request',r=>{if (!/^(file|blob|data):/.test(r.url())) issue(r.url())})
  page.on('requestfailed',r=>issue('Failed '+r.url()))
  // Drive only this isolated page. Never send pointer or keyboard events to the host.
  const click = selector => page.locator(selector).evaluate(el=>el.click())
  const ask = bit => click('#questions button[data-bit="'+bit+'"]')
  const slide = (id,value) => page.locator('#'+id).evaluate((el,v)=>{
    el.value=String(v)
    el.dispatchEvent(new Event('input',{bubbles:true}))
    el.dispatchEvent(new Event('change',{bubbles:true}))
  },value)
  async function select(id,value) {
    if (await page.inputValue('#'+id)!==String(value)) {
      assert.deepEqual(await page.selectOption('#'+id,String(value)),[String(value)],id)
    }
  }
  let states=0, downloads=0, reviews=0
  async function replay(w,gap,download=false) {
    const i=index(w,gap)
    assert.ok(Number.isInteger(i),'original line')
    const context='line '+(i+1)+' '+lines[i]
    const s=await page.evaluate(()=>{
      const el=id=>document.getElementById(id)
      return {
        fields:['n','kind','world','gap'].map(id=>el(id).value),
        proof:Number(el('proofSize').textContent.trim()),
        slots:Array.from(el('trace').querySelectorAll('button[data-slot]'),b=>Number(b.dataset.slot)),
        tokens:[0,1].map(k=>Array.from(el('trace').querySelectorAll('button'),b=>b.querySelectorAll('[data-token]')[k].dataset.token).join(' ')),
        schedules:[...el('schedule').querySelectorAll('strong')].map(node=>node.textContent),
        firstDisabled:el('first').disabled,
        ticks:[el('tick').min,el('tick').max],
        budget:[el('budget').min,el('budget').max],
        gaps:Array.from(el('gap').options,o=>Number(o.value)).sort(),
        hidden:el('solution').hidden
      }
    })
    assert.deepEqual(s.fields,[w.n,w.kind,w.x,gap].map(String),context)
    assert.equal(s.hidden,false,context+' hidden')
    assert.equal(s.proof,w.proposed.size,context+' proof')
    assert.deepEqual(s.slots,[1,2,3,4,5,6],context+' slots')
    assert.deepEqual(s.tokens,[traces[i],traces[i+1]],context+' recorded actions and revisions')
    assert.deepEqual(s.schedules,w.proposed.stale.map((v,j)=>v||w.proposed.missed[j]||w.proposed.final[j]!==1?'Fail':'Pass'),context+' schedules')
    assert.deepEqual(s.ticks,['0','6'],context+' ticks')
    assert.deepEqual(s.budget,['0',String(2*w.n)],context+' budget')
    assert.deepEqual(s.gaps,Array.from({length:w.n+1},(_,g)=>g),context+' schedules')
    assert.equal(s.firstDisabled,w.proposed.first[gap]===-1,context+' first violation')
    if (download) {
      const [d]=await Promise.all([page.waitForEvent('download'),click('#export')])
      const saved=JSON.parse(readFileSync(await d.path(),'utf8'))
      assert.deepEqual(saved,{line:i+1,world:w,gap,original:traces[i],proposed:traces[i+1],seal:results.seal},context+' export')
      downloads++
    }
    states++
  }

  // Derive candidate worlds exclusively from the known bit answers.
  async function review(w,mask) {
    const choices=worlds.filter(y=>y.n===w.n && y.kind===w.kind && !((y.x^w.x)&mask))
    const passing=choices.filter(y=>y.proposed.pass).length
    const spent=mask.toString(2).split('1').length-1
    const expected=[passing,choices.length-passing,spent]
    const s=await page.evaluate(()=>{
      const el=id=>document.getElementById(id)
      return {
        counts:['yes','no','spent'].map(id=>Number(el(id).textContent.trim().replaceAll(',',''))),
        budget:Number(el('budget').value),
        buttons:Array.from(el('questions').querySelectorAll('button[data-bit]'),b=>[Number(b.dataset.bit),b.disabled]),
        witness:el('witness').value
      }
    })
    const context=[w.n,w.kind,w.x,'queries',mask].join(' ')
    assert.deepEqual(s.counts,expected,context+' possible verdicts')
    assert.ok(s.budget>=spent,context+' overspent')
    assert.deepEqual(s.buttons.map(([bit])=>bit).sort((a,b)=>a-b),Array.from({length:2*w.n},(_,b)=>b),context+' bits')
    for(const [bit,disabled] of s.buttons) {
      if ((mask&(1<<bit)) || spent===s.budget) assert.ok(disabled,context+' repeated or excess query '+bit)
    }
    const opposite=choices.filter(y=>y.proposed.pass!==w.proposed.pass)
    if (opposite.length) {
      assert.ok(/^\d+$/.test(s.witness) && opposite.some(y=>y.x===Number(s.witness)),context+' inconsistent witness')
    }
    reviews++
    return Number(s.witness)
  }

  await page.goto(file.href)
  assert.deepEqual(errors,[])
  assert.equal(hash(await page.evaluate(()=>JSON.stringify(window.S12))),hash(JSON.stringify({...results,traces})))
  assert.equal((await page.textContent('#seal')).trim(),results.seal)
  const forecasts=await page.locator('#forecasts tr').evaluateAll(rows=>
    rows.map(row=>[...row.cells].map(c=>c.textContent.trim().replaceAll(',','').replaceAll('−','-'))))
  assert.equal(forecasts.length,23)
  assert.equal(forecasts.length,results.forecasts.length)
  for (const [i,f] of results.forecasts.entries()) {
    const numbers=forecasts[i].filter(s=>/^[+-]?\d+$/.test(s)).map(Number)
    assert.deepEqual(numbers.slice(-2),[f.expected,f.actual],f.id)
  }

  const safe=get(5,'C',1023), late=get(5,'C',256), own=get(5,'P',1023)
  await replay(safe,5,true)
  assert.equal(await page.inputValue('#budget'),'4')
  await review(safe,0)
  // Exhaust four guard queries, then compare with the opposite verdict.
  let mask=0, witness
  for (const bit of [1,3,5,7]) {
    await ask(bit)
    mask |= 1<<bit
    witness=await review(safe,mask)
  }
  await ask(9)
  await review(safe,mask)
  await click('#switch')
  assert.equal(await page.inputValue('#world'),String(witness))
  assert.equal(witness,511)
  await replay(get(5,'C',511),5)
  await review(get(5,'C',511),mask)
  await click('#schedule button[data-gap="4"]')
  await replay(get(5,'C',511),4)
  await click('#safe')
  await click('#four')
  await review(safe,170)
  await slide('budget',5)
  await ask(9)
  await review(safe,682)
  await slide('budget',4)
  await review(safe,170)
  await click('#clear')
  await slide('budget',0)
  await review(safe,0)
  await slide('budget',10)
  await ask(0)
  await review(safe,1)
  await click('#clear')
  await review(safe,0)
  for(const [id,w] of [['late',late],['private',own],['safe',safe]]) {
    await click('#'+id)
    await replay(w,5,id!=='safe')
    await click('#hint')
    await review(w,w.proposed.masks[0])
    await click('#clear')
    await review(w,0)
  }
  await click('#late')
  await slide('tick',0)
  assert.equal(await page.inputValue('#tick'),'0')
  await click('#first')
  assert.equal(await page.inputValue('#tick'),String(late.proposed.first[5]))
  await click('#trace button[data-slot="3"]')
  assert.equal(await page.inputValue('#tick'),'3')
  await select('gap',0)
  await replay(late,0,true)

  // Public practice controls may expose only the results of the queries made.
  await click('#safe')
  await slide('budget',4)
  await click('#blind')
  assert.equal(await page.locator('#solution').evaluate(el=>el.hidden),true)
  for (const id of ['world','gap','hint','proofSize','witness','trace','export']) {
    assert.equal(await page.locator('#'+id).isVisible(),false,'blind leak '+id)
  }
  assert.ok(await page.locator('#reveal').isVisible())
  await ask(0)
  await ask(1)
  const blindCounts=await page.evaluate(()=>['yes','no','spent'].map(id=>Number(document.getElementById(id).textContent.trim().replaceAll(',',''))))
  await click('#reveal')
  assert.ok(await page.locator('#solution').isVisible())
  const practice=get(5,'C',Number(await page.inputValue('#world')))
  const remaining=worlds.filter(w=>w.n===5 && w.kind==='C' && !((w.x^practice.x)&3))
  const yes=remaining.filter(w=>w.proposed.pass).length
  assert.deepEqual(blindCounts,[yes,remaining.length-yes,2],'masked counts')
  await review(practice,3)

  // Check every public structure with all legal owner positions for one world.
  for (let n=0;n<=5;n++) {
    await select('n',n)
    const kinds=n<=1?['C']:['U','P','C']
    for(const kind of kinds) {
      await select('kind',kind)
      const x=n?4**n-3:0
      await select('world',x)
      const w=get(n,kind,x)
      for(let g=0;g<=n;g++) {
        await select('gap',g)
        await replay(w,g)
      }
      if(n) {
        await click('#hint')
        await review(w,w.proposed.masks[0])
      }
    }
  }
  await click('#quietP')
  await replay(get(5,'P',682),5)
  await click('#quiet')
  await replay(get(5,'C',682),5)
  await select('proofChoice',get(5,'C',682).proposed.masks.at(-1))
  await click('#hint')
  await review(get(5,'C',682),get(5,'C',682).proposed.masks.at(-1))
  for(const source of ['quietC','quietP']) {
    await click('#'+source)
    await click('#hint')
    const w=get(5,source.at(-1),682)
    await review(w,w.proposed.masks[0])
  }
  for(const button of await page.locator('#growth button').all()) {
    const [key,x,text]=await button.evaluate(el=>[el.dataset.key,Number(el.dataset.x),Number(el.textContent)])
    const w=get(+key[0],key[1],x)
    assert.equal(text,w.proposed.size)
    await button.evaluate(el=>el.click())
    await replay(w,w.n)
  }
  for (const line of [1,2,index(late,5)+1,index(late,5)+2,lines.length]) {
    await page.goto(file.href+'?line='+line+'#replay')
    const [n,kind,x,g]=lines[line-1].split(' ')
    await replay(get(+n,kind,+x),+g,line===1 || line===lines.length)
  }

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
    for(const id of ['default','late','hint','private','blind','reveal']) {
      if(id!=='default') await click('#'+id)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const wide=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        'main,nav,header,section,footer,aside,button,details,#solution,#trace,#questions'
      )].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]))
      assert.deepEqual(wide,[],id+' at '+width+'px '+JSON.stringify(wide.slice(0,5)))
      if(capture && id==='late') {
        await page.evaluate(()=>document.querySelector('#solution').scrollIntoView({block:'start',behavior:'instant'}))
        await shot('reveal')
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Offline S12 page passed',widths.length,'widths,',traces.length,'archived histories,',
    states,'replay checks,',reviews,'evidence checks,',downloads,'downloads and',forecasts.length,'forecast rows.')
} finally {
  await browser.close()
}
