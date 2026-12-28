import assert from 'node:assert/strict'
import {variants} from '../design.mjs'
import {brief} from './briefs.mjs'
import {rng} from './fixtures.mjs'

// Deal 8 shuffled partitions of 9 coordinates into 24 unique triples.
// This balances each coordinate in L3's complete triples across 24 trios.
// Independently deal labels and positions. No launch order is implied.
function coordinates(shuffle){
  const found=new Set(),out=[]
  for(let attempts=0;out.length<24&&attempts<1000;attempts++){
    const cards=shuffle([0,1,2,3,4,5,6,7,8])
    const triples=[0,3,6].map(i=>cards.slice(i,i+3))
    const ids=triples.map(t=>t.toSorted().join(''))
    if(ids.some(id=>found.has(id)))continue
    ids.forEach(id=>found.add(id))
    out.push(...triples)
  }
  assert.equal(out.length,24)
  return shuffle(out)
}

export function present(tasks,encoder){
  const {shuffle}=rng(264341)
  const labels=coordinates(shuffle),positions=coordinates(shuffle)
  const briefs=[]
  const tokens=s=>encoder.encode_ordinary(s).length
  for(const harder of tasks.filter(t=>t.level==='L3')){
    const paired=tasks.find(t=>t.level==='L2'&&t.key===harder.key)
    const winning=harder.menus.B.optima[0]
    for(const variant of variants){
      function assign(triple){
        const rest=shuffle(Array.from({length:9},(_,i)=>i).filter(i=>!triple.includes(i)))
        return harder.menus.B.probes.map((_,i)=>winning.includes(i)?triple[winning.indexOf(i)]:rest.pop())
      }
      const pos=assign(positions.pop()),ids=assign(labels.pop())
      const order=pos.map((position,index)=>({position,index,label:'P'+(ids[index]+1)}))
        .sort((a,b)=>a.position-b.position)
      for(const task of [paired,harder])for(const menu of 'ABC'){
        const {level,key,id}=task
        const text=brief(task,menu,order,variant.layout,variant.lang)
        const block=text.split('```')[3].slice(1,-1)
        briefs.push({level,key,id,menu,...variant,order,text,tokens:tokens(text),menuTokens:tokens(block)})
      }
    }
  }
  assert.equal(briefs.length,144)
  return briefs
}
