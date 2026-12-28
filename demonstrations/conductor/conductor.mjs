// A command is 4 * track + value. Track 6 addresses the ensemble.
// Scores are six base-four digits with the kick most significant.
export const arms=['A','B','C','D']
export const ensemble=k=>k==='B'||k==='D'
export const ordered=k=>k==='C'||k==='D'
export const fallback={A:'A',B:'B',C:'A',D:'B'}
export const total=4096
export const score=i=>i.toString(4).padStart(6,'0')
export const exampleWord=[25,12,22]
export const interaction=([a,b,c,d])=>d-b-c+a
const memo=new Map()
export function orders(n) {
  if (!Number.isInteger(n)||n<0||n>6) throw Error('Invalid batch size')
  if (!memo.has(n)) {
    const list=[]
    function visit(left,seq) {
      if (!left.length) list.push(seq)
      for (const i of left) visit(left.filter(j=>j!==i),[...seq,i])
    }
    visit(Array.from({length:n},(_,i)=>i),[])
    memo.set(n,list)
  }
  return memo.get(n)
}
function setPart(state,command) {
  const part=command>>2,value=command&3
  if (part===6) return value*1365
  const shift=2*(5-part)
  return (state&~(3<<shift)) | (value<<shift)
}
export function execute(word,arrival,restore) {
  // A restored batch is read by submission index once all commands are present.
  let state=0
  for (let j=0;j<arrival.length;j++) state=setPart(state,word[restore?j:arrival[j]])
  return state
}
export function outcomes(word,restore) {
  return orders(word.length).map(p=>execute(word,p,restore))
}
export function candidates(target,hasEnsemble) {
  if (!/^[0-3]{6}$/.test(target)) throw Error('Invalid score')
  const list=[]
  // A broadcast of 0 in a reduced word would just repeat the prepared state.
  for (let base=0;base<=(hasEnsemble?3:0);base++) {
    const word=base?[24+base]:[]
    for (let t=0;t<6;t++) if (+target[t]!==base) word.push(4*t+(+target[t]))
    if (word.length<=6) list.push(word)
  }
  return list
}
export function quote(costs,k,i,fee=0,policy='mandatory',metric='reliable') {
  const price=costs[k][metric][i]+(ordered(k)&&i!==0?fee:0)
  return policy==='optional'?Math.min(price,costs[fallback[k]][metric][i]):price
}
export function curve(costs,k,fee=0,policy='mandatory',metric='reliable') {
  const bins=Array(7).fill(0)
  for (let i=1;i<total;i++) {
    const p=quote(costs,k,i,fee,policy,metric)
    if (p<=6) bins[p]++
  }
  for (let b=1;b<7;b++) bins[b]+=bins[b-1]
  return bins
}
