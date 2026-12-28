(() => {
  'use strict'
  const {entries,address}=CapeJournal
  const $=id=>document.getElementById(id)
  const multiply=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
  const circle=(x,y,r,fill='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  const line=(x,y,u,v)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'"/>'
  const rotate=(deg,art,center=50)=>'<g transform="rotate('+deg+' '+center+' '+center+')">'+art+'</g>'
  const workloads=[...$('workloads').children]
  function plate(w) {
    const {first,second}=CoverageLab.compare('EFGHABCD',2)
    const a=CoverageLab.score(first,w)/4,b=CoverageLab.score(second,w)/4
    $('score-a').textContent=a+'%'
    $('score-b').textContent=b+'%'
    $('verdict').textContent=a===b?'Both serve half the requests.':
      'Catalog '+(a>b?'I':'II')+' now serves four times as many requests.'
    for(const btn of workloads)btn.setAttribute('aria-pressed',+btn.dataset.weight===w)
    const marks=multiply(144,i=>rotate(i*2.5,line(150,10,150,i%18===0?25:i%3===0?18:14),150))
    const flower=CoverageLab.docs.map((letter,i)=>{
      const angle=(i<4?-1:1)*(22.5+45*(i%4))
      const length=11+CoverageLab.weight(letter,w)*1.1
      const tip=150-length
      const veins=multiply(11,j=>{
        const d=2.4+j*2.65
        return '<path d="M150 150 Q'+(150-d)+' '+(tip+20)+' 150 '+tip+' Q'+(150+d)+' '+(tip+20)+' 150 150"/>'
      })
      const label='<text x="0" y="5" transform="translate(150 34) rotate('+(-angle)+')" stroke="none" fill="currentColor">'+letter+'</text>'
      return '<g color="var(--'+(first.includes(letter)?'red':'green')+')" stroke="currentColor">'+
        rotate(angle,veins+circle(150,tip,2.7,'currentColor')+label,150)+'</g>'
    }).join('')
    $('dial').innerHTML='<g fill="none" stroke-width=".8" stroke="var(--line)">'+
      [26,52,78,104,132].map(r=>circle(150,150,r)).join('')+marks+
      multiply(8,i=>rotate(i*45,line(150,150,150,25),150))+'</g>'+
      '<g font-family="var(--mono)" font-size="14" text-anchor="middle" stroke-width=".72" fill="none">'+flower+'</g>'+
      '<g stroke="var(--ink)">'+circle(150,150,11,'var(--paper)')+circle(150,150,5,'var(--ink)')+'</g>'
  }
  for(const btn of workloads)btn.onclick=()=>plate(+btn.dataset.weight)
  plate(50)

  const topics=[
    [1,'A shortcut can put a necessary command just beyond the last menu entry the agent reads.'],
    [2,'A reviewer wants an earlier version. Can you return to it without erasing a colleague’s note?'],
    [2,'Two designs cost the same. One first move keeps both possible until the brief arrives.'],
    [3,'A batch edit loses its receipt. At what point do reliable single edits become cheaper?'],
    [3,'A truthful summary can prove a strict requirement and leave a narrower one undecidable.'],
    [1,'Six commands can reach only half the states that four simpler ones can reach.'],
    [1,'Two identical coverage curves can conceal entirely disjoint sets of affordable goals.'],
    [2,'Two writers race a deadline. A lock can protect their edits and still cost them time.'],
    [3,'Check one entry or the entire document? Unrelated edits can reverse the value of a cache.'],
    [2,'Try eight covers on one budget. Find the single saved copy that keeps every design in play.']
  ]
  // Small engraved figures serve as topic markers. Only the large plate is a data graphic.
  const ink='currentColor'
  const node=(x,y,on=false)=>circle(x,y,4,on?ink:'var(--paper)')
  const path=d=>'<path d="'+d+'"/>'
  function icon(id){
    const glyph=[
      ()=>multiply(5,i=>line(22,26+12*i,78,26+12*i)+node(30+i*9,26+12*i,i===2)),
      ()=>multiply(5,i=>circle(38+i*6,50,22))+path('M26 50H74M32 44L26 50L32 56')+node(74,50,true),
      ()=>multiply(5,i=>path('M21 50C50 50 46 '+(20+15*i)+' 76 '+(20+15*i))+node(76,20+15*i,i===1))+node(21,50,true),
      ()=>multiply(6,i=>line(24+10*i,76,24+10*i,66-8*i))+path('M17 53H83M19 77H82M18 77L80 19')+node(44,53,true),
      ()=>multiply(7,i=>'<ellipse cx="50" cy="50" rx="'+(39-i*4.6)+'" ry="'+(9+i*2.2)+'"/>')+node(50,50,true),
      ()=>multiply(2,i=>'<rect x="'+(22+i*16)+'" y="'+(36-i*14)+'" width="40" height="40"/>')+
        multiply(4,i=>{const x=22+40*(i%2),y=i>1?76:36;return line(x,y,x+16,y-14)+node(x,y,i===1)+node(x+16,y-14,i===2)}),
      ()=>multiply(8,i=>rotate(22.5+45*i,'<ellipse cx="50" cy="35" rx="8" ry="19"/>'+node(50,16,i<4))),
      ()=>multiply(9,i=>path('M18 '+(20+i*3)+'C40 15 60 85 82 '+(55+i*3)+' M18 '+(80-i*3)+'C40 85 60 15 82 '+(45-i*3)))+node(50,50,true),
      ()=>multiply(6,i=>'<ellipse cx="50" cy="'+(29+i*8)+'" rx="28" ry="10"/>')+line(22,29,22,69)+line(78,29,78,69)+node(50,29,true),
      ()=>multiply(18,i=>rotate(i*20,'<ellipse cx="50" cy="33" rx="7" ry="19"/>'))+circle(50,50,8,ink)
    ][id]()
    return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.05" aria-hidden="true"><g opacity=".36">'+
      circle(50,50,44)+multiply(48,i=>rotate(i*7.5,line(50,3,50,i%6===0?11:6)))+'</g>'+glyph+'</svg>'
  }
  const filters=[...$('filters').children]
  $('catalog').innerHTML=entries.map((s,i)=>{
    const [theme,text]=topics[i]
    return '<a class="item" href="'+address(s)+'">'+icon(i)+'<div><span class="label">'+s.id+' &nbsp; / &nbsp; '+
      filters[theme].textContent+'</span><h3>'+s.title+'</h3><p>'+text+'</p></div><span class="arrow" aria-hidden="true">↗</span></a>'
  }).join('')
  filters.forEach((button,t)=>button.onclick=()=>{
    filters.forEach(btn=>btn.setAttribute('aria-pressed',btn===button))
    ;[...$('catalog').children].forEach((el,i)=>el.hidden=t!==0&&topics[i][0]!==t)
  })

  const pairs=[
    [3,10,'Timing','When must the agent commit?',
      'At two slots, revealing the brief after preparation cuts a locked choice from two reachable designs to one. A shared step preserves both.',
      'At 16 calls, the canvas can show three covers but can promise only two. Private drafts can promise three.',
      'Earlier disclosure removes the first gap. Cheaper reconstruction removes the second. Ask when the last consequential choice occurs.'],
    [1,6,'Commands','Which existing routes survive a larger catalog?',
      'With known commands a shortcut raises coverage from six to seven. Scanning three entries instead gives an average of 4.75 after insertion.',
      'Replacing four single toggles with six pair toggles loses every odd target. Retaining the original commands preserves those paths.',
      'Separate logical reachability from the cost of discovering the commands. A new command can affect one without changing the other.'],
    [5,7,'Information','Which distinctions does a summary erase?',
      '“One field changed” cannot distinguish a protected accent from an unprotected layout. One targeted read resolves the ambiguity.',
      'With two reads, 36 of 2,520 layouts have no affordable documents in common with the original. Every layout ties under equal demand.',
      'The right summary depends on the question. Vary the protected fields or request just one document to expose a hidden difference.'],
    [2,9,'Scope','How much history should the agent reuse?',
      'Adding a note at edit six takes whole-document recovery from 14 calls to 19 in the worst case. Restoring only letters keeps the cost at 14.',
      'Across nine requests with unrelated changes, a whole-document check costs 97 calls. Checking only the requested entry costs 49.',
      'A narrower boundary helps when it contains every dependency and is priced fairly. A missed dependency would invalidate the comparison.'],
    [4,8,'Coordination','When does an extra guarantee pay for itself?',
      'Checking progress after a missing reply costs at most eight units under two losses and eleven under three. Reliable serial edits cost nine.',
      'At turn seven, conditional publication raises each editor’s count from 501 to 512. Yet joint completion falls from 140 schedules to 100. Try “Both gain separately”.',
      'Budget for repair and waiting. A guarantee over all allowed disturbances differs from counting how many schedules meet a deadline.']
  ]
  const ref=i=>entries[i-1]
  const tabs=$('pairs')
  function show(which){
    const [a,b,,h,x,y,note]=pairs[which]
    ;[...tabs.children].forEach((el,i)=>el.setAttribute('aria-pressed',i===which))
    const section=(id,str)=>'<section><a href="'+address(ref(id))+'">'+ref(id).id+' · '+ref(id).short+' ↗</a><p>'+str+'</p></section>'
    $('comparison').innerHTML='<h3>'+h+'</h3><div>'+section(a,x)+section(b,y)+'</div><p>'+note+'</p>'
  }
  pairs.forEach(([a,b,label],i)=>{
    const button=document.createElement('button')
    button.innerHTML='<span>'+ref(a).id+' + '+ref(b).id+'</span>'+label
    button.onclick=()=>show(i)
    tabs.append(button)
  })
  show(0)
})()
