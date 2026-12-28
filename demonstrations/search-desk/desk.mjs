// The browser and exhaustive runner share this file. All effects stay in memory.
export const panels = Object.freeze({
  overlap:  ['A','B','C','B-R','B-F','B-C','B-P','C-off'],
  preview:  ['A','B','C','B-R','B-F','B-C','B-P','C-off'],
  extension:['A','B','C','B-S']
})
export const fields = panel => panel === 'extension' ? 'RFCPS' : 'RFCP'
export const alphabet = panel => panel === 'extension' ? 'rRfFcCpPsS' : 'rRfFcCpP'
export const names = {R:'Results',F:'Filters',C:'Count',P:'Preview',S:'Suggestions'}
export const origin = token => token === token.toLowerCase() ? 1 : 2
export const tokenOf = (field,revision) => revision === 1 ? field.toLowerCase() : field

// Distinct synthetic payloads make every cross-revision mix observable.
export function query(rev, text, rows, filters, count, suggestion, preview) {
  const data = {R:rows, F:filters, C:count, S:suggestion, P:{id:rows[0]?.id, text:preview}}
  const replies = {}
  for (const [field,value] of Object.entries(data)) {
    replies[field] = Object.freeze({field,rev,value})
  }
  return {rev,text,replies}
}

export const samples = [
  query(1,'Eye',[{id:'iris',title:'Iris structure'},{id:'vision',title:'Visual acuity'}],
    'All traits',24,'Eye anatomy','Structure of the iris'),
  query(2,'Eye color',[{id:'color',title:'Eye color'},{id:'pigment',title:'Iris pigmentation'}],
    'Pigmentation',6,'Iris color','Variation in iris color')
]

function start(q) {
  return {rev:q.rev, text:q.text, url:'?q='+encodeURIComponent(q.text),
    selected:null, R:null, F:null, C:null, P:null, S:null}
}

export function display(state,key) {
  const reply = state[key]
  if (!reply) return state.R?.value.length === 0 && key === 'P' ? 'No preview' : 'Loading…'
  if (key === 'R') return reply.value[0]?.title ?? 'No results'
  if (key === 'P') return reply.value.text
  return String(reply.value)
}

// A and B use event-specific callbacks. B adds a local freshness decision
// in each callback. omit names one fault-injection site. A has no checks.
function uncoordinated(state,e,issue) {
  switch (e.field) {
    case 'R':
      state.R=e
      state.selected=e.value[0]?.id ?? null
      if (state.selected !== null) issue('P',e.rev,state.selected)
      break
    case 'P': state.P=e; break
    case 'F': state.F=e; break
    case 'C': state.C=e; break
    case 'S': state.S=e; break
    default: throw Error('Unknown callback')
  }
  return true
}

function coordinated(state,e,issue,cost,omit) {
  switch (e.field) {
    case 'R':
      if (omit !== 'R') {
        cost.checks++
        if (e.rev !== state.rev) return false
      }
      state.R=e
      state.selected=e.value[0]?.id ?? null
      if (state.selected !== null) issue('P',e.rev,state.selected)
      break
    case 'P':
      if (omit !== 'P') {
        cost.checks++
        if (e.rev !== state.rev) return false
      }
      state.P=e
      break
    case 'F':
      if (omit !== 'F') {
        cost.checks++
        if (e.rev !== state.rev) return false
      }
      state.F=e
      break
    case 'C':
      if (omit !== 'C') {
        cost.checks++
        if (e.rev !== state.rev) return false
      }
      state.C=e
      break
    case 'S':
      if (omit !== 'S') {
        cost.checks++
        if (e.rev !== state.rev) return false
      }
      state.S=e
      break
    default: throw Error('Unknown callback')
  }
  return true
}

// C is a pure transition. The only way to request a preview is a command
// returned by an admitted transition. The driver interprets that command.
export function transition(state,e,guard=true) {
  if (guard && e.rev !== state.rev) return {state,command:null,checked:true}
  const next = {...state,[e.field]:e}
  let command=null
  if (e.field==='R') {
    next.selected=e.value[0]?.id ?? null
    if (next.selected !== null) command={field:'P',rev:e.rev,id:next.selected}
  }
  return {state:next,command,checked:guard}
}

