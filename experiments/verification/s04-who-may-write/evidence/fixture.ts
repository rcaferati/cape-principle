type Reply = { revision: number, account: 'active' | 'previous' }
type Meter = { decisions:number, permissions:number, comparisons:number, transitions:number, effects:number }
type Build = (meter:Meter, publish:(revision:number)=>void) => {
  writers: ((reply:Reply)=>void)[], read:()=>number
}

export function run(create:Build, orders:string[], foreign:number) {
  const costs: Meter = {decisions:0, permissions:0, comparisons:0, transitions:0, effects:0}
  const records: string[] = []
  for (const order of orders) {
    let action = '.'
    const store = create(costs, revision => {
      if (action !== '.') throw Error('Multiple writes in one delivery')
      action = String(revision)
    })
    let actions = ''
    let values = ''
    for (const token of order) {
      const revision = Number(token)
      const account = revision === foreign ? 'previous' : 'active'
      action = '.'
      store.writers[revision-1]({revision,account})
      actions += action
      values += store.read()
    }
    records.push(actions + values)
  }
  return {record:records.join(''),costs}
}
