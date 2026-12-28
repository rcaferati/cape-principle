/* global CompositionLab */
(() => {
  const {presets,commands,effects,states,goals,enabled,labels,solve,sweep,affordable}=CompositionLab
  const $=id=>document.getElementById(id)
  const {rows,reachBySize}=sweep()
  const names={singles:'Four singles',pairs:'Six pairs',anchored:'Pairs + A',all:'All ten'}
  const positions=[]
  const evens=[0,3,5,9,6,10,12,15]
  const unitLabel=(unit,cost)=>unit==='calls'?cost+' call'+(cost===1?'':'s'):cost+' flip'+(cost===1?'':'s')
  const stateLabel=s=>s===0?'All off':labels(s)
  const total=a=>a.reduce((x,y)=>x+y,0)
  let mask=presets.pairs,unit='calls',b=2,w='uniform',target=2

  for(const [i,id] of commands.entries()) {
    const btn=document.createElement('button')
    btn.textContent=id
    btn.id='cmd-'+id
    btn.setAttribute('aria-label','Toggle command '+id)
    btn.onclick=()=>{mask^=1<<i;paint()}
    $('commands').append(btn)
  }
  for(const [key,preset] of Object.entries(presets)) {
    const btn=document.createElement('button')
    btn.id='preset-'+key
    btn.onclick=()=>{mask=preset;paint()}
    $('profiles').append(btn)
  }
  evens.forEach((s,i)=>{
    positions[s]={x:120,y:30+i*60}
    positions[s^1]={x:280,y:30+i*60}
  })
  for(const s of evens.flatMap(v=>[v,v^1])) {
    const btn=document.createElement('button')
    const {x,y}=positions[s]
    btn.style.left=x/4+'%'
    btn.style.top=y/4.8+'%'
    btn.id='state-'+s
    btn.onclick=()=>{target=s;paint()}
    $('graph').append(btn)
  }

  function drawEdges(route) {
    const marked=new Set()
    const pair=(v,u)=>Math.min(v,u)+'-'+Math.max(v,u)
    let prev=0
    if(route) for(const {after} of route.path){
      marked.add(pair(prev,after))
      prev=after
    }
    const stacks=[[],[],[]]
    for(const s of states) for(const [i,id] of commands.entries()) {
      const t=s^effects[i]
      if(t<=s || !enabled(mask,i)) continue
      const a=positions[s],z=positions[t]
      const side=a.x===z.x
      const dir=side?Math.sign(a.x-200):Math.sign(z.x-a.x)
      const x1=a.x+39*dir,x2=z.x+39*(side?dir:-dir)
      const dx=dir*(side?17+Math.abs(z.y-a.y)/4.6:40)
      const path='M'+x1+' '+a.y+' C'+(x1+dx)+' '+a.y+' '+(x2+(side?dx:-dx))+' '+z.y+' '+x2+' '+z.y
      const layer=marked.has(pair(s,t))?2:(s===target||t===target)?1:0
      stacks[layer].push('<path class="edge-'+layer+'" d="'+path+'"><title>'+labels(s)+' ↔ '+labels(t)+' · '+id+'</title></path>')
    }
    $('edges').innerHTML=stacks.flat().join('')
  }

  function paintStates(prices) {
    const route=solve(mask,unit)[target]
    drawEdges(route)
    for(const s of states) {
      const node=$('state-'+s),price=prices[s]
      node.innerHTML='<b>'+labels(s)+'</b> <span>'+(price<0?'∞':price)+'</span>'
      node.className=price<0?'absent':price<=b?'fits':'dear'
      node.setAttribute('aria-label',stateLabel(s)+', '+(price<0?'impossible':unitLabel(unit,price)+(price>b?', over budget':', fits budget')))
      node.setAttribute('aria-pressed',s===target)
    }
    $('target').textContent='Target '+labels(target)
    $('status').textContent=!route?'Impossible':route.price>b?'Too costly':'Fits budget'
    if(!route) {
      const parity=!(mask&15) && labels(target).length%2===1
      $('path').textContent=parity?'Pairs preserve parity. An odd number of switches can never be on.':
        'This catalog cannot produce this combination, even with unlimited calls.'
      $('steps').textContent=parity?'Try adding a single switch command.':'Try adding one of the missing commands.'
    } else {
      const flips=total(route.path.map(x=>x.id.length))
      $('path').textContent='∅'+route.path.map(x=>' → '+labels(x.after)).join('')
      const sequence=route.path.map(x=>x.id).join(' then ')||'Already at the target'
      $('steps').textContent=sequence+' · '+unitLabel('calls',route.path.length)+' · '+unitLabel('flips',flips)
    }
  }

  function paint() {
    const idx=unit==='calls'?0:1
    const prices=rows[mask][idx]
    const size=commands.filter((_,i)=>enabled(mask,i)).length
    const reachable=prices.filter(c=>c>=0).length
    const count=m=>affordable(rows[m][idx],b,w).length
    const n=goals[w].length
    $('allowance').textContent=unitLabel(unit,b)
    $('size').textContent=size+' / 10'
    commands.forEach((id,i)=>$('cmd-'+id).setAttribute('aria-pressed',enabled(mask,i)))
    paintStates(prices)
    $('sample').textContent=n+' targets'
    for(const [key,preset] of Object.entries(presets)) {
      const btn=$('preset-'+key),covered=count(preset)
      btn.setAttribute('aria-pressed',preset===mask)
      btn.innerHTML='<span>'+names[key]+'</span><span class="track"><i style="width:'+
        covered/n*100+'%"></i></span><span>'+covered+' / '+n+'</span>'
    }
    $('custom').innerHTML='<span>Active catalog</span><span>'+count(mask)+' / '+n+'</span>'
    const extra=reachable===16?'Mean price over all states · '+total(prices)/16:'Permanent gaps · '+(16-reachable)
    $('infinite').textContent=reachable+' of 16 states ever reachable. '+extra+'.'
    const cell=reachBySize[size][Math.log2(reachable)]
    const start=cell+' of '+total(reachBySize[size])+' catalogs with '+size+' command'+(size===1?'':'s')+
      ' reach '+reachable+' state'+(reachable===1?'':'s')+'. '
    const comparison=w==='uniform'?
      'Over all sixteen targets, pairs + A average '+(idx?'2.5 flips':'1.5 calls')+
      ' versus '+unitLabel(unit,2)+' for singles. Change the price to reverse the ranking.':
      'With this workload and budget, the six pairs cover '+count(presets.pairs)+' of '+n+
      ' requests and the four singles cover '+count(presets.singles)+'.'
    $('finding').textContent=start+comparison
    $('census').innerHTML=reachBySize.map((row,k)=>'<tr><th scope="row">'+k+'</th>'+
      row.map((v,j)=>'<td class="'+(k===size && 2**j===reachable?'here':v?'present':'')+
      '">'+(v||'—')+'</td>').join('')+'</tr>').join('')
  }
  $('unit').value=unit
  $('job').value=w
  $('budget').value=b
  $('unit').onchange=e=>{unit=e.target.value;paint()}
  $('job').onchange=e=>{w=e.target.value;paint()}
  $('budget').oninput=e=>{b=Number(e.target.value);paint()}
  paint()
})()
