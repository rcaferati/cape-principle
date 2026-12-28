import {strict as assert} from 'node:assert'
import {at} from './lock.mjs'

// Exercise controls on the actual portable pages. Keep the cutter and ruler live.
// The responsive smoke pass exercises the decorative offcut textures at full size.
export async function checkTable(page,workshop){
  const style=await page.addStyleTag({content:'#remaining canvas{display:none!important}'})
  const counts=await page.evaluate(({first})=>{
    const q=s=>document.querySelector(s)
    const texts=s=>Array.from(document.querySelectorAll(s),el=>el.textContent)
    const canvas=q('#cloth'),ctx=canvas.getContext('2d'),names={4:'Symmetry',2:'Contrast'}
    let histories=0,previews=0,drawings=0,context
    function check(actual,expected,label){
      if(JSON.stringify(actual)!==JSON.stringify(expected))
        throw Error(JSON.stringify({context,label,actual,expected}))
    }

    // Read the coordinates used by the real canvas, independently of the numeric ledger.
    const guides=[],scissors=[]
    const move=ctx.moveTo,translate=ctx.translate
    ctx.moveTo=function(x,y){
      if(y===78&&this.getLineDash().join()==='5,3')guides.push(x)
      return move.call(this,x,y)
    }
    ctx.translate=function(x,y){
      if(y===101)scissors.push(x)
      return translate.call(this,x,y)
    }
    function place(n,x,stock,cost,scored,coverage){
      const input=q('#start')
      guides.length=scissors.length=0
      input.value=x
      input.dispatchEvent(new Event('input'))
      const edges=[x,x+2].filter(m=>m>0&&m<n)
      const metre=px=>Number(((px*canvas.height/(320*canvas.width)-.105)*n/.84).toFixed(6))
      check(guides.map(metre),edges,'cut guides')
      check(scissors.map(metre),edges.slice(0,1),'shears')
      check(input.disabled,n===2,'whole piece')
      check(texts('#remaining b').map(Number),stock,'remaining stock')
      check(texts('#tally dd'),[stock.reduce((a,b)=>a+b)+' m',String(edges.length),String(cost)],'ledger')
      check(q('#promise').hidden,!scored,'brief visibility')
      const feedback=q('#commitment').textContent
      if(scored)check(feedback.includes(coverage+' of 2'),true,'advance guidance')
      else check(q('#promise').textContent+feedback,'','discovery')
      drawings++
    }
    try{
      for(const scored of [false,true])for(const [x,row] of first.entries()){
        const offered=end=>[4,2].filter(g=>end.menu.includes(g))
        const best=Math.max(...row.ends.map(end=>offered(end).length))
        for(const [i,n] of row.stock.entries())for(let v=0;v<=n-2;v++){
          context={scored,x,i,v}
          const left=[...row.stock.filter((_,j)=>j!==i),v,n-v-2].filter(Boolean).sort((a,b)=>a-b)
          const final=row.ends.find(end=>end.stock.join()===left.join())
          const choices=offered(final)
          q('#reset').click()
          if(scored)q('#second').click()
          place(12,x,row.stock,row.stock.length,scored,best)
          q('#deliver').click()
          q('[data-piece="'+i+'"]').click()
          place(n,v,left,1+left.length,scored,choices.length)
          q('#deliver').click()
          check(texts('#remaining b').map(Number),left,'handoff')
          check(texts('#tally dd'),[String(1+left.length),choices.length+' of 2',
            ...[4,2].map(g=>choices.includes(g)?'Available':'Lost')],'final ledger')
          check(q('#pieces a').getAttribute('href'),'tree.html?x='+x+'&end='+left.join('-'),'link')
          const explanation=q('#commitment').textContent
          check(explanation.includes(['ruled out both','different second delivery','protect both choices'][best]),true,'first commitment')
          const outcome=choices.length===2?'choose either':choices.length===1?'only '+names[choices[0]]+' remains':'neither exhibition'
          check(explanation.includes(outcome),true,'actual outcome')
          for(const g of [4,2]){
            q('[data-goal="'+g+'"]').click()
            check(q('#answer strong').textContent,names[g]+(choices.includes(g)?' can be delivered.':' is impossible.'),'preview')
            check(q('#commitment').textContent,explanation,'preview changed the handoff')
            previews++
          }
          histories++
        }
      }
    }finally{
      delete ctx.moveTo
      delete ctx.translate
    }
    return {histories,previews,drawings}
  },workshop)
  await style.evaluate(el=>el.remove())
  assert.deepEqual(counts,{histories:180,previews:360,drawings:360})
  console.log('All 90 workshop paths in both modes, with actual cut marks and both previews OK.',counts)
}

export async function checkTree(page,workshop){
  let states=0,links=0
  for(const [i,row] of workshop.first.entries()){
    await page.goto(at('tree.html?x='+i).href)
    await page.addStyleTag({content:'#map canvas{display:none!important}'})
    const counts=await page.evaluate(({first,i})=>{
      const row=first[i], goals=[4,2], q=s=>document.querySelector(s)
      const all=s=>Array.from(document.querySelectorAll(s))
      const key=e=>e.stock.join('-')
      const offered=end=>goals.filter(g=>end.menu.includes(g))
      let states=0,links=0,context
      function check(actual,expected,label){
        if(JSON.stringify(actual)!==JSON.stringify(expected))
          throw Error(JSON.stringify({context,label,actual,expected}))
      }
      for(const end of row.ends){
        q('[data-end="'+key(end)+'"]').click()
        for(let cap=0;cap<=4;cap++)for(let depth=0;depth<=2;depth++){
          context={i,end:key(end),cap,depth}
          q('#budget').value=cap
          q('#replay').value=depth
          q('#replay').dispatchEvent(new Event('change'))
          const early=goals.filter(g=>row.union.includes(g))
          const possible=[offered(end).length,early.length,Math.max(...row.ends.map(e=>offered(e).length))]
          check(all('#counts dd').map(e=>e.textContent),possible.map(v=>(cap<3?0:v)+' / 2'),'counts')
          check(q('#buds [aria-pressed=true]').dataset.end,key(end),'selection')
          check(all('#buds button').map(el=>el.dataset.end).sort(),row.ends.map(key).sort(),'branches')
          for(const button of all('#buds button')){
            const menu=offered(row.ends.find(e=>key(e)===button.dataset.end))
            const expected=goals.map(g=>!menu.includes(g)?'Impossible':cap<3?'Over budget':'Available')
            check(Array.from(button.querySelectorAll('.outcome small'),el=>el.textContent),expected,'branch labels')
          }
          const targets=cap<3||!depth?[]:depth===1?early:goals
          const forks=all('#forks button')
          check(forks.map(f=>+f.dataset.target),targets,'replay targets')
          for(const fork of forks){
            const a=+fork.dataset.first
            if(depth===1)check(a,i,'first delivery held fixed')
            const destination=first[a].ends.find(e=>key(e)===fork.dataset.stock)
            check(destination?.menu.includes(+fork.dataset.target),true,'replay destination')
            links++
          }
          states++
        }
      }
      return {states,links}
    },{first:workshop.first,i})
    states+=counts.states
    links+=counts.links
  }
  assert.deepEqual([states,links],[720,312])
  console.log('All 720 tree states and 312 hypothetical destinations OK.')
}
