import {strict as assert} from 'node:assert'

// Exercise the packed page through its controls. The oracle comes from disk,
// independently of the data and calculation helpers embedded in price.html.
export async function checkGrid(page,record){
  const totals=await page.evaluate(frozen=>{
    const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
    const texts=s=>all(s).map(el=>el.textContent)
    const count={A:0,B:0,C:0,D:0,cells:0}
    let context
    function check(actual,expected,what){
      if(JSON.stringify(actual)!==JSON.stringify(expected))
        throw Error(JSON.stringify({context,what,expected,actual}))
    }
    function select(values){
      for(const [key,v] of Object.entries(values)){
        const input=q('#'+key)
        input.value=v
        check(input.value,String(v),key)
      }
    }
    function render(tab,value,...options){
      context=[tab,...options,value]
      select({slider:value})
      q('#slider').dispatchEvent(new Event('input'))
      count[tab]++
    }
    const open=tab=>q('[data-tab="'+tab+'"]').click()
    const stats=values=>check(texts('#detail dd'),values.map(String),'metrics')
    const bars=values=>check(texts('.barrow .between span'),values,'bars')

    for(const {L,b,first} of frozen.cases){
      for(const menu of L===12&&b===2?['general','two']:['general']){
        open('A')
        select({roll:L,second:b})
        q('#roll').dispatchEvent(new Event('change'))
        check(q('#menu').options[1].disabled,!(L===12&&b===2),'named menu availability')
        select({menu})
        const N=L-2-b, goals=menu==='two'?[4,2]:Array.from({length:Math.floor(N/2)},(_,i)=>i+1)
        const M=goals.length, fraction=n=>n+' / '+M
        const included=set=>goals.filter(g=>set.includes(g)).length
        const best=first.map(row=>Math.max(...row.ends.map(end=>included(end.menu))))
        for(let limit=0;limit<=4;limit++){
          select({limit})
          const funded=limit>=3
          open('A')
          for(const [x,row] of first.entries()){
            render('A',x,L,b,menu,limit)
            stats([(L-2)+' m',fraction(funded?best[x]:0)])
            const bar=q('.histogram [aria-pressed="true"]')
            check(bar.dataset.pos,String(x),'selected position')
            const fill=bar.querySelector('i')
            check(Math.abs(parseFloat(fill.style.height)-100*best[x]/M)<.001,true,'physical coverage')
            check(fill.classList.contains('unfunded'),!funded,'affordability')
            check(texts('#caseTable thead [scope="col"]'),goals.map(g=>g+' + '+(N-g)),'menu')
            const rows=all('#caseTable tbody tr')
            check(rows.length,row.ends.length,'handoffs')
            for(const [j,end] of row.ends.entries()){
              const marks=goals.map(g=>!end.menu.includes(g)?'×':funded?'✓':'+')
              check([...rows[j].cells].map(c=>c.textContent),[end.stock.join(' + ')+' m',...marks],'handoff '+j)
              count.cells+=M
            }
          }
          open('B')
          for(const [x,row] of first.entries()){
            const values=funded?[M,included(row.union),best[x]]:[0,0,0]
            for(const [stage,v] of values.entries()){
              q('#disclose').selectedIndex=stage
              render('B',x,L,b,menu,limit,stage)
              bars(values.map(fraction))
              stats([fraction(v),Math.round(100*v/M)+'%'])
            }
          }
        }
      }
    }

    open('C')
    const planners=['Greedy','Heuristic','Bounded','Exhaustive']
    for(const [pieces,stock] of ['8','1,7','2,6','3,5','4,4'].entries()){
      for(const parts of [0,2,3,4]){
        const trials=frozen.search.filter(r=>r.stock.join()===stock&&(!parts||r.order.length===parts))
        const feasible=trials.filter(r=>r.visits[3][0]!==null).length
        const hits=planners.map((_,a)=>trials.map(r=>r.visits[a][0]).filter(n=>n!==null))
        for(const agent of planners.keys()){
          select({pieces,parts,agent})
          for(let visits=0;visits<=31;visits++){
            render('C',visits,pieces,parts,agent)
            const delivered=hits.map(list=>list.filter(n=>n<=visits).length)
            const done=delivered[agent],reachable=hits[agent].length
            stats([done,reachable-done,feasible-reachable,trials.length-feasible])
            check(texts('#detail dt'),['Delivered','Needs time','Rule limit','Impossible'],'diagnosis labels')
            const example=trials.find(r=>q('#caseTable h3').textContent.endsWith('· '+r.order.join(' + ')+' m'))
            check(!!example,true,'inspected order belongs to this filter')
            const readings=example.visits.map(([hit])=>{
              if(example.visits[3][0]===null)return 'Impossible'
              if(hit===null)return 'Rule limit'
              return hit<=visits?'Delivered · '+hit:'Needs '+hit
            })
            check(texts('.readings b'),readings,'per-planner explanation')
            check(texts('#legend button'),planners.map((name,i)=>name+' · '+delivered[i]),'planner totals')
            const selected=q('#legend [aria-pressed="true"]')
            check(selected.dataset.agent,String(agent),'selected planner')
            if(visits===0){
              const ink=getComputedStyle(selected).color
              check(getComputedStyle(q('.curves path.bold')).stroke,ink,'curve color')
              check(getComputedStyle(q('.curves circle')).fill,ink,'marker color')
            }
          }
        }
      }
    }

    open('D')
    for(const {s,t,p,cap,thresholds} of frozen.prices){
      select({storage:s,trans:t,premium:p,cap})
      const [known,early,late]=thresholds
      const fees=[0,1,2,3].map(v=>{
        const {thresholds:[,a,b]}=frozen.prices.find(r=>r.s===v&&r.t===t&&r.p===p&&r.cap===cap)
        return b===null?'Impossible':'Extra '+(b-a)
      })
      for(let deadline=0;deadline<=24;deadline++){
        render('D',deadline,s,t,p,cap)
        stats([known,late??'∞',late===null?'∞':late-early])
        bars(thresholds.map(cost=>cost===null?'Impossible':cost+' · '+(cost<=deadline?'fits':'over limit')))
        check(texts('[data-fee] span'),fees,'storage alternatives')
      }
    }
    return count
  },record)
  assert.deepEqual(totals,{A:2395,B:7185,C:2560,D:3200,cells:63970})
  console.log('All 15,340 A–D settings and 63,970 handoff cells match the external results.',totals)
}
