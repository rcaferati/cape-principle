(() => {
  const { compare } = globalThis.observationWindow
  const el = id => document.getElementById(id)
  const put = (id, value) => { el(id).textContent = value }
  const pct = (top, total) => Number((100 * top / total).toFixed(2)) + '%'
  const amount = (k, word) => k + ' ' + word + (k === 1 ? '' : 's')
  const position = { obs: 1, calls: 2 }
  let clock = 'obs'
  let graph

  function draw() {
    const { curves, max, step, total } = graph
    const w = Math.max(el('plot').clientWidth, 250)
    const x = i => 44 + (w - 60) * i / max
    const y = count => 145 - 132 * count / total
    let marks = ''
    for (const k of [0, 25, 50, 75, 100]) {
      const mid = y(k / 100 * total)
      marks += '<path d="M44 ' + mid + 'H' + (w - 16) + '" stroke="#d4d2c6"/>' +
        '<text x="36" y="' + (mid + 4) + '" text-anchor="end">' + k + '%</text>'
    }
    marks += '<path d="M' + x(step) + ' 7V152" stroke="#928060" stroke-dasharray="2 3"/>'
    for (let i = 0; i <= max; i++) {
      if (step === i) marks += '<circle cx="' + x(i) + '" cy="168" r="11" fill="#242823"/>'
      marks += '<text x="' + x(i) + '" y="172" text-anchor="middle" fill="' +
        (step === i ? 'white' : '#50554c') + '">' + i + '</text>'
    }
    curves.forEach((values, index) => {
      if (!values) return
      const d = values.map((v, i) => (i === 0 ? 'M' : 'H') + x(i) + (i ? 'V' : ' ') + y(v)).join('')
      marks += '<g class="' + (index ? 'rust' : 'green') + '">' +
        '<path d="' + d + '" stroke="currentColor" fill="none" stroke-width="3"' +
        (index ? ' stroke-dasharray="7 5"' : '') + '/>'
      for (let i = 0; i <= max; i++) {
        const radius = step === i ? 6 : 3
        marks += index
          ? '<rect x="' + (x(i) - radius / 2) + '" y="' + (y(values[i]) - radius / 2) +
            '" width="' + radius + '" height="' + radius + '" fill="currentColor"/>'
          : '<circle cx="' + x(i) + '" cy="' + y(values[i]) + '" r="' + radius +
            '" fill="#faf8f1" stroke="currentColor" stroke-width="2"/>'
      }
      marks += '</g>'
    })
    el('plot').innerHTML = '<svg viewBox="0 0 ' + w + ' 184">' + marks + '</svg>'
  }

  function update() {
    const n = +el('neighbors').value
    const f = +el('fee').value
    const b = +el('budget').value
    const { total, reads, receipt } = compare(n, f, b)
    const obs = clock === 'obs'
    const max = obs ? n + 1 : b
    const step = position[clock] = Math.min(max, position[clock])
    const key = obs ? 'byObservation' : 'byCall'
    const curves = [reads[key], receipt?.[key]]
    const unit = obs ? 'observation' : 'call'
    put('nOut', n)
    put('feeOut', amount(f, 'call'))
    put('bOut', amount(b, 'call'))
    put('scope', total + ' possible documents. ' + (n === 1
      ? 'Accent is the only neighbor, so the two questions coincide.'
      : 'Each neighbor can change independently. Accent is read first after the title.'))
    el('point').max = max
    el('point').value = step
    put('pointOut', amount(step, unit))
    el('obs').setAttribute('aria-pressed', obs)
    el('calls').setAttribute('aria-pressed', !obs)
    put('clockNote', (obs ? 'Count only observations. Setup and writing still cost calls.' :
      'Charge setup and writing before the first observation.') + ' Completed schedules hold their final value.')
    for (const [s, code] of [[reads, 'r'], [receipt, 'c']]) {
      put('a' + code, s ? pct(s.delivered, 2 * total) : '—')
      put('p' + code, s ? pct(s.both, total) : '—')
      put('q' + code, s ? pct(s[key][step], total) : '—')
      if (!s) {
        put('ct', 'Needs at least ' + amount(f + 2, 'call'))
        continue
      }
      const seen = Math.min(s.probes, obs ? step : Math.max(0, step - s.overhead))
      const spent = obs ? (step === 0 ? 0 : s.overhead + seen) : Math.min(step, s.overhead + s.probes)
      put(code + 't', s[key][step] + ' of ' + total + ' · ' + amount(obs ? spent : seen, obs ? 'call' : 'observation'))
    }
    graph = { curves, max, step, total }
    draw()
    let note
    if (!receipt) note = 'The setup, write and receipt exceed the budget. Only targeted reads are available.'
    else {
      const gap = receipt[key][step] - reads[key][step]
      const final = receipt.both - reads.both
      const lead = gap > 0 ? 'The receipt' : 'Targeted reads'
      const winner = final > 0 ? 'the receipt' : 'targeted reads'
      if (step === 0 && (receipt.both === total || reads.both === total)) {
        note = 'A 100% promise before looking means the remaining calls guarantee a verdict on every document. The verdict itself can still be unknown.'
      } else if (gap * final < 0) {
        note = 'The receipt leads after one observation. It has already used ' + amount(f + 2, 'call') +
          ' against two for reads. By the deadline, reads preserve more choice. Switch to calls spent to compare equal checkpoints.'
      } else if (gap === 0) {
        note = final === 0 ? 'The schedules tie here and preserve the same share of choices at the deadline.' :
          'The schedules tie here. By the deadline, ' + winner + ' can answer either question on more documents.'
      } else {
        note = lead + ' can promise an answer on ' + amount(Math.abs(gap), 'more document') + ' now. ' +
          (final === 0 ? 'Both preserve the same share at the deadline.' :
          'This lead agrees with the final ordering.')
        if (n === 2 && f === 1 && b === 3 && obs && step === 1) note += ' Compare two calls spent to see the lead switch.'
      }
    }
    put('finding', note)
    const fraction = (s, field, denominator) => s ? s[field] + '/' + denominator : '—'
    el('counts').innerHTML = '<p>A counts document–request pairs. P and Q count documents. Percentages are rounded to two decimal places.</p>' +
      '<table><thead><tr><th>Measure</th><th>Reads</th><th>Receipt</th></tr></thead><tbody>' +
      [['A', 'delivered', 2 * total], ['P', 'both', total]].map(([name, field, denom]) =>
        '<tr><th>' + name + '</th><td>' + fraction(reads, field, denom) + '</td><td>' + fraction(receipt, field, denom) + '</td></tr>').join('') +
      curves[0].map((v, i) => '<tr><th>Q · ' + amount(i, unit) + '</th><td>' + v + '/' + total +
        '</td><td>' + (receipt ? curves[1][i] + '/' + total : '—') + '</td></tr>').join('') + '</tbody></table>'
    for (const cell of el('map').querySelectorAll('button')) {
      cell.setAttribute('aria-pressed', +cell.dataset.n === n && +cell.dataset.fee === f && b === f + 2)
    }
  }

  function load(n, f, b, point = 1) {
    el('neighbors').value = n
    el('fee').value = f
    el('budget').value = b
    position.obs = point
    position.calls = 2
    clock = 'obs'
    update()
  }

  let flips = 0
  let map = '<table><caption>Neighbors by column · Setup fee by row</caption><thead><tr><th>Fee</th>'
  for (let n = 1; n <= 8; n++) map += '<th scope="col">' + n + '</th>'
  map += '</tr></thead><tbody>'
  for (let f = 0; f <= 4; f++) {
    map += '<tr><th scope="row">' + f + '</th>'
    for (let n = 1; n <= 8; n++) {
      const { reads, receipt } = compare(n, f, f + 2)
      const flip = (receipt.both - reads.both) * (receipt.byObservation[1] - reads.byObservation[1]) < 0
      if (flip) flips++
      map += '<td><button data-n="' + n + '" data-fee="' + f + '" aria-label="' +
        amount(n, 'neighbor') + ', setup ' + f + ', ' + (flip ? 'reversal' : 'no reversal') +
        '" class="' + (flip ? 'flip' : '') + '">' + (flip ? '↗' : '·') + '</button></td>'
    }
    map += '</tr>'
  }
  el('map').innerHTML = map + '</tbody></table>'
  put('mapNote', '↗ ' + flips + ' strict reversals at the first observation. No strict reversal at equal calls spent.')
  el('map').onclick = event => {
    const button = event.target.closest('button')
    if (!button) return
    const fee = +button.dataset.fee
    load(+button.dataset.n, fee, fee + 2)
    el('obs').focus({ preventScroll: true })
    document.querySelector('.comparison').scrollIntoView()
  }
  for (const id of ['neighbors', 'fee', 'budget']) el(id).oninput = update
  for (const mode of ['obs', 'calls']) el(mode).onclick = () => { clock = mode; update() }
  el('point').oninput = () => { position[clock] = +el('point').value; update() }
  el('example').onclick = () => load(2, 1, 3)
  el('reverse').onclick = () => load(3, 1, 3)
  el('probe').onclick = () => load(3, 1, 4, 0)
  el('cost').onclick = () => load(2, 2, 3)
  load(2, 1, 3)
  new ResizeObserver(draw).observe(el('plot'))
})()
