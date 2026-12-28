// Agent-visible calls on a fixed path. Checkpoints are scheduled before
// the interruption. Only the rollback target is revealed at the branch.
const UndoStudy = (() => {
  'use strict'
  const modes = ['manual','checkpoints','history']
  const defaults = {n:8, every:4, price:1, depth:3, writer:0, scoped:false}
  function state(i) { return 'ABCDEFGH'.slice(0,i) + '·'.repeat(8-i) }
  function study(q=defaults) {
    const {n,every,price,depth,writer,scoped} = q
    if (![n,depth,writer].every(Number.isInteger) || n<1 || n>8 || depth<1 || depth>8 ||
        writer<0 || writer>8 || ![2,3,4,8].includes(every) || ![1,2].includes(price) ||
        typeof scoped !== 'boolean') throw RangeError('Invalid timeline')
    const noteAt = i => Number(writer>0 && writer<=i)
    const saved = []
    for (let i=0;i<n;i+=every) saved.push({i,note:noteAt(i),safe:scoped||noteAt(i)===noteAt(n)})
    const solutions = {}
    for (const mode of modes) {
      const trace = []
      function record(op,i,cost,action) { trace.push({op,i,cost,action,state:state(i),note:noteAt(i)}) }
      if (mode==='history') record('enroll',0,1,'Enable history')
      for (let i=0;i<n;i++) {
        if (mode==='checkpoints' && i%every===0) record('save',i,price,'Save revision '+i)
        record('write',i+1,1,'Add '+state(i+1)[i])
      }
      const spent = trace.reduce((s,r)=>s+r.cost,0)
      const plans = []
      for (let t=0;t<=n;t++) {
        // A reset can jump to a stored point. Using a second reset discards
        // the first one's effect, so an optimal path needs at most one.
        let source = n, cost = n-t
        const options = mode==='checkpoints' ? saved.filter(s=>s.safe).map(s=>s.i)
          : mode==='history' ? [Math.max(t,n-depth)] : []
        for (const i of options) {
          const next = 1+Math.abs(t-i)
          if (next < cost) { source = i; cost = next }
        }
        const steps = []
        function step(op,i,action) {
          steps.push({op,i,cost:1,action,state:state(i),note:noteAt(n)})
        }
        if (source!==n) step('jump',source,(mode==='history'?'Undo through ':'Restore ')+source)
        let cur = source
        while (cur!==t) {
          const forward = t>cur
          const letter = forward ? state(cur+1)[cur] : state(cur)[cur-1]
          cur += forward ? 1 : -1
          step(forward?'redo':'inverse',cur,(forward?'Add ':'Remove ')+letter)
        }
        step('verify',cur,'Verify tiles and note')
        plans.push({target:t,source,steps,total:spent+cost+1})
      }
      solutions[mode]={trace,spent,plans}
    }
    return {q:{...q},saved,note:noteAt(n),solutions}
  }
  function sweep() {
    const rows = []
    // Factor out the controls independent of a policy. This compact table
    // reconstructs every choice exposed in the viewer.
    for (let n=1;n<=8;n++) {
      const row = {n, manual:study({...defaults,n}).solutions.manual.plans.map(p=>p.total),history:[],checkpoints:[]}
      for (let depth=1;depth<=8;depth++)
        row.history.push(study({...defaults,n,depth}).solutions.history.plans.map(p=>p.total))
      for (const every of [2,3,4,8]) for (const price of [1,2]) {
        const lookup = {every,price,whole:[],scoped:null}
        for(let writer=0;writer<=8;writer++)
          lookup.whole.push(study({...defaults,n,every,price,writer}).solutions.checkpoints.plans.map(p=>p.total))
        lookup.scoped=study({...defaults,n,every,price,scoped:true}).solutions.checkpoints.plans.map(p=>p.total)
        row.checkpoints.push(lookup)
      }
      rows.push(row)
    }
    return {format:'Arrays list total calls to each target from revision 0 through n. History rows index retained depth 1..8. Whole rows index writer 0..8. Scoped preserves the live note.',rows}
  }
  return {defaults,modes,study,state,sweep}
})()
if (typeof module!=='undefined') module.exports = UndoStudy
