// Declarative environment. Five launches, one reply each, one live row.
export const policies='MRFSA'
export const labels=[...policies]
export const frames=[1,2,3,5]
export const sites=[0,1,2,3,4]
export const channels={M:'m',R:'mr',F:'mf',S:'ms',A:'mrfs'}

export function* objectives(prefix=''){
  if(prefix.length===5){
    if(frames.includes(new Set(prefix).size))yield prefix
  }else for(const policy of labels)yield* objectives(prefix+policy)
}
function* orders(prefix='',remaining='12345'){
  if(!remaining)yield prefix
  for(const site of remaining)yield* orders(prefix+site,remaining.replace(site,''))
}
export function history(order,modes,revisions,initial=0,expired='',failed=''){
  return {initial,events:[...order].map(id=>{
    const w=Number(id)-1
    return {w,mode:modes[w],epoch:expired.includes(id)?0:2,ok:!failed.includes(id),rev:Number(revisions[w])}
  })}
}
export function suite(){
  const modes=['rrrrr','fffff','sssss','rfsrf','fsrfs','srfsr','mmmmm','mmmmm','mmmmm']
  function probe(i,order){
    return history(order,modes[i],i===8?'55555':order,i===8?5:0,i===6?'12345':'',i===7?'12345':'')
  }
  const trials=modes.map((_,i)=>probe(i,'12345'))
  for(const i of [0,1,2,6,7,8])trials.push(probe(i,'54321'))
  for(const args of [['mmmmm','51423'],['rfsmm','35421'],['mmrfs','54321',1,'1','2']]){
    for(const order of orders())trials.push(history(order,...args))
  }
  return trials
}

// Matched influence checks outside the scored histories.
export function influence(w){
  const order=sites.filter(i=>i!==w)
  order.unshift(w)
  const ranks=sites.map(i=>5-order.indexOf(i)).join('')
  const ids=order.map(i=>i+1).join('')
  return [history(ids,'mmmmm',ranks),history(ids,'mmmmm',ranks,0,'',ids[0])]
}
