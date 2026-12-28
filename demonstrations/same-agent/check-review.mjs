import assert from 'node:assert/strict'
import {at} from './lock.mjs'

// Exercise the public controls, including page transitions and fresh reloads.
export async function checkReview(page,archive){
  const open=async url=>{
    await page.goto('about:blank')
    await page.goto(at(url).href)
  }
  const click=s=>page.locator(s).click()
  const text=s=>page.locator(s).textContent()
  const nav=view=>click('.links [data-page="'+view+'"]')
  const budget=b=>page.locator('#budget').evaluate((el,b)=>{
    el.value=b
    el.dispatchEvent(new Event('input'))
  },b)
  await open('index.html')
  await click('[data-pick="0"]')
  await click('#finish')
  assert.match(await text('#why'),/Prediction matched/)
  const predicted=page.url()
  await budget(13)
  assert.equal(await text('#question'),'No prediction')
  await click('#finish')
  assert.match(await text('#heading'),/Both copies delivered/)
  assert.doesNotMatch(await text('#why'),/Prediction/)
  assert.match(await text('#why'),/Hindsight/)
  await page.goto(predicted.replace('&b=8&','&b=13&'))
  await page.waitForFunction(()=>document.querySelector('#time').textContent==='Unit 8 / 13')
  assert.equal(await text('#question'),'No prediction')
  await open('index.html#job=M09&r=2&b=8&t=6')
  await click('[data-id="C1"][data-layout="1"]')
  const preview=await text('#inspector')
  assert.match(preview,/Grouped · Reader preview/)
  await nav('ledger')
  await budget(9)
  await nav('curves')
  await click('#more')
  await nav('evidence')
  await page.reload()
  await nav('index')
  assert.equal(await text('#time'),'Unit 6 / 10')
  assert.ok(await page.isVisible('#inspector'))
  assert.equal(await text('#inspector'),preview)
  await budget(13)
  await click('#finish')
  assert.match(await text('#inspector'),/Grouped · Read at unit 9/)
  await budget(2)
  assert.equal(await text('#time'),'Unit 2 / 2')
  assert.match(await text('#inspector'),/unseen by this copy/)
  await click('#evidence')
  assert.match(await text('#heading'),/Neither/)
  assert.match(await text('#why'),/First difference in evidence at unit 2.*B1.*D1.*distinct targets/)
  assert.ok(await page.isDisabled('#action'))
  assert.match(await text('#action'),/No action difference/)
  await budget(1)
  assert.ok(await page.isDisabled('#evidence'))
  await budget(6)
  await click('#action')
  assert.match(await text('#why'),/First difference in action at unit 6/)
  assert.match(await text('#heading'),/Only Interleaved/)
  await page.selectOption('#policy','2')
  assert.ok(!await page.isVisible('#inspector'))
  await budget(40)
  await click('#finish')
  assert.ok(await page.isDisabled('#action'))
  assert.match(await text('#why'),/No actions differed/)
  await open('ledger.html#filter=gained')
  assert.match(await text('#shuffleStudy'),/68 of 72 jobs.*156.*153.86/)
  await nav('curves')
  await click('#examples > div:first-child a')
  assert.equal(await page.inputValue('#job'),'M03')
  assert.equal(await page.inputValue('#round'),'3')
  await nav('ledger')
  assert.ok(await page.isVisible('.tile.kept[title^="M03 · round 4 "]'))
  await nav('curves')
  await budget(32)
  assert.equal(await text('#change'),'Grouped delivers 1 more than Interleaved')
  assert.deepEqual(await page.locator('#figures small').allTextContents(),
    ['528 / 864','529 / 864','534 / 864','552 / 864'])
  await page.selectOption('#compare','2')
  assert.equal(await text('#change'),'Shuffled delivers 6 more than Interleaved')
  await budget(0)
  assert.equal(await text('#change'),'Interleaved and Shuffled tie')
  console.log('Bound predictions, inspected cards, replay position, milestones, filters and pairwise leads passed.')
  await nav('evidence')
  for(const width of [320,390,768,1320]){
    await page.setViewportSize({width,height:930})
    assert.equal(await page.evaluate(checkEvidence,archive),8)
  }
  console.log('All eight archive views passed signed estimates, intervals, chart geometry and forecast checks at four widths.')
}

