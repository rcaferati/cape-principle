// Optional QA using an isolated offline browser. The demonstration itself has no dependencies.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_ENTRY?pathToFileURL(process.env.PLAYWRIGHT_ENTRY):'playwright')
const executablePath=[process.env.CHROME_PATH,chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-gpu','--disable-background-networking','--no-first-run']})
const curves=JSON.parse(readFileSync(new URL('results.json',import.meta.url))).curves
const widths=[320,360,375,390,414,480,531,640,740,741,790,891,925,1024,1081,1200,1280,1380,1512]
try {
  const errors=[]
  const page=await browser.newPage({offline:true,viewport:{width:1380,height:960}})
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  const go=name=>page.goto(new URL(name,import.meta.url).href)
  const click=sel=>page.locator(sel).click()
  const txt=sel=>page.locator(sel).textContent()
  const brief=k=>click('[data-brief="'+k+'"]')
  const prices=()=>page.locator('.cost b').evaluateAll(nodes=>nodes.map(n=>+n.textContent))
  const readMasks=()=>page.locator('#paths .board').evaluateAll(nodes=>nodes.map(n=>+n.dataset.mask))
  const announcements=()=>page.locator('#paths .board').evaluateAll(nodes=>
    nodes.map(n=>n.getAttribute('aria-label').split(', ').slice(0,-1).join(', ')))
  const counts=()=>page.locator('#choices .row').evaluateAll(nodes=>nodes.map(n=>+n.dataset.count))
  const expected=(s,b)=>Object.values(curves[s]).map(row=>row[b])
  const capture=async(name,fullPage=false)=>{
    if (!process.env.FOUNDRY_PREVIEW) return
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await page.screenshot({path:process.env.FOUNDRY_PREVIEW+name+'.png',fullPage})
  }
  async function layout(name){
    for (const width of widths) {
      await page.setViewportSize({width,height:width===1280?800:960})
      await page.evaluate(()=>window.scrollTo(0,0))
      if ([390,1280,1380].includes(width)) await capture(name+width,width!==1280)
      const issues=await page.evaluate(()=>{
        const nodes=document.querySelectorAll('body,main,header,figure,article,nav,button,.line,.bar,.budget,.notes,.row,.metrics,.workbench,.insides,.plate,.scopeStats')
        const problems=[...nodes].filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+2).map(n=>n.tagName+' '+n.id+' '+n.className+' '+n.scrollWidth+' > '+n.clientWidth)
        const tops=[...document.querySelectorAll('#paths .board')].map(n=>n.getBoundingClientRect().top)
        if(tops.length && Math.max(...tops)-Math.min(...tops)>2)problems.push('replay alignment '+tops)
        return problems
      })
      assert.deepEqual(issues,[],name+' width '+width+': '+issues)
    }
    await page.setViewportSize({width:1380,height:960})
  }
  page.setDefaultTimeout(4000)
  await go('index.html')
  assert.deepEqual(errors,[])
  assert.deepEqual(await prices(),[8,4,5])
  assert.deepEqual(await counts(),[36,162,92])
  assert.deepEqual(await readMasks(),[0x69,0x9669,0x9429])
  await layout('desk')
  assert.match(await txt('#briefCopy'),/every other cell empty/)
  assert.match(await txt('#takeaway'),/one opposite pair/)
  assert.deepEqual(await announcements(),['Individual after 4 ops','Symmetry after 4 ops, complete','Adaptive after 4 ops'])
  await page.press('#time','End')
  assert.deepEqual(await announcements(),['Individual after 8 ops, complete','Symmetry after 4 ops, complete','Adaptive after 5 ops, complete'])
  await click('#atBudget')
  await click('#next')
  assert.equal((await readMasks())[2],0x9669)
  await click('#prev')
  await click('#play')
  await page.waitForFunction(()=>document.getElementById('position').textContent==='5 / 8')
  await click('#play')
  await click('#atBudget')
  assert.equal(await txt('#position'),'4 / 8')
  await click('#more')
  assert.deepEqual(await counts(),expected('emblem',5))
  await click('#less')
  await click('#clear')
  assert.deepEqual(await prices(),[0,0,0])
  assert.deepEqual(await announcements(),['Individual','Symmetry','Adaptive'].map(name=>name+' after 0 ops, complete'))
  assert.equal(await txt('#fit'),'Outside brief')
  await page.check('#pairEdit')
  await click('[data-cell="0"]')
  assert.deepEqual(await prices(),[2,1,2])
  assert.equal(await txt('#fit'),'Fits brief')
  await page.uncheck('#pairEdit')
  await click('[data-cell="1"]')
  assert.equal(await txt('#fit'),'Outside brief')
  await page.check('#pairEdit')
  await brief('poster')
  assert.equal(await page.isChecked('#pairEdit'),false)
  assert.deepEqual(await prices(),[4,8,4])
  assert.equal(await page.locator('#brushB .extra').count(),4)
  assert.deepEqual(await counts(),[162,36,162])
  await capture('poster')
  await click('[data-cell="15"]')
  assert.equal(await txt('#fit'),'Outside brief')
  for (const s of ['all','emblem','poster']) {
    await brief(s)
    for (const b of await page.locator('[data-sample]').all()) {
      await b.click()
      assert.equal(await txt('#fit'),s==='all'?'Free drawing':'Fits brief')
    }
  }
  await click('#mix')
  assert.deepEqual(await prices(),[6,6,5])
  await click('#prev')
  await click('#prev')
  assert.equal(await txt('#brushC .stroke'),'Switch to B')
  assert.equal((await announcements())[2],'Adaptive after 3 ops')
  assert.equal((await readMasks())[2],12)
  await click('#atBudget')
  assert.equal((await readMasks())[2],0xc00f)
  await click('nav a.other')
  assert.ok(page.url().includes('universe.html?'))
  assert.equal(await page.inputValue('#budget'),'5')
  assert.equal(await page.getAttribute('[data-brush="C"]','aria-pressed'),'true')
  assert.equal(await page.getAttribute('#inspect','aria-label'),'1111/0000/0000/0011')
  assert.ok((await txt('#mixCopy')).includes('420'))
  assert.ok((await txt('#mixCopy')).includes('1,736'))
  await click('#reset')
  assert.deepEqual(await counts(),[2517,2517,2909])
  await layout('map')
  // These two green points used to select a more expensive neighbor. Inspect
  // the composited viewport too, since backing pixels alone miss CSS scaling.
  for (const width of [320,390,1380]) {
    await page.setViewportSize({width,height:1100})
    await go('universe.html?brush=A&budget=4')
    await page.locator('#plot').evaluate(el=>el.scrollIntoView({block:'center'}))
    const box=await page.locator('#plot').boundingBox()
    const png=await page.screenshot({style:'#pointer {visibility:hidden}'})
    await page.evaluate(async({box,png})=>{
      const bytes=Uint8Array.from(atob(png),c=>c.charCodeAt(0))
      const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
      const canvas=document.createElement('canvas')
      canvas.width=image.width
      canvas.height=image.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(image,0,0)
      const {data}=ctx.getImageData(box.x,box.y,box.width,box.height)
      const pop=Array.from({length:256},(_,i)=>i.toString(2).split('1').length-1)
      for(let y=0;y<box.height;y++) for(let x=0;x<box.width;x++) {
        const row=Math.floor((y+.5)*256/box.height), col=Math.floor((x+.5)*256/box.width)
        const off=4*(y*box.width+x)
        if((data[off]<data[off+1])!==(pop[row]+pop[col]<=4))
          throw Error('Displayed map color at '+x+','+y+' on '+box.width+'px map')
      }
    },{box,png:png.toString('base64')})
    for (const [id,price] of [[33,1],[11267,4],[32,5],[11010,5],[1,0],[65536,16]]) {
      const i=id-1
      await page.mouse.click(box.x+(i%256+.5)*box.width/256,box.y+((i>>8)+.5)*box.height/256)
      assert.equal(await page.inputValue('#ordinal'),String(id),'Pattern '+id+' at width '+width)
      assert.equal(await txt('#prices span:first-child'),'A · '+price+(price===1?' op':' ops'))
    }
  }
  // On a high-density screen distinct physical pixels can share an integer
  // CSS coordinate. Check fractional releases as well as real touch events.
  const mobile=await browser.newPage({offline:true,viewport:{width:390,height:1100},deviceScaleFactor:2,hasTouch:true,isMobile:true})
  mobile.on('pageerror',e=>errors.push(e.message))
  await mobile.goto(new URL('universe.html?brush=A&budget=4',import.meta.url).href)
  const field=await mobile.locator('#plot').boundingBox()
  for(const id of [33,11267,65536]) {
    const i=id-1
    await mobile.mouse.click(field.x+(i%256+.5)*field.width/256,field.y+((i>>8)+.5)*field.height/256)
    assert.equal(await mobile.inputValue('#ordinal'),String(id))
  }
  for(const [x,y] of [[10,12],[108,80],[257,263]]) {
    const left=Math.round(field.x+x), top=Math.round(field.y+y)
    await mobile.touchscreen.tap(left,top)
    const col=Math.floor((left+.25-field.x)*256/field.width)
    const row=Math.floor((top+.25-field.y)*256/field.height)
    assert.equal(await mobile.inputValue('#ordinal'),String(row*256+col+1))
  }
  await mobile.close()
  await page.setViewportSize({width:1380,height:960})
  await click('#reset')
  await brief('emblem')
  await capture('emblems')
  const pixelChecks=await page.evaluate(observed=>{
    // Decode coordinates independently. For each rendered point check whether
    // its color agrees with a direct local price for that indexed target.
    const plot=document.getElementById('plot'),ctx=plot.getContext('2d')
    const query=s=>document.querySelector(s)
    const hit=s=>query(s).click()
    const flip=n=>parseInt(n.toString(2).padStart(8,'0').split('').reverse().join(''),2)
    const pop=n=>n.toString(2).split('1').length-1
    const check=(ok,why)=>{if(!ok)throw Error(why)}
    const slider=query('#budget')
    let checked=0
    for(const s of ['all','emblem','poster']) {
      hit('[data-brief='+s+']')
      const full=s==='all', max=full?65536:256
      const targets=Array.from({length:max},(_,i)=>{
        const u=i%256,l=full?Math.floor(i/256):s==='emblem'?u:0
        return {bits:u+flip(l)*256,A:pop(u)+pop(l),B:pop(u)+pop(u^l),C:Math.min(pop(u)+pop(l),1+pop(u|l))}
      })
      for(const k of ['A','B','C']) {
        hit('[data-brush='+k+']')
        for(let b=0;b<=16;b++) {
          slider.value=b
          slider.dispatchEvent(new Event('input'))
          const pixels=ctx.getImageData(0,0,plot.width,plot.height).data
          const same=b===0 || b===16
          check(query('#overlapTitle').textContent===(same?'same choices.':'different choices.'),'Heading at '+b)
          check(query('#compareCopy').textContent.includes('sets coincide')===same,'Overlap text at '+b)
          let total=0
          for(let i=full?0:1;i<max;i++) {
            const m=targets[i], affordable=m[k]<=b
            if (affordable) total++
            if(full) {
              const x=Math.floor((i%256+.5)*plot.width/256), y=Math.floor(((i>>8)+.5)*plot.height/256)
              const offset=4*(x+plot.width*y)
              check((pixels[offset]<pixels[offset+1])===affordable,'Point '+i+' '+k+' '+b)
            } else {
              for(let c=0;c<16;c++) {
                const x=(i%16)*64+12+(c%4)*12,y=(i>>4)*64+12+(c>>2)*12
                const offset=(x+1024*y)*4
                const ink=(m.bits>>c)&1
                check(pixels[offset]===(ink?(affordable?0:195):244),'Tile '+i+' '+c+' '+k+' '+s+' '+b)
              }
            }
            checked++
          }
          check(total===observed[s][k][b] && total===Number(query('#count').textContent.replaceAll(',','')),'Total')
          for (const [ix,key] of ['A','B','C'].entries()) check(+document.querySelectorAll('#choices .row')[ix].dataset.count===observed[s][key][b],'Bar')
        }
      }
    }
    return checked
  },curves)
  assert.equal(pixelChecks,17*3*(65536+510))
  await click('#reset')
  await page.fill('#ordinal','1')
  await page.press('#ordinal','Enter')
  assert.equal(await page.getAttribute('#inspect','aria-label'),'0000/0000/0000/0000')
  await page.press('#plot','ArrowDown')
  assert.equal(await page.getAttribute('#inspect','aria-label'),'0000/0000/0000/0001')
  await click('#next')
  assert.equal(await page.getAttribute('#inspect','aria-label'),'1000/0000/0000/0001')
  await brief('poster')
  await page.fill('#ordinal','255')
  await click('#seek')
  assert.equal(await page.getAttribute('#inspect','aria-label'),'1111/1111/0000/0000')
  await click('#prev')
  assert.equal(await page.inputValue('#ordinal'),'254')
  const box=await page.locator('#plot').boundingBox()
  await page.locator('#plot').click({position:{x:box.width*1.5/16,y:box.height*.5/16}})
  assert.equal(await page.inputValue('#ordinal'),'1')
  await click('.insides a')
  assert.deepEqual(await prices(),[1,2,1])
  await go('universe.html')
  await click('#onlyC')
  await click('nav a.other')
  assert.deepEqual(await prices(),[6,6,5])
  await go('index.html?brief=unexpected&target=65536&budget=-1')
  assert.deepEqual(await prices(),[8,4,5])
  assert.deepEqual(await counts(),[36,162,92])
  assert.deepEqual(errors,[])
  console.log('Both offline views passed',widths.length,'widths, controls, linked targets and',pixelChecks,'rendered patterns.')
} finally {await browser.close()}
