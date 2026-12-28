function* interleave(a,b,word='') {
  if (a===0 || b===0) {
    yield word + 'A'.repeat(a) + 'B'.repeat(b)
    return
  }
  yield* interleave(a-1,b,word+'A')
  yield* interleave(a,b-1,word+'B')
}

export function grid() {
  const cases=[]
  for (const n of [1,2,3,4,8,16,32]) {
    const A='A'.repeat(n), B='B'.repeat(n)
    const orders=n<=4?[...interleave(n,n)]:[A+B,B+A,'AB'.repeat(n),'BA'.repeat(n)]
    for (let k=0;k<=n;k++) {
      const cuts=[0]
      if (k>0) cuts.push(1)
      if (k<n) cuts.push(2)
      for (const order of orders)
        for (const cut of cuts)
          for (let policy=0;policy<5;policy++)
            for (let mask=0;mask<4;mask++)
              cases.push({n,k,order,cut,policy,mask})
    }
  }
  return cases
}

export const inputLine=({n,k,order,cut,policy,mask})=>[n,k,order,cut,policy,mask].join(' ')
