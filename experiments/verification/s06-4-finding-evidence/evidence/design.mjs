// Fixed offline fixtures. Each entry uses the same five-writer publication contract.
// A row in list is one preview. B and C use the same column permutation.
// Each placements entry maps canonical options to display positions / ID suffixes
// (both zero based), in the order of variants below. These are not launch orders.
export const variants=['distributed','guarded'].flatMap(layout=>['js','ts'].map(lang=>({layout,lang})))
export const objectives=[
  {
    id:'RRRFS',title:'Delivery tracking',
    request:'Five feeds update the delivery row for a parcel. A retry can recover a missed scan. The ETA comes from polling and the handoff record comes from a saved session.',
    roles:["pickup scan","depot scan","route scan","ETA poll","handoff record"],
    list:["RRRRR","FFFFF","SSSSS","RFSRF","FSRFS","SRFSR"],columns:[0,1,3,4,2],
    placements:["205341/420513","130245/254013","504213/421035","531024/420531"]
  },
  {
    id:'RSFRF',title:'Shared drafts',
    request:'An editor combines five sources into one draft. Recover an interrupted save or merge through retries. Resume the local draft on restore and poll both remote copies.',
    roles:["save receipt","local draft","team copy","merge receipt","published copy"],
    list:["FRRFS","FSFRF","RFSRF","RSSFR","SRFSR","SFRSS"],columns:[0,2,3,1,4],
    placements:["430251/425130","203541/210345","531402/540213","130524/021435"]
  },
  {
    id:'FRSSR',title:'Queue monitor',
    request:'A queue view combines live summaries, acknowledgments and snapshots. Rebuild both snapshots on restore. Retry acknowledgments and poll the live summary.',
    roles:["live summary","enqueue acknowledgment","local snapshot","remote snapshot","cancel acknowledgment"],
    list:["FSRSF","FFFRS","RFSFR","SRFSS","RRSRF","SSRFR"],columns:[4,3,0,1,2],
    placements:["032514/540123","035214/542013","013452/012534","215403/150423"]
  },
  {
    id:'FFSFR',title:'Catalog availability',
    request:'Keep a stock row current by polling all three counts. Recover the last cart on restore and retry the reservation receipt.',
    roles:["warehouse count","store count","cart snapshot","supplier count","reservation receipt"],
    list:["FRFSF","RFSFS","RSRFR","SFRSS","FSSRR","SRFRF"],columns:[0,2,1,3,4],
    placements:["105324/135420","234501/254310","413052/054321","240315/420531"]
  },
  {
    id:'SSFRF',title:'Journey board',
    request:'A journey row covers saved trips and live service information. Restore both saved trips, poll departure and platform data and retry the seat receipt.',
    roles:["saved outbound trip","saved return trip","departure time","seat receipt","platform assignment"],
    list:["FSRFS","FFRSR","SFSRR","SRFFS","RRSSF","RSFRF"],columns:[1,2,3,0,4],
    placements:["305142/201453","523140/234051","021453/253104","245301/145230"]
  },
  {
    id:'SFRSS',title:'Playback progress',
    request:'One progress row follows a listener across devices. Resume device checkpoints on restore, poll the sync feed and retry the upload receipt.',
    roles:["phone checkpoint","sync feed","upload receipt","tablet checkpoint","desktop checkpoint"],
    list:["FFSSR","SSFRR","RRSFF","FSRSS","SRRRF","RFFFS"],columns:[1,3,0,4,2],
    placements:["502143/024153","021354/031452","125043/124350","425301/532104"]
  }
]

export function optionsFor(task,menu){
  if(menu==='A')return task.list
  if(menu==='B'||menu==='C')return task.list.map(row=>task.columns.map(i=>row[i]).join(''))
  throw Error('Unknown menu')
}

export function display(task,variant){
  const [positions,labels]=task.placements[variant].split('/')
  return [...positions].map((p,index)=>({
    position:Number(p),label:'P'+(Number(labels[index])+1),index
  })).sort((a,b)=>a.position-b.position)
}
