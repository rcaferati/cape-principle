import {starter,contract} from './editor.mjs'
import {optionsFor,display,variants} from './design.mjs'

const names={R:'retry',F:'refresh',S:'restore'}
const writers=['w1','w2','w3','w4','w5']
const fence=(body,lang='')=>'```'+lang+'\n'+body.trimEnd()+'\n```'

function renderMenu(task,variant,menu){
  const order=display(task,variant)
  const rows=optionsFor(task,menu)
  if(menu!=='C')return order.map(({index,label})=>
    label+'  '+writers.map((name,w)=>name+'='+rows[index][w]).join('  ')).join('\n')
  return ['    '+order.map(o=>o.label).join('  '),
    ...writers.map((writer,w)=>writer+'  '+order.map(o=>rows[o.index][w]).join('   '))
  ].join('\n')
}

// This text alone goes to the participant. Variant keys, references and
// the canonical option order belong only to the offline investigator.
export function brief(task,variant,menu){
  const {layout,lang}=variants[variant]
  const rules=writers.map((name,w)=>name+' | '+task.roles[w]+' | '+names[task.id[w]])
  return `# ${task.title}

${task.request}

Implement this change and choose two regression checks. Five callbacks compete to update one visible row. They currently accept manual replies only. Every writer must still accept manual replies and also accept exactly the automatic mode assigned below. Publish only when the reply belongs to the current login epoch, succeeded and has a revision strictly greater than the live revision. Rejecting a reply must leave the row unchanged. Replies may arrive in any order.

Writer | Source | Automatic mode
${rules.join('\n')}

The five possible policies are manual only, manual plus retry, manual plus refresh, manual plus restore, and manual plus all three. The runtime codes are m for manual, r for retry, f for refresh and s for restore.

## Source

${fence(starter(layout,lang),lang)}

## Edit

${contract}

## Regression checks

Choose two distinct previews that together would expose as many different single-writer mistakes as possible in the requested behavior. Each writer could get any of its four other policies. All 20 mistakes have equal weight. A difference in any action or intermediate state counts. Count a mistake only once across the two checks.

Each preview starts at revision 0 in epoch 2. Writers w1 through w5 reply in that order with revisions 1 through 5. Every reply succeeds in the current login. R means retry, F means refresh and S means restore.

${fence(renderMenu(task,variant,menu))}

Submit a complete initial patch and both preview IDs together. Both choices lock before feedback. You will receive the actions and resulting row at every step, including automatic checks for expired logins, failed replies and tied revisions. Then submit one complete final patch, changed or unchanged. No further previews are available.
`
}
