// Shared by the instrument and the primary replay. The verifier never imports it.
function issue(offer, budget, press, restore=null){
  let left=budget,reset=0,published=false,receipt=false
  const trace=[]
  const pay=(step,cost)=>{
    const paid=Math.min(left,cost)
    left-=paid
    trace.push({step,paid,remaining:left,complete:paid===cost})
    return paid===cost
  }
  const end=()=>({trace,reset,published,receipt})
  if(!pay('Stage',offer.base-2))return end()
  const jobs=[]
  reset=offer.masks[press]
  for(let j=0;j<11;j++)if(reset&(1<<j))jobs.push(j)
  if(restore!==null&&restore<jobs.length){
    if(!pay('Archive',restore))return end()
    reset=0
  }else{
    for(const seat of jobs){
      if(!pay('Restore '+(seat+1),1))return end()
      reset^=1<<seat
    }
  }
  if(left<2||reset)return end()
  published=pay('Publish',1)
  receipt=pay('Audit',1)&&published&&reset===0
  return end()
}
