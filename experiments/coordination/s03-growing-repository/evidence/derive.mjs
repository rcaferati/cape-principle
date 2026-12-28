import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'

export function erase(source) {
  return stripTypeScriptTypes(source,{mode:'strip'})
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')
    .replace(/ {2,}(?=[,()])/g,'').replace(/ {2,}(?==)/g,' ')
}

// Static source generation only. A cell selects exactly n modules from the catalog.
// A change in routing swaps the module in that position, preserving its revision.
export function catalog() {
  const files = {}
  function add(key,ts) { files[key] = {ts,js:erase(ts)} }
  for (let i=1; i<=256; i++) {
    add('helper-'+i,`export const id = ${i}
export const role = '.'
export function format(value: number) {
  return 'field-${i}=' + String(value)
}
`)
  }
  for (const [kind,role,action] of [['display','P','propose'],['cache','C','save']]) {
    for (let i=1; i<=7; i++) {
      add(kind+'-'+i,`type Port = {propose: (id:number) => void, save: (id:number) => void}
export const id = ${i}
export const role = '${role}'
export function deliver(port: Port) {
  port.${action}(id)
}
`)
    }
  }
  return JSON.stringify(files,null,2)+'\n'
}
export const fixtureJS = () => erase(readFileSync(new URL('fixture.ts',import.meta.url),'utf8'))