// Compare the rendered DOM to the independently checked extract. A text
// match on the magnitude alone would miss a changed sign or reversed interval.
function checkEvidence(records){
  const q=s=>document.querySelector(s),list=s=>Array.from(document.querySelectorAll(s))
  const set=(s,v)=>{q(s).value=v;q(s).dispatchEvent(new Event('change'))}
  const check=(ok,msg)=>{if(!ok)throw Error(msg+' at '+innerWidth+'px '+location.hash)}
  const sign=x=>(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(2)
  let n=0
  for(const [key,data] of Object.entries(records))for(const entry of data.observations||[data]){
    q('[data-study="'+key+'"]').click()
    if(key==='12D'){set('#archiveModel',entry.agent);set('#archiveCap',entry.cap)}
    n++
    check(q('.arc-big').textContent===sign(entry.delta)+' pp','Signed effect')
    check(q('#arcEffect p').textContent==='Paired 95% interval · '+entry.ci.map(sign).join(' to ')+' percentage points','Interval')
    const [lo,hi]=key==='10D'?[-5,20]:key==='12D'?[-10,25]:[-5,6]
    const axis=q('.arc-axis').getBoundingClientRect(),ci=q('.arc-axis i').getBoundingClientRect()
    const pos=x=>axis.left+axis.width*(x-lo)/(hi-lo)
    check(Math.abs(q('.arc-axis b').getBoundingClientRect().left-pos(0))<1,'Zero line')
    check(Math.abs(pos(entry.ci[0])-ci.left)<1&&Math.abs(pos(entry.ci[1])-ci.right)<1,'Interval ends')
    const point=ci.left+1+parseFloat(getComputedStyle(q('.arc-axis i'),'::after').left)
    check(Math.abs(point-pos(entry.delta))<2,'Estimate marker')
    const rates=key==='10D'?data.menus.map(m=>m.rate):key==='12D'?
      [entry.mixed,entry.aligned].map(v=>100*v/entry.pairs):[17,13].map(v=>100*v/480)
    const reach=key==='10D'?data.menus.map(m=>m.reachable/40320):key==='13E.2'?[288/480,432/480]:[]
    const tracks=list('.arc-track')
    check(tracks.length===rates.length,'Bar count')
    for(const [i,track] of tracks.entries()){
      const width=track.getBoundingClientRect().width
      check(track.parentElement.querySelector('span').textContent===rates[i].toFixed(2)+'%','Displayed rate')
      check(Math.abs(track.querySelector('i').getBoundingClientRect().width-width*rates[i]/100)<1,'Rate bar')
      const cap=track.querySelector('.arc-cap')
      check(reach.length?cap&&Math.abs(cap.getBoundingClientRect().width-width*reach[i])<1:!cap,'Reach bar')
    }
    const checks=list('.arc-check')
    check(checks.length===data.checks.length,'Forecast count')
    for(const [i,el] of checks.entries()){
      const c=data.checks[i]
      check(el.querySelector('b').textContent===c.id&&el.querySelector('p').textContent===c.claim,'Forecast')
      check(el.querySelector('strong').textContent===(c.held?'Held':'Missed'),'Forecast verdict')
      const limits=c.ci||(key==='10D'&&c.id==='P1'?data.ci:null)
      const value=(c.unit==='%'?c.value.toFixed(2):sign(c.value))+' '+c.unit
      check(el.querySelector('.arc-count').textContent===value+(limits?'95% ['+limits.map(sign).join(', ')+']':''),'Forecast value and interval')
    }
  }
  return n
}
