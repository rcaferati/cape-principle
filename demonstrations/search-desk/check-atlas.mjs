// Optional browser check. Local, isolated, offline Chromium.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {atlasRows,atlasLayout} from './atlas-data.mjs'
const {chromium}=await import(process.env.PLAYWRIGHT_ENTRY?pathToFileURL(process.env.PLAYWRIGHT_ENTRY):'playwright')
const executablePath=[process.env.CHROME_PATH,chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-gpu','--disable-background-networking','--no-first-run']})
try {
  const errors=[]
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:1120}})
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await page.goto(new URL('atlas.html',import.meta.url).href)
  page.setDefaultTimeout(4000)
  const capture=async(label,fullPage=false)=>{
    if(process.env.ATLAS_PREVIEW) await page.screenshot({path:process.env.ATLAS_PREVIEW+label+'.png',fullPage})
  }
  const txt=sel=>page.locator(sel).textContent()
  const number=async sel=>Number((await txt(sel)).replace(/\D/g,''))
  const groups=atlasLayout(atlasRows('A'))
  assert.deepEqual(errors,[])
  assert.equal(await number('#distinct'),16)
  assert.equal(await number('#headline em'),840)
  await capture('wide')
  const press=async code=>page.click('[data-policy="'+code+'"]')
  const lens=async mode=>page.click('[data-lens="'+mode+'"]')
  const activeID=async()=>await number('#orderID')-1
  const counts=async()=>await page.locator('#key .line:not(.lab) span:nth-last-child(2)').evaluateAll(spans=>spans.map(el=>+el.textContent.replaceAll(',','')))
  const snapshots=async()=>page.evaluate(()=>[...document.querySelectorAll('#bars small:first-child')].map(el=>Number(el.textContent.replaceAll(',',''))))
  const initial=await activeID()
  assert.deepEqual(await snapshots(),[5040,6840,7980,8652,9090,9330,9450,9240])
  await lens('path')
  assert.equal(await number('#headline em'),0)
  assert.deepEqual(await counts(),[0,0,420,4150,5510])
  await capture('path')
  const modes=['A','B','B-R','B-F','B-C','B-P','C','C-off']
  for(const policy of modes){
    if(policy==='C-off')await page.check('#off')
    else if(policy.length>1)await page.selectOption('#omit',policy)
    else await press(policy)
    const list=atlasRows(policy)
    for(const mode of ['end','path']){
      await lens(mode)
      const expected=[0,0,0,0,0]
      for(const r of list)expected[mode==='end'?r.masks[8]:Math.ceil(r.exposed/2)]++
      assert.deepEqual(await counts(),expected)
      assert.equal(await number('#headline em'),expected[0])
      assert.equal(await activeID(),initial)
      assert.equal(await number('#distinct'),new Set(list.map(x=>x.final)).size)
      const visible=await page.evaluate(()=>{
        const ctx=document.getElementById('plot').getContext('2d')
        const pix=ctx.getImageData(0,0,1400,1400)
        const n=[0,0,0,0,0]
        for(const {x,y} of lookup){
          const i=(Math.floor(2*y)*1400+Math.floor(2*x))*4
          const ix=colors.indexOf('#'+[...pix.data.slice(i,i+3)].map(x=>x.toString(16).padStart(2,'0')).join(''))
          if(ix===-1)throw new Error('Unexpected dot color')
          n[ix]++
        }
        return n
      })
      assert.deepEqual(visible,expected)
    }
  }
  await page.click('#reset')
  const labels=page.locator('#ring button')
  for(const [n,g] of groups.entries()){
    await labels.nth(n).click()
    assert.equal(await number('#dotCount'),g.indices.length)
    assert(g.indices.includes(await activeID()))
    assert.equal(await number('#distinct'),1)
  }
  await page.click('#clear')
  await page.locator('#plot').scrollIntoViewIfNeeded()
  const point=groups[3].dots[27], id=groups[3].indices[27]
  const box=await page.locator('#plot').boundingBox()
  await page.locator('#plot').click({position:{x:box.width*point.x/700,y:box.height*point.y/700}})
  assert.equal(await activeID(),id)
  await page.click('#after')
  assert.equal(await activeID(),groups[3].indices[28])
  await page.click('#before')
  assert.equal(await activeID(),id)
  await page.fill('#ordinal','10080')
  await page.click('#seek button[type=submit]')
  assert.equal(await activeID(),10079)
  await page.click('#isolate')
  assert.deepEqual(await snapshots(),[534,534,534,534,534,534,534,0])
  assert.equal(await number('#dotCount'),534)
  const first=await activeID()
  await page.click('#after')
  const selected=await activeID()
  assert.notEqual(selected,first)
  await page.click('#protect')
  assert.equal(await number('#headline em'),534)
  assert.equal(await activeID(),selected)
  assert.deepEqual(await snapshots(),Array(8).fill(0))
  // A point inside the 534-order selection must keep the matching population.
  const pick=async i=>{
    const {x,y}=groups[0].dots[groups[0].indices.indexOf(i)]
    await page.locator('#plot').click({position:{x:box.width*x/700,y:box.height*y/700}})
  }
  await pick(first)
  assert.equal(await activeID(),first)
  assert.equal(await number('#dotCount'),534)
  await page.click('#after')
  await page.click('#isolate')
  assert.equal(await activeID(),selected)
  assert.equal(await number('#dotCount'),534)
  // A point outside the selection should still open its whole sector.
  await pick(groups[0].indices[0])
  assert.equal(await activeID(),groups[0].indices[0])
  assert.equal(await number('#dotCount'),840)
  await page.click('#reset')
  const sizes=[320,360,390,412,525,640,744,761,812,930,931,1024,1090,1140,1280,1512]
  for(const w of sizes){
    await page.setViewportSize({width:w,height:990})
    await page.evaluate(()=>window.scrollTo(0,0))
    if(w===390)await capture('narrow',true)
    for(const test of [0,1]){
      if(test){await press('B');await page.selectOption('#omit','B-F');await lens('path')}
      const overflow=await page.evaluate(()=>[...document.querySelectorAll('body,main,header,figure,article,nav,button,form,.line,.bar,.analysis,.notes,.field,#tape')].filter(k=>k.scrollWidth>k.clientWidth+2 && k.clientWidth).map(k=>k.tagName+' '+k.id+' '+k.className+' '+k.scrollWidth+' > '+k.clientWidth))
      assert.deepEqual(overflow,[],'width '+w+': '+overflow)
      if(test)await page.click('#reset')
    }
  }
  assert.deepEqual(errors,[])
  console.log('Atlas verified at',sizes.length,'widths. Checked all 16 sectors, 8 policies, 2 lenses, 161,280 plotted colors, selection, navigation, history counts and offline use.')
} finally {await browser.close()}
