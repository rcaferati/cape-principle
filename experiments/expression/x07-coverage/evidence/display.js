/* global CoverageLab */
(() => {
  const {budgets,docs,original,layouts,compare,prices,score,weight}=CoverageLab
  const $=id=>document.getElementById(id)
  const percent=n=>(n/4)+'%'
  const pairs=s=>s.match(/../g).join(' · ')
  const presets=[...$('presets').querySelectorAll('button')]
  let b=2,p=80,single=null,rank=layouts.indexOf('EFGHABCD')

  function plot(node,a,z) {
    const x=i=>49+94*i,y=v=>146-0.32*v
    const mark=v=>percent(v)
    let svg='<svg viewBox="0 0 448 183" role="img" aria-label="By reads from zero to four. Original '+
      a.map(mark).join(', ')+'. Reordered '+z.map(mark).join(', ')+'.">'
    const line=(x1,y1,x2,y2,c)=>'<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" class="'+c+'"/>'
    const text=(x,y,s,c='')=>'<text class="'+c+'" x="'+x+'" y="'+y+'">'+s+'</text>'
    for(let v=0;v<=400;v+=100) {
      svg+=line(x(0),y(v),x(4),y(v),'grid')+text(39,y(v)+4,mark(v),'ytick')
    }
    svg+=line(x(b),6,x(b),154,'guide')
    for(const i of budgets) svg+=text(x(i),169,i,i===b?'selected':'')
    function trace(points,c) {
      const path='M'+x(0)+' '+y(points[0])+points.slice(1).map((v,i)=>' H'+x(i+1)+' V'+y(v)).join('')
      svg+='<path d="'+path+'" class="curve '+c+'"/>'
      points.forEach((v,i)=>{
        const r=(i===b?9:6)-(c==='one'?0:2)
        svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+r+'" class="dot '+c+'"/>'
      })
    }
    trace(a,'one')
    trace(z,'two')
    node.innerHTML=svg+'</svg>'
  }

  for(const value of budgets) {
    const btn=document.createElement('button')
    btn.id='read-'+value
    btn.textContent=value
    btn.onclick=()=>{b=value;paint()}
    $('budgets').append(btn)
  }
  for(const d of docs) {
    const th=document.createElement('th')
    th.setAttribute('scope','col')
    const btn=document.createElement('button')
    btn.id='letter-'+d
    btn.textContent=d
    btn.setAttribute('aria-label','Request only '+d)
    btn.onclick=()=>{single=single===d?null:d;paint()}
    th.append(btn)
    $('letters').append(th)
  }
  const priceRow=(layout,label,c)=>'<tr class="'+c+'"><th scope="row">'+label+'</th>'+
    prices(layout).map(n=>'<td class="'+(n<=b?'fits':'')+'">'+n+'</td>').join('')+'</tr>'

  function paint() {
    const layout=layouts[rank],w=single??p
    const curves=budgets.map(i=>compare(layout,i))
    const {first,second,sets}=curves[b]
    for(const i of budgets) $('read-'+i).setAttribute('aria-pressed',i===b)
    for(const d of docs) $('letter-'+d).setAttribute('aria-pressed',single===d)
    for(const btn of presets) btn.setAttribute('aria-pressed',btn.dataset.layout===layout)
    $('priority').value=p
    $('share').textContent=p+'%'
    $('rank').textContent='Layout '+(rank+1)+' / 2,520'
    $('pages').textContent='Reordered pages · '+pairs(layout)
    $('workload').textContent=single?'Only document '+single+' requested':'A–D '+p+'% · E–H '+(100-p)+'%'
    $('priority').disabled=Boolean(single)
    $('reverse').disabled=Boolean(single) || p===50
    plot($('uniform-curve'),curves.map(c=>score(c.first,50)),curves.map(c=>score(c.second,50)))
    plot($('weighted-curve'),curves.map(c=>score(c.first,w)),curves.map(c=>score(c.second,w)))
    const a=score(first,w),z=score(second,w)
    $('count').textContent='Both reach '+first.length+' of 8 · '+sets.both.length+' in common'
    $('fulfilled').textContent='Original '+percent(a)+' · Reordered '+percent(z)
    $('matrix').innerHTML=priceRow(original,'Original','one')+priceRow(layout,'Reordered','two')+
      '<tr class="weights"><th scope="row">Share %</th>'+docs.map(d=>'<td>'+(weight(d,w)/4)+'</td>').join('')+'</tr>'
    const names={both:'Both',first:'Original only',second:'Reordered only',neither:'Out of reach'}
    $('sets').innerHTML=Object.entries(sets).map(([key,s])=>'<div><span class="small">'+names[key]+
      '</span><span>'+(s||'—')+'</span></div>').join('')
    const diff=Math.abs(a-z)/4
    const winner=a>z?'original':'reordered'
    const same=sets.first.length===0
    const report=diff?'The '+winner+' catalog serves '+diff+' percentage point'+(diff===1?'':'s')+' more of the requests.':
      same?'Both catalogs reach exactly the same documents here.':'The workloads tie even though the catalogs reach different documents.'
    const hint=same?(layout===original?' The page orders are identical.':' Try another read allowance or swap the halves.'):
      single?' Select '+single+' again to restore the group weights.':
      diff?' Reverse the two groups’ priorities to reverse the ranking.':
        ' Request only '+sets.first[0]+' to see a difference.'
    $('finding').textContent=report+hint
  }
  $('priority').oninput=e=>{p=Number(e.target.value);paint()}
  $('uniform').onclick=()=>{p=50;single=null;paint()}
  $('reverse').onclick=()=>{p=100-p;paint()}
  $('previous').onclick=()=>{rank=(rank+layouts.length-1)%layouts.length;paint()}
  $('next').onclick=()=>{rank=(rank+1)%layouts.length;paint()}
  for(const btn of presets) btn.onclick=()=>{rank=layouts.indexOf(btn.dataset.layout);paint()}
  paint()
})()
