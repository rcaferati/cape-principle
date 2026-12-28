// The only input is the architecture. No brief, objective generator or solver.
import {readFileSync} from 'node:fs'
const world = JSON.parse(readFileSync(new URL('map.json', import.meta.url)))
const sites = [...world.stations]
const idx = id => sites.indexOf(id)
const d = sites.map((_, i) => sites.map((_, j) => i === j ? 0 : Infinity))
for (const [a,b,w] of world.roads) d[idx(a)][idx(b)] = d[idx(b)][idx(a)] = w
for (const k of d.keys()) for (const i of d.keys()) for (const j of d.keys())
  d[i][j] = Math.min(d[i][j], d[i][k]+d[k][j])

function predict(cache, access, mode) {
  // Maximize the saving over EVERY possible sequence of service points.
  // State comprises last point and whether the next jump is still allowed.
  let wave = [[idx(world.start),true,0]]
  const byLeg = []
  for (let t=0; t<world.maxLegs; t++) {
    const best = new Map()
    function offer(w, allowed, gain) {
      const key = w*2 + Number(allowed)
      if (!best.has(key) || best.get(key)[2] < gain) best.set(key,[w,allowed,gain])
    }
    for (const [v,allowed,gain] of wave) for (const w of d.keys()) {
      offer(w, allowed && mode !== 'start', gain)
      if (allowed) offer(w,mode === 'repeat',gain+d[v][w]-access-d[idx(cache)][w])
    }
    wave = [...best.values()]
    byLeg.push(Math.max(...wave.map(r=>r[2])))
  }
  return {cache, mode, upper:byLeg.at(-1), byLeg}
}
const rows = world.caches.flatMap(([cache,a]) => world.modes.map(mode=>predict(cache,a,mode)))
process.stdout.write(JSON.stringify(rows,null,2)+'\n')
