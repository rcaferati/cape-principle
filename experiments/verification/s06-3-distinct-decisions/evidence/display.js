'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const text=(id,s)=>$(id).textContent=s
 const {rows,seal,verdicts}=JSON.parse($('archive').textContent)
 const list=(items,render)=>items.map(render).join('')
 const range=n=>Array.from({length:n},(_,i)=>i)
 const fmt=(value,d=2)=>value.toLocaleString('en-US',{maximumFractionDigits:d})
 const plural=(n,word)=>fmt(n)+' '+word+(n===1?'':'s')
 const mean=(items,read)=>items.reduce((sum,r)=>sum+read(r),0)/items.length
 const minimum=n=>n===null?'no complete set':plural(n,'preview')
 const letters=[...'MRFSA']
 const policy={M:'Manual',R:'Retry',F:'Refresh',S:'Restore',A:'All'}
 const checks=['login epoch','success','freshness']
 const designs={distributed:'Distributed checks',guarded:'Shared guard'}
 const architectures=Object.keys(designs)
 const previewNames=['Retry','Refresh','Restore','Mix 1','Mix 2','Mix 3','Expired login','Failed replies','Tied revisions']
 const channels=['RRRRR','FFFFF','SSSSS','RFSRF','FSRFS','SRFSR','MMMMM','MMMMM','MMMMM']
 const dValues=[1,2,3,5]
 const distinct=row=>new Set(row.id).size
 const signature=row=>[...row.id].sort().join('')
 const byId=new Map(rows.map(row=>[row.id,row]))
 const groups=new Map(dValues.map(d=>[d,rows.filter(row=>distinct(row)===d)]))
 const edits={distributed:range(35),guarded:range(35).filter(i=>i%7<4)}
 const includes=(mask,i)=>Boolean(mask & (1<<i))
 const covered=(r,a,b)=>edits[a].filter(i=>r.mask[i] & r[a].best[b]).length
 const complete=(r,a,b)=>r[a].min!==null && r[a].min<=b
 const names={1:'One',2:'Two',3:'Three',5:'Five'}
 const defaults={1:'MMMMM',2:'RRRRF',3:'RRRFS',5:'MRFSA'}
 const initial={row:byId.get(defaults[3]),metric:'min',budget:3,architecture:'distributed',fault:22,preview:0}
 const state={...initial}
 function press(key,value){
   for(const b of document.querySelectorAll('[data-'+key+']'))
     b.setAttribute('aria-pressed',b.dataset[key]===String(value))
 }

 // The five engraved strands join writers to the policies of the selected assignment.
 function engraving(){
   const id=state.row.id
   const ticks=list(range(120),i=>`<path transform="rotate(${3*i})" d="M0 -104v${i%5?3:7}"/>`)
   const threads=list([...id],(letter,i)=>{
     const y=(i-2)*39, z=(letters.indexOf(letter)-2)*39
     return list(range(17),k=>{
       const bend=(k-8)*6
       return `<path d="M-139 ${y} C-72 ${y+bend} -58 ${-z*.9-bend} 0 ${-(y+z)*.35}
        S72 ${z+bend} 139 ${z}"/>`
     })
   })
   const nodes=list(letters,(l,i)=>`<g transform="translate(0 ${(i-2)*39})">
     <circle cx="-139" r="4.5" stroke="var(--rust)"/><circle cx="139" r="4.5" stroke="var(--sea)" fill="${id.includes(l)?'var(--sea)':'var(--paper)'}"/>
     <text x="-157" y="4" fill="var(--rust)">${i+1}</text><text x="157" y="4" fill="var(--sea)">${l}</text></g>`)
   $('engraving').innerHTML=`<svg viewBox="-171 -109 342 218" fill="none">
    <g stroke="var(--rust)" opacity=".55" stroke-width=".7"><circle r="104"/><circle r="95"/><circle r="72"/>${ticks}</g>
    <g stroke="var(--rust)" stroke-width=".65" opacity=".9">${threads}</g>
    <g fill="var(--paper)" text-anchor="middle" stroke-width="1.5">${nodes}</g></svg>`
 }

 // Keep the four overview buttons in place so selection preserves keyboard focus.
 function setupChart(){
   text('headline','Across '+fmt(rows.length)+' objectives, trusting the shared guard saved three previews. Auditing it removed that saving.')
   $('bars').innerHTML=list(dValues,d=>`<button data-d="${d}" class="chart-row">
    <span class="n">${names[d]}<span class="sr"> ${d===1?'policy':'policies'}</span></span>
    <span class="total">${fmt(groups.get(d).length)} <span>objectives</span></span>
    ${list(architectures,a=>`<span class="bar ${a}">
     <span class="bar-name">${designs[a]}</span><span class="track"><i></i></span><span class="value"></span>
    </span>`)}</button>`)
   $('bins').innerHTML=`<tr><th scope="col">Minimum</th>${list(range(10),b=>
     `<th scope="col"><button data-bin="${b}" aria-label="Set budget to ${plural(b,'preview')}">${b}</button></th>`)}</tr>`
 }
 function chart(){
   const {metric,budget:b,row}=state
   const d=distinct(row)
   const scale=metric==='min'?9:100
   const allowance=plural(b,'preview')
   $('budget').value=b
   $('budget').setAttribute('aria-valuetext',allowance)
   text('allowance',b+' / 9')
   press('budget',b)
   press('metric',metric)
   press('d',d)
   press('bin',b)
   for(const button of $('bars').children){
     const group=groups.get(Number(button.dataset.d))
     for(const a of architectures){
       const bar=button.querySelector('.'+a)
       const total=group.length
       const giveUp=metric==='min' && group.some(r=>r[a].min===null)
       let n
       if(metric==='min') n=giveUp?0:mean(group,r=>r[a].min)
       if(metric==='caught') n=100*mean(group,r=>covered(r,a,b))/edits[a].length
       if(metric==='certified') n=100*group.filter(r=>complete(r,a,b)).length/total
       bar.querySelector('i').style.width=(100*n/scale)+'%'
       bar.querySelector('.value').textContent=giveUp?'n/a':fmt(n,2)+(metric==='min'?'':'%')
     }
   }
   const notes={
     min:'Mean size of the smallest complete set, on a scale of 0 to 9 previews. This minimum is independent of the budget. Moving the slider switches to the share fully checked.',
     caught:'Mean percentage of harmful edits exposed by the best set within budget. The denominator is 35 per distributed objective and 20 per guarded objective. The shared guard prevents 15 local omissions by construction.',
     certified:'Percentage of objectives for which a set within budget exposes every harmful local edit. The best set can differ between objectives and designs.'
   }
   const selected=groups.get(d)
   const value=a=>{
     const n=selected.length
     if(metric==='min'){
       if(selected.some(r=>r[a].min===null)) return 'incomplete'
       return fmt(mean(selected,r=>r[a].min))
     }
     if(metric==='certified') return fmt(selected.filter(r=>complete(r,a,b)).length)+' of '+fmt(n)
     return fmt(mean(selected,r=>covered(r,a,b)))+' of '+edits[a].length
   }
   const measure={min:'mean minimum',caught:'mean faults exposed',certified:'objectives fully checked'}
   const scope=names[d]+(d===1?' policy':' policies')+(metric==='min'?'':' · '+allowance)
   text('change',scope+' · '+measure[metric]+' · '+value('distributed')+' distributed, '+value('guarded')+' guarded.')
   text('chartNote',notes[metric]+' Each objective has equal weight within its row.')
   text('distributionTitle','Distribution of minimum previews · '+fmt(selected.length)+' objectives with '+(d===1?'one policy':d+' policies'))
   $('frequencies').innerHTML=list(architectures,a=>`<tr><th scope="row" class="${a}">${designs[a]}</th>${list(range(10),k=>{
      const count=selected.filter(r=>r[a].min===k).length
      return `<td class="${k===b?'active':''}">${fmt(count)}</td>`
   })}</tr>`)
 }
 function setBudget(b){
   state.budget=b
   if(state.metric==='min') state.metric='certified'
   chart()
   bestSets()
   inspect()
 }

 function setupControls(){
   $('writers').innerHTML=list(range(5),i=>`<label><span class="micro">Writer ${i+1}</span>
    <select id="writer${i+1}">${list(letters,l=>`<option value="${l}">${l} · ${policy[l]}</option>`)}</select></label>`)
   $('preview').replaceChildren(...previewNames.map((name,i)=>new Option(i+' · '+name,i)))
 }
 function showAssignment(row){
   state.row=row
   const d=distinct(row),group=groups.get(d)
   if($('assignment').dataset.group!==String(d)){
     $('assignment').replaceChildren(...group.map(r=>new Option(r.id,r.id)))
     $('assignment').dataset.group=d
   }
   $('policies').value=d
   $('assignment').value=row.id
   ;[...row.id].forEach((l,i)=>{ $('writer'+(i+1)).value=l })
   text('position',fmt(group.indexOf(row)+1)+' / '+fmt(group.length))
   $('warning').hidden=true
   const placements=group.filter(r=>signature(r)===signature(row))
   const mins=placements.map(r=>r.guarded.min)
   const low=Math.min(...mins),high=Math.max(...mins)
   const another=placements.find(r=>r.guarded.min!==row.guarded.min) || placements.find(r=>r!==row)
   $('arrange').hidden=!another
   if(another) $('arrange').dataset.id=another.id
   text('placement',another?'The same policy mix has '+fmt(placements.length)+' placements. The shared guard needs '+
     (low===high?minimum(low)+' in every placement.':low+' to '+high+' previews, depending on which writer gets each policy.'):
     'All five writers use the same policy. Swapping writers leaves the assignment unchanged.')
   text('traceLabel','Required actions · '+row.id+' · SHA-256')
   text('trace',row.trace)
   engraving()
   chart()
   bestSets()
   faults()
   inspect()
   tokens()
 }
 function move(offset){
   const group=groups.get(distinct(state.row))
   showAssignment(group[(group.indexOf(state.row)+offset+group.length)%group.length])
 }
 function bestSets(){
   const {row:r,budget:b}=state
   text('optimum',r.id+' · Up to '+plural(b,'preview'))
   $('sets').innerHTML=list(architectures,a=>{
     const subset=range(9).filter(p=>includes(r[a].best[b],p))
     const choices=list(subset,p=>`<button class="link" data-design="${a}" data-test="${p}">${previewNames[p]} ↘</button>`)
     return `<div class="best ${a}"><div>${designs[a]}<span class="micro">Min · ${minimum(r[a].min)}</span></div>
       <div class="choices">${choices||'No previews'}</div><div class="score">${covered(r,a,b)} / ${edits[a].length}<span class="micro">Faults exposed</span></div></div>`
   })
 }

 // Seven slots per writer, then the three controls at the shared operation.
 const alternatives=l=>letters.filter(p=>p!==l)
 const common=lettersByWriter=>{
   const count=l=>[...lettersByWriter].filter(p=>p===l).length
   return letters.reduce((a,b)=>count(a)>=count(b)?a:b)
 }
 const blocked=(a,i)=>a==='guarded' && i<35 && i%7>=4
 const detection=()=>blocked(state.architecture,state.fault)?0:state.row.mask[state.fault]
 const witnesses=mask=>range(9).filter(p=>includes(mask,p))
 function describe(id,i){
   if(i>=35) return 'Guard · omit '+checks[i-35]
   const w=Math.floor(i/7),k=i%7
   const edit=k<4?id[w]+' → '+alternatives(id[w])[k]:'omit '+checks[k-4]
   return 'Writer '+(w+1)+' · '+edit
 }
 function faults(){
   const {row:r,architecture:a}=state
   $('architecture').value=a
   if(a==='distributed' && state.fault>=35) state.fault=state.fault-35+4
   const opts=range(a==='distributed'?35:38).map(i=>
     new Option(describe(r.id,i)+(blocked(a,i)?' (blocked)':''),i))
   $('fault').replaceChildren(...opts)
   $('fault').value=state.fault
   $('exception').disabled=r.entries===1
   $('global').innerHTML=list(checks,(check,k)=>`<tr>
     <th scope="row"><button class="link" data-global="${35+k}">${check[0].toUpperCase()+check.slice(1)} ↗</button></th>
     <td>${witnesses(r.mask[35+k]).map(p=>previewNames[p]).join(', ')}</td>
     <td>${r.wrong[35+k]} / 366</td></tr>`)
   text('audit',r.id+' · Testing the shared guard itself adds three possible faults. The minimum with this audit is '+
     minimum(r.guarded.auditMin)+', compared with '+minimum(r.guarded.min)+' when the guard is trusted and '+minimum(r.distributed.min)+' with distributed checks.')
 }
 function inspect(){
   const {row:r,architecture:a,fault:i,preview:p,budget:b}=state
   const mask=detection(),reveal=includes(mask,p),prevented=blocked(a,i),control=i>=35
   const scope=control?'Shared control':prevented?'Blocked local edit':'Local edit'
   $('fault').value=i
   $('preview').value=p
   $('witness').disabled=!witnesses(mask).some(t=>t!==p)
   $('survivor').disabled=complete(r,a,b)
   text('subject',r.id+' · '+designs[a]+' · '+scope)
   text('finding',prevented?'The shared guard still enforces this check.':
     reveal?'The preview exposes the edit.':'The edit escapes this preview.')
   const condition=[
     'Every reply comes from an expired login.',
     'All five replies report failure.',
     'Each reply ties the live revision of 5.'
   ][p-6] || 'All replies succeed in the current login, with revisions increasing from 1 to 5.'
   const membership=control?'This control is separate from the main score.':
     prevented?'The local omission leaves the shared operation intact.':
     'The best set at budget '+b+(includes(r[a].best[b],p)?' includes':' omits')+' this preview.'
   text('evidence',describe(r.id,i)+' · '+previewNames[p]+'. '+condition+' '+membership)

   // In public previews, revisions advance with writer order, or every reply
   // ties the initial revision. A local difference cannot affect later decisions.
   const writers=[...r.id],modes=[...channels[p]]
   const required=writers.map((l,w)=>p<6 && (l==='A'||l===modes[w]))
   const observed=required.map((write,w)=>reveal && (control||w===Math.floor(i/7))?!write:write)
   const action=write=>write?'Write':'Hold'
   const line=(heading,items)=>`<th scope="row">${heading}</th>${list(items,(value,w)=>
     `<td class="${items===observed && value!==required[w]?'diff':''}">${value===true||value===false?action(value):value}</td>`)}`
   $('sequence').innerHTML=`<tr><th scope="col">Writer</th>${list(writers,(l,w)=>`<th scope="col">${w+1} · ${l}</th>`)}</tr>`
   $('mode').innerHTML=line('Reply mode',modes.map(l=>policy[l]))
   $('expected').innerHTML=line('Required',required)
   $('actual').innerHTML=line('After edit',observed)
   $('mobileTrace').innerHTML=list(writers,(l,w)=>`<tr><th scope="row">${w+1} · ${l}</th>
     <td>${policy[modes[w]]}</td><td>${action(required[w])}</td>
     <td class="${observed[w]!==required[w]?'diff':''}">${action(observed[w])}</td></tr>`)
   const misses=prevented?0:r.missed[i],extra=prevented?0:r.extra[i],wrong=prevented?0:r.wrong[i]
   text('reserved',prevented?'The shared guard prevents this omission before testing. All 9 previews and 366 reserved histories retain the required behavior.':
     witnesses(mask).length+' of 9 public previews expose this edit. '+wrong+
     ' of 366 reserved histories differ. At the first difference we count '+plural(extra,'extra write')+' and '+plural(misses,'missed write')+'.')
 }
 function selectFault(i){
   state.fault=i
   state.preview=witnesses(detection())[0]??state.preview
   inspect()
 }
 function inspectTest(a,p,focus=true){
   state.architecture=a
   state.preview=p
   state.fault=edits[a].find(i=>includes(state.row.mask[i],p))??edits[a][0]
   faults()
   inspect()
   if(focus)$('preview').focus()
 }
 function missingExample(){
   const {row:r,architecture:a,budget:b,fault}=state
   const undetected=edits[a].filter(i=>!(r.mask[i]&r[a].best[b]))
   if(undetected.length) selectFault(undetected[(undetected.indexOf(fault)+1)%undetected.length])
 }

 const modesByPolicy={M:'m',R:'mr',F:'mf',S:'ms',A:'mrfs'}
 function tokens(){
   const r=state.row
   text('tokenTitle',r.id+' · Tokens per edit')
   $('tokens').innerHTML=list(['grouped','explicit'],(k,i)=>`<tr><th scope="row">${i?'Explicit':'Grouped'}</th>
    <td>${i?5:r.entries}</td><td>${r.distributed[k]}</td><td>${r.guarded[k]}</td></tr>`)
   const base=common(r.id)
   const overrides=[...r.id].flatMap((l,w)=>l===base?[]:[['w'+(w+1),l]])
   text('grouping','Default '+base+(overrides.length?' · '+overrides.map(([w,l])=>w+' uses '+l).join(', '):' · No exceptions'))
   for(const a of architectures){
     const terms=[['all',base],...overrides].map(([k,l])=>{
       const term=[...modesByPolicy[l]].map(mode=>'r.mode === "'+mode+'"').join(' || ')
       return [k,a==='guarded'?term:'r.epoch === v.epoch && r.ok && r.rev > v.rev && ('+term+')']
     })
     text(a+'Payload',JSON.stringify(Object.fromEntries(terms)))
   }
 }
 function totals(){
   $('tokenMeans').innerHTML=list(dValues,d=>`<tr><th scope="row">${d}</th>${list(['grouped','explicit'],k=>
     list(architectures,a=>`<td>${fmt(mean(groups.get(d),r=>r[a][k]))}</td>`))}</tr>`)
   text('forecastNote',verdicts.filter(v=>v.match).length+' of '+verdicts.length+
     ' observations fell in their forecast ranges. The first three forecasts cover policy substitutions alone. The ranges were fixed before execution. We compare unrounded values and include both endpoints.')
   for(const v of verdicts){
     const tr=$('forecasts').insertRow()
     const heading=document.createElement('th')
     heading.scope='row'
     heading.textContent=v.label
     tr.append(heading)
     tr.insertCell().textContent=v.lo===v.hi?v.lo:v.lo+'–'+v.hi
     tr.insertCell().textContent=fmt(v.observed,4)
     const result=tr.insertCell()
     result.className=v.match?'guarded':'distributed'
     result.textContent=v.match?'Match':'Miss'
   }
   text('digest',seal)
 }
 function download(){
   const blob=new Blob([$('archive').textContent],{type:'application/json'})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob)
   link.download='S06.3-results.json'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }

 setupChart()
 setupControls()
 totals()
 showAssignment(state.row)
 $('budget').oninput=()=>setBudget(Number($('budget').value))
 $('reset').onclick=()=>{
   Object.assign(state,initial)
   showAssignment(state.row)
 }
 $('policies').onchange=()=>showAssignment(byId.get(defaults[$('policies').value]))
 $('assignment').onchange=()=>showAssignment(byId.get($('assignment').value))
 $('previous').onclick=()=>move(-1)
 $('next').onclick=()=>move(1)
 $('arrange').onclick=()=>showAssignment(byId.get($('arrange').dataset.id))
 $('writers').onchange=()=>{
   const id=Array.from($('writers').querySelectorAll('select'),select=>select.value).join('')
   if(byId.has(id)) showAssignment(byId.get(id))
   else{
     text('lastValid',state.row.id)
     $('warning').hidden=false
   }
 }
 $('architecture').onchange=()=>{
   state.architecture=$('architecture').value
   faults()
   inspect()
 }
 $('fault').onchange=()=>{
   state.fault=Number($('fault').value)
   inspect()
 }
 $('preview').onchange=()=>{
   state.preview=Number($('preview').value)
   inspect()
 }
 $('witness').onclick=()=>{
   const options=witnesses(detection())
   state.preview=options[(options.indexOf(state.preview)+1)%options.length]
   inspect()
 }
 $('exception').onclick=()=>{
   const id=state.row.id,base=common(id)
   const w=[...id].findIndex(l=>l!==base)
   selectFault(7*w+alternatives(id[w]).indexOf(base))
 }
 $('survivor').onclick=missingExample
 $('download').onclick=download
 document.addEventListener('click',event=>{
   const button=event.target.closest('button')
   if(!button) return
   const {d,metric,budget,bin,global,design,test}=button.dataset
   if(button.dataset.example){
     state.architecture='guarded'
     state.budget=2
     state.metric='certified'
     showAssignment(byId.get(button.dataset.example))
     if(state.row.guarded.min>2)missingExample()
     else inspectTest('guarded',witnesses(state.row.guarded.best[2])[0],false)
     $('optimum').scrollIntoView({block:'center'})
     return
   }
   if(metric){ state.metric=metric; chart() }
   if(d) showAssignment(byId.get(defaults[d]))
   if(budget || bin) setBudget(Number(budget??bin))
   if(design) inspectTest(design,Number(test))
   if(global){
     state.architecture='guarded'
     faults()
     selectFault(Number(global))
     $('fault').focus()
   }
 })
})()
