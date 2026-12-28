import assert from 'node:assert/strict'
import {raw,json,save,run,guard,digest} from './lock.mjs'
import {checkBriefs,planner} from './model.mjs'
import {score,controls} from './score.mjs'

const first=process.argv[2]==='--save'
assert(first || process.argv.length===2)
const seal=guard()
const world=json('map.json'), bounds=json('bounds.json'), predictions=json('predictions.json')
const briefs=JSON.parse(run('python3','-B','-c',
  'from sealed import objectives; import json; print(json.dumps(objectives(),sort_keys=True))'))
checkBriefs(world,briefs)
const solve=planner(world)
const results=score(world,briefs,bounds,briefs.map(solve),controls.map(solve),predictions)
const output={seal,...results}
const bundle={world,bounds,predictions,briefs,controls,results:output}
for (const [file,content] of [
  ['briefs.json',JSON.stringify(briefs,null,2)+'\n'],
  ['results.json',JSON.stringify(output,null,2)+'\n'],
  ['evidence.js','window.SURVEY = '+JSON.stringify(bundle)+';\n']
]){
  if(first) save(file,content)
  assert.equal(raw(file).toString(),content,file+' drift')
  console.log(digest(content),file)
}
console.table(results.verdicts)
