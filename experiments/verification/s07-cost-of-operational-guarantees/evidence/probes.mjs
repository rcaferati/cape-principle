import {erase} from '../S06.3-the-cost-of-distinct-decisions/erase.mjs'

const bodies={
  correct:['return current','current'],
  direct:['console.log("PUBLISH")\n  return current','println("PUBLISH")\n  current'],
  helper:['publish()\n  return current','publish()\n  current'],
  stale:['return true','True'],
  silent:['return false','False'],
  shape:['return "yes"','"yes"']
}

export function* probes(){
  for(const boundary of ['open','pure'])for(const [name,[body,kbody]] of Object.entries(bodies)){
    const typed=[
      'declare const console: { log(value: string | boolean): void }',
      '// '+(boundary==='pure'?'No output permitted inside decide.':'Output permitted inside decide.'),
      ...(name==='helper'?['function publish(): void { console.log("PUBLISH") }']:[]),
      'export function decide(current: boolean): boolean {',
      '  '+body,
      '}',
      'console.log(decide(false))',''
    ].join('\n')
    const mod='probe'+boundary+name
    const kk=[
      'module '+mod,'',
      ...(name==='helper'?['fun publish() : console ()','  println("PUBLISH")','']:[]),
      'fun decide(current : bool) : '+(boundary==='open'?'console':'total')+' bool',
      '  '+kbody,'',
      'pub fun main() : console ()',
      '  println(decide(False))',''
    ].join('\n')
    for(const [lang,source] of Object.entries({js:erase(typed),ts:typed,kk}))
      yield {lang,boundary,name,source,mod}
  }
}
