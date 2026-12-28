'use strict'
const { n, codes, models, admitted } = globalThis.promiseModel
const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const fmt = number => number.toLocaleString('en-US')
const pct = (x, total = n, digits = 2) => (100 * x / total).toFixed(digits) + '%'
const names = { rank: 'Original rank', parity: 'Parity', four: 'Four changes', control: 'Stronger control' }
const notes = {
  rank: 'The writer marks the largest possible oldest ID with 0. At maximum 8, that bit identifies 6,720 logs where either answer is guaranteed.',
  parity: 'Reverse the bit when the newest ID is even. The first read undoes that change. Until then either bit at maximum 8 can hide a failure.',
  four: 'Swap labels on four logs. The public signal counts stay fixed, yet neither bit at maximum 8 guarantees both options. Two failures suffice to break a promise.',
  control: 'Swap four labels on logs ending in 2345. Every read depth preserves the original answers and refusals for every log. The promise still changes.'
}
let selected = 'four'
let variant = 'four'
let logIndex = 0
let units = 'rate'
function pressed(button, active) {
  button.setAttribute('aria-pressed', String(active))
}
function showView() {
  const id = ['choices', 'changes', 'timing'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'choices'
  for (const panel of all('section')) panel.hidden = panel.id !== id
  for (const link of all('nav a')) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  window.scrollTo(0, 0)
}

// Each square represents exactly 120 histories. The order is by category.
function mosaic(code) {
  const rows = models[code].rows
  const safe = rows[0].promise / 120
  const possible = rows[5].audit / 120
  const tiles = Array.from({length: n / 120}, (_, i) => {
    const fill = i < safe ? 'var(--green)' : i < possible ? `url(#hatch-${code})` : 'var(--tile)'
    return `<rect x="${i % 21 * 12}" y="${Math.floor(i / 21) * 12}" width="10" height="10" rx="1" fill="${fill}"/>`
  })
  return `<svg class="mosaic" viewBox="0 0 250 94" aria-hidden="true">
    <defs><pattern id="hatch-${code}" patternUnits="userSpaceOnUse" width="4" height="4">
      <rect width="4" height="4" fill="#ffe2ce"/><path d="M-1 1L1 -1M0 4L4 0M3 5L5 3" stroke="var(--red)" stroke-width="2"/>
    </pattern></defs>${tiles.join('')}</svg>`
}
function score(value, total = n) {
  return units === 'count' ? fmt(value) + ' / ' + fmt(total) : pct(value, total)
}
function choices() {
  for (const button of all('[data-unit]')) pressed(button, button.dataset.unit === units)
  for (const button of all('[data-code]')) {
    const code = button.dataset.code
    const rows = models[code].rows
    pressed(button, selected === code)
    button.querySelector('.score').textContent = score(rows[0].promise)
    button.querySelector('.gaps').textContent = fmt(rows[5].audit - rows[0].promise) + ' in the gap'
  }
  $('#plates').classList.toggle('counts', units === 'count')
  const first = models[selected].rows[0]
  const last = models[selected].rows[5]
  const stats = [
    ['A', 'One request', score(last.withdraw + last.audit, n * 2)],
    ['P', 'Either answer', score(last.audit)],
    ['Q', 'Promised now', score(first.promise)]
  ]
  $('#reading').innerHTML = `<div><h3>${names[selected]} <small>${fmt(models[selected].changes)} changed bits</small></h3>${notes[selected]}</div>
    <dl>${stats.map(([key, label, value]) => `<div><dt><i>${key}</i> ${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
}
for (const code of codes) {
  const button = document.createElement('button')
  button.dataset.code = code
  button.innerHTML = `<span class="code">${names[code]}</span>${mosaic(code)}
    <span class="key">Promised now</span><span class="score"></span><span class="gaps"></span>`
  button.onclick = () => { selected = code; choices(); timing() }
  $('#plates').append(button)
}
for (const button of all('[data-unit]')) button.onclick = () => { units = button.dataset.unit; choices() }

function bound() {
  const reads = Number($('#reads').value)
  const bits = Number($('#bits').value)
  const { both, promised } = globalThis.promiseModel.frontier.find(r => r.reads === reads && r.bits === bits)
  const gap = both - promised
  $('#bound').innerHTML = `<strong>${fmt(both)}</strong> logs preserve both choices at best. <strong>${fmt(promised)}</strong> support an advance promise. ` +
    (gap ? `The gap is ${fmt(gap)} logs. Within a maximum where some groups exceed capacity, each group of exactly ${2 ** bits} ${bits ? 'logs loses' : 'log loses'} one promise.` :
      'One code achieves both counts. Other codes can still differ.')
}
for (const [id, max, initial] of [['reads', 6, 4], ['bits', 14, 2]]) {
  const select = $('#' + id)
  for (let i = 0; i <= max; i++) select.add(new Option(i, i))
  select.value = initial
  select.onchange = bound
}
for (const button of all('[data-example]')) button.onclick = () => {
  const [reads, bits] = button.dataset.example.split(',')
  $('#reads').value = reads
  $('#bits').value = bits
  bound()
}
bound()

function threshold() {
  const bp = Number($('#rate').value)
  const limit = (bp / 100).toFixed(2) + '%'
  const count = admitted(variant, bp)
  $('#percent').value = limit
  $('#rate').setAttribute('aria-valuetext', limit)
  $('#admission').innerHTML = `<strong>${fmt(count)}</strong> logs meet the signal threshold. ` +
    (bp === 10000 ? 'A single possible failure rules out a guarantee.' :
    `Bit 0 at maximum 8 ${count > 5040 ? 'passes' : 'falls short of'} this threshold. Only 5,040 logs carry a zero-error promise.`)
}
function changes() {
  for (const button of all('[data-edit]')) pressed(button, variant === button.dataset.edit)
  const edits = models[variant].edits
  const item = edits[logIndex]
  for (const [i, button] of all('#logs button').entries()) {
    const {h, from, to, both} = edits[i]
    pressed(button, i === logIndex)
    button.innerHTML = `<span class="digits">${[...h].map(d => `<b>${d}</b>`).join('')}</span>
      <span>${from} → ${to}</span><span class="${both ? 'accept' : 'refuse'}">${both ? 'Answer either' : 'Refuse both'}</span>`
    button.setAttribute('aria-label', `Log ${[...h].join(' ')}, bit ${from} becomes ${to}, ${both ? 'answer either' : 'refuse both'}`)
  }
  const suffix = item.h.slice(1)
  $('#explain').textContent = logIndex < 2 ?
    `For suffix ${suffix}, IDs 1 and 6 still share a label. Even after five reads the reader cannot distinguish their logs or their runner-ups.` :
    logIndex === 2 ? `For suffix ${suffix}, ID 7 keeps the unique label. This log remains fully recoverable.` :
    'With maximum 8 and suffix 12345, only 8 can be missing. Flipping this bit balances the exchange without changing either answer.'
  const cells = code => models[code].rows[0].groups.filter(([m]) => m === 8)
  const before = cells('rank')
  const revised = cells(variant)
  $('#transfer').innerHTML = revised.map(([, bit, size, both]) =>
    `<div class="flow ${bit === item.to ? 'target' : ''}"><b>Bit ${bit}</b><span>${fmt(before[bit][3])} / ${fmt(size)}</span>
    <span>→</span><span>${fmt(both)} / ${fmt(size)}</span></div>`).join('')
  $('#signalNote').innerHTML = `The selected log moves to <strong>bit ${item.to}</strong>. After all four edits, bit 0 succeeds ${pct(revised[0][3], revised[0][2], 4)} of the time. Two possible failures disqualify all 6,720 logs from a guarantee.`
  $('#comparison').textContent = variant === 'four' ?
    'To reduce the number of advance promises while preserving public signal counts and every final verdict takes at least four changes. If only signal counts and total successes must stay fixed, two changes suffice.' :
    'Here the four logs all end in 2345. Even the intermediate answers and refusals match the original code for every log. The first four reads preserve every signal frequency.'
  threshold()
}
for (let i = 0; i < 4; i++) {
  const button = document.createElement('button')
  button.className = 'logline'
  button.onclick = () => { logIndex = i; changes() }
  $('#logs').append(button)
}
for (const button of all('[data-edit]')) button.onclick = () => { variant = button.dataset.edit; changes() }
$('#rate').oninput = threshold

const x = t => 76 + t * 108
const y = value => 221 - value * 196 / 12000
function graph(t) {
  const drawOrder = codes.filter(code => code !== selected).concat(selected)
  const grid = [0, 3000, 6000, 9000, 12000].map(v =>
    `<path d="M76 ${y(v)}H616"/><text x="64" y="${y(v) + 5}" text-anchor="end">${fmt(v)}</text>`)
  const labels = models.rank.rows.map(({t: i}) =>
    `<text x="${x(i)}" y="248" text-anchor="middle">${i}</text>`)
  const curves = drawOrder.map(code => {
    const points = models[code].rows.map(r => `${x(r.t)},${y(r.promise)}`)
    return `<g class="${code}" opacity="${code === selected ? 1 : 0.68}">
      <polyline points="${points.join(' ')}" stroke-width="${code === selected ? 4 : 2}"/>
      ${models[code].rows.map(r => `<circle cx="${x(r.t)}" cy="${y(r.promise)}" r="${r.t === t ? 7 : 3}"/>`).join('')}</g>`
  })
  $('#graph').innerHTML = `<svg viewBox="0 0 644 263" aria-hidden="true">
    <rect x="${x(t) - 15}" y="8" width="30" height="218" fill="var(--tile)"/>
    ${grid.join('')}${labels.join('')}${curves.join('')}</svg><span>Reads used before the question</span>`
}
function timing() {
  const t = Number($('#time').value)
  const row = models[selected].rows[t]
  $('#spent').textContent = t
  $('#left').textContent = 5 - t
  $('#stage').textContent = `at read ${t}`
  $('#back').disabled = t === 0
  $('#next').disabled = t === 5
  $('#time').setAttribute('aria-valuetext', `${t} used, ${5 - t} left`)
  for (const button of all('[data-series]')) {
    const code = button.dataset.series
    pressed(button, selected === code)
    button.querySelector('b').textContent = fmt(models[code].rows[t].promise)
  }
  graph(t)
  $('#current').innerHTML = `<div class="key">${names[selected]} &nbsp; / &nbsp; ${t} used · ${5 - t} left</div>
    <dl><div><dt>Either answer promised</dt><dd>${fmt(row.promise)}</dd></div>
    <div><dt>Audit known now</dt><dd>${fmt(row.audit)}</dd></div>
    <div><dt>Runner-up known now</dt><dd>${fmt(row.withdraw)}</dd></div></dl>
    <p>${t === 5 ? 'The promise and the ability to answer either question now coincide.' :
      `In <strong>${fmt(row.promise - row.audit)}</strong> logs the reader can already promise either answer, even though it cannot yet reconstruct the log.`}</p>`
}
for (const code of codes) {
  const button = document.createElement('button')
  button.dataset.series = code
  button.className = code
  button.innerHTML = `<span>${names[code]}</span><b></b>`
  button.onclick = () => { selected = code; timing(); choices() }
  $('#series').append(button)
}
$('#time').oninput = timing
for (const id of ['back', 'next']) $('#' + id).onclick = () => {
  $('#time').value = Number($('#time').value) + (id === 'next' ? 1 : -1)
  timing()
}
choices()
changes()
timing()
showView()
window.addEventListener('hashchange', showView)
