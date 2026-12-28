'use strict'
const {inputs,traces,runs,tables,forecasts,histories,slots,seal} = window.S14
const el = id => document.getElementById(id)
const num = id => Number(el(id).value)
const put = (id,text) => { el(id).textContent = text }
const html = (id,body) => { el(id).innerHTML = body }
const fmt = n => n.toLocaleString('en-US')
const all = n => Array.from({length:n},(_,i)=>i)
function options(id,pairs,current) {
  el(id).replaceChildren(...pairs.map(([k,name]) => new Option(name,k)))
  el(id).value = String(current)
}
const index = new Map(inputs.slice(0,runs.length).map((s,i)=>[s,i]))
const storeWords = Array.from({length:6},()=>[])
inputs.slice(0,runs.length).forEach(s => {
  if (s.startsWith('3 0 0 ') && s.endsWith(' 3 0')) {
    const z=s.split(' ')
    if (z[4]==='0') storeWords[Number(z[3])].push(z[5])
  }
})
const names = ['Local checks','Shared gate','Proposal + executor']
const policies = ['Correct rule','One faulty rule','All faulty','Block everything','Value only','First site only']
const arms = ['Neither','A only','B only','A + B']
const families = [
  ['Depth','Branches','Reply','Edges'],
  ['','Registers','Order','Panels'],
  ['','Input','','Listeners'],
  ['Stores','Values','Order','Listeners']
]
const modes = [['One register','Separate'],['Echo','Save 7 again','Change to 8'],['7 then 7','7 then 8']]
function buildWords() {
  const f = num('family')
  const words = f===0 ? ['Stale','Fresh'] : f===1 ? ['AaBb','BbAa','ABba','BAab','ABab','BAba']
    : f===3 ? storeWords[num('size')] : ['0']
  options('word',words.map((s,i)=>[f===0||f===2 ? i : s,s]), f===1?'ABab':f===3?'AB'.repeat(num('size')):0)
}
function setup() {
  const f = num('family')
  ;['size','var','word','mask'].forEach((id,i)=>{
    const label = el(id+'Label')
    label.textContent = families[f][i]
    label.parentNode.hidden = !label.textContent
  })
  options('policy',policies.map((s,i)=>[i,s]).filter(([i])=>i!==4||f>1),1)
  options('size',all(5).map(i=>[i+(f===3),i+(f===3)]), f===3?5:f===0?4:0)
  options('variant',f ? modes[f-1].map((s,i)=>[i,s]) : [[1,'1'],[2,'2'],[3,'3']],f?0:3)
  options('mask',arms.map((s,i)=>[i,s]),3)
  buildWords()
  compare()
}

