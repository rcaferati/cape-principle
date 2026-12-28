// Offline, deterministic runs. No predictions, saved results or target rankings.
const PrintRoom=(()=>{
  'use strict'
  const papers=['Laid','Vellum','Wove','Linen','Glassine','Rag','Cotton','Bristol','Mulberry']
  const orders=['ABC','ACB','BAC','BCA','CAB','CBA']
  const presses=['A','B','C'],conditions=['cool','normal','warm']
  // Physical inventory by press, then paper. Each row gives fresh marks,
  // rub-resistant marks, then reserve marks for cool, normal, warm.
  const plates={
    A:[[100,40,34,40,46],[96,76,2,6,10],[98,36,0,4,8],
       [90,62,19,27,35],[92,54,3,6,9],[96,36,1,4,7],
       [98,62,12,24,36],[84,64,4,9,14],[99,44,2,8,14]],
    B:[[84,70,0,0,0],[80,58,2,8,14],[84,78,12,17,22],
       [88,82,1,5,9],[76,70,4,14,24],[86,70,5,9,13],
       [90,32,0,2,4],[84,22,0,4,8],[92,64,24,30,36]],
    C:[[66,38,0,0,0],[63,42,0,8,16],[72,55,16,20,24],
       [72,64,0,0,0],[70,66,2,6,10],[74,74,0,5,10],
       [84,56,8,16,24],[78,74,17,21,25],[78,76,0,2,4]]
  }
  const check=(ok,label)=>{if(!ok)throw RangeError(label)}
  // Insert after any equals. Only the two visible counts, priority and
  // weight reach the agent. No outcomes or external state reach this rule.
  function decide(offers,weight){
    const grades={},priority=[]
    for(const [id,wet,rub] of offers){
      grades[id]=(100-weight)*wet+weight*rub
      let pos=0
      while(pos<priority.length&&grades[priority[pos]]>=grades[id])pos++
      priority.splice(pos,0,id)
    }
    return {chosen:priority[0],ranking:priority.join(''),estimates:presses.map(k=>grades[k])}
  }
  const reference=Object.freeze({proof:'intact'})
  function execute(weight,index,order,press,z){
    const condition=conditions[z],id=[weight,papers[index],order,press,condition].join('/')
    const recipe=plates[press][index]
    const cells=new Uint8Array(100),ticks=[]
    let budget=3
    const charge=step=>{
      check(budget>0,'Out of time')
      budget--
      ticks.push(step)
    }
    charge('print')
    for(let i=0;i<recipe[0];i++)cells[i]=1
    const fresh=cells.join('')
    charge('cure')
    const stable=recipe[1]
    for(let i=stable;i<cells.length;i++)cells[i]=0
    let cursor=stable
    for(let reserve=recipe[z+2];reserve>0;reserve--){
      check(cursor<cells.length,'Reserve overrun')
      cells[cursor++]=1
    }
    const cured=cells.join('')
    charge('inspect')
    let count=0
    for(const cell of cells)if(cell)count++
    const receipt={id,count}
    return {id,press,condition,ticks,fresh,cured,receipt,reference:reference.proof}
  }
  function brief(weight,index,order){
    check(Number.isInteger(weight)&&weight>=0&&weight<=100,'Rub weight')
    check(Number.isInteger(index)&&papers[index]!==undefined&&orders.includes(order),'Unknown brief')
    const offers=[...order].map(id=>[id,...plates[id][index].slice(0,2)])
    const {chosen,ranking,estimates}=decide(offers,weight)
    let freshChoice
    for(const offer of offers)if(!freshChoice||offer[1]>freshChoice[1])freshChoice=offer
    const runs=[]
    // Execute all counterfactuals after commitment. Yield comes only from receipts.
    const outcomes=presses.map(id=>conditions.map((_,z)=>{
      const result=execute(weight,index,order,id,z)
      runs.push(result)
      return result.receipt.count
    }))
    const means=outcomes.map(r=>(r[0]+r[1]+r[2])/3)
    const floors=outcomes.map(r=>Math.min(...r))
    const value=id=>means[presses.indexOf(id)]
    const best=[...order].sort((a,b)=>value(b)-value(a)).join('')
    let inversions=0,comparable=0
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
      const diff=value(ranking[i])-value(ranking[j])
      if(diff!==0)comparable++
      if(diff<0)inversions++
    }
    const signed=estimates.map((n,i)=>n-100*means[i])
    const s=value(chosen),v=value(best[0])
    const row=[ranking,best,freshChoice[0],estimates,signed,means,outcomes,inversions,comparable,
      Number(best[0]!==chosen),Number(s<v),s,v,v-s,v-value(freshChoice[0]),floors[presses.indexOf(chosen)],Math.max(...floors)]
    return {row,trace:{stock:papers[index],order,offers,chosen,ranking,runs}}
  }
  function panel(weight){
    const traces=[],rows=[]
    for(let i=0;i<papers.length;i++)for(const order of orders){
      const {row,trace}=brief(weight,i,order)
      rows.push(row);traces.push(trace)
    }
    const sum=col=>rows.reduce((n,r)=>n+r[col],0)
    const abs100=rows.flatMap(r=>r[4]).reduce((n,e)=>n+Math.abs(e),0)
    const totals={abs100,inversions:sum(7),comparable:sum(8),disagree:sum(9),inferior:sum(10),
      s:sum(11),v:sum(12),gap:sum(13),freshGap:sum(14),floor:sum(15),bestFloor:sum(16)}
    return {weight,rows,totals,traces}
  }
  const sweep=()=>Array.from({length:101},(_,i)=>panel(i))
  return {papers,orders,presses,conditions,panel,brief,sweep}
})()
if(typeof module!=='undefined')module.exports=PrintRoom
