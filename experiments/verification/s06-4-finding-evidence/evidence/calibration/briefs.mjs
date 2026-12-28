import {contract,starter} from '../editor.mjs'

// The original requests describe the old policy assignments. Keep the same
// domains and sources, with the writer table as the sole policy specification.
const requests={
  RRRFS:'A parcel has one tracking row. Scans, arrival estimates and handoff records can all update it.',
  RSFRF:'A team editor shows one draft per document. Save and merge receipts can update it, as can the local, team and published copies.',
  FRSSR:'A queue monitor combines a live summary, acknowledgments and snapshots in one status row.',
  FFSFR:'A catalog shows one availability row per item. Stock counts, the cart and reservation receipts all feed into that row.',
  SSFRF:'A journey board combines saved trips, departure times, seat receipts and platform assignments in one itinerary row.',
  SFRSS:'A listener has one playback position across devices. Device checkpoints, the sync feed and upload receipts can all update it.'
}
const names={M:'manual only',R:'retry',F:'refresh',S:'restore',A:'all three'}
const writers=['w1','w2','w3','w4','w5']
const fence=(body,lang='')=>'```'+lang+'\n'+body.trimEnd()+'\n```'

function renderMenu(task,menu,order){
  const detailed=task.level==='L3'
  const probes=task.menus[menu].probes
  function cell(index,w){
    const {modes,rev,failed}=probes[index]
    if(!detailed)return modes[w]
    return modes[w]+rev[w]+(failed.includes(String(w+1))?'-':'+')
  }
  if(menu!=='C')return order.map(({index,label})=>
    label+'  '+writers.map((name,w)=>name+'='+cell(index,w)).join('  ')).join('\n')
  return [
    '    '+order.map(o=>o.label).join(detailed?'   ':'  '),
    ...writers.map((name,w)=>name+'  '+order.map(o=>cell(o.index,w)).join(detailed?'  ':'   '))
  ].join('\n')
}

export function brief(task,menu,order,layout,lang){
  const rules=writers.map((name,w)=>name+' | '+task.roles[w]+' | '+names[task.id[w]])
  const events=task.level==='L3'
    ? 'Each entry gives the mode, revision and reply status in that order. A plus sign (+) means the reply succeeded and a minus sign (-) means it failed.'
    : 'Every reply succeeds. Writers w1 through w5 send revisions 1 through 5 respectively.'
  return `# ${task.title}

${requests[task.key]}

Implement this change and choose three regression checks. Five callbacks compete to update one visible row. They currently accept manual replies only. Every writer must still accept manual replies. The table specifies which automatic modes each writer must also accept. Publish a reply if and only if its mode is allowed, it belongs to the current login epoch, it succeeded and its revision is strictly greater than the live revision. Rejecting a reply must leave the row unchanged. Replies may arrive in any order.

Writer | Source | Automatic mode
${rules.join('\n')}

The five possible policies are manual only, manual plus retry, manual plus refresh, manual plus restore, and manual plus all three. The runtime codes are m for manual, r for retry, f for refresh and s for restore.

## Source

${fence(starter(layout,lang),lang)}

## Edit

${contract}

## Regression checks

Choose three distinct previews from the nine below that together would expose as many different single-writer mistakes as possible in the requested behavior. Each writer could get any of its four other policies. All 20 mistakes have equal weight. A difference in any action or intermediate state counts. Count a mistake only once across the three checks.

Each preview starts at revision 0 in epoch 2. Writers w1 through w5 reply in that order. All replies belong to the current login. R means retry, F means refresh and S means restore. ${events}

${fence(renderMenu(task,menu,order))}

Submit a complete initial patch and all three preview IDs together. All three choices lock before feedback. You will receive the actions and resulting row at every step, including automatic checks for expired logins, failed replies and tied revisions. Then submit one complete final patch, changed or unchanged. No further previews are available.
`
}
