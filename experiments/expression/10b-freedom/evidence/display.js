/* global Cape10A, Cape10B */
(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const names = {swap:'Swap only', move:'Move only', both:'Both tools'}
  const modes = Cape10A.modes
  const fmt = x => x.toLocaleString('en-US')
  const actions = b => b + (b === 1 ? ' action' : ' actions')
  const presets = document.querySelectorAll('[data-size]')
  const groups = document.querySelectorAll('[data-group]')
  let data, stats, selected, members, index, b

  function share(count) {
    if (count === data.rows.length) return '100%'
    if (!count) return '0%'
    const percent = count * 100 / data.rows.length
    if (percent < 0.01) return '<0.01%'
    if (percent > 99.99) return '>99.99%'
    return percent.toFixed(2) + '%'
  }

  function drawPlot() {
    const total = data.rows.length
    $('columns').replaceChildren()
    $('mix-bars').replaceChildren()
    $('all').replaceChildren()
    for (const {b:limit, reach, groups} of data.budgets) {
      const button = document.createElement('button')
      const summary = modes.map(key => names[key] + ' ' + fmt(reach[key])).join(', ')
      button.setAttribute('aria-label', actions(limit) + ', ' + summary)
      button.title = actions(limit) + ' · ' + summary
      button.innerHTML = '<span class="bars">' + modes.map(key =>
        '<span class="' + key + '" style="height:' + 100 * reach[key] / total + '%"></span>'
      ).join('') + '</span><span class="tick">' + limit + '</span>'
      button.onclick = () => selectBudget(limit)
      $('columns').append(button)
      const mini = document.createElement('span')
      const height = stats.peak ? groups.mixed * 100 / stats.peak : 0
      mini.innerHTML = '<span style="height:' + height + '%"></span>'
      $('mix-bars').append(mini)
      const tr = $('all').insertRow()
      tr.innerHTML = '<th scope="row">' + limit + '</th>' +
        [reach.swap, reach.move, reach.both - groups.mixed, groups.mixed, reach.both]
          .map(value => '<td>' + fmt(value) + '</td>').join('')
    }
    $('mix-bars').hidden = !stats.peak
    $('mix-bars').setAttribute('aria-label', 'Orders requiring mixing for budgets 0 through ' +
      (data.n - 1) + ' in sequence, ' + data.budgets.map(x => x.groups.mixed).join(', '))
    $('mix-caption').textContent = stats.peak ? 'Peak of ' + fmt(stats.peak) + ' at ' +
      stats.peakBudgets.map(actions).join(' and ') + ' · budgets 0–' + (data.n - 1) :
      'No target needs mixing at any budget for this size.'
  }

  function describe({reach, groups, added}) {
    $('readout').textContent = b ? 'Within ' + actions(b) : 'Before the first action'
    $('change').textContent = b ? 'New' : 'Start'
    $('counts').replaceChildren()
    for (const key of modes) {
      const tr = $('counts').insertRow()
      tr.innerHTML = '<th scope="row"><i class="' + key + '"></i>' + names[key] + '</th>'
      for (const text of [fmt(reach[key]), share(reach[key]), (b ? '+' : '') + fmt(added[key])])
        tr.insertCell().textContent = text
    }
    $('increment').textContent = b ? '“New” counts orders first reachable at this budget. ' +
      (groups.out ? fmt(groups.out) + ' still out of reach with both tools.' : 'Every order is reachable with both tools.') :
      'The starting order counts once. Each interface can leave the cards untouched.'
    $('saturation').textContent = 'Full coverage · Both tools in ' + actions(stats.full.both) +
      ' · Each single tool in ' + actions(stats.full.swap)

    const union = reach.both - groups.mixed
    const gain = union - Math.max(reach.move, reach.swap)
    $('mix-title').textContent = fmt(groups.mixed) + ' orders require both'
    if (!b) {
      $('note').textContent = 'All three interfaces begin with the same single order. A choice of tools starts to matter only when there is room to act.'
    } else if (reach.swap === data.rows.length && reach.move === data.rows.length) {
      $('note').textContent = 'Every order now fits within the budget using either single tool. All three interfaces offer the same coverage.' +
        (stats.peak ? ' Combining tools can still shorten some plans.' : '')
    } else {
      $('note').textContent = 'Choosing the better single tool for each target covers ' + fmt(union) +
        ' orders, ' + fmt(gain) + ' more than committing to the best fixed tool. ' +
        (groups.mixed ? 'Switching tools within a plan adds another ' + fmt(groups.mixed) +
          ', bringing the total to ' + fmt(reach.both) + '.' :
          'Every reachable order has a plan that uses at most one kind of action.')
    }
  }

  function pathFor(key, row) {
    const steps = Cape10A.path(data.n, key, row.target)
    const extra = steps.length - b
    const section = document.createElement('section')
    section.innerHTML = '<div class="row"><h3><i class="' + key + '"></i>' + names[key] +
      '</h3><span class="small ' + (extra > 0 ? 'red' : 'green') + '">' + actions(steps.length) +
      (extra > 0 ? ' · ' + extra + ' over' : ' · fits') + '</span></div>'
    const list = document.createElement('ol')
    for (const [i, step] of steps.entries()) {
      const item = document.createElement('li')
      const verb = step.kind === 'move' ? 'Move ' : 'Swap '
      const relation = step.kind === 'move' ? ' to ' : ' &amp; '
      item.innerHTML = '<span>' + verb + (step.from + 1) + relation + (step.to + 1) +
        '</span><code>' + step.state + '</code>'
      if (i === b) item.classList.add('limit')
      if (i >= b) item.classList.add('over')
      list.append(item)
    }
    if (!steps.length) list.innerHTML = '<li>Keep the starting order</li>'
    section.append(list)
    return section
  }

  function showOrder(next) {
    index = (next + members.length) % members.length
    selected = members[index]
    $('target').textContent = selected.target
    $('sample-count').textContent = 'Order ' + fmt(index + 1) + ' of ' + fmt(members.length) + ' in this group'
    $('prev').disabled = $('next').disabled = members.length < 2
    const feasible = modes.filter(m => selected[m] <= b).map(m => names[m])
    $('status').textContent = selected.target + ' · Budget ' + b + ' · ' +
      (feasible.length ? feasible.join(' / ') : 'Out of reach on every interface')
    $('paths').replaceChildren(...modes.map(m => pathFor(m, selected)))
  }

  function selectGroup(key, keep = false) {
    for (const button of groups) button.setAttribute('aria-pressed', button.dataset.group === key)
    members = data.rows.filter(row => Cape10B.group(row, b) === key)
    showOrder(keep ? members.indexOf(selected) : 0)
  }

  function selectBudget(limit) {
    b = limit
    const point = data.budgets[b]
    $('budget').value = b
    $('amount').textContent = b
    for (const p of presets)
      p.setAttribute('aria-pressed', Number(p.dataset.size) === data.n && Number(p.dataset.budget) === b)
    for (let i = 0; i < data.n; i++) {
      $('columns').children[i].setAttribute('aria-pressed', i === b)
      $('mix-bars').children[i].classList.toggle('active', i === b)
      $('all').children[i].classList.toggle('active', i === b)
    }
    describe(point)
    for (const button of groups) {
      const count = point.groups[button.dataset.group]
      button.querySelector('strong').textContent = fmt(count)
      button.disabled = count === 0
    }
    const key = selected ? Cape10B.group(selected, b) :
      ['mixed','swapOnly','moveOnly','either'].find(k => point.groups[k])
    selectGroup(key, Boolean(selected))
  }

  function setup(n, limit) {
    data = Cape10B.experiment(n)
    stats = Cape10B.summary(n)
    selected = null
    $('size').value = n
    $('budget').max = n - 1
    $('universe').textContent = data.start + ' · ' + fmt(data.rows.length) + ' orders'
    $('start').textContent = data.start
    $('savings').textContent = 'With ' + n + ' cards, ' + fmt(Cape10A.experiment(n).compare.mixed) +
      ' distinct orders benefit from mixing at some budget. Summing the counts that require mixing across budgets gives ' +
      fmt(stats.mixedSum) + ' actions saved versus choosing one tool per order in CAPE 10A. Each action saved contributes exactly one budget where only a mixed plan fits.'
    drawPlot()
    selectBudget(Math.min(limit, n - 1))
  }

  $('size').onchange = e => setup(Number(e.target.value), b)
  $('budget').oninput = e => selectBudget(Number(e.target.value))
  for (const p of presets) p.onclick = () => setup(Number(p.dataset.size), Number(p.dataset.budget))
  for (const button of groups) button.onclick = () => selectGroup(button.dataset.group)
  $('prev').onclick = () => showOrder(index - 1)
  $('next').onclick = () => showOrder(index + 1)
  setup(8, 4)
})()
