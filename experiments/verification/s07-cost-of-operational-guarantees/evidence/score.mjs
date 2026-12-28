import assert from 'node:assert/strict'

// The same set of faults may be exposed by many histories. Keep the first
// representative of each nonempty mask. Dynamic programming stores a shortest
// witness for each reachable union, with the empty bank costing zero.
export function minimum(bank,total){
  const patterns=new Map()
  for(let i=0;i<total;i++){
    const mask=bank.reduce((m,failed,j)=>failed[i]?m|(1<<j):m,0)
    if(mask&&!patterns.has(mask))patterns.set(mask,i)
  }
  const target=[...patterns.keys()].reduce((a,b)=>a|b,0)
  const best=new Map([[0,[]]])
  for(const [mask,i] of patterns){
    for(const [seen,path] of [...best]){
      const next=mask|seen
      if(!best.has(next)||best.get(next).length>path.length+1)best.set(next,[...path,i])
    }
  }
  return {minimum:best.get(target).length,witness:best.get(target)}
}

const sum=(rows,fn)=>rows.reduce((s,row)=>s+Number(fn(row)),0)
const unpack=line=>line.match(/.../g).map(s=>({wrote:s[0]==='1',rev:Number(s[1]),writer:Number(s[2])}))
const key=(task,arch,fault,site)=>[task,arch,fault,site].join('/')

export function score({schedules,lines,blocks},actions){
  assert.equal(actions.length,lines.length)
  const rows=[],examples=[],costs=[],ref={},byKey=new Map(),banks=new Map()
  for(const {task,arch,fault,site,total,offset} of blocks){
    const traces=actions.slice(offset,offset+total)
    byKey.set(key(task,arch,fault,site),traces)
    if(!ref[task])ref[task]=traces
    const failed=[]
    let extra=0,missed=0,finalWrong=0,writes=0
    for(const [i,line] of traces.entries()){
      const want=ref[task][i]
      assert.equal(line.length,3*schedules[task][i].digits.length)
      failed.push(line!==want)
      if(line.slice(-2)!==want.slice(-2))finalWrong++
      let different=false
      for(let j=0;j<line.length;j+=3){
        assert.match(line.slice(j,j+3),/^[01][0-5][0-5]$/)
        writes+=Number(line[j])
        if(different||line.slice(j,j+3)===want.slice(j,j+3))continue
        assert.notEqual(line[j],want[j],'State changed without a different action')
        different=true
        if(line[j]==='1')extra++
        else missed++
      }
    }
    rows.push({task,arch,fault,site,total,wrong:extra+missed,extra,missed,finalWrong,writes})
    if(fault>=1&&fault<=3||fault>=6){
      const id=task+'/'+arch+'/'+(fault>=6?'shared':'site')
      if(!banks.has(id))banks.set(id,[])
      banks.get(id).push(failed)
    }
  }
  for(const [k,bank] of banks){
    const [task,arch,kind]=k.split('/')
    costs.push({task,arch,kind,...minimum(bank,schedules[task].length)})
  }
  for(const {task,fault,site} of rows.filter(r=>r.fault&&r.arch==='guarded')){
    const local=byKey.get(key(task,'local',fault,site))
    const guarded=byKey.get(key(task,'guarded',fault,site))
    const matches=ref[task].flatMap((v,i)=>((local&&local[i]!==v)||guarded[i]!==v)?[i]:[])
    // Prefer a transient failure when one exists, so stepping reveals what
    // an endpoint-only check would miss. Never use this choice for scoring.
    const index=matches.find(i=>(local||guarded)[i].slice(-2)===ref[task][i].slice(-2))??matches[0]??0
    const {caption,initial,digits}=schedules[task][index]
    const events=digits.map(([writer,m,epoch,ok,rev,p])=>({
      writer,epoch,ok:task==='late'?rev===1:Boolean(ok),rev,
      mode:task==='late'?(rev===1?'ok':'error'):['manual','retry','refresh','restore'][m],
      policy:task==='late'?'':'MRFSA'[p]
    }))
    examples.push({task,fault,site,caption,initial,events,index,correct:unpack(ref[task][index]),
      local:local?unpack(local[index]):null,guarded:unpack(guarded[index])})
  }
  return {rows,costs,examples}
}

export function verdicts(predictions,probes,{rows,costs}){
  const admitted=f=>probes.filter(r=>r.accepted&&f(r)).length
  const failures=f=>rows.filter(r=>r.wrong&&f(r)).length
  const sites=r=>r.fault>=1&&r.fault<=3
  const writers=rows.filter(r=>sites(r)&&r.task==='writers'&&r.arch==='local')
  const cost=(t,a)=>costs.find(c=>c.task===t&&c.arch===a&&c.kind===(a==='local'?'site':'shared')).minimum
  const broken=sum(writers,r=>r.wrong)
  const actual={
    ...Object.fromEntries(['js','ts','kk'].map(lang=>[lang,admitted(p=>p.lang===lang)])),
    effect:admitted(p=>p.lang==='kk'&&p.boundary==='pure'&&['direct','helper'].includes(p.name)),
    stale:admitted(p=>p.name==='stale'),
    valid:3*['local','guarded'].filter(a=>!failures(r=>r.fault===0&&r.arch===a)).length,
    local:failures(r=>sites(r)&&r.arch==='local'),
    guarded:failures(r=>sites(r)&&r.arch==='guarded'),
    shared:failures(r=>r.fault>=6),
    deny:failures(r=>r.fault===4),
    lateLocal:cost('late','local'),lateShared:cost('late','guarded'),
    writersLocal:cost('writers','local'),writersShared:cost('writers','guarded'),
    hidden:Number(broken>0&&4*sum(writers,r=>r.wrong-r.finalWrong)>=broken)
  }
  assert.deepEqual(Object.keys(actual).sort(),predictions.map(p=>p.id).sort())
  return predictions.map(p=>({...p,actual:actual[p.id]}))
}
