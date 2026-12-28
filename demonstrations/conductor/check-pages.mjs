// Optional local QA. Chrome runs muted and offline. Inspect the real buffers
// passed to its Web Audio sources, with no system output or microphone.
import {strict as assert} from 'node:assert'
import {readFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {renderBar} from './audio.mjs'
const {chromium}=await import(process.env.PLAYWRIGHT_ENTRY?pathToFileURL(process.env.PLAYWRIGHT_ENTRY):'playwright')
const executablePath=[process.env.CHROME_PATH,chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-gpu','--disable-background-networking','--no-first-run','--mute-audio']})
const record=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const sizes=[320,360,390,414,550,551,640,710,711,768,840,841,890,960,961,1024,1121,1280,1360,1512]
try {
  const page=await browser.newPage({offline:true,viewport:{width:1360,height:950}})
  const errors=[]
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  page.setDefaultTimeout(5500)
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.bars=[]
    AudioBufferSourceNode.prototype.start=function(...args) {
      const b=this.buffer
      window.bars.push({rate:b.sampleRate,channels:b.numberOfChannels,n:b.length,
        signal:[0,1].flatMap(ch=>Array.from(b.getChannelData(ch)).filter((_,j)=>j%293===0))})
      return start.apply(this,args)
    }
  })
  const goto=name=>page.goto(new URL(name,import.meta.url).href)
  const click=s=>page.locator(s).click()
  const txt=s=>page.locator(s).textContent()
  const value=s=>page.inputValue(s)
  const set=(s,v)=>page.selectOption(s,v)
  const at=(arm)=>click('[data-arm="'+arm+'"]')
  const result=()=>txt('#result .digits')
  const capture=async(name,fullPage=false)=>{
    if (!process.env.CONDUCTOR_PREVIEW) return
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await page.screenshot({path:process.env.CONDUCTOR_PREVIEW+name+'.png',fullPage})
  }
  async function layout(file) {
    await goto(file+'.html')
    assert.deepEqual(errors,[])
    assert.match(await txt('.notes'),/434,860 deliveries/)
    for(const width of sizes) {
      await page.setViewportSize({width,height:width===1280?800:970})
      const issues=await page.evaluate(()=>{
        const blocks=document.querySelectorAll('body,main,header,nav,.page,.sound,.bar,.staff,.duo,.line,.program,.runRow,.event,.analysis,.links,.switch,.notes,.story,.settings,button,.levers,.digits,.scrub,.master,.auditions')
        return [...blocks].filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+2)
          .map(n=>n.tagName+' '+n.id+' '+n.className+' '+n.scrollWidth+' > '+n.clientWidth)
      })
      assert.deepEqual(issues,[],file+' '+width+': '+issues.join(', '))
      if ([390,1280,1360].includes(width)) await capture(file+width,width!==1280)
    }
    assert.equal(await page.evaluate(()=>bars.length),0,'autoplay')
    await page.setViewportSize({width:1360,height:970})
  }
  let plays=0
  async function hear(sel,text,solo=-1) {
    const n=await page.evaluate(()=>bars.length)
    await click(sel)
    await page.waitForFunction(count=>bars.length===count+1,n)
    const actual=await page.evaluate(()=>bars.at(-1))
    assert.deepEqual([actual.rate,actual.channels,actual.n],[32000,2,80000])
    const reference=renderBar(text,solo).flatMap(ch=>Array.from(ch).filter((_,j)=>j%293===0))
    assert.equal(actual.signal.length,reference.length)
    assert.ok(reference.every((sample,j)=>Math.abs(actual.signal[j]-sample)<.00001),'Audio route '+sel+' '+text)
    plays++
  }
  // Sample the actual visible overlay while the Web Audio clock is at this
  // sixteenth. The green reference notation must survive every audition.
  async function flashes(step,expected) {
    const frame=await page.waitForFunction(n=>{
      if(document.querySelector('#ticks .lit')?.dataset.step!==String(n)) return false
      return [...document.querySelectorAll('.notes16 i.lit')].map(cell=>{
        const marker=getComputedStyle(cell,'::after')
        return [+cell.dataset.instrument,+cell.dataset.step,marker.backgroundColor,parseFloat(marker.height)>0]
      })
    },step)
    assert.deepEqual(await frame.jsonValue(),expected.map(t=>[t,step,'rgb(169, 45, 25)',true]))
  }
  await layout('index')
  assert.equal(await result(),'111111')
  assert.equal(await txt('#goalDigits'),'111012')
  const notation=()=>page.locator('#instruments i b').evaluateAll(marks=>
    marks.map(b=>[b.parentElement.dataset.instrument,b.parentElement.dataset.step]))
  const intended=await notation()
  await hear('[data-play=original]','000000')
  await flashes(3,[])
  await hear('[data-play=target]','111012')
  await flashes(3,[0,1,5])
  await hear('[data-play=output]','111111')
  await flashes(3,[0,1,3])
  await flashes(4,[1,5])
  assert.deepEqual(await notation(),intended)
  await page.keyboard.press('Escape')
  assert.ok(await page.isDisabled('#stop'))
  assert.equal(await page.locator('.lit').count(),0)
  for(let part=0;part<6;part++) {
    await hear('[data-part="'+part+'"]','111012',part)
    if(part===0) {await flashes(3,[0]);await flashes(4,[])}
  }
  await click('#stop')
  assert.deepEqual(await notation(),intended)
  await click('#replay')
  await page.waitForFunction(()=>document.getElementById('step').value==='2')
  assert.equal(await result(),'000002')
  await page.waitForFunction(()=>document.getElementById('step').value==='3')
  assert.equal(await result(),'111111')
  await click('#next')
  assert.equal(await result(),'111011')
  await click('#prev')
  await click('[data-goal=reliable]')
  assert.equal(await txt('#verdict'),'Over budget')
  assert.equal(await txt('#price em'),'5 ops')
  await click('#increase');await click('#increase')
  assert.equal(await txt('#verdict'),'Guaranteed')
  await click('#reset')
  for (const [k,d] of Object.entries({A:5,B:3,C:5,D:3})) {
    await at(k)
    assert.equal(await txt('#price em'),d+' ops')
  }
  await set('#fee','1')
  assert.equal(await txt('#price em'),'4 ops')
  await set('#policy','optional')
  assert.equal(await txt('#price em'),'3 ops')
  await click('[data-goal=reliable]')
  assert.equal(await txt('#price em'),'4 ops')
  await click('#reset')
  await set('#preset','000000')
  assert.equal(await result(),'000000')
  assert.match(await txt('#insight'),/prices match/)
  assert.ok(await page.isDisabled('#step'))
  for(let t=0;t<6;t++) for(let v=0;v<=3;v++){
    await click('[data-track="'+t+'"][data-variant="'+v+'"]')
    assert.equal((await txt('#goalDigits'))[t],String(v))
  }
  assert.equal(await result(),'333333')
  await set('#preset','000103')
  assert.equal(await result(),'000103')
  await set('#preset','222222')
  assert.match(await txt('#insight'),/prices match/)
  assert.equal(await txt('#position'),'1 / 1')
  assert.match(await txt('.story a'),/111012/)
  await click('.story a')
  assert.match(await txt('.runs .line'),/111012/)
  await click('nav [data-destination="index.html"]')
  assert.equal(await txt('#goalDigits'),'222222')
  await click('#reset')
  assert.match(await txt('#insight'),/in B\./)
  await click('#next')
  await click('.story a')
  assert.equal(await txt('#orderLabel'),'Delivery 05')
  await click('nav [data-destination="index.html"]')
  assert.equal(await txt('#position'),'5 / 6')
  await click('[data-goal=reliable]')
  await set('#fee','1')
  await set('#policy','optional')
  await click('#increase')
  await click('#increase')
  assert.equal(await txt('#position'),'5 / 120')
  assert.match(await txt('#insight'),/in B and D\./)
  await click('.story a')
  assert.equal(await txt('#orderLabel'),'Delivery 04')
  await click('nav [data-destination="index.html"]')
  assert.equal(await txt('#position'),'5 / 120')
  assert.equal(await value('#policy'),'optional')
  assert.equal(await value('#fee'),'1')
  assert.equal(await value('#budget'),'5')
  assert.equal(await txt('#verdict'),'Guaranteed')
  await layout('theatre')
  for(const k of ['B','D']) {
    await at(k)
    assert.equal(await txt('#exact em'),k==='B'?'2 of 6':'6 of 6')
    for(const [ix,text] of record.example[k].entries()) {
      await hear('[data-listen="'+ix+'"]',text)
      assert.equal(await txt('#trace .traceLine:last-child .digits'),text)
      await click('[data-inspect="'+ix+'"]')
      assert.ok(await page.isDisabled('#stop'))
    }
  }
  await at('B')
  await click('[data-inspect="3"]')
  await hear('[data-play=bassGoal]','111012',3)
  await hear('[data-play=bassResult]','111111',3)
  await hear('[data-play=stringsGoal]','111012',5)
  await hear('[data-play=stringsResult]','111111',5)
  await hear('[data-play=selected]','111111')
  await at('D')
  await click('.story a')
  assert.equal(await txt('#armTitle'),'B · Composer')
  assert.match(await txt('#finding'),/459/)
  assert.ok(await page.isEnabled('#nextGap'))
  await layout('agency')
  assert.equal(await txt('#reliable'),'1,155')
  await click('#ordered')
  assert.equal(await txt('#reliable'),'696')
  await capture('uncertain')
  await click('#nextGap')
  assert.equal(await txt('#tag'),'Order dependent')
  await hear('[data-play=target]',await value('#scoreInput'))
  await click('#ensemble')
  assert.equal(await txt('#reliable'),'693')
  await click('#ordered')
  assert.equal(await txt('#armTitle'),'C · Engineer')
  await click('[data-compare=D]')
  await click('[data-fee="1"][data-budget="3"]')
  assert.equal(await txt('#reliable'),'210')
  await click('#switchPolicy')
  assert.equal(await txt('#reliable'),'750')
  await page.fill('#scoreInput','111012')
  await click('#seek')
  await page.press('#plot','ArrowRight')
  assert.equal(await value('#scoreInput'),'111013')
  const box=await page.locator('#plot').boundingBox()
  await page.locator('#plot').click({position:{x:box.width*120/640,y:box.height*40/640}})
  assert.equal(await value('#scoreInput'),'001000')
  await click('#toStudio')
  assert.equal(await txt('#goalDigits'),'001000')
  assert.equal(await value('#fee'),'1')
  assert.equal(await value('#policy'),'optional')
  await click('nav [data-destination="agency.html"]')
  assert.equal(await value('#scoreInput'),'001000')
  const pointsChecked=await page.evaluate(observed=>{
    const el=id=>document.getElementById(id)
    const plot=el('plot'),ctx=plot.getContext('2d')
    const check=(flag,msg)=>{if(!flag)throw Error(msg)}
    // Rebuild the ring positions from ternary variation counts, separately
    // from the page layout. Decode colors for every target and configuration.
    const slots=[],used=[0,0,0,0]
    for(let id=0;id<4096;id++){
      const code=id.toString(4).padStart(6,'0')
      const h=code.replaceAll('0','').length,f=Math.max(...[1,2,3].map(v=>code.split(v).length-1))
      const r=code.slice(-3).replaceAll('0','').length
      const j=used[r]++%[1,9,27,27][r],angle=2*Math.PI*(j+(r===2?.5:0))/[1,9,27,27][r]
      const x=(id>>6)%8*80+40+[0,12,23,32][r]*Math.sin(angle)
      const y=(id>>9)*80+40-[0,12,23,32][r]*Math.cos(angle)
      slots.push({offset:4*(Math.floor(2*y)*1280+Math.floor(2*x)),h,spread:Math.min(h,7-f),robust:f===6?1:h})
    }
    let checked=0
    for(const policy of ['mandatory','optional']) for(let s=0;s<=3;s++){
      el('policy').value=policy;el('policy').dispatchEvent(new Event('change'))
      el('fee').value=s;el('fee').dispatchEvent(new Event('change'))
      for(let b=0;b<=6;b++) {
        el('budget').value=b;el('budget').dispatchEvent(new Event('input'))
        for(let a=0;a<4;a++){
          document.querySelectorAll('[data-compare]')[a].click()
          const pixels=ctx.getImageData(0,0,1280,1280).data
          const counts=[0,0,0]
          for(let id=1;id<4096;id++){
            const {h,spread,robust,offset}=slots[id]
            const p=[h,spread,h+s,spread+s][a],q=[h,robust,h+s,spread+s][a]
            const can=p<=b||(policy==='optional'&&[h,spread][a%2]<=b)
            const sure=q<=b||(policy==='optional'&&[h,robust][a%2]<=b)
            const group=sure?0:can?1:2
            check(pixels[offset]===[0,189,215][group],'Point '+id+' '+policy+' '+s+' '+b+' '+a)
            counts[group]++;checked++
          }
          check(counts[0]===observed[policy][s][b][a],'Recorded count')
          check(counts[0]===Number(el('reliable').textContent.replaceAll(',','')),'Displayed count')
          check([...document.querySelectorAll('.leg span:last-child')].every((v,j)=>Number(v.textContent.replaceAll(',',''))===counts[j]),'Legend')
          const [A,B,C,D]=observed[policy][s][b]
          check(Number(el('delta').textContent.split(' ')[0].replaceAll(',',''))===D-B-C+A,'Interaction')
          check(Number(document.querySelector('#heat [aria-pressed=true]').textContent)===D-B,'Fee grid')
        }
      }
    }
    return checked
  },record.fees)
  assert.equal(pointsChecked,4095*224)

  // Regression at 320px. Two adjacent dots in cluster 10 have different
  // classifications. A rounded click used to select 022022 for both.
  await page.setViewportSize({width:320,height:1100})
  for (const k of ['B','D']) {
    await goto('agency.html?arm='+k)
    await page.locator('#plot').evaluate(el=>el.scrollIntoView({block:'center'}))
    const rect=await page.locator('#plot').boundingBox()
    for(const [slot,digits,tag] of [[5,'022023','Over budget'],[4,'022022',k==='B'?'Order dependent':'Reliable']]) {
      const angle=2*Math.PI*(slot+.5)/27
      const x=rect.x+(200+23*Math.sin(angle))*rect.width/640
      const y=rect.y+(120-23*Math.cos(angle))*rect.height/640
      await page.mouse.click(x,y)
      assert.equal(await value('#scoreInput'),digits)
      assert.equal(await txt('#tag'),tag)
    }
  }
  await page.setViewportSize({width:1360,height:970})
  await goto('agency.html')
  await page.fill('#scoreInput','333333')
  assert.match(await txt('#selection'),/guarantee costs 1 op\./)
  await hear('[data-play=inspect]','333333')
  await page.fill('#scoreInput','333')
  assert.ok(await page.isDisabled('#stop'))
  assert.ok(await page.isDisabled('[data-play=inspect]'))
  assert.ok(await page.isDisabled('[data-play=target]'))
  assert.equal(await page.getAttribute('#toStudio','href'),null)
  assert.equal(await page.getAttribute('nav [data-destination="index.html"]','href'),null)
  await page.fill('#scoreInput','333334')
  await click('#increase')
  assert.equal(await value('#scoreInput'),'333334')
  assert.equal(await page.getAttribute('#toStudio','href'),null)
  await page.press('#scoreInput','Escape')
  assert.equal(await value('#scoreInput'),'333333')
  await page.fill('#scoreInput','000103')
  await hear('[data-play=target]','000103')
  await click('#toStudio')
  assert.equal(await txt('#goalDigits'),'000103')
  await set('#preset','000000')
  await click('nav [data-destination="agency.html"]')
  assert.equal(await value('#scoreInput'),'000000')
  assert.match(await txt('#tag'),/excluded/)
  assert.equal(await txt('#reliable'),'3,465')
  await click('#toStudio')
  assert.equal(await txt('#goalDigits'),'000000')
  await goto('agency.html?arm=D&policy=optional&fee=1&budget=4&target=111012')
  assert.equal(await txt('#tag'),'Reliable')
  await click('#toStudio')
  assert.equal(await txt('#verdict'),'Guaranteed')
  assert.equal(await result(),'111012')
  assert.equal(await txt('#price em'),'4 ops')
  await click('nav [data-destination="agency.html"]')
  await click('#decrease')
  assert.equal(await txt('#tag'),'Order dependent')
  await click('nav [data-destination="theatre.html"]')
  await click('nav [data-destination="agency.html"]')
  assert.equal(await txt('#tag'),'Order dependent')
  assert.equal(await value('#policy'),'optional')
  await click('#toStudio')
  assert.equal(await txt('#verdict'),'Order dependent')
  assert.equal(await txt('#price em'),'3 ops')
  assert.deepEqual(errors,[])
  console.log('Conductor verified offline at',sizes.length,'widths per page,',plays,'Web Audio buffers and',pointsChecked,'plotted alternatives.')
} finally {await browser.close()}
