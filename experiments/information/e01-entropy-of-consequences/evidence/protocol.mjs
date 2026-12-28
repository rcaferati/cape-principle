export const sizes = [3,4,5,6,7,8]
export const modes = ['open','seal']
export const priors = ['uniform','early','late']
export const views = ['final','published','snapshots','audit']
export const summaries = ['final','published','snapshots','guarded','all']
export function alphabet(n,mode) {
  return '012345678'.slice(mode==='open'?1:0, mode==='open'?n+1:n)
}
export const marked = (n,mode)=>mode==='open'?String(n):'0'
export const weight = (n,index,prior)=>prior==='uniform'?1:2**(prior==='early'?n-1-index:index)
export const toler = 1e-9
