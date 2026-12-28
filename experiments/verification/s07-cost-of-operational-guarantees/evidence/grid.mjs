import {cases} from '../S01-the-late-reply/protocol.mjs'
import {suite,history} from '../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export const archive='../S06.4-the-cost-of-finding-the-right-evidence/calibration/offline.json'

function lateReplies(){
  return [...cases()].filter(c=>c.policy==='always').map(c=>{
    const order=c.order+(c.repeat?'B':'')
    const digits=[...order].map(key=>[key==='A'?1:2,0,c.scene==='unmount'?0:2,1,
      c[key.toLowerCase()]==='ok'?1:2,0])
    return {caption:[c.scene,order,c.a,c.b].join(' · '),initial:0,digits}
  })
}

function writers(){
  const bank=JSON.parse(readFileSync(new URL(archive,import.meta.url)))
  const hidden=suite().slice(9)
  return bank.tasks.filter(t=>t.level==='L3').flatMap(t=>{
    const probes=t.menus.B.probes.map(p=>history('12345',p.modes.toLowerCase(),p.rev,0,'',p.failed))
    return [...hidden,...probes].map((h,i)=>({
      caption:t.title+' · '+t.id+' · '+(i<366?'history '+(i+1):'probe '+(i-365)),
      initial:h.initial,
      digits:h.events.map(e=>[e.w+1,'mrfs'.indexOf(e.mode),e.epoch,Number(e.ok),e.rev,'MRFSA'.indexOf(t.id[e.w])])
    }))
  })
}

export function grid(){
  const schedules={late:lateReplies(),writers:writers()}
  assert.equal(schedules.late.length,64)
  assert.equal(schedules.writers.length,2250)
  const lines=[],blocks=[]
  for(const [t,task] of ['late','writers'].entries())for(const [a,arch] of ['local','guarded'].entries()){
    const faults=[[0,0]]
    for(let f=1;f<=3;f++)for(let s=1;s<=(t?5:2);s++)faults.push([f,s])
    faults.push([4,0],[5,0])
    if(a)faults.push([6,0],[7,0],[8,0])
    for(const [fault,site] of faults){
      const offset=lines.length
      for(const {initial,digits} of schedules[task]){
        const line=[t,a,fault,site,initial,...digits.flat()].join('')
        assert(/^[0-9]+$/.test(line))
        lines.push(line)
      }
      blocks.push({task,arch,fault,site,offset,total:schedules[task].length})
    }
  }
  return {schedules,lines,blocks}
}
