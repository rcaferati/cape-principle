import {stripTypeScriptTypes} from 'node:module'

export function erase(source) {
  return stripTypeScriptTypes(source,{mode:'strip'})
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')
    .replace(/ {2,}(?=[,()])/g,'').replace(/ {2,}(?==)/g,' ')
}

