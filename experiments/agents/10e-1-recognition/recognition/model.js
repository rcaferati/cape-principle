// Compute the same estimates from paired outcomes. No receipts are loaded.
function summarizeOrders(orders) {
  const yes = orders.filter(c => c.optimal.length === 4)
  const no = orders.filter(c => c.optimal.length === 5)
  if(yes.length !== 200 || no.length !== 200) throw Error('Expected two groups of 200')
  const count = (rows,key) => rows.filter(c => c.recognize===key).length
  const hits=count(yes,'hit'), misses=count(yes,'miss')
  const falseAlarms=count(no,'false-alarm'), correctNos=count(no,'correct-no')
  const pairs=yes.map(c=>({
    first:Number(c.baseline.outcome==='pass'),
    second:Number(c.confirmed.outcome==='pass'),
    hit:Number(c.recognize==='hit')
  }))
  const both=pairs.filter(p=>p.first && p.second).length
  const gained=pairs.filter(p=>!p.first && p.second).length
  const lost=pairs.filter(p=>p.first && !p.second).length
  const delta=(gained-lost)/2, accuracy=(hits+correctNos)/4
  const abstentions=arm=>yes.filter(c=>c[arm].outcome==='false-abstain').length
  const reduction=abstentions('baseline')-abstentions('confirmed')

  // Frozen 10E percentile bootstrap. Each target carries all its outcomes.
  let state=0x10e2026
  function draw(){
    state^=state<<13
    state^=state>>>17
    state^=state<<5
    return Math.floor((state>>>0)*200/4294967296)
  }
  const changes=[], scores=[]
  for(let i=0;i<10000;i++){
    let d=0, n=0
    for(let j=0;j<200;j++){
      const p=pairs[draw()]
      d+=p.second-p.first
      n+=p.hit
    }
    for(let j=0;j<200;j++) n+=Number(no[draw()].recognize==='correct-no')
    changes.push(d/2)
    scores.push(n/4)
  }
  const bounds=values=>{
    values.sort((a,b)=>a-b)
    return [values[249],values[9749]]
  }
  const interval=bounds(changes), accuracyInterval=bounds(scores)
  const decision=delta>=10 && interval[0]>0?'pursue':interval[1]<10?'below-threshold':'open'
  const predictions=[
    ['P1','Confirmation gains at least 10 points of delivery with a 95% lower bound above zero.','pp',delta,decision==='pursue'],
    ['P2','Balanced accuracy has a 95% lower bound above 50%.','%',accuracy,accuracyInterval[0]>50],
    ['P3','Confirmation reduces false IMPOSSIBLE answers.','answers',reduction,reduction>0]
  ].map(([id,claim,unit,value,held])=>({id,claim,unit,value,verdict:held?'held':'missed'}))
  return {predictions,metrics:{hits,misses,falseAlarms,correctNos,hitRate:hits/2,falseAlarmRate:falseAlarms/2,
    accuracy,accuracyInterval,baseline:both+lost,confirmed:both+gained,
    gained,lost,both,neither:200-gained-lost-both,delta,interval,decision}}
}
if(typeof module!=='undefined')module.exports=summarizeOrders
