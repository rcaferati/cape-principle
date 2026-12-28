import assert from 'node:assert/strict'

export const variants=['local','guard','scoped','broad','late',
  'local-account-1','local-account-2','local-account-3','local-account-4','guard-account','scoped-account',
  'local-live-1','local-live-2','local-live-3','local-live-4','guard-live','scoped-live','blind','visible']
const widths={private:1,pairs:2,shared:4}
function* orders(prefix='',pending='1234'){
  if(!pending.length)yield prefix
  for(const c of pending)yield* orders(prefix+c,pending.replace(c,''))
}
export function* schedules(){
  for(const layout of Object.keys(widths))for(const order of orders()){
    for(const mode of ['plain','repeat','echo','peer','swap','race']){
      const positions=mode==='plain'?[-1]:mode==='peer'?[1,2,3]:[0,1,2,3]
      for(const j of positions){
        const steps=Array.from(order)
        let g=-1
        if(mode==='repeat'||mode==='echo')steps.splice(j,0,order[j])
        if(mode==='swap'||mode==='race'){steps.splice(j,0,'9');steps.push('8','6')}
        if(mode==='peer')g=j
        if(mode==='race'||mode==='echo')g=j+1
        yield [layout,order,mode,j,steps.join(''),g]
      }
    }
  }
}
const bit=i=>1<<i
const leader=mask=>mask?32-Math.clz32(mask):0
const field=(mask,account)=>mask?leader(mask)+4*account:0
const receipt=(kind,pub,live,display)=>kind+pub+live.toString(16)+display.join('')
function event(value,width){
  const writer=(value-1)%4,slot=Math.floor(writer/width)
  return {writer,slot,account:+(value>4),mask:((1<<width)-1)<<(slot*width)}
}
// Reference: recompute all settings from the remaining eligible owners.
export function reference(layout,sequence,silent=false){
  const width=widths[layout],slots=4/width
  let account=0,remaining=[1,2,3,4]
  const show=()=>Array.from({length:slots},(_,s)=>{
    const rank=remaining.filter(x=>Math.floor((x-1)/width)===s).at(-1)
    return rank?rank+4*account:0
  })
  const states=[]
  for(const id of Array.from(sequence,Number)){
    const before=show()
    let kind='n',publication='-'
    if(id===9){account=1;remaining=[1,2,3,4];kind='s';publication='*'}
    else if(!silent&&remaining.includes(id-4*account)){
      remaining=remaining.filter(x=>x!==id-4*account)
      kind='y'
      const after=show(),i=after.findIndex((x,s)=>x!==before[s])
      if(i>=0)publication=String(after[i])
    }
    states.push(receipt(kind,publication,remaining.reduce((v,i)=>v+bit(i-1),0),show()))
  }
  return states
}
function inspect(omit){
  return (state,command,counts)=>{
    if(omit!=='account'){
      counts[0]++
      if(command.account!==state.account)return false
    }
    if(omit!=='live'){
      counts[1]++
      if(!(state.live&bit(command.writer)))return false
    }
    return true
  }
}
function replacement(mask,writer,account){
  return leader(mask)===writer+1?String(field(mask&~bit(writer),account)):'-'
}
// In-place writers share the same authoritative registry. Local creates
// a separately changeable permission policy and handler per writer.
function handler(omission){
  const allowed=inspect(omission)
  return (state,cmd,counters)=>{
    if(!allowed(state,cmd,counters))return ['n','-']
    const publication=replacement(state.live&cmd.mask,cmd.writer,state.account)
    state.live&=~bit(cmd.writer)
    if(publication!=='-')state.display[cmd.slot]=+publication
    return ['y',publication]
  }
}
// A pure decision is independent of current state after snapshot creation.
// The final two fields instrument predicates, outside the effect packet.
function transition(snapshot,cmd,omit){
  const checks=[0,0]
  const accept=inspect(omit)(snapshot,cmd,checks)
  const pub=accept?replacement(snapshot.live,cmd.writer,snapshot.account):'-'
  return {packet:[cmd.writer,snapshot.stamp,accept?'y':'n',pub],checks}
}
export function simulate(layout,sequence,g,variant){
  const [type,omit,site]=variant.split('-'),width=widths[layout],slots=4/width
  const local=type==='local', pure=!local&&type!=='guard'
  const versions=!pure||type==='blind'||type==='visible'?0:type==='broad'?1:slots
  const early=pure&&type!=='late'
  const initialize=account=>({account,live:15,version:Array(versions).fill(0),
    display:Array.from({length:slots},(_,s)=>account*4+width*(s+1))})
  let state=initialize(0),waiting=null
  const counters=[0,0,0,0,0,0,5+slots+versions,0,0,0,0]
  const inPlace=local?Array.from({length:4},(_,i)=>handler(+site===i+1?omit:null)):pure?null:[handler(omit)]
  const counter=s=>type==='broad'?0:s
  const stamp=s=>type==='blind'?null:state.account+'/'+(type==='visible'?state.display[s]:state.version[counter(s)])
  function prepare(cmd){
    const snap={account:state.account,live:state.live&cmd.mask,stamp:stamp(cmd.slot)}
    const {packet,checks}=transition(snap,cmd,omit)
    counters[0]+=checks[0];counters[1]+=checks[1]
    counters[4]+=width+2;counters[5]+=packet.length
    counters[7]=Math.max(counters[7],waiting?2:1)
    return packet
  }
  function execute(cmd,packet){
    if(type!=='blind'){
      counters[2]++
      if(packet[1]!==stamp(cmd.slot)){
        counters[8]++
        packet=prepare(cmd)
      }
    }
    const [writer,,decision,pub]=packet
    if(decision==='y'){
      state.live&=~bit(writer)
      if(versions)state.version[counter(cmd.slot)]++
      if(pub!=='-')state.display[cmd.slot]=+pub
    }
    return [decision,pub]
  }
  const trace=[]
  for(let t=0;t<sequence.length;t++){
    if(early&&g===t+1)waiting=prepare(event(+sequence[g],width))
    const value=+sequence[t]
    let response
    if(value===9){
      state=initialize(1)
      response=['s','*']
    }else{
      const cmd=event(value,width)
      counters[3]++
      if(!pure)response=inPlace[local?cmd.writer:0](state,cmd,counters)
      else{
        let proposal
        if(early&&t===g){
          assert(waiting)
          proposal=waiting
          waiting=null
        }else proposal=prepare(cmd)
        response=execute(cmd,proposal)
      }
      if(response[0]==='y')counters[9]++
      if(response[1]!=='-')counters[10]++
    }
    trace.push(receipt(...response,state.live,state.display))
  }
  assert.equal(waiting,null)
  return [trace,counters]
}
export function errors(expected,trace){
  const result=Array(9).fill(0)
  for(const [t,a] of expected.entries()){
    const b=trace[t]
    if(a===b)continue
    result[0]++
    for(let j=3;j<a.length;j++)if(a[j]!==b[j])result[1]++
    const diff=parseInt(a[2],16)^parseInt(b[2],16)
    for(let j=0;j<4;j++)if(diff&bit(j))result[2]++
    if(a[0]!==b[0])result[3]++
    if(a[1]!==b[1])result[a[1]==='-'?5:b[1]==='-'?4:6]++
  }
  result[7]=+(expected.at(-1).slice(2)!==trace.at(-1).slice(2))
  result[8]=+(expected.at(-1).slice(3)!==trace.at(-1).slice(3))
  return result
}
export function replay(){
  const cases=[],controls=[[0,0],[0,0],[0,0]]
  for(const args of schedules()){
    const [layout,,,,sequence,g]=args
    const expected=reference(layout,sequence)
    const runs=variants.map(name=>{
      const [steps,meter]=simulate(layout,sequence,g,name)
      return [steps.join('|'),meter,errors(expected,steps)]
    })
    const correct=runs[0][0].split('|')
    const extra=receipt('n','0',15,Array(4/widths[layout]).fill(0))
    const trials=[correct,reference(layout,sequence,true),[extra,...correct]]
    for(const [k,trial] of trials.entries()){
      if(trial.at(-1).slice(2)===expected.at(-1).slice(2))controls[k][0]++
      if(trial.join('|')===expected.join('|'))controls[k][1]++
    }
    cases.push([...args,expected.join('|'),runs])
  }
  return {variants,cases,controls}
}
