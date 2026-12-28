// Public equipment draws. No decisions or weather outcomes.
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
export function makeSites(){
  const sites=[]
  for(let family=0;family<4;family++)for(let site=1;site<=24;site++){
    const draw=(key,lo,hi)=>lo+createHash('sha256').update(['alpine-11d',family,site,key].join('/'))
      .digest().readUInt32BE(0)%(hi-lo+1)
    const goal=family===0?[draw('x',3,9),draw('y',3,9)]:
      [draw('goal',...[[0,0],[10,24],[1,23],[18,96]][family])]
    const gear=[0,1,2].map(i=>({
      fit:draw(i+'/fit',1,4),load:draw(i+'/load',1,4),
      pace:draw(i+'/pace',...[[1,4],[2,6],[1,4],[2,4]][family]),
      delay:draw(i+'/delay',0,10)
    }))
    sites.push({family,site,goal,gear})
  }
  return sites
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  process.stdout.write(JSON.stringify(makeSites())+'\n')
