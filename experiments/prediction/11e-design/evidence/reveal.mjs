import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {checkFreeze} from './lock.mjs'
import {read} from './design-lock.mjs'
import {cases} from './gallery.mjs'
import {summarize} from './metrics.mjs'
import {compare} from './compare.mjs'

export function evaluate(){
  checkFreeze()
  const p=JSON.parse(read('predictions.json')),albums=JSON.parse(read('albums.json'))
  const choose=runInNewContext(read('controller.js')+'\nchoose')
  const issue=runInNewContext(read('workshop.js')+'\nissue')
  const rows=[...cases(albums,'test')],choices=[],outcomes=[]
  assert.equal(rows.length,6912)
  for(const [i,{album,view,budget,arm}] of rows.entries()){
    const previous=rows[i-arm].view
    const project=v=>({budget:v.budget,offers:v.offers.map(({base,hint,masks})=>({base,hint,masks}))})
    assert.deepEqual(project(view),project(previous))
    const k=choose(structuredClone(view))
    assert([0,1,2].includes(k))
    choices.push(k)
    const successes=album.offers.map((offer,j)=>{
      let result=0
      for(let w=0;w<4;w++){
        const manual=issue(offer,budget,w,null)
        const attempt=issue(offer,budget,w,view.restore)
        assert.equal(attempt.published,attempt.receipt)
        if(arm===0||arm===1||arm===2)assert.deepEqual(attempt,manual)
        if(arm!==0)assert.equal(manual.receipt,!!(outcomes[i-arm][j]&(1<<w)))
        assert(!manual.receipt||attempt.receipt,'An original success is missing')
        if(attempt.receipt)result|=1<<w
      }
      return result
    })
    assert.deepEqual(successes,p.outcomes[i])
    outcomes.push(successes)
  }
  const r={choices,outcomes,stats:summarize(rows,choices,outcomes)}
  r.comparison=compare(rows,p,r)
  return {p,albums,r}
}
