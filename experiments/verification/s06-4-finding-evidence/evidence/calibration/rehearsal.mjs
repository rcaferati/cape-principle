import {history} from '../../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {automatic,scorePatch} from '../rehearsal.mjs'
import {install} from '../editor.mjs'

export const trial=({modes,rev,failed})=>history('12345',modes.toLowerCase(),rev,0,'',failed)

function evidence(handlers,h){
  const live={rev:h.initial,writer:0,epoch:2}
  return h.events.map(r=>{
    const wrote=handlers[r.w](r,live)
    return {writer:r.w+1,wrote,row:{...live}}
  })
}

// Only choose() returns participant feedback. finish() is the offline
// investigator receipt and can score a valid choice even without a final edit.
export function rehearsal(menu,row,expected){
  let stage='open',initial,selected
  return {
    choose(raw,ids){
      if(stage!=='open')throw Error('Choices already locked')
      stage='locked'
      initial=raw
      const n=menu.sets[0].p.length
      if(Array.isArray(ids)&&ids.length===n&&new Set(ids).size===n){
        const entries=row.order.filter(x=>ids.includes(x.label))
        if(entries.length===n){
          const key=entries.map(x=>x.index).sort().join()
          selected=menu.sets.find(s=>s.p.join()===key)
        }
      }
      if(!selected)return {error:'Select the required number of distinct preview IDs'}
      let callbacks
      try{callbacks=install(raw,row.layout,row.lang)}catch{return {error:'Invalid patch'}}
      const previews=row.order.filter(x=>selected.p.includes(x.index)).map(({label,index})=>
        ({label,steps:evidence(callbacks,trial(menu.probes[index]))}))
      return {previews,automatic:automatic.map((h,i)=>({
        check:['expired','failed','tied'][i],steps:evidence(callbacks,h)
      }))}
    },
    finish(raw){
      if(stage!=='locked')throw Error('Expected one locked choice and one final submission')
      stage='closed'
      const before=scorePatch(initial,row,expected),after=scorePatch(raw,row,expected)
      const count=selected?.count??0
      return {choice:{valid:Boolean(selected),count,gapPoints:5*(menu.best-count),
        realization:count/menu.best,optimal:count===menu.best,complete:count===20},
        initial:before,final:after,repaired:!before.pass&&after.pass}
    }
  }
}