let current
function compare() {
  const f=num('family'), p=num('policy'), n=num('size'), v=num('variant'), w=el('word').value, m=num('mask')
  const ids=all(3).map(a=>index.get([f,a,p,n,v,w,m,0].join(' ')))
  const rows=ids.map(i=>runs[i]), ticks=ids.map(i=>traces[i].split(' '))
  const end=ticks[0].length, first=Math.min(...rows.map(r=>r[3]||Infinity))
  current = {f,p,n,v,w,m,ids,rows,ticks,end,first}
  el('tick').max=end
  el('tick').value=end
  el('first').disabled=!isFinite(first)
  put('sample',['FIFO · '+end+' records','Order '+w+' · 4 events','8 ticks · one input',storeWords[n]?.length+' orders · '+(2*n)+' saves due'][f])
  put('question',[
    +w?'Can a fresh reply reach every copy?':'How far can one stale reply travel?',
    'Who owns the setting after a panel closes?',
    v?'Can the store save a new revision exactly once?':'Can a stored value trigger another save of itself?',
    'Can both listeners save each revision exactly once per store?'
  ][f])
  put('maskNote',[
    'A connects node 0 to 1. B connects 1 to '+(v+1)+'. Only edges within the tree exist. Removing an edge leaves fresh updates due.',
    'Uppercase opens a panel and lowercase closes it. The last panel still open owns its register. A wrong owner can also leave a required transition unpaid.',
    'A refreshes the screen. B saves to storage. Only duplicate storage saves count as harm. A final emission is pending even if its receiver is disabled.',
    'A and B each visit every store in ascending order. Their interleaving repeats for the second revision. Both rounds have their own deadline.'
  ][f])
  const site=['the root','panel A','the screen listener','store 1'][f]
  const detail=[
    'Every site uses the correct rule. Check that permitted work survives as you change the input.',
    'One faulty copy affects only '+site+' with local checks. In the other two designs, every caller relies on the same faulty copy.',
    'Every site now makes the unsafe decision. All three designs have the same exposure.',
    'Refusing every offer prevents forbidden writes. Check the missing count to see which obligations remain.',
    'Value checks discard a new revision of the same value. Changing the second value tests whether that explains the missing work.',
    'All designs now make the mistake only at '+site+'. The affected writers are identical across placements.'
  ][p]
  put('ruleNote',detail)
  const comparison=p===1?5:p===5?1:p===0?1:0
  put('contrast',['Try the correct rule','Break one rule','','','','Match the affected writers'][comparison])
  el('contrast').onclick=()=>{el('policy').value=comparison;compare()}
  const measures=['Forbidden','Missing','Harm depth','First breach','Dispatches','Checks','Proposals','Publications','Pending','Interaction']
    .map((s,col)=>[s,...rows.map(row=>row[col]===-1||(col===3&&!row[col])?'—':row[col])])
  const masks=arms.map((s,j)=>['H · '+s,...ids.map(i=>runs[i-m+j][0])])
  html('measurements',[...measures,...masks].map(([s,...r])=>'<tr><td>'+s+'</td>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join(''))
  renderTick()
}

function events(tokens) {
  const {f,n,v,w,m}=current
  const open=[[],[]], saved=new Set()
  return tokens.map((token,i)=>{
    const site=Number(token.slice(0,-3)), action=token.at(-2), rev=Number(token.at(-1))
    let bad=false, context='', why=''
    if (token==='.') return {token,site:-1,status:'off',text:'Idle'}
    if (f===0) {
      const parent=site ? Math.floor((site-1)/v) : null
      context=site?'Node '+site:'Root'
      bad=action==='W' && !+w
      why=site?'Parent '+parent+' delivered the '+(+w?'current':'obsolete')+' reply to node '+site+'.':'The screen still requires genome B. This reply belongs to genome '+(+w?'B.':'A.')
    } else if (f===1) {
      const key=v*(site-1), stack=open[key], event=w[i]
      context=(event===event.toUpperCase()?'Open ':'Close ')+event.toUpperCase()
      if (m&site) {
        if ('AB'.includes(event)) stack.push(site)
        else stack.splice(stack.indexOf(site),1)
        const ideal=stack.at(-1)??0
        bad=action==='W'&&rev!==ideal
        why='The required owner is '+['the base setting','panel A','panel B'][ideal]+'. '+(bad?'Restoring a saved snapshot installs the wrong owner.':'')
      }
    } else if (f===2) {
      context=site===1?'Screen':'Store'
      bad=site===2 && action==='W' && (rev===1||saved.has(rev))
      if (site===2&&action==='W') saved.add(rev)
      why=bad?'This revision has already been saved. Publishing it again sends a new screen notification.':
        action==='W'?'A publication sends another notification to the '+(site===1?'store.':'screen.'):'No new notification follows.'
    } else {
      const round=1+Math.floor(i/(2*n)), code=site+'-'+round
      context=w[i%(2*n)]+' → store '+site
      bad=action==='W'&&saved.has(code)
      if (action==='W') saved.add(code)
      why='Revision '+round+' carries value '+(round===2&&v?8:7)+'. '+(bad?'The other listener already saved it here.':'Each store owes one save per revision.')
    }
    const status=bad?'bad':action==='W'?'good':action==='R'?'deny':'off'
    const result=bad?['stale','wrong owner','duplicate','duplicate'][f]:action==='D'?'disabled':action==='R'?'refused':f===1?'owner '+['base','A','B'][rev]:'saved r'+rev
    return {token,site,status,text:context+' · '+result,why:action==='D'?'This callback is disabled.':why}
  })
}

// Draw each actual record once. Only the cascade uses spatial parentage.
// Other mechanisms display chronological slots, grouped by revision for stores.
function diagram(series,t) {
  const {f,v,n,end}=current
  let edges='', marks=''
  const point = (x,y,r,status,now) => {
    const fill='var(--mark)', stroke=status==='later'?'var(--hair)':'none'
    marks+='<g class="'+status+'">'+(now?'<circle cx="'+x+'" cy="'+y+'" r="'+(r+2)+'" fill="none" stroke="var(--ink)" stroke-width="1"/>':'')
    marks+=status==='deny'?'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" fill="'+fill+'"/>':
      '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>'
    marks+='</g>'
  }
  const line=(a,b,hot)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+(hot?'var(--rust)':'var(--hair)')+'" stroke-width="1" />'
  if (f===0) {
    const at=new Map(series.map((s,i)=>[s.site,i])), coords=[]
    for (let depth=0,id=0;depth<=n;depth++) {
      const count=v**depth
      for (let j=0;j<count;j++,id++) {
        const angle=2*Math.PI*(j+.5)/count-Math.PI/2
        const radius=depth*85/(n||1)
        const xy=v===1?[150,95+radius*2-(n?85:0)]:[150+Math.cos(angle)*radius,95+Math.sin(angle)*radius]
        coords.push(xy)
        const step=at.get(id)
        const status=step===undefined?'off':step<t?series[step].status:'later'
        if (id>0) edges+=line(coords[Math.floor((id-1)/v)],xy,status==='bad')
        point(...xy,depth===0?7:Math.min(6,2*radius/count),status,step===t-1)
      }
    }
  } else {
    const cols=f===3?2*n:end
    series.forEach((entry,i)=>{
      const col=i%cols, row=Math.floor(i/cols), x=18+264*col/(cols-1), y=f===3?60+row*83:95
      const label=f===1?current.w[i]:f===2?(entry.site===1?'A':entry.site===2?'B':'·'):current.w[col]
      const text=(y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14" fill="currentColor" font-family="var(--mono)">'+s+'</text>'
      if (col) edges+=line([x-264/(cols-1),y],[x,y],false)
      if (col===0&&f===3) marks+=text(y-29,'r'+(row+1))
      point(x,y,Math.min(12,80/cols),i<t?entry.status:'later',i===t-1)
      marks+=text(y+27,label)
    })
  }
  return '<svg viewBox="0 0 300 190" aria-hidden="true">'+edges+marks+'</svg>'
}


function renderTick() {
  const t=num('tick')
  const {f,ids,rows,ticks,first,end}=current
  el('prev').disabled=t===1
  el('next').disabled=el('last').disabled=t===end
  put('position','Tick '+t+' / '+end)
  const series=ticks.map(events)
  html('comparison',series.map((list,a)=>{
    const step=list[t-1], [h,miss]=rows[a]
    const total=(v,c,s)=>'<span><b class="'+c+(v?' nonzero':'')+'">'+v+'</b>'+s+'</span>'
    return '<article class="arch" data-line="'+(ids[a]+1)+'"><div><p class="eyebrow">'+['I','II','III'][a]+' &nbsp; / &nbsp; <a href="?line='+(ids[a]+1)+'&amp;t='+t+'#replay">Line '+fmt(ids[a]+1)+'</a></p><h3>'+names[a]+'</h3></div>'+
      diagram(list,t)+'<div class="totals" aria-label="Whole run">'+total(h,'harm','forbidden')+total(miss,'missed','missing')+'</div>'+
      '<p class="step"><code>'+step.token+'</code>'+step.text+'</p></article>'
  }).join(''))
  const active=series.map(s=>s[t-1])
  const selected=active.find(e=>e.status==='bad') || active.find(e=>e.site>=0)
  const notes=[]
  if (t===first) notes.push('First breach at tick '+t+'.')
  if (selected?.why) notes.push(selected.why)
  if (rows.some(r=>r[1]&&r[3]===t)) notes.push(['Fresh records are missing at the deadline.','A required owner change is missing.','The new edit is still unsaved.','At least one store missed this round’s revision.'][f])
  if (f===2 && t===8 && rows.some(r=>r[8])) notes.push('A notification remains in the queue.')
  if (!notes.length) notes.push(!selected?'The queue is empty.':'There is no violation in this slot.')
  put('cause',notes.join(' ')+' Counts cover the whole run.')
}
el('family').onchange=setup
el('size').onchange=()=>{if (num('family')===3) buildWords();compare()}
for (const id of ['variant','word','mask','policy']) el(id).onchange=compare
el('tick').oninput=renderTick
function jump(t) {el('tick').value=t;renderTick()}
el('prev').onclick=()=>jump(num('tick')-1)
el('next').onclick=()=>jump(num('tick')+1)
el('first').onclick=()=>jump(current.first)
el('last').onclick=()=>jump(current.end)
setup()

const assumptions=['All checks trusted','Inspect correctness','Known defective','Trusted rule · inspect bypasses','Inspect rule and bypasses']
const barNames=['All correct · any design','Inspect local checks','Inspect one shared rule','Known defective rule','Trusted rule + bypasses','Unknown rule + bypasses']
const find=(n,a,p)=>tables.find(b=>b.n===n&&b.a===a&&b.p===p)
const longest=t=>t.paths.findIndex(s=>s.length===t.d)
const flag=(x,i)=>x>>i&1
let table
function trustOptions() {
  const old=el('trust').value
  const shared=num('architecture')!==0
  options('trust',assumptions.slice(0,shared?5:2).map((s,i)=>[i,s]),old===''||(!shared&&Number(old)>1)?1:old)
  chooseTable()
}
function chooseTable() {
  const n=num('writers'),a=num('architecture'),p=num('trust')
  table=find(n,a,p)
  el('world').max=table.paths.length-1
  put('worldLimit','0–'+(table.paths.length-1))
  put('bound',table.d)
  const group=[[0,0],[0,1],[1,1],[1,2],[1,3],[1,4]]
  html('bars',group.map(([architecture,mode],i)=>{
    const selected=p===mode&&(!p||Number(!!a)===architecture)
    const d=find(n,architecture,mode).d
    return '<div class="barRow'+(selected?' selected':'')+'"><span>'+(selected?'→ ':'')+barNames[i]+'</span><div class="track"><div style="width:'+d/11*100+'%"></div></div><b>'+d+'</b></div>'
  }).join(''))
  html('growth',group.map(([architecture,mode],i)=>{
    const highlight=p===mode && (!p||Number(!!a)===architecture)
    return '<tr'+(highlight?' class="here"':'')+'><td>'+barNames[i]+'</td>'+all(6).map(k=>'<td'+(k===n?' class="column"':'')+'>'+find(k,architecture,mode).d+'</td>').join('')+'</tr>'
  }).join(''))
  const guide=[
    'Known correct checks on every route settle the verdict immediately. This holds for local checks too.',
    a?'All writers must pass through one rule. Its correctness is one shared fact.':'Each local check has its own correctness bit. A single routed writer with a bad check suffices to fail.',
    'A known defective rule admits any routed stale reply before the owner. Only the routes need inspection.',
    'The shared check is correct. Each writer may still have a separate way around it.',
    'The check can be wrong and every writer may also have a way around it. Both kinds of uncertainty count.'
  ][p]
  put('trustNote',(n?guide:'With no old replies the owner is the only writer. Every schedule passes.')+' The gate and executor have the same bounds.')
  hardest()
}
function hardest() {
  el('world').value=longest(table)
  inspect()
}
function inspect() {
  const {a,p,n,bits,labels,paths,start}=table
  const x=Math.max(0,Math.min(paths.length-1,Math.trunc(num('world'))||0))
  el('world').value=x
  const budget=num('budget')
  const path=[...paths[x]].map(ch=>parseInt(ch,16))
  const asked=path.slice(0,budget)
  const mask=asked.reduce((acc,i)=>acc|(1<<i),0)
  const allowed=all(labels.length).filter(y=>!((y^x)&mask))
  const passing=allowed.filter(y=>labels[y]==='P'), failing=allowed.filter(y=>labels[y]==='F')
  const fact=all(n).map(i=>'R'+(i+1))
  if (p===1 || p===4) fact.push(...(a?['G']:all(n).map(i=>'G'+(i+1))))
  if (p>=3) fact.push(...all(n).map(i=>'B'+(i+1)))
  put('budgetNum',budget)
  put('unknown',bits-asked.length)
  put('plural',bits-asked.length===1?'fact unknown':'facts unknown')
  put('passCount',fmt(passing.length))
  put('failCount',fmt(failing.length))
  const mixed=passing.length&&failing.length
  put('decision',mixed?'Still open':passing.length?'Safe in every order':'Unsafe in some order')
  el('decision').className=mixed?'mixed':passing.length?'':'fail'
  html('facts',fact.map((s,i)=>'<span class="fact'+(asked.includes(i)?' known':'')+'">'+s+' '+(asked.includes(i)?(flag(x,i)?'1':'0'):'?')+'</span>').join('')||'<span class="micro">No unknown inputs</span>')
  const factName=s=>s[0]==='R'?'can writer '+s.slice(1)+' reach this key?':s[0]==='B'?'can writer '+s.slice(1)+' bypass the check?':s==='G'?'is the shared rule correct?':'is check '+s.slice(1)+' correct?'
  const legend='R is a route, G a correct check and B a bypass. 1 means yes.'
  put('nextFact',(mixed?'Next question — '+factName(fact[path[budget]]):'Settled after '+asked.length+' question'+(asked.length===1?'':'s')+'.')+' '+legend)
  el('share').href='?line='+(start+(x+1)*(n+1))+'&b='+budget+'#inspection'
  const schedule=(y,w)=>traces[start+y*(n+1)+w].split(' ')
  const firstWrite=y=>schedule(y,n).findIndex(s=>s.includes('W'))
  const sample=y=>{
    const i=firstWrite(y),pass=labels[y]==='P'
    const event=pass?'All orders safe':'Writer '+(i+1)+' can write stale data'
    return '<button data-world="'+y+'"><span class="'+(pass?'':'red')+'">World '+y+' · '+(pass?'PASS':'FAIL')+'</span><br>'+event+'</button>'
  }
  const claim=mixed?'Two worlds still fit the answers':passing.length?'All remaining worlds are safe':'Every remaining world has a failing order'
  const desc=mixed?'These two configurations match every answer so far. Select one and increase the budget to see when they separate.':
    passing.length?'Even placing the owner last admits no stale write in these configurations.':
    'Place the owner last to expose a stale write. The owner’s final update cannot undo that earlier breach.'
  html('witness','<h3>'+claim+'</h3><p>'+desc+'</p><div class="worlds">'+(mixed?sample(passing[0])+sample(failing[0]):sample(x))+'</div>')
  el('witness').querySelectorAll('button').forEach(b=>b.onclick=()=>{el('world').value=b.dataset.world;inspect()})
  html('orders','<p class="note">World '+x+'. N publishes the owner, W is a stale write, R refuses, D has no route and F stops at the floor. X bypasses the rule. A dot marks an idle tick.</p>'+
    all(n+1).map(w=>{
      const events=schedule(x,w),bad=events.findIndex(s=>s.includes('W'))
      return '<div class="order"><strong>Owner at tick '+(w+1)+'</strong><code>Line '+fmt(start+x*(n+1)+w+1)+'</code>'+
        events.map(e=>'<span class="'+(e.includes('W')?'red':'')+'">'+e+'</span>').join('')+
        '<span>'+(bad<0?'Safe':'First breach at '+(bad+1))+'</span></div>'
    }).join(''))
}
options('writers',all(6).map(n=>[n,n]),5)
el('writers').onchange=chooseTable
el('architecture').onchange=trustOptions
el('trust').onchange=chooseTable
el('hard').onclick=hardest
el('world').onchange=inspect
el('budget').oninput=inspect
trustOptions()

const titles=['Language disagreements','Differences at equal fault scope','Breaches with correct rules and both switches',
  'Cascade · forbidden','Cascade · depth of harm','Cascade · interaction','Cascade · checks','Fresh reply · missing when blocked',
  'Shared register · wrong owners','Separate registers · wrong owners','Echo · duplicates','Echo · pending notifications',
  'Value check · missed edit','Equal values · duplicate saves','Equal values · interaction','Correct rule · checks',
  'Correct rule · proposals','Correct rule · writes','Block all · missing','Same value · missing','Changed value · missing','Question bounds by design and assumption']
const equal=f=>JSON.stringify(f.expected)===JSON.stringify(f.actual)
function pretty(v) {
  if (!Array.isArray(v)) return String(v)
  if (!Array.isArray(v[0])) return v.join(' · ')
  return v.map(pretty).join(Array.isArray(v[0][0])?'\n\n':'\n')
}
html('predictions',forecasts.map((f,i)=>'<tr><td>'+titles[i]+'</td><td>'+pretty(f.expected)+'</td><td class="'+(equal(f)?'':'miss')+'">'+pretty(f.actual)+'</td></tr>').join(''))
put('forecastTitle',forecasts.filter(equal).length+' of '+forecasts.length+' frozen predictions matched')
put('seal','SHA-256 · '+seal)
put('evidenceNote','JavaScript, strict TypeScript and native Koka produced identical histories. A separate Python implementation reconstructed all '+fmt(histories)+' cases and '+fmt(slots)+' ticks per language, then checked every inspection path and its worst-case bound.')

// Line numbers are one-based in each archived file. The same link works offline.
function followLink() {
  const q=new URLSearchParams(location.search)
  const i=Number(q.get('line'))-1
  if (!Number.isInteger(i) || i<0 || i>=inputs.length) return
  const [f,a,p,n,v,w,m,x]=inputs[i].split(' ')
  if (f==='4') {
    el('writers').value=n
    el('architecture').value=a
    trustOptions()
    el('trust').value=p
    chooseTable()
    el('world').value=x
    if (q.has('b') && Number.isInteger(+q.get('b'))) el('budget').value=q.get('b')
    inspect()
  } else {
    el('family').value=f
    setup()
    el('size').value=n
    buildWords()
    el('variant').value=v
    el('word').value=w
    el('policy').value=p
    el('mask').value=m
    compare()
    if (q.has('t') && Number.isInteger(+q.get('t'))) jump(q.get('t'))
  }
}
followLink()
