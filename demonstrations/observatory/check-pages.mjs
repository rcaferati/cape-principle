// Optional local browser QA. No server, network, persistent profile or pointer.
import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import {existsSync} from 'node:fs'
import {read,at} from './lock.mjs'
const {chromium}=await import(process.env.PLAYWRIGHT_ENTRY?pathToFileURL(process.env.PLAYWRIGHT_ENTRY).href:'playwright')
const executablePath=[process.env.CHROME_PATH,chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(x=>x&&existsSync(x))
const record=JSON.parse(read('results.json'))
const b=await chromium.launch({headless:true,executablePath,args:['--disable-gpu','--disable-background-networking','--no-first-run','--mute-audio']})
try {
  const page=await b.newPage({offline:true,viewport:{width:1320,height:940}})
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('request',r=>{if(!r.url().startsWith('file:'))failures.push(r.url())})
  page.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text())})
  page.setDefaultTimeout(8000)
  const visit=f=>page.goto(at(f+'.html').href)
  const click=s=>page.locator(s).click()
  const text=s=>page.locator(s).textContent()
  const select=(s,v)=>page.selectOption(s,String(v))
  const shot=async f=>{
    if(!process.env.OBS_PREVIEW)return
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
    await page.screenshot({path:process.env.OBS_PREVIEW+f+'.png',fullPage:true})
  }
  const layout=async (f,widths=[320,360,390,414,485,486,600,740,741,768,890,891,960,1024,1140,1320])=>{
    for(const w of widths){
      await page.setViewportSize({width:w,height:900})
      const bad=await page.evaluate(()=>{
        const checks=['html','.wrap','.scope','.target','.tabs','.controls','.settings','.scrub','.analysis','.game','.chartrow','.stats','.fields','.dash','.trail','#extra','#cross','.scanplot','#panels','.legend','.routes','footer','#review','#original','#informed']
        return [...document.querySelectorAll(checks.join(','))].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className||el.tagName,el.scrollWidth,el.clientWidth])
      })
      if(bad.length)failures.push([f,w,bad])
      if(w===390)await shot(f+'-phone')
    }
  }
  const assertPlates=async()=>{
    const ok=await page.evaluate(()=>[...document.querySelectorAll('canvas')].every(c=>{
      if(c.width<=0||c.height<=0)return false
      const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      let lo=255,hi=0
      for(let i=2;i<d.length;i+=32){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i])}
      return hi-lo>28
    }))
    assert.ok(ok,'Expected the field renderer to produce signal')
  }
  await visit('index')
  await layout('night')
  await assertPlates()
  assert.match(await text('.legend'),/Four telescopes, one sky/)
  assert.match(await text('.explain'),/A and B commit.*before the survey\. C and D choose after it/)
  const counts=()=>page.locator('.scope strong').evaluateAll(nodes=>nodes.map(e=>parseInt(e.innerText)))
  assert.deepEqual(await counts(),[2,2,2,4])
  await click('#play')
  await page.waitForFunction(()=>Number(document.querySelector('#time').value)>=1)
  await page.keyboard.press('Escape')
  assert.match(await text('#play'),/Resume/)
  await click('#reset')
  assert.deepEqual(await counts(),[0,0,0,0])
  for(let i=0;i<4;i++)await click('#next')
  assert.deepEqual(await counts(),[2,2,2,2])
  await click('#prev')
  await page.locator('#time').press('End')
  const agents=Object.keys(record.grid.paired.none[4].agents)
  for(const a of agents){
    await select('#worker',a)
    const totals=[0,0,0,0]
    for(let i=0;i<6;i++){
      await select('#pair',i)
      const row=await counts()
      row.forEach((n,j)=>totals[j]+=n)
    }
    assert.deepEqual(totals,['none','none','none','ids'].map(r=>record.grid.paired[r][4].agents[a].sum))
  }
  // Lookahead breaks a two-tick tie by visiting the less exposed field.
  // A blind Cycle visits all four. Check every prefix, including wasted ticks.
  const frames=await page.evaluate(()=>{
    const q=s=>document.querySelector(s)
    let checked=0
    for(const worker of q('#worker').options)for(const pair of q('#pair').options){
      q('#worker').value=worker.value
      q('#pair').value=pair.value
      q('#pair').dispatchEvent(new Event('change'))
      const faint=pair.textContent.split(' + ')
      for(let i=0;i<=8;i++){
        q('#time').value=i
        q('#time').dispatchEvent(new Event('input'))
        for(const arm of 'ABCD'){
          const [u,v]=arm==='D'?faint:['A','B']
          const extra=worker.value==='cycle'&&arm!=='D'?'ABCD':
            ['cycle','lookahead'].includes(worker.value)?u+v+u+v:u+u+v+v
          const path=('ABCD'+extra).slice(0,i)
          const scope=q('#arm'+arm)
          const trail=[...scope.querySelectorAll('.steps .taken')].map(e=>e.textContent).join('')
          let resolved=0,waste=0
          for(const f of 'ABCD'){
            const received=path.split(f).length-1,need=faint.includes(f)?3:1
            if(received>=need)resolved++
            waste+=Math.max(0,received-need)
          }
          if(trail!==path||parseInt(scope.querySelector('strong').textContent)!==resolved||
            scope.querySelector('.waste').textContent!==waste+' redundant')
            throw Error([worker.value,pair.textContent,i,arm,trail,path])
          checked++
        }
      }
    }
    return checked
  })
  assert.equal(frames,1080)
  await page.locator('.routes a').nth(1).click()
  assert.ok(page.url().endsWith('allocation.html'))
  await layout('allocation')
  await assertPlates()
  const fill=async counts=>{
    for(const [i,n] of counts.entries()) for(let j=0;j<n;j++)await page.locator('.plus').nth(i).click()
  }
  const marks=()=>page.locator('#review dd').allTextContents()
  for(const timing of ['early','late']) for(const binding of ['open','lock']){
    await select('#timing',timing)
    await select('#binding',binding)
    await click('#commit')
    assert.equal(await page.isDisabled('#commit'),true)
    const visible=timing==='early'&&binding==='open'
    const facts=await page.locator('.fact').allTextContents()
    if(visible)assert.equal(facts.filter(f=>f==='Complete').length,2)
    else assert.ok(facts.every(f=>f==='Need unknown'))
    await click('.target:first-child .plus')
    await click('.target:first-child .minus')
    await fill(visible?facts.map(f=>f==='Complete'?0:2):[1,1,1,1])
    await click('#commit')
    if(binding==='lock'){
      assert.equal(await page.locator('.plus:disabled').count(),4)
      assert.ok((await text('#phase')).includes('Committed'))
      await click('#commit')
    }
    assert.deepEqual(await marks(),visible?['4','4','0']:['2','3','1'])
    await click('#commit')
  }
  await select('#timing','early')
  await select('#binding','open')
  await select('#family','mixed')
  await select('#length',6)
  await select('#level','count')
  await click('#commit')
  assert.equal((await page.locator('.fact').allTextContents()).filter(x=>x==='Need unknown').length,4)
  await fill([2,0,0,0])
  await click('#commit')
  assert.deepEqual(await marks(),['1.25','1.25','0'])
  await click('#back')
  await click('#back')
  await select('#length',8)
  await select('#level','history')
  await select('#fee',4)
  await click('#commit')
  assert.ok((await text('#notice')).includes('Survey log'))
  await click('#commit')
  assert.deepEqual(await marks(),['1','1','0'])
  await layout('dawn',[320,390,742,1320])
  await click('#commit')
  await select('#level','none')
  await select('#length',4)
  for(const timing of ['early','late'])for(const binding of ['open','lock']){
    await select('#timing',timing)
    await select('#binding',binding)
    assert.ok(await page.isDisabled('#fee'))
    assert.equal(await page.inputValue('#fee'),'0')
    await click('#commit')
    if(binding==='lock')await click('#commit')
    assert.match(await text('#notice'),/No survey report was requested/)
    assert.deepEqual(await page.locator('.fact').allTextContents(),Array(4).fill('Need unknown'))
    await click('#commit')
    assert.deepEqual(await marks(),['1','1','0'])
    await click('#commit')
  }
  // Reproduce the review case with a fixed draw on the first attempt only.
  await select('#level','ids')
  await select('#length',16)
  await page.evaluate(()=>{
    const random=Math.random
    try{Math.random=()=>5.5/24;document.querySelector('#commit').click()}
    finally{Math.random=random}
  })
  const finishLocked=async plan=>{
    await fill(plan)
    await click('#commit')
    await click('#commit')
  }
  await finishLocked([6,4,2,0])
  assert.match(await text('#review'),/1 · 7 · 5 · 3/)
  assert.deepEqual(await marks(),['2.5','2.5','0'])
  for(const [plan,scores] of [[[6,4,2,0],['1','4','3']],[[0,6,4,2],['4','4','0']]]){
    await click('#back')
    assert.match(await text('#prior'),/Informed practice/)
    assert.deepEqual(await page.locator('.fact').allTextContents(),['1 exposure needed','7 exposures needed','5 exposures needed','3 exposures needed'])
    await finishLocked(plan)
    assert.deepEqual(await page.locator('#informed dd').allTextContents(),scores)
    assert.deepEqual(await page.locator('#original dd').allTextContents(),['2.5','2.5','0'])
    assert.match(await text('#original'),/First-attempt benchmark · 24 possible skies/)
  }
  await layout('practice')
  await click('#commit')
  await click('#commit')
  assert.deepEqual(await page.locator('.fact').allTextContents(),Array(4).fill('Need unknown'))
  assert.equal(await text('#review'),'')
  assert.doesNotMatch(await text('#prior'),/practice/i)
  await visit('intelligence')
  const bars=()=>page.locator('.chartrow strong').allTextContents()
  const panel=v=>click('[data-tab="'+v+'"]')
  const value=n=>click('[data-k="'+n+'"]')
  await layout('price')
  for(let i=0;i<=4;i++){
    await value(i)
    assert.equal(+(await bars())[2],record.observed.price.mandatoryMean[i])
    assert.equal(+(await bars())[3],record.observed.price.optionalMean[i])
    assert.equal(await page.locator('.chartrow small').last().textContent(),'worst night · '+[4,3,3,2,2][i])
    assert.match(await text('#account'),i<=2?/Buy the report/:/Decline the report/)
  }
  await panel('B')
  assert.deepEqual(await bars(),['1.25','1.25','1.33','2','2'])
  await select('#distribution','paired')
  assert.deepEqual(await bars(),['2.5','2.5','3','3','3'])
  await panel('C')
  await layout('analysis',[320,390,740,768,1320])
  await shot('analysis')
  assert.equal(await page.locator('.scanplot b').nth(4).innerText(),'1.67')
  await click('[data-time="3"]')
  assert.equal(await page.inputValue('#budget'),'3')
  for(const cap of [2,1,0]){
    await select('#cap',cap)
    for(let i=0;i<=12;i++){
      await value(i)
      const row=record.diagnosis[i], expected=[...row.forced,row.optional[cap]].map(v=>v?String(+(v[0]/24).toFixed(2)):'—')
      assert.deepEqual(await bars(),expected)
    }
    assert.match(await text('#finding'),[/no scans allowed/,/11 exposures/,/10 exposures/][cap])
  }
  await panel('D')
  await layout('agents')
  await select('#evidence','none')
  for(const arm of 'ABCD'){
    await select('#arch',arm)
    assert.match(await text('#labtag'),/No report/)
    assert.match(await text('#finding'),/No survey report is available/)
    assert.match(await text('#compareText'),/All four use the same evidence/)
  }
  await select('#evidence','ids')
  await select('#arch','B')
  assert.deepEqual(await bars(),['2','3','3','3','3'])
  await select('#arch','D')
  await select('#policy','greedy')
  await select('#distribution','mixed')
  await select('#evidence','exact')
  await value(6)
  assert.deepEqual(await bars(),['2','2.33','3','2','3'])
  assert.equal(await page.locator('#cross td').count(),20)
  const cell='[data-worker="cycle"][data-arch="A"]'
  await click(cell)
  assert.equal(await page.inputValue('#arch'),'A')
  for(const lens of ['gap','waste','floor','mean']){
    await select('#measure',lens)
    const current=record.grid.mixed.none[6].agents
    const value={gap:(current.optimal.sum-current.cycle.sum)/24,waste:current.cycle.waste/24,
      floor:current.cycle.hist.findIndex(Number),mean:current.cycle.sum/24}[lens]
    assert.equal(+(await text(cell)),+value.toFixed(2))
  }
  await shot('matrix')
  const cells=await page.evaluate(grid=>{
    function set(id,v){
      const e=document.getElementById(id)
      e.value=v
      e.dispatchEvent(new Event(id==='budget'?'input':'change'))
    }
    let checked=0
    for(const [family,n] of [['paired',6],['mixed',24]]){
      set('distribution',family)
      for(const evidence of Object.keys(grid[family])){
        set('evidence',evidence)
        for(let i=0;i<=12;i++){
          set('budget',i)
          for(const lens of ['mean','waste','floor','gap']){
            set('measure',lens)
            for(const button of document.querySelectorAll('#cross td button')){
              const {worker,arch}=button.dataset
              const row=grid[family][arch==='D'?evidence:'none'][i].agents
              const m=row[worker]
              const value={mean:m.sum/n,waste:m.waste/n,floor:m.hist.findIndex(Boolean),gap:(row.optimal.sum-m.sum)/n}[lens]
              if(button.textContent!==String(+value.toFixed(2)))throw Error([family,evidence,i,lens,worker,arch])
              checked++
            }
          }
        }
      }
    }
    return checked
  },record.grid)
  assert.equal(cells,10400)
  await click('summary')
  assert.match(await text('.miss'),/each unfinished field/)
  assert.match(await text('.miss'),/best mean is three of four/)
  await click('#see')
  assert.deepEqual(await bars(),['3','3','3','3'])
  assert.equal(await page.inputValue('#budget'),'12')
  assert.deepEqual(failures,[])
  console.log('Offline browser checks passed. Layouts, 1,080 telescope frames, four allocation modes, informed repeats, fresh draws, fees, 39 scan settings, 10,400 matrix cells and forecast miss.')
}finally{await b.close()}
