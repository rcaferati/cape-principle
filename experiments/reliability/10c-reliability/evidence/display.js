/* global Cape10C, Cape10A */
(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const modes = Cape10C.modes
  const names = {direct:'A · Direct', isolated:'B · Isolated', verified:'C · Verified'}
  const fmt = value => value.toLocaleString('en-US')
  const calls = n => n + (n === 1 ? ' call' : ' calls')
  const option = (select, value, text) => select.add(new Option(text,value))
  const presets = document.querySelectorAll('[data-mask]')
  let data, group, index, d, mask, budget, series

  function percent(value) {
    const k = 100 * value / data.rows.length
    if (value === data.rows.length) return '100%'
    if (k < 0.01) return '&lt;0.01%'
    if (k > 99.99) return '&gt;99.99%'
    return k.toFixed(2) + '%'
  }

  function renderCoverage() {
    $('amount').textContent = calls(budget)
    $('selection').textContent = fmt(data.rows.length) + ' orders · ' + calls(budget) + ' each'
    const result = series[budget]
    $('plots').replaceChildren()
    for (const mode of modes) {
      const {success, over, refused} = result[mode]
      const full = series.findIndex(point => point[mode].success === data.rows.length)
      const caption = full < 0 ? 'Ceiling · ' + fmt(data.rows.length - refused) :
        'All in ' + calls(full)
      const row = document.createElement('div')
      row.className = 'chart-row ' + mode
      row.innerHTML = '<div class="arch">' + names[mode] + '<span class="small">' + caption + '</span></div>' +
        '<div class="strips" aria-hidden="true"></div>' +
        '<div class="metric"><span class="small">Guaranteed</span>' + fmt(success) +
        '<span class="share">' + percent(success) + '</span></div>' +
        '<div class="metric"><span class="small">Over budget</span>' + fmt(over) + '</div>' +
        '<div class="metric"><span class="small">Refused</span>' + fmt(refused) + '</div>'
      const bars = row.querySelector('.strips')
      for (const [b,point] of series.entries()) {
        const col = document.createElement('span')
        const count = point[mode].success
        col.title = calls(b) + ' · ' + fmt(count) + ' guaranteed'
        col.classList.toggle('current',b === budget)
        const bar = document.createElement('span')
        bar.style.height = (100 * count / data.rows.length) + '%'
        col.append(bar)
        col.onclick = () => selectBudget(b)
        bars.append(col)
      }
      $('plots').append(row)
    }
    for (const [b,button] of Array.from($('ticks').children).entries())
      button.setAttribute('aria-pressed',b === budget)
    const strict = (mask & 6) | 1
    const relaxed = strict | 8
    const hidden = Cape10C.at(data.n,strict,budget).direct.success
    const visible = Cape10C.at(data.n,relaxed,budget).direct.success
    const gap = visible - hidden
    $('contrast').textContent = gap ? fmt(gap) + ' more orders' : 'Same coverage here'
    $('explanation').textContent = 'With a pause possible and ' + calls(budget) +
      ' available, direct execution guarantees ' + fmt(hidden) + ' orders if partial work must stay hidden and ' +
      fmt(visible) + ' if it may be visible. ' + (data.classes.length < 3 ?
        'These orders never need more than one edit, so there is no interior pause.' :
        'Both draft architectures keep intermediate work private under either rule.')
  }

  function selectBudget(value) {
    budget = value
    $('budget').value = budget
    renderCoverage()
    renderReplay()
  }

  function setProfile(value, reset = false) {
    const previous = reset ? 0 : mask
    mask = value
    $('pause').value = mask & 9
    $('timeout').checked = Boolean(mask & 2)
    $('note').checked = Boolean(mask & 4)
    for (const p of presets) p.setAttribute('aria-pressed', Number(p.dataset.mask) === mask)
    $('conditions').textContent = mask ?
      'Each enabled disturbance can occur once or never. Test every eligible edit position and every combination.' :
      'No disturbances. Each changed order still needs a final readback.'
    series = Array.from({length:Number($('budget').max)+1},(_,b) => Cape10C.at(data.n,mask,b))
    $('ticks').replaceChildren()
    for (let b=0; b<series.length; b++) {
      const tick = document.createElement('button')
      tick.textContent = b
      tick.setAttribute('aria-label','Set budget to ' + calls(b))
      tick.onclick = () => selectBudget(b)
      $('ticks').append(tick)
    }
    renderCoverage()
    configureReplay(previous)
  }

  function renderReplay() {
    const {target,limits} = group[index]
    const event = {pause:Number($('stop').value), timeout:Number($('missing').value), note:$('race').checked}
    const plan = Cape10A.path(data.n,'both',target)
    $('target').textContent = target
    $('ordinal').textContent = 'Order ' + fmt(index+1) + ' of ' + fmt(group.length) + ' at this length'
    $('plan').textContent = plan.map((a,i) => '#' + (i+1) + ' ' +
      (a.kind === 'swap' ? 'Swap ' : 'Move ') + (a.from+1) +
      (a.kind === 'swap' ? ' & ' : ' → ') + (a.to+1)).join('    ·    ') || 'Already in order'
    const count = Cape10C.schedules(d,mask).length
    $('branches').textContent = count + (count === 1 ? ' possible case' : ' possible cases') + ' for this plan'
    $('scenario').textContent = !d ? 'No action can trigger a disturbance.' : event.timeout ?
      'The controller sees the same missing reply whether the edit landed or disappeared.' :
      'Every edit in this replay is acknowledged.'
    $('traces').replaceChildren()
    for (const mode of modes) {
      const limit = limits[mask][mode]
      const admission = Cape10C.admit(limit,budget)
      const run = Cape10C.run(target,mode,mask,event)
      const section = document.createElement('section')
      section.className = mode
      const decision = admission === 'refused' ? 'Refused · no safe plan' :
        (admission === 'over' ? 'Over budget · ' : 'Guaranteed · ') + calls(limit) + ' worst case'
      const outcome = run.status === 'unsafe' ? 'Partial order exposed' :
        (run.cost > budget ? 'Would exceed budget' : 'Fits this case')
      section.innerHTML = '<h3>' + names[mode] + '</h3><div class="decision">' + decision +
        '</div><p class="small">Simulation · ' + calls(run.cost) + ' · ' + outcome + '</p>'
      const list = document.createElement('ol')
      for (const [i,step] of run.trace.entries()) {
        const li = document.createElement('li')
        if (i === budget) li.classList.add('cut')
        if (i >= budget) li.classList.add('over')
        const note = step.queued ? 'Note queued' : step.note ? 'New note' : 'Original note'
        const badge = !step.pause ? '' : '<div class="pause">' +
          (run.fault === 'partial' ? 'Paused · unfinished order exposed' : 'Paused · live order allowed') + '</div>'
        li.innerHTML = '<span class="call">' + (i+1) + '</span><div>' + step.detail +
          '<div class="state">Live <code>' + step.live + '</code> · ' + note + '</div>' +
          (step.draft ? '<div class="state">Draft <code>' + step.draft + '</code></div>' : '') +
          badge + '</div>'
        list.append(li)
      }
      if (!run.trace.length) list.innerHTML = '<li>Keep the known starting order.</li>'
      section.append(list)
      $('traces').append(section)
    }
  }

  function configureReplay(previous = 0) {
    const stop = $('stop'), missing = $('missing')
    const pausedAt = stop.value, lostAt = missing.value
    stop.replaceChildren()
    missing.replaceChildren()
    option(stop,0,'Never')
    option(missing,0,'No loss')
    if (mask & 1) for (let j=1; j<d; j++) option(stop,j,'After edit ' + j)
    if (mask & 2) for (let j=1; j<=d; j++) {
      option(missing,-j,'Edit ' + j + ' dropped')
      option(missing,j,'Edit ' + j + ' applied, reply lost')
    }
    stop.disabled = stop.length === 1
    missing.disabled = missing.length === 1
    if (!stop.disabled) stop.value = previous & 1 ? pausedAt : Math.floor(d/2)
    if (!missing.disabled) missing.value = previous & 2 ? lostAt : -1
    $('race').disabled = !d || !(mask & 4)
    $('race').checked = !$('race').disabled && (!(previous & 4) || $('race').checked)
    renderReplay()
  }

  function setLength(value) {
    d = value
    $('length').value = d
    group = data.rows.filter(r => r.d === d)
    index = data.n === 5 && d === 2 ? group.findIndex(row => row.target === 'BEADC') : 0
    $('prev').disabled = $('next').disabled = group.length < 2
  }

  function setSize(n) {
    data = Cape10C.experiment(n)
    $('size').value = n
    $('universe').textContent = fmt(data.rows.length) + ' target orders'
    $('start').textContent = data.start
    $('length').replaceChildren()
    for (const c of data.classes) option($('length'),c.d,c.d + (c.d === 1 ? ' edit' : ' edits'))
    setLength(Math.min(data.classes.length-1,n === 5 ? 2 : 4))
    $('evidence').textContent = 'For ' + n + ' cards the model evaluates ' + data.classes.length +
      ' shortest plan lengths. It reuses the same recovery tree for orders of equal length. Every order and its shortest path are independently checked offline.'
    setProfile(mask,true)
  }

  $('size').onchange = e => setSize(Number(e.target.value))
  $('budget').oninput = e => selectBudget(Number(e.target.value))
  for (const id of ['pause','timeout','note']) $(id).onchange = () =>
    setProfile(Number($('pause').value) | ($('timeout').checked ? 2 : 0) | ($('note').checked ? 4 : 0))
  for (const p of presets) p.onclick = () => setProfile(Number(p.dataset.mask))
  $('length').onchange = e => { setLength(Number(e.target.value)); configureReplay() }
  for (const id of ['stop','missing','race']) $(id).onchange = renderReplay
  $('prev').onclick = () => { index = (index + group.length-1) % group.length; renderReplay() }
  $('next').onclick = () => { index = (index+1) % group.length; renderReplay() }
  mask = 7
  budget = 11
  $('budget').value = budget
  setSize(8)
})()
