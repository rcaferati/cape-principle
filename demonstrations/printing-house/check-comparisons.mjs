import {strict as assert} from 'node:assert'
import {at} from './lock.mjs'

// Compare every visible work field and accessible table with the record on disk
// and independently priced reference corrections. Drive the page through controls.
export async function checkPricing(page,data){
 await page.goto('about:blank')
 await page.goto(at('cost.html').href)
 const counts=await page.evaluate((data)=>{
   const q=s=>document.querySelector(s), qa=s=>Array.from(document.querySelectorAll(s)),num=s=>Number(s.replaceAll(',','').split(' ')[0])
   let cases=0,disk=0,tableCells=0,ledgers=0
   let context={}
   function check(actual,expected,what){
     if(JSON.stringify(actual)!==JSON.stringify(expected)) throw Error(JSON.stringify({what,context,actual,expected}))
   }
   function set(id,v){
     const el=q('#'+id)
     el.value=v
     el.dispatchEvent(new Event('input'))
   }
   const expected=(n,k,f,h,x,c)=>{
     const m=n+1,v=h?m:k,R=2*m,P=k+v+f,X=k+1+v+c*m,Y=x&&X<R?X:R
     const numbers=x?[R,P,X]:[R,P]
     return {m,v,R,P,X,Y,route:Y===R?'Replacement':'Copy',numbers}
   }
   for(const [n,k,...wires] of data.sweep){
     set('size',n)
     set('fields',k)
     for(let h=0;h<=1;h++)for(let x=0;x<=1;x++)for(let c=0;c<=1;c++)for(let f=0;f<=8;f++){
       context={n,k,f,h,x,c}
       for(const [id,v] of [['full',h],['ext',x],['unit',c]]){
         const el=q('#'+id)
         if(+el.checked!==v){el.checked=!!v;el.dispatchEvent(new Event('change'))}
       }
       set('fee',f)
       check(['size','fields','fee','full','ext','unit'].map(id=>{const el=q('#'+id);return el.type==='checkbox'?+el.checked:+el.value}),[n,k,f,h,x,c],'controls')
       const {m,v,R,P,Y,route,numbers}=expected(n,k,f,h,x,c)
       check(qa('#ledger section').length,numbers.length,'ledger columns')
       for(const [i,col] of qa('#ledger section').entries()){
         ledgers++
         const from=col.querySelector('code').textContent
         const d=wires[i],copied=i===2?m:0,checks=i===0?m:v,values=i===0?m:k
         check(from,JSON.stringify(d.wire),'wire')
         check(Array.from(col.querySelectorAll('dd'),e=>e.textContent),[values,Number(i===2),new TextEncoder().encode(from).length,checks,(checks+copied)+' / '+(copied+values),copied,i===1?f:0,numbers[i]+' units'].map(String),'ledger')
       }
       check(q('#result p').textContent,route+' costs '+Y+' units and patch costs '+P+'. They tie at a setup fee of '+(Y-P+f)+'.','explanation')
       check(qa('#priceLegend strong').map(e=>num(e.textContent)),numbers,'plot legend')
       if(n===6){
         const row=data.price.find(z=>z.slice(0,5).join()===[k,f,h,x,c].join())
         check(row.slice(5),[Y===R?'R':'X',Y,P],'frozen grid')
         disk++
       }
       for(const [j,tr] of qa('#accessible tbody tr').entries()){
         const t=j+1,vals=expected(t,Math.min(k,t+1),f,h,x,c).numbers
         check(Array.from(tr.cells,e=>num(e.textContent)),[t,2**t,8**t,...vals],'table')
         tableCells+=3+vals.length
       }
       cases++
     }
   }
   return {cases,disk,ledgers,tableCells}
 },data)
 assert.deepEqual(counts,{cases:6480,disk:504,ledgers:16200,tableCells:427680})
 console.log('Reference corrections, prices and accessible tables OK',counts)
}

