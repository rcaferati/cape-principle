// Low 16 bits are the canvas. Bit 16 marks a paid switch in the adaptive graph.
export const size = 1 << 16
export const brushes = ['A','B','C']
export const scopes = ['all','emblem','poster']
export const examples = [
  '1001/0110/0110/1001', '1010/0101/0000/0000',
  '1000/0000/0000/0000', '1100/0000/0000/0001',
  '1110/0000/0000/0011', '1111/0000/0000/0011'
]
export function parseRows(rows) {
  if (!/^[01]{4}(\/[01]{4}){3}$/.test(rows)) throw Error('Invalid canvas')
  return parseInt(rows.replaceAll('/','').split('').reverse().join(''),2)
}
export function belongs(mask,scope) {
  if (scope==='all') return true
  if (scope==='poster') return mask>0 && mask<256
  if (scope!=='emblem') throw Error('Unknown brief')
  if (!mask) return false
  for (let i=0;i<8;i++) if (((mask>>i)^(mask>>(15-i))) & 1) return false
  return true
}
const singles = Array.from({length:16},(_,i)=>1<<i)
const symmetric = singles.map((cell,i)=>i<8 ? cell | (1<<(15-i)) : cell)
const options = {A:singles,B:symmetric,C:[...singles,size]}
export function traverse(brush) {
  if (!brushes.includes(brush)) throw Error('Unknown brush')
  const states = brush==='C' ? 2*size : size
  const queue = new Int32Array(states)
  const parent = new Int32Array(states).fill(-1)
  const distance = new Uint8Array(states).fill(255)
  distance[0]=0
  let tail=1
  for (let head=0;head<tail;head++) {
    const state=queue[head]
    const moves=state>=size ? symmetric : options[brush]
    for (const action of moves) {
      const child=state^action
      if (distance[child]!==255) continue
      parent[child]=state
      distance[child]=distance[state]+1
      queue[tail++]=child
    }
  }
  if (tail!==states) throw Error('Unreachable state')
  // Keep the original mode for equal-length solutions.
  const end=m=>brush==='C' && distance[m+size]<distance[m] ? m+size : m
  const cost=Uint8Array.from({length:size},(_,m)=>distance[end(m)])
  function path(mask) {
    if (!Number.isInteger(mask) || mask<0 || mask>=size) throw Error('Invalid target')
    const steps=[]
    for (let v=end(mask);v!==0;v=parent[v]) {
      steps.push({mask:v & (size-1),action:v^parent[v]})
    }
    return steps.reverse()
  }
  return {cost,path,states:tail}
}
export function measure(graphs) {
  const curves={}
  for (const scope of scopes) {
    const group=curves[scope]={}
    for (const key of brushes) group[key]=Array(17).fill(0)
    for (let m=0;m<size;m++) {
      if (!belongs(m,scope)) continue
      for (const key of brushes) {
        const d=graphs[key].cost[m]
        if (d>16) throw Error('Budget range too short')
        group[key][d]++
      }
    }
    for (const row of Object.values(group)) for (let i=1;i<=16;i++) row[i]+=row[i-1]
  }
  return curves
}
