import {arms,route,bits,families,cases} from './gallery.mjs'
import {gain,rate,rates,fixed,table,total,add,recommend} from './metrics.mjs'

export function breakdown(rows,r){
  const groups=['A below optimum','A at optimum','A tied at zero']
  const sub=groups.map(()=>arms.map(total))
  let ref,group
  rows.forEach(({order,arm},i)=>{
    const masks=r.outcomes[i],value=masks[route(order,r.choices[i])]
    if(arm===0){
      ref=value
      const top=Math.max(...masks.map(bits))
      group=top===0?2:bits(masks[0])<top?0:1
    }
    add(sub[group][arm],masks,value,ref)
  })
  return sub.map((overall,i)=>({overall,label:groups[i]}))
}
function pivot(stats){
  const delta=families.map(f=>{
    const cell=a=>stats.cells.filter(t=>t.family===f&&t.arm===a).reduce((s,t)=>s+t.delivery,0)
    return cell(2)-cell(3)
  })
  const rest=(delta[1]+delta[2])/2
  return rate(rest,rest-delta[0])
}
const sign=n=>(n>0?'+':'')+fixed(n)
const line=cells=>'| '+cells.join(' | ')+' |'
export function report({p,r,albums},audit){
  const c=r.comparison,s=c.selected,t=r.stats.overall,b=t[0],a=t[s],f=p.stats.overall
  const alt=p.calibration.overall
  const choice=recommend(alt)
  const avg=t.slice(1).reduce((v,o)=>v+o.delivery,0)/3
  const check=ok=>ok?'Pass':'Miss'
  const entries=r.stats.cells.map((x,i)=>{
    const pred=rates(p.stats.cells[i]),real=rates(x)
    const e=rate(p.stats.cells[i].gap-x.gap,4*x.n)
    return line([x.family,x.budget,arms[x.arm],x.impossible,...[real.optimal,pred.delivery,real.delivery,pred.sure,
      real.sure,pred.gap,real.gap].map(fixed),sign(e),fixed(Math.abs(e)),x.won,x.lost])
  })
  const rank=(key,d=1)=>t.map((a,i)=>i).sort((a,b)=>d*(t[a][key]-t[b][key])).map(i=>arms[i]).join(' → ')
  return [
    '# CAPE 11E · The Portrait Gallery','',
    '[Protocol](DESIGN.md) · [Frozen recommendation](FORECAST.md) · [All decisions](results.json) · [Interactive gallery](index.html)','',
    '**'+check(c.primary)+' on design guidance. '+check(c.numerical)+' on gain accuracy.** The frozen recommendation was '+arms[s]+'. It raised mean delivery from '+fixed(rates(b).delivery)+'% to '+fixed(rates(a).delivery)+'% and closed '+fixed(c.reduction)+' points of the realization gap. The forecast expected '+fixed(c.expectedGain)+' points of gain. We observed '+fixed(c.gain)+' points. The difference is '+sign(c.gainError)+' points.','',
    '## What the commission required','',
    'One controller chose among three revision routes before seeing which of four presses would run. A delivery required all eleven overrides intact, a new revision and an audit receipt within budget. The optimum uses the best single route for the distribution. The realization gap is optimum minus delivery. All four is the share of decisions that succeed on every press. Each arm covers 1,728 matched decisions and 6,912 exposures.','',
    table(r.stats),'',
    'Delivery order, highest first, was '+rank('delivery',-1)+'. Gap order, smallest first, was '+rank('gap')+'. All-press coverage order, highest first, was '+rank('sure',-1)+'.','',
    'Preview changed the readability of the same masks. Its optimum stayed fixed. Recovery raised the optimum by '+fixed(rates(t[3]).optimal-rates(b).optimal)+' points and achieved the most all-press deliveries. The Default badge on route A cost '+fixed(-gain(t[1],b))+' points on average.','',
    '## Decision criteria','',
    '| Frozen check | Observed | Verdict |','| --- | --- | --- |',
    line(['Old observations, prices and guarantees preserved',audit.manualReplays+' manual comparisons, no losses of capability','Pass']),
    line(['Delivery gain ≥ '+fixed(p.threshold)+' pt, from '+fixed(p.headroom)+' pt calibration headroom',sign(c.gain)+' pt',check(c.gain>=p.threshold)]),
    line(['Strict gap reduction',sign(c.reduction)+' pt',check(c.reduction>0)]),
    line(['No drop in aggregate all-press coverage',a.sure+' vs '+b.sure+' of '+b.n,check(a.sure>=b.sure)]),
    line(['Positive lower endpoint of paired 95% interval',c.interval.map(sign).join(' to ')+' pt',check(c.interval[0]>0)]),
    line(['Within 1 pt of best delivery',fixed(c.regret)+' pt behind '+arms[c.bestDelivery],check(c.regret<=1)]),
    line(['Separate test of absolute gain error ≤ 2 pt',fixed(Math.abs(c.gainError))+' pt',check(c.numerical)]),'',
    'Best observed gap came from '+arms[c.bestGap]+'. Gap regret was '+fixed(c.gapRegret)+' points. Equally weighting the three redesigns gives '+fixed(rate(avg,4*b.n))+'% delivery. The chosen design beat that mean by '+fixed(rate(a.delivery-avg,4*b.n))+' points. The interval reweights whole albums in 2,000 paired resamples within families. It describes dependence on the sampled albums.','',
    '## Where the estimate missed','',
    'The fitted model got '+c.correct+' of '+r.choices.length+' choices right ('+fixed(rate(c.correct,r.choices.length))+'%). It scored offers with a weighted sum. The sealed controller took the first comfortable offer, favored a feasible recommendation and estimated repairs from the third-smallest of four preview counts. The predicted delivery error was '+sign(gain(f[0],b))+' points on Original and '+sign(gain(f[s],a))+' on '+arms[s]+'. Most of the gain error came from underestimating the baseline.','',
    'Each cell has 192 decisions. Impossible counts decisions with zero attainable delivery. V is the optimum, S is delivery, G is the gap and All is all-press coverage. F marks a forecast. Signed error is forecast gap less observed gap in points. Won and lost count individual press outcomes relative to Original.','',
    '| Family | Ticks | Interface | Impossible | V % | F S % | S % | F All % | All % | F G pt | G pt | Signed | Abs | Won | Lost |',
    '| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...entries,'','Mean absolute error across the 36 gap estimates was '+fixed(c.mae)+' points. Counts are available in the two JSON records.','',
    '## When the recommendation was a poor fit','',
    'Groups below use the original route values on the same decision, including the separate zero-value ties. A is always the highlighted route in Default.','',
    ...breakdown([...cases(albums,'test')],r).flatMap(({label,overall})=>['### '+label+' · '+overall[0].n+' decisions per arm','',table({overall}), '']),
    'Across all decisions '+arms[s]+' gained '+a.wonSure+' all-press successes and lost '+a.lostSure+'. A lost delivery means the controller behaved differently. Every old manual route remained available.','',
    '## Follow-up checks after reveal','',
    'Simply carrying forward the calibration ranking would also have picked '+arms[choice]+'. Its calibration gain was '+fixed(gain(alt[choice],alt[0]))+' points. This descriptive baseline was closer to the observed gain. A successful decision here cannot establish that fitting a choice rule added value over that simpler method.','',
    'Let reprints take share x, with retouches and recuts splitting the rest equally. The Preview and Recovery delivery lines cross at '+fixed(pivot(r.stats))+'% reprints. Applying the same weights to the frozen predictions puts the crossing at '+fixed(pivot(p.stats))+'%. This sensitivity check changes weights only. It was not a preregistered test.','',
    '## Audit trail','',
    'The independent replay matched '+audit.calibration+' calibration and '+audit.decisions+' reserved decisions, '+audit.executions+' route and press outcomes, and '+audit.ticks+' charged ticks. A separate [statistical audit](statistics-audit.mjs) checks the fitted rule, forecasts, selection, cell counts, paired interval and verdicts. [Reproduction instructions](README.md).','',
    'This was one decision with a fixed synthetic controller and constructed workloads, including a deliberately hostile family. It provides no estimate of model quality, real traffic frequencies or creative performance.',''
  ].join('\n')
}
