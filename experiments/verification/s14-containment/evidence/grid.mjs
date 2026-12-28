function* orders(a, b, word = '') {
  if (!a && !b) yield word
  if (a) yield* orders(a-1,b,word+'A')
  if (b) yield* orders(a,b-1,word+'B')
}

export const width = (n,a,p) => n + [0,a ? 1 : n,0,n,n+1][p]
export const inputLine = ({f,a,p,n,v,w,m,x}) => [f,a,p,n,v,w,m,x].join(' ')

export function grid() {
  const cases = []
  function sweep(f,n,v,words) {
    for (const w of words) {
      for (let p = 0; p <= 5; p++) {
        if (p === 4 && f < 2) continue
        for (let a = 0; a < 3; a++)
          for (let m = 0; m < 4; m++) cases.push({f,a,p,n,v,w,m,x:0})
      }
    }
  }
  for (let n = 0; n <= 4; n++)
    for (const v of [1,2,3]) sweep(0,n,v,[0,1])
  for (const v of [0,1]) sweep(1,0,v,['AaBb','BbAa','ABba','BAab','ABab','BAba'])
  for (const v of [0,1,2]) sweep(2,0,v,[0])
  for (let n = 1; n <= 5; n++)
    for (const v of [0,1]) sweep(3,n,v,orders(n,n))
  for (let n = 0; n <= 5; n++)
    for (let a = 0; a < 3; a++)
      for (let p = 0; p <= (a ? 4 : 1); p++)
        for (let x = 0; x < 2 ** width(n,a,p); x++)
          for (let w = 0; w <= n; w++) cases.push({f:4,a,p,n,v:0,w,m:0,x})
  return cases
}
