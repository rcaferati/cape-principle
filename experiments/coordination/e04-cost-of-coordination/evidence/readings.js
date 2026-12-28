'use strict'
;(()=>{
const layouts={private:1,pairs:2,shared:4}
const ids=['1','2','3','4']
const modes={plain:'Ordinary',repeat:'Duplicate',echo:'Early duplicate',peer:'Another departure',swap:'Account switch',race:'Early switch'}
const names=['Local checks','Guarded commit','Slot version','Global version','Plan at commit',
  ...ids.map(j=>'Local '+j+' · no account check'),'Guard · no account check','Slot · no account check',
  ...ids.map(j=>'Local '+j+' · no live check'),'Guard · no live check','Slot · no live check',
  'Unchecked plan','Visible value only']
const meterNames=['Account checks','Live checks','Stamp checks','Commands','Snapshot fields','Plan fields','Resident records','Pending plans','Replans','Accepted','Publications']
const errors=['Wrong steps','Wrong slot-steps','Wrong claim-steps','Wrong receipts','Missing writes','Extra writes','Wrong values','Bad state ending','Bad screen ending']
const who=id=>id==='9'?'Switch':(id>4?'B':'A')+((Number(id)-1)%4+1)
const slotText=digits=>Array.from(digits,d=>d==='0'?'–':who(d)).join(' · ')
function parse(code,account){
  return {code,action:{y:'Accepted',n:'Refused',s:'Switched'}[code[0]],pub:code[1],mask:parseInt(code[2],16),cells:code.slice(3),account}
}
function timeline(row,k){
  const [layout,,,,order,g,expected,runs]=row
  const width=layouts[layout], begin='s*f'+ids.filter(x=>+x%width===0).join('')
  const cur=runs[k][0].split('|'),gold=expected.split('|')
  return [begin,...cur].map((code,i)=>{
    const account=order.slice(0,i).includes('9')?1:0
    const wanted=i?gold[i-1]:begin
    return {i,actual:parse(code,account),wanted:parse(wanted,account),wrong:code!==wanted,cmd:i?order[i-1]:'',delayed:i===g+1&&g>=0}
  })
}
function stats(rows,k){
  const meter=Array(11).fill(0),err=Array(9).fill(0)
  let bad=0, recovered=0, hidden=0, invisible=0
  for(const row of rows){
    const [,cost,e]=row[7][k]
    cost.forEach((x,j)=>{if(j===6||j===7)meter[j]=Math.max(meter[j],x);else meter[j]+=x})
    e.forEach((x,j)=>err[j]+=x)
    if(e[0]){bad++;if(!e[7])recovered++;if(!e[8])hidden++;if(!e[1])invisible++}
  }
  return {meter,err,bad,recovered,hidden,invisible}
}
const casesFor=(d,l,t)=>d.cases.filter(r=>(l==='all'||r[0]===l)&&(t==='all'||r[2]===t))
globalThis.E04Read={layouts,modes,names,meterNames,errors,who,slotText,timeline,stats,casesFor}
})()
