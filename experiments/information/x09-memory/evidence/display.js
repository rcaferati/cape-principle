/* global MemoryLab */
(() => {
  'use strict'
  const lab = MemoryLab
  const $ = id => document.getElementById(id)
  const names = ['Fresh read','Reuse','Entry check','Document check']
  const captions = ['Always load','Rely on final guard','Poll this entry','Poll the whole source']
  const events = {N:'New entry',R:'Repeat',U:'Other edit',M:'Modified'}
  const labels = {read:'Read',store:'Store',validate:'Check',invalidate:'Clear',commit:'Commit',reject:'Reject'}
  const phrases = {
    N:'The request names a new entry. Every policy must read it.',
    R:'The request repeats. The entry and document versions are unchanged.',
    U:'Only a different entry changed. The shared version advances while the requested value stays current.',
    M:'The requested value changed. A cached proposal using the previous revision will be rejected.'
  }
  const presets = document.querySelectorAll('[data-word]')
  const amount = n => n+' call'+(n===1?'':'s')
  const parameters = () => ['pages','edit','probe'].map(id => Number($(id).value))
  const join = list => list.slice(0,-1).join(', ') + (list.length>1?' and ':'') + list.at(-1)
  const group = (tag,name,txt) => {
    const el = document.createElement(tag)
    el.className = name
    if (txt!==undefined) el.textContent = txt
    return el
  }
  let word, runs, max, totals
  const current = () => Number($('replay').value)-1
  const allowance = () => Number($('budget').value)
  const staleIndex = () => runs[1].findIndex(x => x.proposal !== x.truth.value)
  const paidIndex = () => runs[1].findIndex((x,i) => x.total < runs[0][i].total)

  // Preserve keyboard focus when a reader changes a request in place.
  function init() {
    for (let i=0;i<9;i++) {
      const button = group('button','request')
      button.append(group('span','num',String(i+1).padStart(2,'0')),group('span','letter'))
      button.disabled = i===0
      button.onclick = () => {
        const sequence = 'NRUM'
        const next = sequence[(sequence.indexOf(word[i])+1)%4]
        word = word.slice(0,i) + next + word.slice(i+1)
        $('replay').value = i+1
        compute()
      }
      $('timeline').append(button)
    }
    for (const button of presets) button.onclick = () => {
      word = lab.presets[button.dataset.word]
      compute(true)
    }
    $('finish').onclick = () => { $('budget').value=max; draw() }
    $('budget').oninput = draw
    $('replay').oninput = draw
    $('stale').onclick = () => { $('replay').value=staleIndex()+1; draw() }
    $('paid').onclick = () => { $('replay').value=paidIndex()+1; draw() }
    for (const id of ['pages','edit','probe']) $(id).onchange = () => compute()
    $('reset').onclick = reset
    reset()
  }
  function reset() {
    $('pages').value = 4
    $('edit').value = 4
    $('probe').value = 1
    $('budget').max = 73
    $('budget').value = 40
    word = lab.presets.mixed
    compute(true)
  }
  function compute(jump=false) {
    runs = lab.compare(word,...parameters())
    totals = runs.map(t => t.at(-1).total)
    max = Math.max(...totals)
    $('budget').max = max
    if (jump) $('replay').value = 1 + [staleIndex(),paidIndex(),1].find(i => i>=0)
    for (const button of presets) button.setAttribute('aria-pressed',word===lab.presets[button.dataset.word])
    $('stale').disabled = staleIndex()<0
    $('paid').disabled = paidIndex()<0
    $('middle').textContent = max/2
    $('end').textContent = amount(max)
    drawFinding()
    draw()
  }

  function drawTimeline() {
    Array.from($('timeline').children).forEach((button,i) => {
      const event = word[i]
      button.lastElementChild.textContent = event
      button.dataset.event = event
      button.setAttribute('aria-current',current()===i?'step':'false')
      button.setAttribute('aria-label','Request '+(i+1)+' · '+events[event]+(i?' · cycle change':''))
      button.title = events[event]
    })
  }

  // One aligned stair plot per policy keeps identical paths visible.
  function chart(trace,done) {
    const plot = group('div','plot')
    const description = 'Verified completions at calls '+trace.map(t=>t.total).join(', ')
    plot.setAttribute('role','img')
    plot.setAttribute('aria-label',description)
    let path = 'M0 104'
    for (let i=0;i<trace.length;i++) path += ' H'+(1000*trace[i].total/max)+' V'+(104-(i+1)*10)
    path += ' H1000'
    const filled = path+' V104 H0 Z'
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('preserveAspectRatio','none')
    svg.setAttribute('viewBox','0 0 1000 116')
    svg.setAttribute('aria-hidden','true')
    svg.innerHTML = '<path class="shade" d="'+filled+'"/><path class="stair" vector-effect="non-scaling-stroke" d="'+path+'"/>'
    plot.append(svg)
    const future = group('div','future')
    future.style.left = 100*allowance()/max+'%'
    plot.append(future)
    const dot = group('span','dot'+(current()<done?' reached':''))
    dot.style.left = 100*trace[current()].total/max+'%'
    dot.style.top = 100*(104-10*(current()+1))/116+'%'
    plot.append(dot)
    return plot
  }

  function draw() {
    drawTimeline()
    $('spent').textContent = allowance()
    $('finish').disabled = allowance()===max
    const completed = runs.map(t=>lab.completions(t,allowance()))
    const best = Math.max(...completed)
    const winners = names.filter((_,i)=>completed[i]===best)
    $('lead').textContent = (winners.length===4?'All policies':join(winners))+' · '+best+' verified at '+amount(allowance())+'. Dots mark the replayed request.'
    $('graphs').replaceChildren()
    runs.forEach((trace,i) => {
      const line = group('div','graph '+lab.modes[i])
      const label = group('div','policy')
      label.append(group('h3','',names[i]),group('div','small',captions[i]))
      const report = group('div','score')
      report.append(group('span','',completed[i]+' / 9'),group('div','small',totals[i]+' calls for all'))
      line.append(label,chart(trace,completed[i]),report)
      $('graphs').append(line)
    })
    drawReplay()
  }

  function drawReplay() {
    const index = current()
    const {truth,event} = runs[0][index]
    $('chosen').textContent = 'Request '+(index+1)+' of 9'
    $('value').textContent = 'Current '+truth.value+' · document v'+truth.stamp
    $('event').textContent = phrases[event]
    $('ledger').replaceChildren()
    runs.forEach((trace,i) => {
      const t = trace[index]
      const row = group('div','item '+lab.modes[i])
      const name = group('div','name',names[i])
      const old = t.candidate
      let clue = old ? 'Saved '+old.value : i===0 ? 'No cache' : 'No match'
      if (t.observed!==null) clue += ' · v'+(i===2 ? old.revision : old.stamp)+' → '+t.observed
      name.append(group('div','small',clue))
      const pieces = group('div','pieces')
      for (const [action,calls] of t.phases) {
        const version = action==='reject' ? ' '+t.proposal : action==='commit' ? ' '+t.answer : ''
        pieces.append(group('span',action,labels[action]+version+' +'+calls))
      }
      const complete = t.total<=allowance()
      const cost = group('div','cost',amount(t.cost))
      cost.append(group('div','small',(complete?'Done at ':'Needs ')+t.total+' total'))
      row.append(name,pieces,cost)
      $('ledger').append(row)
    })
    const gap = runs[0][index].total-runs[1][index].total
    const first = paidIndex()
    $('observation').textContent = 'Through this request, reuse '+
      (gap===0?'ties a fresh read.':(gap>0?'saves ':'costs ')+amount(Math.abs(gap))+(gap<0?' extra.':'.'))+
      (first===-1?' Reuse never takes the lead.':' It first overtakes fresh reads at request '+(first+1)+'.')
  }

  function drawFinding() {
    const [p,k,v] = parameters()
    const q = word.split('M').length-1, u = word.split('U').length-1
    const m = word.split('N').length-1, h = word.length-m
    const min = Math.min(...totals)
    const best = names.filter((_,i) => totals[i]===min)
    const reason = !h ? 'Every cached strategy pays for nine stores and gets no reuse.' :
      u ? 'Checking the whole document triggers '+u+' extra refresh'+(u===1?'':'es')+', costing '+amount(totals[3]-totals[2])+' beyond entry checks.' :
      !q ? 'The saved copy stays current for every repeat. A version poll costs '+amount(v)+' each time.' :
      'Entry checks cost '+amount(v*h)+' and avoid '+amount(q*k)+' in rejected edits.'
    $('finding').textContent = 'Lowest cost for all nine edits · '+join(best)+' at '+amount(min)+'. '+reason
    const viable = []
    for (let x=0;x<=h;x++) if (v*h<k*x && (p-v)*h>m+(p+2)*x) viable.push(x)
    $('threshold').textContent = 'There are '+h+' reuse opportunities and '+q+' relevant changes. Checking every candidate costs '+amount(v*h)+'. A rejected edit costs '+amount(k)+', and refreshing a stale copy adds '+amount(p+2)+' for clearing, reading and storing.'
    $('trade').textContent = !h ? 'Without a repeated entry, each store adds a call that cannot be recovered.' :
      !viable.length ? 'At these prices and this level of reuse, no number of relevant changes makes entry checks strictly cheaper than both fresh reads and unchecked reuse.' :
      'With these prices and the same number of new entries, an entry check beats both fresh reads and unchecked reuse only when '+
      (viable.length===1 ? 'exactly '+viable[0] : 'between '+viable[0]+' and '+viable.at(-1))+' of the '+h+' repeats '+(viable.length===1 && viable[0]===1?'has':'have')+' a modified entry.'
  }
  init()
})()
