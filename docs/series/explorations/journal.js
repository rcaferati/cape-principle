// All links work from file://. The gallery and every study share this registry.
const CapeJournal = (() => {
  const entries = [
    ['choice','The paradox of choice','Choice'],
    ['reversibility','The cost of irreversibility','Reversibility'],
    ['commitment','The value of deferred commitment','Commitment'],
    ['predictability','The predictability threshold','Predictability'],
    ['observation','The cost of observation','Observation'],
    ['composition','The composability advantage','Composition'],
    ['coverage','The illusion of equal freedom','Coverage'],
    ['interference','The cost of interference','Interference'],
    ['memory','The value of memory','Memory'],
    ['exploration','The architecture of exploration','Exploration']
  ].map(([slug,title,short],i) => {
    const id = String(i+1).padStart(2,'0')
    return {id,slug,title,short,dir:id+'-'+slug}
  })
  const current = document.body.dataset.study
  const study = entries.find(s=>s.id===current)
  const home = new URL('./', document.currentScript.src)
  const routes = {
  "01-choice": "../../../experiments/expression/x01-choice/evidence/index.html",
  "02-reversibility": "../../../experiments/future-freedom/x02-reversibility/evidence/index.html",
  "03-commitment": "../../../experiments/future-freedom/x03-commitment/evidence/index.html",
  "04-predictability": "../../../experiments/reliability/x04-predictability/evidence/index.html",
  "05-observation": "../../../experiments/information/x05-observation/evidence/index.html",
  "06-composition": "../../../experiments/expression/x06-composition/evidence/index.html",
  "07-coverage": "../../../experiments/expression/x07-coverage/evidence/index.html",
  "08-interference": "../../../experiments/coordination/x08-interference/evidence/index.html",
  "09-memory": "../../../experiments/information/x09-memory/evidence/index.html",
  "10-exploration": "../../../experiments/future-freedom/x10-exploration/evidence/index.html"
}
  const address = s => new URL(s ? routes[s.dir] : 'index.html',home).href
  const main = document.querySelector('main')
  const mark = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true">'+
    Array.from({length:8},(_,i)=>'<ellipse cx="20" cy="20" rx="7" ry="18.5" transform="rotate('+i*22.5+' 20 20)"/>').join('')+
    '<circle cx="20" cy="20" r="2.5" fill="currentColor"/></svg>'
  const nav = document.createElement('nav')
  nav.className = 'cape-nav'
  nav.setAttribute('aria-label','CAPE explorations')
  nav.innerHTML = '<a class="cape-brand" aria-label="CAPE explorations home" href="'+address()+'">'+mark+
    '<span>CAPE <em>Explorations</em></span></a>'
  const i = entries.indexOf(study)
  const next = entries[i+1]
  if (study) {
    const jump = entries.map(s=>'<option value="'+address(s)+'" '+(s===study?'selected':'')+'>'+s.id+' · '+s.short+'</option>').join('')
    nav.innerHTML += '<div class="cape-tools"><a href="'+address()+'#studies">All studies</a><div class="cape-jump">'+
      '<a aria-label="Previous study or gallery" href="'+address(entries[i-1])+'">←</a>'+
      '<select aria-label="Jump to study">'+jump+'</select>'+
      '<a aria-label="Next study or gallery" href="'+address(next)+'">→</a></div></div>'
    nav.querySelector('select').onchange = e => { location.href = e.target.value }
    const folio = document.createElement('div')
    folio.className = 'cape-folio'
    folio.innerHTML = '<span>Study '+study.id+' &nbsp;/&nbsp; '+study.title+'</span><span>Creative Agency, Predictable Execution</span>'
    main.prepend(folio)
    const links = document.createElement('footer')
    links.className = 'cape-links'
    links.innerHTML = '<div><a href="'+address()+'#studies">All studies</a><a href="README.md">Methods</a>'+
      '<a href="results.json">Results</a><a href="verify.mjs">Verifier</a></div>'+
      '<a href="'+(next ? address(next) : ''+address()+'#review')+'">'+
      (next ? 'Next · '+next.id+' '+next.short : 'Compare the findings')+' →</a>'
    main.append(links)
  } else {
    nav.innerHTML += '<div class="cape-tools"><a href="#studies">Studies</a><a href="#review">Findings</a><a href="README.md">Methods</a></div>'
  }
  main.prepend(nav)
  return {entries,address,study}
})()
