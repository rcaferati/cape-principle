'use strict'
const { opening, labels, scores, rules, witness, categories, deliveries, eligible, cost, project } = globalThis.certainty
const $ = s => document.querySelector(s)
const all = s => document.querySelectorAll(s)
const fmt = n => n.toLocaleString('en-US')
const names = { arrival: 'Arbitrary arrival', ensemble: 'Ensemble first', ordered: 'Free submission order', paid: 'Paid submission order' }
const sequence = order => order.map(i => i + 1).join(' → ')
const unique = values => [...new Set(values)]
const number = (n, unit) => fmt(n) + ' ' + unit + (n === 1 ? '' : 's')
function select(group, attr, value) {
  for (const b of all(group + ' button')) b.setAttribute('aria-pressed', String(b.dataset[attr] === value))
}
function view() {
  const id = ['paths','reversal','properties'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'paths'
  for (const panel of all('section')) panel.hidden = id !== panel.id
  for (const link of all('nav a')) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  window.scrollTo(0, 0)
}

// Build one column per applied cue. Branches share identical prefixes and
// merge only at identical final states, so the diagram creates no extra path.
let rule = 'ensemble', arrival = 0
function diagram(paths, chosen, goal) {
  const mobile = matchMedia('(max-width: 680px)').matches
  const depth = chosen.length
  const columns = Array.from({length: depth + 1}, (_, i) => {
    const key = path => i === 0 ? opening : i === depth ? path.at(-1) : path.slice(0, i).join(' ')
    const keys = unique(paths.map(key))
    return keys.map(k => ({
      state: k.slice(-6), active: key(chosen) === k,
      members: paths.map((p, j) => key(p) === k ? j : -1).filter(j => j >= 0)
    }))
  })
  // Narrow screens list paths as rows with the full state after each cue.
  if (mobile) {
    const w = 336, h = 28 + paths.length * 45
    const heads = chosen.map((_, i) => `<text x="${(i + .5)*w/depth}" y="15">${i === depth-1 ? 'FINAL' : 'CUE ' + (i+1)}</text>`)
    const rows = paths.map((path, i) => {
      const same = path.join() === chosen.join()
      return `<g class="${same ? 'lit' : ''}"><path d="M40 ${i*45+48}H296"/>${path.map((v,t) =>
        node((t+.5)*w/depth, i*45+48, v, 96, 34, t===depth-1, goal)).join('')}</g>`
    })
    return svg(w,h,heads.join('')+rows.join(''))
  }
  const h = 52 + Math.max(...columns.map(c => c.length)) * 72
  let heads = '', lines = '', boxes = ''
  columns.forEach((col,i) => {
    const x = 100 + i * 840/depth
    heads += `<text x="${x}" y="21">${i === 0 ? 'OPENING' : i === depth ? 'FINAL SCORE' : 'AFTER CUE ' + i}</text>`
    col.forEach((item, j) => {
      item.x = x
      item.y = 36 + (j + .5) * (h - 44) / col.length
      if (i) for (const left of columns[i - 1]) {
        if (!left.members.some(k => item.members.includes(k))) continue
        const mid = (left.x + x) / 2
        lines += `<path class="${left.active && item.active ? 'lit' : ''}" d="M${left.x+77},${left.y} C${mid},${left.y} ${mid},${item.y} ${x-77},${item.y}"/>`
      }
      boxes += `<g class="${item.active ? 'lit' : ''}">${node(x,item.y,item.state,154,50,i===depth,goal)}</g>`
    })
  })
  return svg(1040,h,heads+lines+boxes)
}
function node(x,y,value,w,h,end,goal) {
  const tag = end ? (value === goal ? 'hit' : 'miss') : ''
  return `<g class="${tag}"><rect x="${x-w/2}" y="${y-h/2}" rx="4" width="${w}" height="${h}"/>
    <text class="digits" x="${x}" y="${y}" dy=".35em">${value}</text></g>`
}
function svg(w,h,body) {
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`
}
function trace() {
  const target = $('#example').value
  const redundant = target === '100000' && !$('#example').selectedOptions[0].dataset.custom
  const word = redundant ? [[0,'1'], [1,'0']] : witness(target)
  const runs = deliveries(word, rule)
  select('#rules','rule',rule)
  $('#cues').innerHTML = word.map(([track, value], i) =>
    `<span><b>${i+1}</b>${labels[track]} → ${value}</span>`).join('')
  $('#cost').textContent = number(word.length,'cue') + (rule === 'paid' ? ' + 1 fee' : '') + ' · ' + cost(word, rule) + ' / 3 operations'
  $('#pick').hidden = !runs.length
  $('#orders').replaceChildren()
  if (!runs.length) {
    $('#pathTitle').innerHTML = 'This program is <em>over budget.</em>'
    $('#diagram').innerHTML = '<div class="over">Three cues + one ordering fee = four operations.</div>'
    $('#trace').textContent = 'Over budget. The target ' + target + ' cannot be guaranteed with two cues.'
    $('#insight').textContent = 'Try 110000 to see a score that paid submission order can guarantee along one path.'
    return
  }
  const paths = unique(runs.map(r => project(r.path,'path'))).map(s => s.split(' '))
  const finals = unique(paths.map(p => p.at(-1)))
  const successes = runs.filter(r => r.path.at(-1) === target).length
  $('#pathTitle').innerHTML = `${number(runs.length,'arrival')}. ${number(paths.length,'path')}. <em>${number(finals.length,'ending')}.</em>`
  $('#insight').textContent = successes !== runs.length ?
    `Only ${successes} of ${runs.length} indexed arrivals deliver ${target}. An ensemble cue applied late can erase an exception. No program at this price guarantees this score under arbitrary arrival.` :
    redundant ? 'A cue setting the snare to 0 leaves the state unchanged. It still occupies a step. Omitting that cue gives a shorter program with one path.' :
    paths.length > 1 ? 'Every arrival reaches ' + target + '. The intermediate score depends on which individual cue takes effect first.' :
    'Every arrival produces the same sequence of applied states and delivers ' + target + '.'
  function highlight() {
    const r = runs[arrival]
    select('#orders','index',String(arrival))
    $('#diagram').innerHTML = diagram(paths,r.path,target)
    $('#trace').innerHTML = `<span>Applied <b>${sequence(r.applied)}</b></span><span class="mono">${[opening,...r.path].join(' → ')}</span>
      <strong class="${r.path.at(-1)===target?'ok':'bad'}">${r.path.at(-1)===target?'Target reached':'Target missed'}</strong>`
  }
  runs.forEach((r,i) => {
    const b = document.createElement('button')
    b.dataset.index = i
    b.textContent = sequence(r.arrival)
    b.setAttribute('aria-label', `Arrival ${b.textContent}. Applied ${sequence(r.applied)}. States ${r.path.join(', ')}`)
    b.onclick = () => { arrival = i; highlight() }
    $('#orders').append(b)
  })
  highlight()
}
for (const option of rules) {
  const b = document.createElement('button')
  b.dataset.rule = option
  b.textContent = names[option]
  b.onclick = () => { rule = option; trace() }
  $('#rules').append(b)
}
$('#example').onchange = () => { arrival = 0; trace() }
matchMedia('(max-width: 680px)').addEventListener('change', trace)

// Only affordable, guaranteed targets enter these sets. Every bar uses
// the same denominator, the 1,155 reachable non-opening alternatives.
function coverage(el, cap, prop) {
  const groups = {}
  $(el).innerHTML = rules.map(r => {
    const set = eligible(r,cap,prop)
    groups[r] = set
    return `<div class="bar ${r}"><span>${names[r]}</span><div class="scale" aria-hidden="true"><i style="width:${100*set.size/scores.length}%"></i></div><b data-total="${r}">${fmt(set.size)}</b></div>`
  }).join('')
  return groups
}
const menu = $('#target')
for (const score of scores) menu.add(new Option(score,score))
menu.value = '110000'
const families = {
  S1: 'One individual change', S2: 'Two individual changes', S3: 'Three individual changes',
  T0: 'Uniform ensemble', T1: 'Ensemble with one exception', T2: 'Ensemble with two exceptions'
}
function inspect() {
  const g = menu.value
  const k = +$('#cap').value
  for (const b of all('[data-demo]')) b.setAttribute('aria-pressed', String(b.dataset.demo === g))
  const outcomes = ['paid','ensemble'].map(r => {
    const need = deliveries(witness(g),r)
    if (!need.length) return 'over budget'
    const width = unique(need.map(entry => project(entry.path,'path'))).length
    return number(width,'path') + (width > k ? ' (over limit)' : ' (fits)')
  })
  $('#price').innerHTML = `<b>${families[categories[g]]}</b><br>Paid order · ${outcomes[0]}<br>Ensemble first · ${outcomes[1]}`
}
function reverse() {
  const k = +$('#cap').value
  const bits = Math.log2(k)
  const width = Number.isInteger(bits) ? bits : '≈ ' + bits.toFixed(2)
  $('#limit').textContent = number(k,'path') + ' · ' + width + (k === 2 ? ' bit' : ' bits')
  $('#cap').setAttribute('aria-valuetext', $('#limit').textContent)
  const {paid, ensemble} = coverage('#coverage',k,'path')
  const common = [...paid].filter(g => ensemble.has(g)).length
  const more = Math.abs(paid.size - ensemble.size)
  const winner = k === 1 ? 'Paid order' : 'Ensemble first'
  $('#match').innerHTML = `<div><span>Paid submission order</span><b>${fmt(paid.size)}</b></div>
    <div><span>Shared scores</span><b>${fmt(common)}</b></div>
    <div><span>Ensemble first</span><b>${fmt(ensemble.size)}</b></div>`
  $('#exclusive').textContent = winner + ' adds ' + fmt(more) + ' scores.'
  $('#explanation').textContent = k === 1 ?
    'All 75 ensemble-first choices survive under paid order. The fee still leaves room for two individual changes, and ordering fixes which happens first.' :
    'All 210 paid choices survive under ensemble-first. Two possible paths admit 405 scores with two exceptions to an ensemble cue.' +
    (k === 6 ? ' Six paths also admit 540 scores with three individual changes.' : '')
  inspect()
}
$('#cap').oninput = reverse
menu.onchange = inspect
for (const button of all('[data-demo]')) button.onclick = () => {
  menu.value = button.dataset.demo
  inspect()
}
$('#follow').onclick = () => {
  const g = menu.value
  const sel = $('#example')
  const custom = sel.querySelector('[data-custom]')
  if (custom) custom.remove()
  if (g === '100000' || ![...sel.options].some(o => o.value === g)) {
    const o = new Option(g + ' · ' + families[categories[g]],g)
    o.dataset.custom = 'true'
    sel.add(o)
    o.selected = true
  } else sel.value = g
  rule = +$('#cap').value === 1 && eligible('paid',1).has(g) ? 'paid' : 'ensemble'
  arrival = 0
  trace()
  location.hash = 'paths'
}

// Forecast the same two realizations at the same commitment point.
function compare(property) {
  select('#projections','property',property)
  const paths = deliveries(witness('111012'),'ensemble').slice(0,2).map(r => r.path)
  const values = paths.map(p => project(p,property).split(' '))
  const list = property === 'tracks' ? labels.slice(0,6) : property === 'path' ? ['First','Second','Final'] : ['Final']
  const content = v => property === 'tracks' ? [...v].join(' → ') : v
  $('#ledger').innerHTML = `<table><thead><tr><th scope="col">${property==='tracks'?'Instrument':'State'}</th>
    <th scope="col">Bass first</th><th scope="col">Strings first</th></tr></thead><tbody>` +
    list.map((label,i) => `<tr class="${values[0][i] === values[1][i] ? '' : 'diff'}"><th scope="row">${label}</th>
      <td>${content(values[0][i])}</td><td>${content(values[1][i])}</td></tr>`).join('') + '</tbody></table>'
  const count = unique(values.map(v => v.join(' '))).length
  const reason = {
    final: 'The final score agrees across all six arrivals.',
    tracks: 'The bass returns to 0 and the strings reach 2. Each instrument follows the same sequence of changes in either order.',
    path: 'The second state depends on which exception happens first. The ending is certain, but the full path has one bit of uncertainty.'
  }
  $('#forecast').innerHTML = `<b class="${count === 1 ? 'ok' : 'bad'}">${number(count,'forecast')} · ${count===1 ? 'Certain' : 'Uncertain'}.</b> ${reason[property]}`
  coverage('#totals',1,property)
  $('#tradeoff').innerHTML = property === 'path' ?
    'Requiring one exact global sequence leaves <b>75</b> choices under ensemble-first. Paying for order retains <b>210</b>.' :
    'Ensemble-first supports <b>all 1,155</b> scores. Asking for one global sequence instead would remove <b>1,080</b> choices.'
}
for (const b of all('[data-property]')) b.onclick = () => compare(b.dataset.property)
trace()
reverse()
compare('tracks')
view()
window.addEventListener('hashchange', view)
