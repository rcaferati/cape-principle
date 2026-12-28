// Optional browser checks. A local Playwright installation and headless Chromium are enough.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_ENTRY?pathToFileURL(process.env.PLAYWRIGHT_ENTRY):'playwright')
const executablePath=[process.env.CHROME_PATH,chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-gpu','--disable-background-networking','--no-first-run']})
const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url))).panels
try {
  const errors=[]
  const page=await browser.newPage({offline:true,viewport:{width:1380,height:1280}})
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await page.goto(new URL('index.html',import.meta.url).href)
  page.setDefaultTimeout(3000)
  assert.deepEqual(errors,[])
  const text=sel=>page.locator(sel).innerText()
  assert.equal(await page.locator('#desks article').count(),3)
  if (process.env.DESK_PREVIEW) await page.screenshot({path:process.env.DESK_PREVIEW})
  assert.match(await text('#desks'),/Variation in iris color/)
  const weights=async()=>page.locator('#costBars output').allTextContents()
  assert.deepEqual(await weights(),['80','71','71'])
  await page.locator('#checkCost').press('End')
  assert.deepEqual(await weights(),['80','120','120'])
  for(const id of ['requestCost','writeCost','checkCost']) await page.locator('#'+id).press('Home')
  assert.deepEqual(await weights(),['0','0','0'])
  assert.match(await text('#balance'),/tie A/)
  await page.click('#resetWeights')
  assert.deepEqual(await weights(),['80','71','71'])
  await page.click('#reset')
  assert.match(await text('#counter'),/^0 \/ 8$/)
  await page.click('#next')
  assert.match(await text('#counter'),/^1 \/ 8$/)
  await page.click('#prev')
  await page.click('#play')
  await page.waitForFunction(()=>document.getElementById('counter').textContent==='1 / 8')
  await page.click('#play')
  assert.match(await text('#play'),/Play/)
  await page.click('#track button:last-child')
  await page.selectOption('#omit','B-P')
  await page.click('#carry')
  assert.match(await text('#insight'),/840 of 2,520/)
  assert.match(await text('[data-variant="B-P"] .status'),/Mixed/i)
  await page.click('#restore')
  assert.match(await text('[data-variant="B"] .status'),/Current/i)
  // The explanation must follow the selected switches, even when only C changes.
  for(const p of ['overlap','preview']){
    const {A,B}=data[p]
    await page.click('[data-panel="'+p+'"]')
    await page.check('#unguard')
    const insight=await text('#insight')
    assert.doesNotMatch(insight,/agree at every step|Each checks/)
    assert.ok(insight.includes('B checks '+B.checks/B.total+' replies'))
    assert.ok(insight.includes('C performs 0 checks'))
    assert.ok(insight.includes(A.correct.toLocaleString('en-US')+' of '+A.total.toLocaleString('en-US')))
    await page.selectOption('#omit',p==='overlap'?'B-P':'B-R')
    const both=await text('#insight')
    assert.match(both,/C performs 0 checks/)
    assert.match(both,/from [78] to 6/)
    assert.doesNotMatch(both,/agree at every step|Each checks/)
    await page.click('#restore')
    assert.match(await text('#insight'),/agree at every step/)
    assert.ok((await text('#insight')).includes('Each checks '+B.checks/B.total+' replies'))
  }
  await page.selectOption('#omit','B-P')
  assert.match(await text('#insight'),/2,520.*obsolete write|obsolete write.*2,520/)
  assert.match(await text('#insight'),/840 of 2,520/)
  const sizes=[320,360,390,430,540,734,736,768,900,915,916,950,1024,1091,1211,1280,1440]
  for(const [p,arms] of Object.entries(data)){
    await page.click('[data-panel="'+p+'"]')
    const total=arms.A.total
    for(const rank of [1,Math.ceil(total/2),total]){
      await page.fill('#rank',String(rank))
      await page.click('#address button')
      assert.equal(await page.inputValue('#rank'),String(rank))
    }
    await page.click('#shuffle')
    assert.notEqual(await page.inputValue('#rank'),String(total))
    const counts=await page.evaluate(h=>{
      const check=(a,b)=>{if(a!==b)throw Error('Mismatch '+a+' != '+b)}
      let count=0
      for(const o of [...document.getElementById('example').options].filter(o=>!o.disabled)){
        const pick=document.getElementById('example')
        pick.value=o.value
        pick.dispatchEvent(new Event('change'))
        for(const b of document.querySelectorAll('#track button')) {
          b.click()
          check(+document.getElementById('counter').textContent.split('/')[0],+b.dataset.step)
        }
      }
      for(const v of Object.keys(h)){
        const choice=document.querySelector('[data-vector="'+v+'"]')
        check(choice.innerText.replace(/\D/g,'').slice(v.length),String(h[v]))
        choice.click()
        const status=[...document.querySelectorAll('#desks article:first-child .field small')].map(k=>k.textContent==='new'?'2':'1').join('')
        check(status,v)
        count++
      }
      return count
    },arms.A.histogram)
    assert.equal(counts,Object.keys(arms.A.histogram).length)
    for(const [arm,r] of Object.entries(arms)){
      if(arm[0]==='B') await page.selectOption('#omit',arm)
      if(arm==='C-off') await page.check('#unguard')
      const i='ABC'.indexOf(arm[0])
      const observed=await page.locator('#chart .chartrow:not(.cap)').nth(i).locator('span').allTextContents()
      assert.deepEqual(observed.map(t=>Number(t.replaceAll(',',''))),[r.correct,r.mixed,r.stale,r.unsafe])
      const costs=await page.locator('#ledger tbody tr td:nth-child('+(i+2)+')').allTextContents()
      assert.deepEqual(costs.slice(0,5).map(Number),['requests','writes','staleWrites','checks','skipped'].map(k=>r[k]/r.total))
      if(arm.length>1)await page.click('#restore')
    }
    await page.click('[data-panel="'+p+'"]')
    for (const w of sizes){
      await page.setViewportSize({width:w,height:1010})
      const overflow=await page.evaluate(()=>[...document.querySelectorAll('body,main,article,.field,button,#track,.row,table,header')].filter(k=>k.scrollWidth>k.clientWidth+2 && k.clientWidth).map(k=>k.tagName+' '+k.id+' '+k.className+' '+k.scrollWidth+' > '+k.clientWidth))
      assert.deepEqual(overflow,[],p+' width '+w+': '+overflow)
      if(w===390 && p==='overlap' && process.env.DESK_MOBILE) await page.screenshot({path:process.env.DESK_MOBILE,fullPage:true})
    }
    console.log('Checked',p,counts,'vectors and',sizes.length,'widths.')
  }
  await page.locator('#n').press('End')
  assert.match(await text('#totals'),/1,024/)
  await page.locator('#n').press('Home')
  assert.match(await text('#totals'),/1 in 3/)
  assert.deepEqual(errors,[])
  console.log('Verified playback, legal-order navigation, guard controls, evidence, patterns, scaling and offline operation.')
} finally { await browser.close() }
