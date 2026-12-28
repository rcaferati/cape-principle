(() => {
  'use strict'
  const $=id=>document.getElementById(id)
  const {study,defaults,run,modes}=BatchStudy
  const names={serial:'Serial',inspect:'Inspect',keyed:'Replay key'}
  const verdicts=['Neither','Serial only','Batch only','Both']
  const symbols=['·','A','B','+'], colors=['neither','onlyA','onlyB','both']
  const operation={seal:'Seal line',register:'Register key',batch:'Send batch',keyed:'Send with key',receipt:'Get receipt',inspect:'Check progress',verify:'Final audit'}
  let k=3,b=9,mode,rows,choice
  function options(id,min,max){
    for(let i=min;i<=max;i++)$(id).add(new Option(i,i))
  }
  options('lines',1,8)
  options('price',1,3)
  options('setup',0,3)
  $('legend').innerHTML=verdicts.map((name,j)=>'<span><i class="'+colors[j]+'">'+symbols[j]+'</i>'+name+'</span>').join('')

  const map=$('map')
  const lookup=[]
  function choose(losses,budget,focus=false) {
    k=losses
    b=budget
    show()
    if(focus)lookup[k][b].focus()
  }
  for(let h=0;h<2;h++){
    const half=document.createElement('div')
    half.className='half'
    for(let j=1+11*h;j<=11+11*h;j++)
      half.insertAdjacentHTML('beforeend','<span class="axis">'+j+'</span>')
    for(let i=0;i<=5;i++){
      if(!h)lookup.push([])
      for(let j=1+11*h;j<=11+11*h;j++){
        const c=document.createElement('button')
        c.onclick=()=>choose(i,j)
        c.onkeydown=e=>{
          const delta={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowDown:[1,0],ArrowUp:[-1,0]}[e.key]
          if(delta){
            e.preventDefault()
            if(lookup[i+delta[0]]?.[j+delta[1]])choose(i+delta[0],j+delta[1],true)
          }
        }
        lookup[i][j]=c
        half.append(c)
      }
    }
    map.append(half)
  }
  const verdict=(r,c)=>Number(r.serial.worst<=c)+2*Number(r[mode].worst<=c)
  function rebuild(){
    mode=$('policy').value
    rows=lookup.map((_,i)=>study({n:+$('lines').value,price:+$('price').value,setup:+$('setup').value,k:i}))
    for(let i=0;i<6;i++)for(let j=1;j<=22;j++){
      const c=lookup[i][j],v=verdict(rows[i].rows,j)
      c.title='Up to '+i+' lost replies, budget '+j+' · '+verdicts[v]
      c.setAttribute('aria-label',c.title)
      c.className=colors[v]
      c.innerHTML=(j===1||j===12?'<span class="loss">'+i+'</span>':'')+symbols[v]
    }
    show()
  }
  function show(){
    choice=rows[k]
    const {rows:r,events,q}=choice
    for(let i=0;i<6;i++)for(let j=1;j<=22;j++){
      const c=lookup[i][j],active=i===k&&j===b
      c.tabIndex=active?0:-1
      c.setAttribute('aria-current',String(active))
    }
    $('cell').innerHTML='Budget '+b+' · '+(k?'up to '+k+(k===1?' loss':' losses'):'no losses')+' · <em>'+verdicts[verdict(r,b)]+'</em>'
    $('summary').innerHTML=modes.map(m=>{
      const tag=m==='serial'?'A':m===mode?'B':''
      const n=r[m].costs.filter(c=>c<=b).length,ok=n===events.length
      return '<tr class="'+(tag?'':'dim')+'"><th scope="row"><span>'+tag+'</span>'+names[m]+'</th><td>'+r[m].worst+'</td><td>'+n+' / '+events.length+'</td><td class="'+(ok?'ok':'')+'">'+(ok?'Yes':'No')+'</td></tr>'
    }).join('')
    const delta=r[mode].worst-r.serial.worst, change=q.setup-q.price*k
    const unit=x=>Math.abs(x)===1?' unit':' units'
    const crossover=mode==='inspect'?Math.floor((q.n-1)/(1+q.price)):q.n-1-q.setup
    $('finding').innerHTML=(delta===0?'Serial and batch tie at '+r.serial.worst+' units.':'The batch needs '+Math.abs(delta)+unit(delta)+(delta>0?' more':' less')+' than serial in the worst case.')+
      ' '+(crossover<0?'Serial costs less even without failures.':crossover>=5?'The batch stays at or below the serial cost for all loss limits shown.':'Serial becomes cheaper at '+(crossover+1)+(crossover?' lost replies.':' lost reply.'))+
      ' '+(change===0?'The two recoveries tie.':'Registering the key '+(change<0?'saves ':'adds ')+Math.abs(change)+unit(change)+' compared with inspection at this loss limit.')
    $('path').max=events.length
    $('path').disabled=k===0
    $('lost').disabled=k===0
    pick(r[mode].witness)
  }
  function pick(i){
    const {q,events}=choice, e=events[i]
    $('path').value=i+1
    $('histLabel').textContent='Schedule '+(i+1)+' / '+events.length
    $('interrupt').textContent=e.length?'Replies lost after '+e.join(' → ')+' sealed':'All replies arrive'
    $('runs').innerHTML=['serial',mode].map((m,index)=>{
      const {trace,cost}=run(q,m,e)
      const steps=trace.map(s=>{
        const extra=s.reply==='unknown'?' <em>?</em>':s.op==='inspect'?' · '+s.reply:s.op==='seal'?' '+s.seals.length:''
        const lengths=s.seals.length
        return '<div class="step'+(s.spent>b?' over'+(s.spent-s.cost<=b?' first':''):'')+'"><span>'+operation[s.op]+extra+'</span><span class="seals" role="img" aria-label="'+lengths+' of '+q.n+' lines sealed">'+
          Array.from({length:q.n},(_,j)=>'<i class="'+(j<lengths?'done':'')+'"></i>').join('')+'</span><b>'+s.spent+'</b></div>'
      }).join('')
      return '<section><h3>'+(index?'B · ':'A · ')+names[m]+'</h3>'+steps+'<p class="footnote small'+(cost>b?' limit':'')+'">'+
        (cost>b?'Over by '+(cost-b)+' · continued for comparison':'Verified · note intact · '+(b-cost)+' left')+'</p></section>'
    }).join('')
  }
  function reset(){
    $('lines').value=defaults.n
    $('price').value=defaults.price
    $('setup').value=defaults.setup
    $('policy').value='inspect'
    k=defaults.k
    b=9
    rebuild()
  }
  for(const id of ['policy','lines','price','setup'])$(id).onchange=rebuild
  $('path').oninput=()=>pick(+$('path').value-1)
  $('clean').onclick=()=>pick(0)
  $('lost').onclick=()=>pick(choice.events.findIndex(e=>e.length===1&&e[0]===choice.q.n))
  $('worst').onclick=()=>pick(choice.rows[mode].witness)
  $('reset').onclick=reset
  reset()
})()
