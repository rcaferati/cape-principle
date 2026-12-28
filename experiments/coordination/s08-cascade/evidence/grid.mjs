// One intact baseline per group. The interventions never change the obligations.
export function grid() {
  const cases = []
  for (const b of [1, 2, 3]) {
    let size = 1
    for (let d = 0; d <= 4; d++) {
      const cuts = [[0, 0], [-1, 0]]
      for (let id = 1; id < size; id++) cuts.push([id, 0])
      if (d >= 2 && b >= 2) cuts.push([1, b + 1], [1, 2])
      for (const reply of [1, 2]) {
        for (let policy = 0; policy < 5; policy++) {
          for (const [cut, second] of cuts) {
            cases.push({b, d, reply, policy, cut, second})
          }
        }
      }
      size = size * b + 1
    }
  }
  return cases
}

export const inputLine = ({b,d,reply,policy,cut,second}) =>
  [b,d,reply,policy,cut,second].join(' ')
