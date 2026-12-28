// Only load controller source for the full evaluation after both recorded locks.
import {Script} from 'node:vm'
import {read} from './design-lock.mjs'
import {checkFreeze} from './lock.mjs'
checkFreeze()
const program=new Script(read('controller.js')+'\n;dispatch(view)',{filename:'controller.js'})
export function dispatch(view){
  if(!Object.isFrozen(view)||!Object.isFrozen(view.offers)||!view.offers.every(o=>Object.isFrozen(o)))
    throw Error('Expected a frozen input')
  const i=program.runInNewContext({view})
  if(!Number.isInteger(i)||i<0||i>2)throw Error('Invalid decision')
  return i
}
