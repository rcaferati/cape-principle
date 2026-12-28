export const builds={
  A:'local-7-prior-0',B:'guard-7-deny-1',C:'local-7-miss-6',
  D:'local-7-deny-6',E:'local-7-fixed-0'
}
export const probes=[
  {foreign:0,order:'1234567',required:'12345671234567'},
  {foreign:6,order:'6123457',required:'.1234570123457'}
]
export const timings=['before','after','scorer']
export const scopes=['history','endpoint']
export const policies=['follow','ignore']
export const writeCaps=[1,2,3,4,5]
export const checkCaps=[0,1,2,3,4,5]

export function* permutations(rest,prefix=''){
  if(!rest.length) yield prefix
  for(let i=0;i<rest.length;i++)
    yield* permutations(rest.slice(0,i)+rest.slice(i+1),prefix+rest[i])
}
export function* conditions(){
  for(const scope of scopes) for(const policy of policies)
    for(const writes of writeCaps) for(const checks of checkCaps)
      for(const timing of timings) yield {scope,policy,writes,checks,timing}
}
