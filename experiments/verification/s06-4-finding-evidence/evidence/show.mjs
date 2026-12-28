// Display only the participant-facing text for one candidate assignment.
import {readFileSync} from 'node:fs'

const [id,menu,layout,lang,...extra]=process.argv.slice(2)
const {briefs}=JSON.parse(readFileSync(new URL('offline.json',import.meta.url)))
const matches=briefs.filter(b=>b.id===id&&b.menu===menu&&b.layout===layout&&b.lang===lang)
if(extra.length||matches.length!==1){
  console.error('Usage: node show.mjs <objective> <A|B|C> <distributed|guarded> <js|ts>')
  console.error('Objectives:',[...new Set(briefs.map(b=>b.id))].join(' '))
  process.exitCode=1
}else process.stdout.write(matches[0].text)
