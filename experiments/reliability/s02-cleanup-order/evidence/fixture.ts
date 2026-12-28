type Plan = {
  n: number
  layout: 'solo' | 'pairs' | 'woven' | 'shared'
  policy: 'restore' | 'owner' | 'reset' | 'pop' | 'registry'
  order: 'forward' | 'reverse'
}
type Step = {id: number, write: boolean, values: number[]}

export function run({n, layout, policy, order}: Plan) {
  const count = layout === 'solo' ? n : layout === 'shared' ? 1 : n / 2
  const values: number[] = Array(count).fill(0)
  values.push(-1)
  const slots: number[] = []
  const saved: number[] = []
  const chains: number[][] = Array.from({length: count}, () => [])
  const disposers: (() => Step)[] = []

  function install(id: number) {
    const index = id - 1
    const slot = layout === 'pairs' ? Math.floor(index / 2) : index % count
    const previous = values[slot]
    slots.push(slot)
    saved.push(previous)
    values[slot] = id
    const chain = chains[slot]
    if (policy === 'pop' || policy === 'registry') chain.push(id)

    disposers.push(() => {
      let write = false
      function publish(value: number) {
        values[slot] = value
        write = true
      }
      switch (policy) {
        case 'restore':
          publish(previous)
          break
        case 'owner':
          if (values[slot] === id) publish(previous)
          break
        case 'reset':
          publish(0)
          break
        case 'pop':
          chain.pop()
          publish(chain.at(-1) ?? 0)
          break
        case 'registry':
          chain.splice(chain.indexOf(id), 1)
          const winner = chain.at(-1) ?? 0
          if (values[slot] !== winner) publish(winner)
          break
      }
      return {id, write, values: values.slice()}
    })
  }

  for (let id = 1; id <= n; id++) install(id)
  const initial = values.slice()
  if (order === 'reverse') disposers.reverse()
  const steps = disposers.map(dispose => dispose())
  return {slots, saved, initial, steps}
}
