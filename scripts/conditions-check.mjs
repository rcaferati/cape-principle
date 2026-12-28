// Compare the actual offline browser model with an independent reconstruction.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const evidence = '../experiments/prediction/11e-design/evidence/'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const file = fileURLToPath(new URL('conditions_of_optimality.py',import.meta.url))
const ref = JSON.parse(execFileSync('python3',['-B',file,'--json']))
const context = {}
runInNewContext([read(evidence+'evidence.js'),read(evidence+'controller.js'),
  read('../research/mathematics/conditions/model.js')].join('\n'),context)
const {cells,fees,free,margin,compare,crossing,accuracy} = context.conditions
assert.deepEqual(structuredClone({cells,fees,free}),ref)
const calibration = JSON.parse(read(evidence+'predictions.json')).calibration.cells
assert.ok(calibration.every((c,j) => c.delivery*2 === cells[j].carry))
const close = (x,y) => assert.ok(Number.isFinite(x) && Math.abs(x-y)<1e-12, x+' ≠ '+y)

for (const predicted of [false,true]) {
  const delta = w => margin(1/3,1/2,w,predicted)
  const mix = r => margin(r,1/2,0,predicted)
  close(crossing(delta(0),delta(1)),predicted ? 251/867 : 323/735)
  close(crossing(mix(0),mix(1)),predicted ? 172/265 : 403/563)
  close(delta(1/3),(predicted ? -38 : 78)/6912)
  // Include simplex vertices, unequal family weights, end points and exact ties.
  for (const r of [0,1/3,172/265,403/563,1]) for (const t of [0,.21,.5,1]) {
    const weights=[r,(1-r)*t,(1-r)*(1-t)]
    for (const w of [0,251/867,1/3,323/735,1]) {
      for (const row of compare(r,t,w,predicted)) {
        const rate = key => ref.cells.reduce((s,c,i) =>
          i%4===row.arm?s+c[key]*weights[Math.floor(i/12)]/2304:s,0)
        const s=rate(predicted?'forecast':'actual')
        const a=rate(predicted?'predSure':'sure')*4
        close(row.delivery,s)
        close(row.all,a)
        close(row.gap,rate('hi')-s)
        close(row.score,(1-w)*s+w*a)
        close(row.ceiling,(1-w)*rate('hi')+4*w*rate('possibleSure'))
        close(row.shortfall,row.ceiling-row.score)
        assert.ok(row.shortfall>=-1e-12)
      }
    }
  }
}
assert.equal(crossing(0,0),'all')
assert.equal(crossing(-1,-2),null)
assert.equal(crossing(0,.1),0)
assert.equal(crossing(.1,0),1)
for (const [k,gain,lead] of [['forecast',1703,251],['carry',1320,524],['clipped',1284,464],['actual',1295,323]]) {
  const scores=accuracy(k)
  close(scores.gain,gain/6912)
  close(scores.margin,lead/6912)
  const errors=ref.cells.map(c=>Math.abs(c.actual-c[k]))
  close(scores.mae,errors.reduce((a,b)=>a+b)/(36*768))
  scores.perArm.forEach((x,i)=>close(x,errors.filter((_,j)=>j%4===i).reduce((a,b)=>a+b)/6912))
}
console.log('Conditions verified. All 36 cells, 3 fees, 4 equal-summary controls, 4 boundaries and mixed-score rankings agree.')
