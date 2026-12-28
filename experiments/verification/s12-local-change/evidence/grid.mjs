export function grid() {
  const cases=[]
  for (let n=0;n<=5;n++) {
    for (const kind of (n<2?['C']:['U','P','C'])) {
      for (let x=0;x<4**n;x++) {
        for (let gap=0;gap<=n;gap++) {
          for (const version of [0,1]) cases.push({n,kind,x,gap,version})
        }
      }
    }
  }
  return cases
}

export const inputLine=({n,kind,x,gap,version})=>[n,kind,x,gap,version].join(' ')
