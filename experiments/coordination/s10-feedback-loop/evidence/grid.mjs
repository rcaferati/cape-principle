export const horizons = [1,8,16,32,64]

export function grid() {
  const cases = []
  for (const input of [0,1,2])
    for (const c of [1,3])
      for (const f of [1,2])
        for (let policy=0; policy<=4; policy++)
          for (const mask of [0,1,2,3])
            cases.push({input,c,f,policy,mask})
  return cases
}

export const inputLine = ({input,c,f,policy,mask}) => [input,c,f,policy,mask].join(' ')