export async function checkComparisons(page,check){
 const open=async(name,hash='')=>{
  await page.goto('about:blank')
  await page.goto(at(name+'.html').href+hash)
 }
 const click=s=>page.locator(s).click()
 const text=id=>page.locator('#'+id).textContent()
 const select=(id,value)=>page.selectOption('#'+id,String(value))
 const go=name=>click('.links [data-page="'+name+'"]')
 const key=(id,key)=>page.locator('#'+id).press(key)
 const patch=()=>page.locator('#accessible tbody td:nth-child(5)').allTextContents()
 const wire=async()=>JSON.parse(await text('wire'))
 const prices=()=>page.locator('#priceLegend strong').allTextContents()
 const prove=async()=>{
  const packet=await page.locator('#ledger section:nth-child(2) code').textContent()
  await click('#printEdit')
  await click('#print')
  assert.match(await text('verdict'),/^Verified/)
  assert.equal(await text('wire'),packet)
 }
 // Two-digit indices reverse the byte ranking of the four-field correction.
 await open('cabinet')
 await key('size','End')
 await click('[data-press="D"]')
 for(const i of [10,11,12]){
  await click('[data-select="'+i+'"]')
  await click('[data-border="1"]')
 }
 await go('cost')
 await click('[data-metric="bytes"]')
 assert.deepEqual(await prices(),['36','37'])
 assert.match(await text('metricNote'),/Replacement uses 1 fewer byte than patch/)
 await check('draft',[320,390,651,841,1320])
 await prove()
 assert.deepEqual(await wire(),['P',1,[0,1897],[10,1],[11,1],[12,1]])
 await go('cost')
 await select('basis','reference')
 await page.locator('#fields').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('input'))})
 assert.deepEqual(await prices(),['36','34'])
 assert.match(await text('metricNote'),/Patch uses 2 fewer bytes than replacement/)
 await prove()
 assert.deepEqual(await wire(),['P',1,[0,1897],[1,1],[2,1],[3,1]])
 await go('cabinet')
 assert.equal(await page.inputValue('#size'),'12')
 assert.match(await text('changeNote'),/Requested · Gilt diamond/)
 // Neither inspecting a point nor shrinking and leaving the page should erase edits.
 await click('[data-border="7"]')
 await go('cost')
 await click('#costGraph [data-num="12"]')
 await click('#rangeGraph [data-num="1"]')
 await page.reload()
 await go('cabinet')
 assert.equal(await page.inputValue('#size'),'12')
 assert.match(await text('changeNote'),/Requested · Rosette/)
 await key('size','Home')
 await go('index')
 await go('cabinet')
 await key('size','End')
 await click('[data-select="12"]')
 assert.match(await text('changeNote'),/Requested · Rosette/)
 // The vocabulary study holds 1896 fixed and isolates exactly one exception.
 await click('#unusual')
 await check('study',[320,390,651,840,841,1320])
 assert.equal(await page.inputValue('#editionYear'),'1896')
 assert.match(await text('canPrint'),/requires 1 value on press D/)
 await go('cost')
 assert.equal(await page.inputValue('#basis'),'study')
 await prove()
 assert.deepEqual(await wire(),['P',1,[4,7]])
 await click('[data-matrix="A"]')
 assert.match(await text('verdict'),/^Rejected/)
 await click('[data-matrix="D"]')
 const state=()=>page.evaluate(()=>['proofLabel','year','verdict','inspection','sheets'].map(id=>document.getElementById(id).textContent))
 const after=await state()
 assert.match(after[0],/Printed proof · Press D/)
 assert.match(after[3],/Rosette/)
 await click('[data-press="D"]')
 assert.deepEqual(await state(),after)
 await click('#before')
 await click('[data-zoom="4"]')
 assert.match(await text('zoomNote'),/^Approved edition · Gilt diamond/)
 assert.doesNotMatch(await text('zoomNote'),/Changed/)
 await click('#close')
 await go('cabinet')
 await click('#restore')
 assert.equal(await page.inputValue('#editionYear'),'1897')
 assert.match(await text('currentPlate'),/XII/)
 assert.match(await text('changeNote'),/Requested · Rosette/)
 // A draft identical to approval really is an empty patch.
 await open('cabinet')
 await click('[data-press="D"]')
 await select('editionYear',1896)
 await go('cost')
 assert.equal(await text('fieldsOut'),'0 / 7')
 await click('[data-metric="bytes"]')
 assert.deepEqual(await prices(),['24','7'])
 await prove()
 assert.deepEqual(await wire(),['P',1])
 // The requested edit size and the full-redesign rule must survive navigation.
 await open('cost','#n=10&k=7&p=D')
 const curve=['2','3','4','5','6','7','7','7','7','7','7','7']
 assert.deepEqual(await patch(),curve)
 await click('#rangeGraph [data-num="1"]')
 assert.deepEqual(await patch(),curve)
 await prove()
 await go('cost')
 await click('#costGraph [data-num="10"]')
 assert.equal(await text('fieldsOut'),'7 / 11')
 assert.deepEqual(await patch(),curve)
 await click('#allFields')
 await click('[data-metric="bytes"]')
 const redesign=await patch()
 await prove()
 await click('#overlay')
 assert.match(await text('inspection'),/Plate IV · Hairline/)
 await go('cost')
 assert.deepEqual(await patch(),redesign)
 await click('#rangeGraph [data-num="12"]')
 assert.equal(await text('fieldsOut'),'13 / 13')
 assert.deepEqual(await prices(),['36','91'])
 console.log('Custom and reference requests, draft retention, fixed-year study, proof state and comparison round trips OK')
}
