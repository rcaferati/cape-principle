// Portable harness. Supply the Playwright module URL and Chromium path through scripts/extended.py.
// Optional, local Chromium only. No server, user profile, pointer or network.
import assert from 'node:assert/strict'
import {access} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_ENTRY)
import {existsSync} from 'node:fs'
import {homedir, tmpdir} from 'node:os'
import {join} from 'node:path'
const executablePath = process.env.CHROME_PATH
const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']})

try {
  const p=await browser.newPage({offline:true,viewport:{width:1320,height:950}})
  const problems=[]
  p.on('pageerror',e=>problems.push(String(e)))
  p.on('request',r=>{if(!/^(file|data):/.test(r.url()))problems.push(r.url())})
  p.on('requestfailed',r=>problems.push(r.url()))
  const url=new URL('index.html',import.meta.url)
  await p.goto(url.href)
  assert.equal(await p.locator('#brief option').count(),148)
  assert.equal(await p.locator('#roads .distance').count(),18)
  assert.equal(await p.locator('#call').textContent(),'Keep L')
  assert.equal(await p.locator('#net').textContent(),'+5 calls')
  assert.equal(await p.locator('img').evaluate(img=>img.naturalWidth),760)
  for(const href of await p.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))){
    if(href.startsWith('#'))assert.equal(await p.locator(href).count(),1)
    else await access(fileURLToPath(new URL(href,url)))
  }
  const press=async sel=>p.locator(sel).press('Enter')
  await press('#first')
  assert.match(await p.locator('#steptext').textContent(),/Start at A.*0 calls/)
  await press('#next')
  assert.match(await p.locator('#steptext').textContent(),/Jump to L.*3 calls/)
  await press('#back')
  assert.ok(await p.isDisabled('#first'))
  await press('#last')
  assert.ok(await p.isDisabled('#next'))
  await press('#route button[data-v="0"]')
  assert.match(await p.locator('#steptext').textContent(),/24 calls/)
  await p.locator('#fee').press('ArrowRight')
  assert.equal(await p.locator('#call').textContent(),'Tie · skip')
  await p.selectOption('#example','loose')
  assert.equal(await p.locator('#extra').textContent(),'7 calls of excess regret')
  await press('#conflict')
  assert.deepEqual(await p.locator('.familyname b').allTextContents(),['Skip at 4','Skip at 4','Keep at 4','Keep at 4'])
  await press('#matrix [data-f="2"][data-price="3"]')
  assert.equal(await p.inputValue('#family'),'2')
  assert.equal(await p.inputValue('#fee'),'3')
  await p.locator('#chart').evaluate(el=>{
    const {x,y}=new DOMPoint(32+8*41.5,100).matrixTransform(el.getScreenCTM())
    el.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y}))
  })
  assert.equal(await p.inputValue('#fee'),'8')
  assert.deepEqual(await p.locator('#caps b').allTextContents(),['95','83','34'])
  assert.deepEqual(await p.locator('.miss th span').allTextContents(),['P6','P9'])
  const checked=await p.evaluate(()=>{
    const $=id=>document.getElementById(id)
    const {results,bounds}=window.SURVEY
    let checks=0, replays=0
    const change=(id,n)=>{
      $(id).value=n
      $(id).dispatchEvent(new Event(id==='fee'?'input':'change'))
    }
    const button=(id,n)=>$(id).querySelector('button[data-v="'+n+'"]').click()
    const validate=(condition,label)=>{if(!condition)throw new Error(label)}
    for(const [i,b] of bounds.entries()){
      button('sites',Math.floor(i/3))
      button('modes',i%3)
      validate($('scope').textContent.includes(b.cache),'Wrong site')
      validate($('settings').querySelector('[aria-pressed=true]').dataset.v===String(i),'Wrong setting')
      const groups=results.profiles[i].groups
      for(const [j,g] of groups.entries()){
        change('family',j)
        for(const [s,excess] of g.excess.entries()){
          change('fee',s)
          validate(parseInt($('extra').textContent,10)===excess || (!excess&&$('extra').textContent==='No excess regret'),'Regret')
          validate($('call').textContent===(s*2===b.upper?'Tie · skip':(s*2<b.upper?'Keep ':'Skip ')+b.cache),'Decision')
          if(j)validate($('matrix').querySelector('[aria-pressed=true]').textContent===String(excess||'·'),'Heatmap')
          checks++
        }
      }
      const rows=results.cases.concat(results.probes)
      const skip=i===0?[0,1]:[1]
      for(const use of skip){
        button('route',use)
        for(const [j,row] of rows.entries()){
          change('brief',j)
          const [cost,route]=use?row.runs[i]:row.base
          validate($('steptext').textContent.endsWith(cost+' calls'),'Replay total')
          validate($('actions').querySelectorAll('tbody tr').length===route.length+1,'Action ledger')
          validate($('roads').getAttribute('aria-label').includes('File at '),'Delivery')
          replays++
        }
      }
    }
    return {checks,replays}
  })
  assert.deepEqual(checked,{checks:585,replays:1480})
  for(const width of [320,375,540,800,820,1024,1320]){
    await p.setViewportSize({width,height:860})
    for(const key of ['primary','later','loose','unused','split']){
      await p.selectOption('#example',key)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+width+' '+key)
    }
  }
  await press('#reset')
  assert.equal(await p.inputValue('#example'),'primary')
  assert.deepEqual(problems,[])
  console.log('Offline UI passed',checked,'7 widths × 5 scenarios, local links and controls.')
} finally {
  await browser.close()
}
