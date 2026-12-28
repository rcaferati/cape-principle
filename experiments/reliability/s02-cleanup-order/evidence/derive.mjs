import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'

export function erase() {
  const source = readFileSync(new URL('fixture.ts', import.meta.url), 'utf8')
  return stripTypeScriptTypes(source, {mode: 'strip'})
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')
    .replace(/ {2,}(?=[,()])/g,'').replace(/ {2,}(?==)/g,' ')
}
