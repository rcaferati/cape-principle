// Reproduce the exploratory screen that preceded the 2/3/4 rotation.
// Uniformly shuffle three copies of each mode independently at each writer.
// Allow repeated rows here. The final task search requires distinct rows.
import {rng} from './fixtures.mjs'
import assert from 'node:assert/strict'

const {shuffle}=rng(20814)
const samples=400000
let minimum=84,withoutComplete=0
const required=[7,1,2,4,0] // M needs all modes, R/F/S need their own plus another, A needs two.
for(let n=0;n<samples;n++){
  const columns=required.map(()=>shuffle([1,1,1,2,2,2,4,4,4]))
  let complete=0
  for(let i=0;i<7;i++)for(let j=i+1;j<8;j++){
    if(columns[0][i]===columns[0][j])continue
    for(let k=j+1;k<9;k++){
      let ok=true
      for(const [w,column] of columns.entries()){
        const observed=column[i]|column[j]|column[k]
        if((observed&(observed-1))===0||(required[w]&observed)!==required[w]){
          ok=false
          break
        }
      }
      if(ok)complete++
    }
  }
  if(!complete)withoutComplete++
  minimum=Math.min(minimum,complete)
}
assert.deepEqual({minimum,withoutComplete},{minimum:3,withoutComplete:0})
console.log({samples,minimum,withoutComplete})
