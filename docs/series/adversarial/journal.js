// All links work from file://. The gallery and every study share this registry.
const Adversarial = (() => {
  const entries=[
    ['A2','forecast','The misleading forecast','Forecast'],
    ['A1','constraint','The tempting shortcut','Constraint'],
    ['A3','work','The work we automated away','Preparation'],
    ['A2b','exploration','Unpredictable exploration','Exploration'],
    ['A4','combined','The combined test','Combined']
  ].map(([id,slug,title,short])=>({id,slug,short,title,dir:id.toLowerCase()+'-'+slug}))
  const current = document.body.dataset.study
  const study = entries.find(s=>s.id===current)
  const home = new URL('./', document.currentScript.src)
  const routes = {
  "a1-constraint": "../../../experiments/counterexamples/a1-constraint/evidence/index.html",
  "a2-forecast": "../../../experiments/counterexamples/a2-forecast/evidence/index.html",
  "a2b-exploration": "../../../experiments/counterexamples/a2b-exploration/evidence/index.html",
  "a3-work": "../../../experiments/counterexamples/a3-work/evidence/index.html",
  "a4-combined": "../../../experiments/counterexamples/a4-combined/evidence/index.html"
}
  const address = s => new URL(s ? routes[s.dir] : 'index.html',home).href
  const main = document.querySelector('main')
  const mark = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true">'+
    Array.from({length:8},(_,i)=>'<ellipse cx="20" cy="20" rx="7" ry="18.5" transform="rotate('+i*22.5+' 20 20)"/>').join('')+
    '<circle cx="20" cy="20" r="2.5" fill="currentColor"/></svg>'
  const nav = document.createElement('nav')
  nav.className = 'cape-nav'
  nav.setAttribute('aria-label','CAPE adversarial research')
  nav.innerHTML = '<a class="cape-brand" aria-label="CAPE adversarial research home" href="'+address()+'">'+mark+
    '<span>CAPE <em>Adversarial research</em></span></a>'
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
    folio.innerHTML = '<span>Study '+study.id+' &nbsp;/&nbsp; '+study.title+'</span><span>Adversarial research &nbsp; · &nbsp; '+(i+1)+' of 5</span>'
    main.prepend(folio)
    const links = document.createElement('footer')
    links.className = 'cape-links'
    links.innerHTML = '<div><a href="'+address()+'#studies">All studies</a><a href="FREEZE.md">Prediction</a><a href="README.md">Decision &amp; methods</a>'+
      '<a href="results.json">Results</a><a href="verify.mjs">Verifier</a></div>'+
      '<a href="'+(next ? address(next) : ''+address()+'#review')+'">'+
      (next ? 'Next · '+next.id+' '+next.short : 'Compare the findings')+' →</a>'
    main.append(links)
  } else {
    nav.innerHTML += '<div class="cape-tools"><a href="#studies">Studies</a><a href="#review">Verdicts</a><a href="README.md">Protocol</a></div>'
  }
  main.prepend(nav)
  return {entries,address,study}
})()
