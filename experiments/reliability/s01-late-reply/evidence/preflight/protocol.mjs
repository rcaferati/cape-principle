export const policies = ['always', 'mounted', 'route', 'identity', 'success', 'current', 'distributed', 'guarded', 'silent']
export const scenes = ['route', 'account', 'refresh', 'unmount']
export const metrics = ['final', 'history', 'stale', 'afterClose', 'duplicate', 'missed', 'writes']

export function* cases() {
  for (const scene of scenes)
    for (const order of ['AB', 'BA'])
      for (const a of ['ok', 'error'])
        for (const b of ['ok', 'error'])
          for (const repeat of [false, true])
            for (const policy of policies)
              yield {scene, order, a, b, repeat, policy}
}
