export const widths=[1,2,3,4,5,6,7]
export const designs=['local','guard','pure']
export const key=(n,name,kind,site)=>[name,n,kind,site].join('-')

export function* variants(n,name) {
  yield {kind:'prior',site:0}
  yield {kind:'fixed',site:0}
  // At a single policy site, missing that site is precisely the prior build.
  if(name==='local' && n>1) for(let site=1;site<=n;site++) yield {kind:'miss',site}
  for(let site=1;site<=(name==='local'?n:1);site++) yield {kind:'deny',site}
}

export function* permutations(rest,prefix='') {
  if(!rest.length) yield prefix
  for(let i=0;i<rest.length;i++)
    yield* permutations(rest.slice(0,i)+rest.slice(i+1),prefix+rest[i])
}
