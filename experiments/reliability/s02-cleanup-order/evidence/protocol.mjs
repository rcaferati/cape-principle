export const sizes = [2,4,8,16,24,32]
export const layouts = ['solo','pairs','woven','shared']
export const policies = ['restore','owner','reset','pop','registry']
export const orders = ['forward','reverse']

export function* cases() {
  for (const n of sizes)
    for (const layout of layouts)
      for (const policy of policies)
        for (const order of orders) yield {n,layout,policy,order}
}
