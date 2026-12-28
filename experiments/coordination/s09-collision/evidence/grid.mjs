export const orders = ['AaBb','BbAa','ABba','BAab','ABab','BAba']
export const profiles = [[0,1,2],[0,1,1],[0,0,2],[0,1,0],[0,0,0]]

export function grid() {
  const cases = []
  for (const order of orders.keys())
    for (const layout of [0,1])
      for (const profile of profiles.keys())
        for (let policy=0; policy<=6; policy++)
          for (const mask of [0,1,2,3])
            cases.push({order,layout,profile,policy,mask})
  return cases
}

export const inputLine = ({order,layout,profile,policy,mask}) =>
  [order,layout,profile,policy,mask].join(' ')
