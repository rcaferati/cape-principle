import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'

export function erase(source) {
  return stripTypeScriptTypes(source,{mode:'strip'})
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')
    .replace(/ {2,}(?=[,()])/g,'').replace(/ {2,}(?==)/g,' ')
}
export const fixtureJS=()=>erase(readFileSync(new URL('fixture.ts',import.meta.url),'utf8'))

