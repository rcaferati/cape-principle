(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const {experiment, path, modes} = Cape10A
  const labels = {swap: 'Swap only', move: 'Move only', both: 'Swap + move'}
  const number = n => n.toLocaleString('en-US')
  const pct = (part, total) => (100 * part / total).toFixed(1) + '%'
  const cost = n => n + (n === 1 ? ' action' : ' actions')
  const strictWin = r => r.both < Math.min(r.swap, r.move)
  const sum = key => Cape10AResults.reduce((v, row) => v + row[key], 0)
  let data, presets, current, selected = -1

  // Card labels are drawn from the fixed alphabet of the model.
  function arrangement(state, touched = []) {
    return '<div class="line" aria-label="' + [...state].join(' ') + '">' +
      [...state].map(c => '<span' + (touched.includes(c) ? ' class="active"' : '') + '>' + c + '</span>').join('') + '</div>'
  }

  function threads(before, after, touched) {
    const curves = [...before].map((card, i) => {
      const x = 100 * (i + 0.5) / before.length
      const y = 100 * (after.indexOf(card) + 0.5) / after.length
      const marked = touched.includes(card)
      return {marked, line: '<path class="' + (marked ? 'ink' : 'thread') +
        '" vector-effect="non-scaling-stroke" d="M' + x + ' 0 C' + x + ' 48 ' + y + ' 52 ' + y + ' 100"/>'}
    })
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      curves.sort((a,b) => Number(a.marked) - Number(b.marked)).map(c => c.line).join('') + '</svg>'
  }

  function route(mode, row) {
    const steps = path(data.n, mode, row.target)
    let last = data.start, chart = arrangement(last), descriptions = ''
    steps.forEach(({kind, from, to, state}) => {
      const picked = kind === 'swap' ? [last[from],last[to]] : [last[from]]
      chart += threads(last, state, picked) + arrangement(state, picked)
      const description = kind === 'swap' ? 'Swap ' + last[from] + ' and ' + last[to] :
        'Move ' + last[from] + ' to slot ' + (to + 1)
      descriptions += '<li>' + description + '<span class="sr"> to get ' + [...state].join(' ') + '</span></li>'
      last = state
    })
    return '<article class="' + mode + '"><div class="row"><h2>' + labels[mode] +
      '</h2><span class="price">' + cost(steps.length) + '</span></div>' +
      '<div aria-hidden="true" class="trace">' + chart + '</div>' +
      (steps.length ? '<ol>' + descriptions + '</ol>' : '<p class="small">Already in order</p>') + '</article>'
  }

  function conclusion(r) {
    $('case').textContent = data.start + ' → ' + r.target
    const saving = Math.min(r.swap, r.move) - r.both
    $('takeaway').textContent = r.both === 0 ? 'No action needed.' : saving > 0 ?
      'Mixing saves ' + cost(saving) + '.' : r.swap === r.move ? 'All three tie.' :
        (r.swap < r.move ? 'Swap' : 'Move') + ' wins among single tools.'
    $('note').textContent = 'Swap only takes ' + cost(r.swap) + ', move only takes ' + cost(r.move) +
      ' and the combined interface takes ' + cost(r.both) + '. ' + (r.both === 0 ?
      'The starting arrangement counts as one of the possible targets.' :
      saving > 0 ? 'Every shortest solution here must use both kinds of action.' :
      'A single kind of action is enough to match the combined interface.')
  }

  function showSelection(index) {
    selected = index
    for (const button of $('cards').children)
      button.setAttribute('aria-pressed', Number(button.dataset.slot) === selected)
    $('guide').textContent = selected < 0 ? 'Choose two cards to exchange them.' :
      data.rows[current].target[selected] + ' selected. Choose another card.'
  }

  function showTarget(index) {
    current = (index + data.rows.length) % data.rows.length
    const row = data.rows[current]
    $('ordinal').textContent = 'Target ' + number(current + 1) + ' of ' + number(data.rows.length)
    for (const [id, value] of Object.entries(presets)) {
      $(id).disabled = !value
      $(id).setAttribute('aria-pressed', id === 'mixed' ? strictWin(row) : value === row.target)
    }
    for (const [i,c] of [...row.target].entries()) {
      const button = $('cards').children[i]
      button.textContent = c
      button.setAttribute('aria-label', c + ', position ' + (i + 1))
    }
    showSelection(-1)
    $('routes').innerHTML = modes.map(mode => route(mode, row)).join('')
    conclusion(row)
    for (const b of $('histogram').querySelectorAll('button')) {
      b.classList.toggle('hit', row[b.dataset.mode] === Number(b.dataset.cost))
    }
  }

  function choose(target) {
    const index = data.rows.findIndex(r => r.target === target)
    if (index < 0) throw Error('Missing target')
    showTarget(index)
  }

  function inspect(test) {
    const count = data.rows.length
    for (let j = 1; j <= count; j++) {
      const index = (current + j) % count
      if (!test(data.rows[index])) continue
      showTarget(index)
      $('cards').firstElementChild.focus({preventScroll:true})
      document.querySelector('.bench').scrollIntoView({block:'start'})
      break
    }
  }

  function population() {
    const {n, rows, compare, stats} = data
    const total = rows.length
    $('population').textContent = 'All ' + number(total) + ' target orders'
    $('base').textContent = n + ' cards · each target counts once'
    $('costs').innerHTML = modes.map(m => '<tr class="' + m + '"><th scope="row">' + labels[m] +
      '</th><td>' + stats[m].mean.toFixed(2) + '</td><td>' + stats[m].worst + '</td></tr>').join('')
    $('singles').textContent = 'Comparing the two single tools, swaps take fewer actions on ' +
      number(compare.swap) + ' targets, moves on ' + number(compare.move) + '. They tie on ' + number(compare.tie) + '.'
    $('difference').textContent = 'For ' + n + ' cards, mixing beats the better single tool on ' +
      number(compare.mixed) + ' of ' + number(total) + ' targets (' + pct(compare.mixed, total) +
      '). Across all targets it saves ' + number(compare.saved) + ' actions beyond that choice.'
    $('another').disabled = compare.mixed === 0
    $('another').textContent = compare.mixed ? 'Inspect another mixed win ↑' : 'No strict mixed wins at this size'
    const header = '<div class="freq small"><span>Actions</span>' +
      modes.map(m => '<span>' + labels[m] + '</span>').join('') + '</div>'
    $('histogram').innerHTML = header + Array.from({length:n}, (_,k) =>
      '<div class="freq"><span>' + k + '</span>' + modes.map(m => {
        const value = stats[m].histogram[k]
        return '<button type="button" class="' + m + '" data-mode="' + m + '" data-cost="' + k +
          '" aria-label="' + labels[m] + ', ' + cost(k) + ' for ' + number(value) + (value === 1 ? ' target"' : ' targets"') +
          (value ? '' : ' disabled') + '><span style="width:' + 100 * value / total + '%"></span>' + number(value) + '</button>'
      }).join('') + '</div>').join('')
    for (const button of $('sizes').children) button.setAttribute('aria-pressed', Number(button.dataset.n) === n)
  }

  function setSize(n) {
    data = experiment(n)
    const {start, rows, compare} = data
    const checked = Cape10AResults[n - 2]
    if (checked.targets !== rows.length || checked.compare.mixed !== compare.mixed ||
        modes.some(m => data.stats[m].total !== checked.stats[m].total)) {
      $('note').textContent = 'Saved results disagree with this computation. Run the independent verifier.'
      throw Error('Stale measurements')
    }
    $('size').value = String(n)
    $('start').textContent = [...start].join(' ')
    $('cards').innerHTML = [...start].map((c,i) => '<button type="button" data-slot="' + i + '">' + c + '</button>').join('')
    presets = {
      rotate: start.slice(1) + start[0],
      ends: start.at(-1) + start.slice(1, -1) + start[0],
      reverse: [...start].reverse().join(''),
      mixed: checked.example,
      original: start
    }
    population()
    choose(presets.mixed ?? presets.rotate)
  }

  $('sizes').innerHTML = Cape10AResults.map(({n, targets, compare}) =>
    '<button type="button" data-n="' + n + '"><span>' + n + '</span><span class="barTrack">' +
    '<span style="width:' + 100 * compare.mixed / targets + '%"></span></span><span>' +
    number(compare.mixed) + ' / ' + number(targets) + '</span><span>' + pct(compare.mixed, targets) + '</span></button>'
  ).join('')
  $('proof').textContent = 'For 2 through 8 cards, the verifier checked ' + number(sum('targets')) +
    ' targets, replayed ' + number(sum('paths')) + ' shortest paths and checked ' +
    number(sum('edges')) + ' directed transitions in the combined interface.'
  $('size').onchange = () => setSize(Number($('size').value))
  $('prev').onclick = () => showTarget(current - 1)
  $('next').onclick = () => showTarget(current + 1)
  $('cards').onclick = e => {
    if (!e.target.matches('button')) return
    const i = Number(e.target.dataset.slot)
    if (selected < 0 || selected === i) return showSelection(selected < 0 ? i : -1)
    const order = [...data.rows[current].target]
    ;[order[i],order[selected]] = [order[selected],order[i]]
    choose(order.join(''))
  }
  $('cards').onkeydown = e => { if (e.key === 'Escape') showSelection(-1) }
  $('histogram').onclick = e => {
    const b = e.target.closest('button')
    if (b && !b.disabled) inspect(r => r[b.dataset.mode] === Number(b.dataset.cost))
  }
  $('sizes').onclick = e => {
    const b = e.target.closest('button')
    if (b) setSize(Number(b.dataset.n))
  }
  $('another').onclick = () => inspect(strictWin)
  setSize(5)
  for (const id of Object.keys(presets)) $(id).onclick = () => choose(presets[id])
})()
