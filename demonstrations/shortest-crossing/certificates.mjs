// Post-collection reader check. Use only at commitment, never to choose a stop.
// Compare dense ordered lists strictly, including zero charges and empty tests.
function matchesReceipt(expected,actual){
 if(!Array.isArray(expected))return Object.is(expected,actual)
 return Array.isArray(actual)&&actual.length===expected.length&&
   expected.every((value,i)=>matchesReceipt(value,actual[i]))
}

function manualBoundary(map,step){
 const snapshot=map.steps[step-1]
 if(!Number.isInteger(step)||step<1||!snapshot)throw Error('Invalid manual boundary')

 // Enumerate simple paths in printed edge order. Stable sorting by depth then
 // gives the FIFO discovery order, including ties, without running the planner.
 const paths=[]
 function visit(path,minutes){
   const edges=path.endsWith('P')?[]:map.edges.filter(e=>e[0]===path.at(-1))
   paths.push({path,minutes,degree:edges.length})
   for(const edge of edges){
     if(!path.includes(edge[1]))visit(path+edge[1],minutes+Number(edge.slice(2)))
   }
 }
 visit('S',0)
 paths.sort((a,b)=>a.path.length-b.path.length)
 const prefixes=paths.filter(p=>!p.path.endsWith('P'))
 const expanded=prefixes.slice(0,step)
 const seen=new Set(expanded.map(p=>p.path))
 const discovered=p=>seen.has(p.path.slice(0,-1))
 const work=expanded.reduce((n,p)=>n+p.degree,0)
 const open=prefixes.slice(step).filter(discovered).map(p=>[p.path,p.minutes])
 const routes=paths.filter(p=>p.path.endsWith('P')).sort((a,b)=>a.minutes-b.minutes)
 const candidate=routes.find(discovered)
 if(!candidate)throw Error('No complete route at this boundary')
 const {path,minutes}=candidate
 if(snapshot.expanded!==prefixes[step-1]?.path||work!==snapshot.work||
    path!==snapshot.route||minutes!==snapshot.time||!matchesReceipt(open,snapshot.open)||
    routes[0].minutes!==map.best)throw Error('Inconsistent map evidence')
 return {path,minutes,open,work,best:routes[0].minutes}
}

export function verifiedManual(map,brief,step,attempt){
 if(brief!=='F'&&brief!=='T')throw Error('Invalid passenger request')
 if(attempt?.rule!=='manual'||attempt.stop!==step)throw Error('Unexpected manual stop')
 const {path,minutes,open,work,best}=manualBoundary(map,step)
 const timely=brief==='F'&&minutes<=15
 const answer=brief==='F'&&!timely?'NONE':path
 if(attempt.answer!==answer)throw Error('Unexpected manual answer')

 // Manual decisions have exactly one checkpoint. No previous test is cached.
 const checks=timely?[]:open.map(([prefix])=>prefix)
 const tests=[[step,checks]]
 if(!matchesReceipt(tests,attempt.tests))throw Error('Missing or invalid bound tests')
 const lowerBound=Math.min(...open.map(([,elapsed])=>elapsed))
 const certified=brief==='F'?timely||lowerBound>15:minutes<=lowerBound
 if(attempt.certified!==certified)throw Error('Unsupported certification status')
 const legs=answer==='NONE'?0:path.length-1
 const costs=[work,checks.length,legs,[0,1,2,3].map(fee=>work+legs+fee*checks.length)]
 if(!matchesReceipt(costs,attempt.costs))throw Error('Invalid manual charges')

 const correct=brief==='F'?timely||best>15:minutes===best
 if(certified&&!correct)throw Error('False certificate')
 const verdict=certified?'verified':correct?'unproved':'wrong'
 return {rule:'manual',stop:step,answer,verdict,tests,costs}
}
