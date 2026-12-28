import {history,suite} from '../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {play} from '../S06.3-the-cost-of-distinct-decisions/replay.mjs'
import {install} from './editor.mjs'
import {decodePair,scoreChoice} from './coverage.mjs'

const cases=suite()
export const reserved=cases.slice(9)
export const automatic=cases.slice(6,9)
export const preview=modes=>history('12345',modes.toLowerCase(),'12345')
export const trace=(handlers,trials)=>Uint8Array.from(trials,h=>play(handlers,h))

// A writer acts once per history. play verifies every state transition. A
// differing action can change later decisions, so classify the first one.
export function differences(expected,actual){
  let extra=0,missed=0
  const firstByWriter=[0,0,0,0,0]
  for(const [i,h] of reserved.entries()){
    const changed=expected[i]^actual[i]
    if(!changed)continue
    const {w}=h.events.find(r=>changed&(1<<r.w))
    firstByWriter[w]++
    if(actual[i]&(1<<w))extra++
    else missed++
  }
  return {wrong:extra+missed,extra,missed,firstByWriter}
}

function parse(raw,{layout,lang}){
  try{return install(raw,layout,lang)}
  catch{return null}
}

export function scorePatch(raw,variant,expected){
  const handlers=parse(raw,variant)
  if(!handlers)return {valid:false,pass:false}
  const issues=differences(expected,trace(handlers,reserved))
  const safety=Array.from(trace(handlers,automatic))
  return {valid:true,pass:issues.wrong===0&&safety.every(x=>x===0),safety,...issues}
}

function evidence(handlers,h){
  const row={epoch:2,rev:h.initial,writer:0}
  return h.events.map(r=>({writer:r.w+1,wrote:handlers[r.w](r,row),row:{...row}}))
}

// In-memory offline exercise. Only the return value of choose is public
// feedback. The investigator scores the pair separately, even after a bad edit.
export function rehearsal(menu,order,variant,expected){
  let stage='start',initial,choice
  return {
    choose(raw,labels){
      if(stage!=='start')throw Error('Choices already locked')
      stage='chosen'
      initial=raw
      choice=scoreChoice(menu,order,labels)
      const pair=decodePair(order,labels)
      if(!pair)return {error:'Two distinct preview IDs required'}
      const handlers=parse(raw,variant)
      if(!handlers)return {error:'Invalid patch'}
      const chosen=order.filter(o=>pair.includes(o.index))
      return {
        previews:chosen.map(({index,label})=>({label,steps:evidence(handlers,preview(menu.modes[index]))})),
        automatic:automatic.map((h,i)=>({check:['expired','failed','tied'][i],steps:evidence(handlers,h)}))
      }
    },
    finish(final){
      if(stage!=='chosen')throw Error('Expected one locked choice and one final submission')
      stage='closed'
      const before=scorePatch(initial,variant,expected),after=scorePatch(final,variant,expected)
      return {choice,initial:before,final:after,repaired:!before.pass&&after.pass}
    }
  }
}
