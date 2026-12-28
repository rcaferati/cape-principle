import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, mkdtempSync, mkdirSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { records, byId, byPath, root } from './collection.mjs'
import { checkFolder, contributions, testFolder } from './contribution.mjs'
import { checkFamilyTable, links, pointsTo, visibleText } from './navigation.mjs'

const read = file => readFileSync(join(root, file),'utf8')
test('one address per historical citation, with reports separate from runnable work', () => {
  assert.equal(records.length,97)
  assert.equal(byId.size,97)
  assert.equal(byPath.size,97)
  for (const [scope,n] of Object.entries({Full:49,Subset:38,Report:2,Demonstration:8}))
    assert.equal(records.filter(r => r.scope === scope).length,n)
  assert.equal(records.flatMap(r => r.views ?? []).length,23)
  assert.equal(records.flatMap(r => r.citedBy).length,77)
  const inherited = records.filter(r => !r.views)
  assert.equal(new Set(inherited.map(r => r.path.split('/')[1])).size,11)
  assert.equal(new Set(inherited.map(r => r.series)).size,8)
  for (const id of ['10F · Original','F11']) {
    const entry = byId.get(id)
    assert.equal(entry.scope,'Report')
    assert.throws(() => testFolder(entry.path), /No replay/)
  }
  assert.equal(byId.get('10F · Replication').scope,'Subset')
  assert.equal(byId.get('S06.4').scope,'Subset')
})
test('future freedom, missed transfer and the printing press have current routes', () => {
  const second = read('research/conclusions/02-future-freedom.md')
  for (const id of ['Two bits at handoff','Unknown Objectives'])
    assert.ok(second.includes(byId.get(id).path+'/README.md'))
  const survey = byId.get('11D').path
  assert.match(read(survey+'/README.md'),/−1\.13/)
  assert.match(read(survey+'/evidence/RESULTS.md'),/\]\(FORECAST\.md\)/)
  assert.match(read(survey+'/evidence/FORECAST.md'),/\]\(DESIGN\.md\)/)
  assert.match(read(survey+'/evidence/DESIGN.md'),/at least 1\.00 percentage point/)
  for (const dir of ['experiments','demonstrations']) {
    assert.ok(contributions().includes(dir+'/_template'))
    assert.ok(read(dir+'/README.md').includes('](_template/README.md)'))
  }
})
test('a nested contribution cannot escape or substitute a link for its folder', t => {
  const base = mkdtempSync(join(tmpdir(),'cape-family-'))
  t.after(() => rmSync(base,{recursive:true,force:true}))
  mkdirSync(join(base,'experiments'))
  symlinkSync(root,join(base,'experiments','example'),'dir')
  assert.throws(()=>checkFolder('experiments/example/scripts',base),/symlink/)
  for (const p of ['experiments/example','experiments/a/b/c','experiments/../a','experiments/a/_template','experiments/a//b','experiments/a/b//'])
    assert.throws(()=>checkFolder(p,base))
})

test('navigation requires a complete visible link with a label', () => {
  const parent = 'demonstrations'
  const md = '[A slower press](undo-cost/README.md)'
  const hasRoute = text => links(visibleText(text), parent).some(link => pointsTo(link, parent+'/undo-cost'))
  for (const valid of [md, '**'+md+'**', '[Example](./undo-cost/)', '<a href="undo-cost/README.md">Press</a>'])
    assert.ok(hasRoute(valid), valid)
  for (const hidden of [
    md.slice(0, -1), '[](undo-cost/README.md)', '!'+md, '\\'+md, '    '+md,
    '`'+md+'`', '``'+md+'``', '```md\n'+md+'\n```', '~~~\n'+md+'\n~~~',
    '<!-- '+md+' -->', '<!--\n'+md+'\n-->', '<a data-href="undo-cost/README.md">Press</a>'
  ]) assert.equal(hasRoute(hidden), false, hidden)
})

const family = 'experiments/information'
const pair = [byId.get('F01'), byId.get('F11')]
const header = '| Investigation | Question | Outcome | Evidence |'
const rule = '| --- | --- | --- | --- |'
const needle = '| [F01 · Needle](f01-needle/README.md) | Which titles? | Selected | Portable subset |'
const live = '| [F11 · Live](f11-live-needle/README.md) | Both? | Incomplete | Reported evidence |'
function issues(...lines) {
  return checkFamilyTable(family, visibleText(lines.join('\n')), pair)
}

test('each study table renders four complete columns', () => {
  assert.deepEqual(issues(header, rule, needle, live), [])
  for (const broken of [
    [header.replace(' Question |', ''), rule, needle, live],
    [header, '| --- | --- | --- |', needle, live],
    [header, rule+' --- |', needle, live],
    [header, rule, needle, live+' Extra |'],
    [header, rule, needle, live.replace(' Incomplete |', '')],
    [header, rule, needle, live.replace('Incomplete', ' ')],
    [header, rule, needle, '', live]
  ]) assert.ok(issues(...broken).length, broken.join('\n'))
})

test('one visible row binds each inherited citation to its own study and scope', () => {
  const extra = '| [Undo cost](undo-cost/README.md) | What changes? | More work | Replication |'
  assert.deepEqual(issues(header, rule, live, extra, needle), [])
  for (const invalid of [
    [needle], [needle, live, live], [needle, live.replace('F11', 'F01')],
    [needle, live.replace('Reported evidence', 'Full study')],
    [needle, live.replace('[F11', '![F11')],
    [needle.replace('f01-needle', 'f11-live-needle'), live.replace('f11-live-needle', 'f01-needle')]
  ]) assert.ok(issues(header, rule, ...invalid).length, invalid.join('\n'))
})

test('each discovered experiment needs one complete row in an existing or new family', () => {
  const link = '[Undo cost](undo-cost/README.md)'
  const row = '| ' + link + ' | What changes? | More work | Replication |'
  for (const parent of [family, 'experiments/printing']) {
    const path = parent + '/undo-cost'
    const entries = [...pair, { path }]
    const inherited = parent === family ? [needle, live] : []
    const check = (...lines) => checkFamilyTable(parent, visibleText(lines.join('\n')), entries)
    const table = (...lines) => check(header, rule, ...inherited, ...lines)
    assert.deepEqual(table(row), [])
    assert.deepEqual(table(row.replace(link, '[A different title](./undo-cost/)')), [])
    assert.match(check(link).join('\n'), /Missing four-column study table/)
    for (const missing of [[], ['', link], ['<!-- ' + row + ' -->'], [row.replace('undo-cost/', 'other/')]])
      assert.ok(table(...missing).includes('Missing row for ' + path + ' in ' + parent + '/README.md'))
    for (const cell of [link, 'What changes?', 'More work', 'Replication'])
      assert.match(table(row.replace(cell, ' ')).join('\n'), /Expected four nonempty cells/)
    const duplicate = row.replace(link, '[Another name](undo-cost/)')
    assert.match(table(row, duplicate).join('\n'), /Duplicate row for .*\/undo-cost at/)
  }
})

test('the eleven family guides cover all 89 inherited studies', () => {
  const studies = records.filter(r => !r.views)
  const families = new Set(studies.map(r => r.path.split('/').slice(0,2).join('/')))
  for (const path of families)
    assert.deepEqual(checkFamilyTable(path, visibleText(read(path+'/README.md')), studies), [])
})
