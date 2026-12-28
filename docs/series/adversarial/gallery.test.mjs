import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
function mount(){
  const nodes={}
  class Element{
    children=[]
    dataset={}
    attributes={}
    setAttribute(k,v){this.attributes[k]=String(v)}
    prepend(v){this.children.unshift(v)}
    appendChild(v){this.children.push(v)}
    click(){this.onclick()}
  }
  const html=read('index.html')
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes[id]=new Element()
  nodes.mix.value='100'
  nodes.family.value='export'
  const main=new Element()
  const document={body:new Element(),querySelector:()=>main,createElement:()=>new Element(),getElementById:id=>nodes[id]}
  const scripts=[...html.matchAll(/<script defer src="([^"]+)"/g)].map(([,src])=>read(src))
  const entries=runInNewContext([...scripts,'Adversarial.entries'].join('\n;\n'),{document})
  return {entries,nodes}
}
test('Gallery renders all five studies and every architecture range using only local scripts',()=>{
  const {nodes:n,entries}=mount()
  assert.equal(entries.length,5)
  for(const s of entries){
    assert.ok(n.plates.innerHTML.includes(s.dir+'/index.html'))
    assert.ok(read(s.dir+'/index.html').includes('data-study="'+s.id+'"'))
  }
  const panels=JSON.parse(read('a4-combined/results.json')).panels.filter(p=>p.agent!=='optimal')
  assert.equal(n.ranges.children.length,12)
  const fmt=w=>Number((w*100/1620).toFixed(2))+'%'
  for(const [i,button] of n.ranges.children.entries()){
    const scores=panels[i].ledger.map(x=>x.wins)
    button.click()
    assert.ok(n.endpoint.textContent.includes('Low '+fmt(Math.min(...scores))))
    assert.ok(n.endpoint.textContent.includes('High '+fmt(Math.max(...scores))))
    assert.equal(n.ranges.children.filter(b=>b.attributes['aria-pressed']==='true').length,1)
  }
})
test('Post hoc planner mixture matches both signed crossovers and all 202 plotted score pairs',()=>{
  const {nodes:n}=mount()
  for(const [family,s0,s7,d0,d7,cross] of [['export',1080,576,1080,1620,'51.72%'],['print',1296,432,756,1620,'50%']]){
    n.family.value=family
    n.family.onchange()
    for(let share=0;share<=100;share++){
      n.mix.value=String(share)
      n.mix.oninput()
      const score=(s,d)=>Number(((s*share+d*(100-share))/1620).toFixed(2))+'%'
      assert.equal(n.score0.textContent,score(s0,d0))
      assert.equal(n.score7.textContent,score(s7,d7))
      assert.ok(n.story.textContent.includes('flips at '+cross))
      assert.doesNotMatch(n.plot.innerHTML,/undefined|NaN/)
    }
    n.even.click()
    assert.match(n.story.textContent,family==='export'?/CAPE leads by 1.11/:/tie\./)
    n.dispatch.click()
    assert.match(n.story.textContent,/CAPE leads/)
    n.sprint.click()
    assert.match(n.story.textContent,/Restricted leads/)
  }
})

test('A4 guarantee examples demonstrate both the exclusive outcome and the six-condition claim',()=>{
  const panels=JSON.parse(read('a4-combined/results.json')).panels
  const elements={}
  for(const [,id] of read('a4-combined/index.html').matchAll(/id="([^"]+)"/g)){
    elements[id]={children:[],value:'1'}
  }
  const set=attrs=>{for(const [name,value] of Object.entries(attrs))elements[name].value=String(value)}
  set({family:'export',agent:'sprint',metric:'guaranteed',budget:7})
  const document={getElementById:key=>elements[key]}
  const program=read('a4-combined/model.js')+'\n;'+
    'const model=Combined; model.measure=(f,a,b)=>panels.find(p=>p.family===f&&p.agent===a&&p.budget===b);\n'+
    read('a4-combined/display.js')
  runInNewContext(program,{document,panels})
  let examples=0
  for(const {family,agent,budget,pairs,masks} of panels){
    set({family,agent,budget})
    const hit=(index,id)=>!!(Number.parseInt(masks.slice(index*2,index*2+2),16)&(1<<id))
    const success=id=>Array.from({length:108},(_,group)=>
      [0,1,2,3,4,5].every(k=>hit(group*6+k,id)))
    for(const [contrast,{a,b}] of pairs.entries()){
      set({contrast})
      elements.contrast.onchange()
      for(const [name,w,l] of [['left',a,b],['right',b,a]]){
        const wh=success(w),lh=success(l)
        const button=elements[name]
        assert.equal(button.disabled,!wh.some((v,i)=>v&&!lh[i]))
        if(!button.disabled){
          button.onclick()
          const i=Number(elements.job.value)-1
          assert(wh[Math.floor(i/6)]&&hit(i,w)&&!hit(i,l))
          examples++
        }
      }
    }
  }
  assert(examples>0)
})

test('Published magnitude and optimum gap tables match the verified scores before rounding',()=>{
  const {panels}=JSON.parse(read('a4-combined/results.json'))
  const records=read('REVIEW.md').replaceAll('−','-').split('\n')
    .filter(s=>s.startsWith('| ')).map(s=>s.split('|').slice(1,-1).map(v=>v.trim()))
  for(const p of panels.filter(p=>p.agent!=='optimal')){
    const family=p.family==='print'?'Binding':'Export'
    const agent=p.agent==='sprint'?'Sprint':'Dispatch'
    const row=records.find(r=>r[0]===family&&r[1]===agent&&+r[2]===p.budget)
    const scores=p.ledger.map(r=>r.wins)
    const points=n=>Number((n*100/p.weight).toFixed(2))
    assert.deepEqual(row.slice(3).map(Number),[Math.min(...scores),Math.max(...scores),p.spread,p.delta].map(points))
    if(p.budget!==7)continue
    const oracle=panels.find(q=>q.family===p.family&&q.agent==='optimal'&&q.budget===7)
    const old=oracle.ledger[0].wins-scores[0],open=oracle.ledger[7].wins-scores[7]
    const gain=oracle.ledger[7].wins-oracle.ledger[0].wins
    const actual=gain-(open-old)
    const gap=records.find(r=>r.length===5&&r[0]===family+' · '+agent)
    assert.equal(actual,-p.delta)
    assert.deepEqual(gap.slice(1).map(v=>parseFloat(v)),[gain,old,open,actual].map(points))
  }
})
