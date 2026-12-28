// Durations are positive for completed commitments and negative for exhaustion.
const keys=['kept','gained','lost','missed']
const glyph=['●','+','−','·']
const fmt=x=>x.toFixed(2)
const pct=(n,d)=>fmt(n*100/d)+'%'
const delta=(n,d)=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n)*100/d)+' pp'
const selectJobs=(f=state.family,size=state.size)=>jobs.filter(j=>(f==='all'||j.family===f)&&(!size||j.targets.length===size))
function pairsFor(set=selectJobs(),p=state.p){
  return set.flatMap(j=>j.rounds.map((row,r)=>({j,r,times:row.map(layout=>layout[p])})))
}
function category(x,b=state.b,alt=state.alt){
  return (ok(x.times[0],b)?0:1)+(ok(x.times[alt],b)?0:2)
}
const ok=(v,b)=>v>0&&v<=b
function tally(pairs,b=state.b,alt=state.alt){
  const outcomes=[0,0,0,0],hits=[0,0,0],cuts=[0,0,0]
  let impossible=0,over=0
  for(const x of pairs){
    outcomes[category(x,b,alt)]++
    if(x.j.min===null)impossible++
    else if(x.j.min>4)over++
    for(let i=0;i<3;i++){
      if(ok(x.times[i],b))hits[i]++
      else if(Math.abs(x.times[i])>b)cuts[i]++
    }
  }
  const n=pairs.length
  return {outcomes,hits,cuts,impossible,over,n,feasible:n-over-impossible,net:hits[alt]-hits[0]}
}
function jump(x){
  const same=state.job===x.j.id&&state.r===x.r
  const filter=state.filter===keys[category(x)]?state.filter:'all'
  return link('index',{job:x.j.id,r:x.r,filter,...(same?{}:{t:0,pick:'none',card:''})})
}
const label=x=>x.j.id+' · round '+(x.r+1)
function shuffleNote(){
  const scope=selectJobs()
  const repeated=scope.filter(j=>j.distinctLast===1).length
  const actual=tally(pairsFor(scope,0),8,2)
  const expected=scope.reduce((sum,j)=>sum+12*j.uniform,0)
  $('shuffleStudy').innerHTML='<h3>Scan at eight units · selected jobs</h3>'+
    '<p>The recorded shuffle put the same card last in all twelve rounds for '+repeated+' of '+scope.length+' jobs. Consecutive seeds make the last positions unusually similar.</p>'+
    '<p>Across '+actual.n+' presentations, Scan delivered '+actual.hits[2]+' in the recorded shuffles. The exact expectation under uniform shuffling is '+fmt(expected)+'. We counted all 12! possible orders per job after collection. This reference is separate from the frozen comparison of Interleaved and Grouped.</p>'
}
function footnote(s){
  const rows=names.map((name,i)=>'<tr><th scope="row">'+name+'</th><td>'+s.hits[i]+'</td><td>'+s.cuts[i]+'</td><td>'+(s.n-s.hits[i]-s.cuts[i])+'</td><td>0</td></tr>').join('')
  return '<h3>All '+s.n+' matched presentations</h3><p>With complete knowledge, '+s.feasible+' fit the execution limit, '+s.over+' cost too much and '+s.impossible+' have no legal plan. Those are properties of the brief. A cutoff can interrupt any of them.</p><div class="scroll"><table><thead><tr><th>Layout</th><th>Verified</th><th>Cut off</th><th>Exhausted</th><th>Breaches</th></tr></thead><tbody>'+rows+'</tbody></table></div><p>Exhausted means search ended without a valid, affordable plan. The independent audit checked every committed state. Each job contributes twelve rounds. Execution always has four units.</p>'
}
const preset=(p,b,size=0)=>{
 Object.assign(state,{p,b,size,alt:1,family:'all',filter:'all',t:0,pick:'none',card:''})
 redraw()
}
