/* global ObservationLab */
(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const evidence = ObservationLab
  const labels = ['Title','Accent','Layout','Caption','Font','Spacing','Image','Badge','Language']
  const before = ['Studies','Ochre','List','Visible','Serif','Roomy','On','Open','English']
  const after = ['Research','Sage','Grid','Hidden','Sans','Tight','Off','Closed','French']
  const methods = {ack:'Acknowledgement',fields:'Targeted reads',snapshot:'Snapshot',record:'Trusted receipt'}
  const calls = x => x + (x === 1 ? ' call' : ' calls')
  const logButtons = document.querySelectorAll('[data-log]')
  let edit = 5, logged = true, reads = 0, snapshot = false
  const present = (mask,i) => Boolean(mask & (1 << i))
  function clear() {
    reads = 0
    snapshot = false
  }
  function controls() {
    return {n:Number($('n').value),goal:$('goal').value,page:Number($('page').value),fee:Number($('fee').value)}
  }
  function buildFields() {
    $('fields').replaceChildren()
    for (let i=0; i<=controls().n; i++) {
      const row = document.createElement('div')
      row.className = 'field'
      row.innerHTML = '<span>' + labels[i] + '</span><span>' + before[i] + '</span><button></button><button></button>'
      row.children[2].onclick = () => { edit ^= 1<<i; draw() }
      row.children[3].onclick = () => { reads |= 1<<i; draw() }
      $('fields').append(row)
    }
  }
  function drawAudit(goal,n,seen,pages) {
    const pass = evidence.pass(edit,goal)
    $('truth').className = 'label ' + (pass ? 'yes' : 'no')
    $('truth').textContent = pass ? 'Pass' : 'Fail'
    for (const [i,row] of Array.from($('fields').children).entries()) {
      const changed = present(edit,i)
      const known = present(seen.observed,i)
      const toggle = row.children[2], read = row.children[3]
      row.children[0].classList.toggle('required',!i || goal==='all' || (i===1 && goal==='accent'))
      toggle.setAttribute('aria-pressed',changed)
      toggle.setAttribute('aria-label',labels[i] + ' · ' + (changed ? after[i] : before[i]) + ' · toggle change')
      toggle.textContent = changed ? after[i] : before[i]
      read.textContent = known ? 'Known' : 'Read +1'
      read.disabled = known
      read.setAttribute('aria-label',labels[i] + (known ? ' already known' : ' · read for one call'))
    }
    $('scope').textContent = '• Required by the brief'
    $('snapshot').textContent = snapshot ? 'Snapshot read' : 'Read snapshot +' + pages
    $('snapshot').disabled = snapshot || seen.observed === (2**(n+1)-1)
    $('clear').disabled = !(snapshot || reads)
    for (const button of logButtons) button.setAttribute('aria-pressed',logged === Boolean(Number(button.dataset.log)))
  }
  function drawWitness(kind,world,n) {
    const column = $(kind)
    const label = document.createElement('span')
    label.className = 'small ' + (kind==='pass' ? 'yes' : 'no')
    label.textContent = world === undefined ? 'No ' + (kind==='pass' ? 'pass' : 'failure') :
      kind==='pass' ? 'Passing example' : 'Failing example'
    column.replaceChildren(label)
    for (let i=0; i<=n; i++) {
      const value = document.createElement('div')
      const changed = present(world,i)
      value.textContent = world === undefined ? '—' : changed ? after[i] : before[i]
      if (changed) value.className = 'delta'
      column.append(value)
    }
  }
  function drawLens(n,goal,seen,total) {
    const yes = seen.yes.length, no = seen.no.length
    $('judgment').textContent = {open:'Unresolved',pass:'Pass proven',fail:'Failure proven'}[seen.verdict]
    $('judgment').className = {open:'maybe',pass:'yes',fail:'no'}[seen.verdict]
    $('cost').textContent = calls(total) + ' spent'
    const known = labels.slice(0,n+1).flatMap((field,i) =>
      present(reads,i) ? [field + ' = ' + (present(edit,i) ? after[i] : before[i])] : [])
    $('receipt').textContent = (logged ?
      '“' + (present(edit,0) ? after[0] : before[0]) + '” · ' + seen.k + (seen.k === 1 ? ' neighbor' : ' neighbors') + ' changed.' :
      '“Edit received.”') + (known.length ? ' Reads · ' + known.join(', ') + '.' : '') + (snapshot ? ' Snapshot received.' : '')
    $('compat').textContent = (yes + no) + ' of ' + 2**(n+1) + ' states remain'
    $('share').textContent = yes + ' pass · ' + no + ' fail'
    $('ribbon').firstElementChild.style.width = (100*yes/(yes+no)) + '%'
    $('ribbon').setAttribute('aria-label',$('share').textContent)
    $('labels').textContent = 'Field'
    $('legend').innerHTML = labels.slice(0,n+1).map(x => '<div>'+x+'</div>').join('')
    drawWitness('pass',seen.yes[0],n)
    drawWitness('fail',seen.no[0],n)
    $('explain').textContent = seen.verdict === 'open' ?
      'Both examples fit the evidence. ' + (logged && goal==='accent' ?
        'One more read of Accent can decide the case.' : 'Inspect another required field to narrow the possibilities.') :
      'Every remaining document ' + (yes ? 'satisfies' : 'violates') + ' the current brief.'
  }
  function drawComparison(n,goal,page,fee) {
    const rows = evidence.compare(n,goal,page,fee)
    const candidates = rows.filter(x => x.bound!==null)
    const min = Math.min(...candidates.map(x=>x.bound))
    const max = Math.max(...rows.map(x=>x.setup+x.write+x.observation))
    $('comparison').replaceChildren()
    for (const {method,write,setup,observation,bound,ambiguous} of rows) {
      const row = document.createElement('div')
      row.className = 'price'
      const caption = document.createElement('span')
      caption.textContent = methods[method]
      const track = document.createElement('div')
      track.className = 'track'
      track.setAttribute('aria-label',write+' write, '+setup+' setup, '+observation+' observation')
      track.setAttribute('role','img')
      for (const value of [write,setup,observation]) {
        const part = document.createElement('span')
        part.style.width = (100*value/max) + '%'
        track.append(part)
      }
      const cost = document.createElement('span')
      cost.className = 'amount ' + (bound===null ? 'no' : bound===min ? 'yes' : '')
      cost.textContent = bound===null ? 'No guarantee' : calls(bound)
      const breakdown = document.createElement('span')
      breakdown.className = 'small'
      breakdown.textContent = bound===null ? calls(write+setup+observation) + ' · ' + ambiguous + ' unresolved' :
        write+' + '+setup+' + '+observation
      row.append(caption,track,cost,breakdown)
      $('comparison').append(row)
    }
    $('winner').textContent = 'Lowest guaranteed cost · ' + candidates.filter(x=>x.bound===min).map(x=>methods[x.method]).join(' and ') + ' · ' + calls(min)
    $('notice').textContent = n===1 ?
      'With one neighbor, the count identifies exactly which field changed. Try adding a second neighbor to separate the two questions.' :
      goal==='accent' ?
        'Requiring less can make proof harder. The receipt alone leaves ' + rows[3].ambiguous + ' of ' + 2**(n+1) +
        ' states unresolved when only the accent must survive. Require every neighbor to survive and that number falls to zero.' :
        goal==='title' ? 'A title read settles this brief. Every neighbor can change without affecting the verdict.' :
        'A single count settles whether all neighbors survived. Switch to “Title + accent only” and that count can leave the verdict unresolved.'
  }
  function draw() {
    const {n,goal,page,fee} = controls()
    const pages = Math.ceil((n+1)/page)
    const total = 1 + (logged ? fee+1 : 0) + reads.toString(2).replaceAll('0','').length + (snapshot ? pages : 0)
    const seen = evidence.inspect(n,goal,edit,logged,snapshot ? 2**(n+1)-1 : reads)
    drawAudit(goal,n,seen,pages)
    drawLens(n,goal,seen,total)
    drawComparison(n,goal,page,fee)
  }
  function reset() {
    $('n').value = 6
    $('page').value = 2
    $('fee').value = 1
    $('goal').value = 'accent'
    edit = 5
    logged = true
    clear()
    buildFields()
    draw()
  }
  $('n').onchange = () => {
    edit &= (2 ** (controls().n+1)) - 1
    clear()
    buildFields()
    draw()
  }
  for (const id of ['goal','page','fee']) $(id).onchange = draw
  for (const button of logButtons) button.onclick = () => { logged = Boolean(Number(button.dataset.log)); clear(); draw() }
  $('snapshot').onclick = () => { snapshot = true; draw() }
  $('clear').onclick = () => { clear(); draw() }
  $('reset').onclick = reset
  reset()
})()
