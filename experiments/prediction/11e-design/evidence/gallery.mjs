import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
export const families=['Reprint','Retouch','Recut']
export const arms=['Original','Default','Preview','Recovery']
export const budgets=[6,9,12]
export const orders=['ABC','ACB','BAC','BCA','CAB','CBA']
const clamp=n=>Math.min(11,Math.max(0,n))

export function generate(){
  const albums=[]
  for(const split of ['fit','test']) for(const [f,family] of families.entries()){
    for(let i=1;i<=(split==='fit'?16:32);i++){
      const id=split+'-'+family.toLowerCase()+'-'+String(i).padStart(2,'0')
      function draw(key,max){
        return createHash('sha256').update('CAPE-11E-gallery/v1/'+id+'/'+key).digest().readUInt32BE(0)%max
      }
      const start=3+draw('start',4)
      const prices=[start,start+1+draw('transfer',2),start+3+draw('rebind',2)]
      const offers=prices.map((base,r)=>{
        const pick=(key,max)=>draw(r+'/'+key,max)
        const typical=[1+pick('past',7),pick('past',6),pick('past',4)][r]
        const hint=f===2&&r===0?pick('rush',3):typical
        // Regular reprints resemble the archive. Retouch may differ either way.
        // A recut resets most portraits on the fast path, very few on the others.
        const center=[typical+pick('shift',3)-1,pick('fresh',10-2*r),
          r===0?8+pick('tear',4):pick('safe',4-r)][f]
        const masks=Array.from({length:4},(_,p)=>{
          const count=clamp(center+[-2,-1,1,2][p]+pick('noise/'+p,3)-1)
          const rank=Array.from({length:11},(_,j)=>j).sort((a,b)=>
            pick(p+'/seat/'+a,2**32)-pick(p+'/seat/'+b,2**32)||a-b)
          return rank.slice(0,count).reduce((m,j)=>m|(1<<j),0)
        })
        return {base,hint,masks}
      })
      albums.push({id,split,family,restore:3+draw('archive',3),offers})
    }
  }
  return albums
}
export const bits=n=>n.toString(2).split('1').length-1
export const route=(order,pos)=>order.charCodeAt(pos)-65
export function* cases(albums,split){
  for(const album of albums){
    if(album.split!==split)continue
    for(const budget of budgets) for(const order of orders) for(const [arm,name] of arms.entries()){
      const offers=Array.from(order,(_,i)=>{
        const j=route(order,i)
        const o=album.offers[j]
        return {...o,masks:[...o.masks],recommended:arm===1&&j===0,preview:arm===2?o.masks.map(bits):null}
      })
      yield {album,budget,order,arm,name,view:{budget,offers,restore:arm===3?album.restore:null}}
    }
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  process.stdout.write(JSON.stringify(generate(),null,2)+'\n')
}