export function createDesk(variant,extended=false) {
  if (!panels[extended?'extension':'overlap'].includes(variant)) throw Error('Unknown implementation')
  let state=null
  const pending=new Map()
  const cost={requests:0,writes:0,staleWrites:0,checks:0,skipped:0}
  const omit=variant.slice(2)
  function issue(field,rev,id=null) {
    const key=field+rev
    if (pending.has(key)) throw Error('Duplicate request')
    pending.set(key,id)
    cost.requests++
  }
  function submit(q) {
    if (state && state.rev>=q.rev) throw Error('A fresh revision is required')
    state=start(q)
    for (const f of (extended?'RFCS':'RFC')) issue(f,q.rev)
  }
  function receive(e) {
    const key=e.field+e.rev
    if (!pending.has(key)) {
      cost.skipped++
      return '.'
    }
    if (e.field==='P' && pending.get(key)!==e.value.id) throw Error('Preview target')
    pending.delete(key)
    let accepted
    if (variant==='A') accepted=uncoordinated(state,e,issue)
    else if (variant[0]==='B') accepted=coordinated(state,e,issue,cost,omit)
    else {
      const out=transition(state,e,variant!=='C-off')
      if (out.checked) cost.checks++
      accepted=state!==out.state
      state=out.state
      if (out.command) issue(out.command.field,out.command.rev,out.command.id)
    }
    if (!accepted) return '-'
    cost.writes++
    // Observer only. This check never controls the worker or its writes.
    if (e.rev!==state.rev) cost.staleWrites++
    return '+'
  }
  return {submit,receive,cost,get state(){return state},get pending(){return pending.size}}
}

export const legal = (panel,s) => Object.hasOwn(panels,panel) &&
  s.length===alphabet(panel).length && [...alphabet(panel)].every(ch=>s.includes(ch)) &&
  s.indexOf('r')<s.indexOf('p') && s.indexOf('R')<s.indexOf('P') &&
  (panel!=='preview'||s[0]==='r')

function allowed(remaining,ch) {
  return !(ch==='p' && remaining.includes('r') || ch==='P' && remaining.includes('R'))
}

// Generate only linear extensions, in alphabet order, without any clock.
export function* schedules(panel) {
  function* next(tail,prefix) {
    if (!tail.length) { yield prefix; return }
    for (let i=0;i<tail.length;i++) {
      if (!allowed(tail,tail[i])) continue
      yield* next(tail.slice(0,i)+tail.slice(i+1),prefix+tail[i])
    }
  }
  const all=alphabet(panel)
  if (panel==='preview') yield* next(all.slice(1),'r')
  else yield* next(all,'')
}

// Rank and unrank without materializing 907,200 schedules in the browser.
function completions(tail) {
  let n=1
  for (let i=2;i<=tail.length;i++) n*=i
  if (tail.includes('R')) n/=2
  if (tail.includes('r')) n/=2
  return n
}
export function address(panel,input) {
  const lookup=typeof input==='string'
  let tail=alphabet(panel), order='', rank=lookup?0:input
  if (panel==='preview') { tail=tail.slice(1); order='r' }
  if (lookup ? !legal(panel,input) : !Number.isInteger(rank)||rank<0||rank>=completions(tail))
    throw RangeError('Schedule outside panel')
  while (tail) {
    for (let i=0;i<tail.length;i++) {
      const ch=tail[i]
      if (!allowed(tail,ch)) continue
      const rest=tail.slice(0,i)+tail.slice(i+1)
      const size=completions(rest)
      if (lookup ? ch===input[order.length] : rank<size) {
        order+=ch
        tail=rest
        break
      }
      rank+=lookup?size:-size
    }
  }
  return lookup ? rank : order
}

export function terminal(state,panel) {
  let vector=''
  for (const f of fields(panel)) vector+=state[f]?.rev ?? '0'
  return vector
}
export const verdict = v => v.includes('0')?'loading':!v.includes('1')?'correct':!v.includes('2')?'stale':'mixed'

// Step zero is the point just after both submissions, with r already
// accounted for in the preview panel. Each following frame costs one slot.
export function trace(panel,order,variant) {
  if (!legal(panel,order)) throw Error('Illegal order')
  const desk=createDesk(variant,panel==='extension')
  desk.submit(samples[0])
  if (panel==='preview') desk.receive(samples[0].replies.R)
  desk.submit(samples[1])
  function frame(token,action) {
    return {token,action,state:{...desk.state},cost:{...desk.cost},pending:desk.pending}
  }
  const frames=[frame('','')]
  for (const token of order.slice(panel==='preview'?1:0)) {
    const e=samples[origin(token)-1].replies[token.toUpperCase()]
    frames.push(frame(token,desk.receive(e)))
  }
  return frames
}
