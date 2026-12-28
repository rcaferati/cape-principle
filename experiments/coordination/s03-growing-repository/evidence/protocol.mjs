export const sizes = [8,16,32,64,128,256]
export const writers = [2,3,4,5,6,7]
export const shared = [1,2,3,4,5,6,7]
export const names = ['direct','newest','target']
export function cases() {
  const grid = new Map()
  function add(n,w,k) { grid.set([n,w,k].join('/'),{n,w,k}) }
  sizes.forEach(n=>add(n,3,2))
  writers.forEach(w=>add(64,w,2))
  shared.forEach(k=>add(64,7,k))
  return [...grid.values()]
}
export function* permutations(rest,prefix='') {
  if (rest.length===0) yield prefix
  for (let i=0;i<rest.length;i++) {
    yield* permutations(rest.slice(0,i)+rest.slice(i+1),prefix+rest[i])
  }
}
export function moduleNames({n,w,k}) {
  return Array.from({length:n}, (_,i) =>
    (i<k ? 'display' : i<w ? 'cache' : 'helper')+'-'+(i+1))
}
