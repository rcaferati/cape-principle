import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { buildCatalogue } from './catalogue.mjs'
import { visibleText } from './navigation.mjs'
import { checkSkill, renderSkill } from './skill.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const dir = 'skills/cape'
const catalogue = buildCatalogue(root, { reference: true })
const text = readFileSync(join(root, dir, 'SKILL.md'), 'utf8')
const files = renderSkill(text, catalogue)

function temporary(t) {
  const folder = mkdtempSync(join(tmpdir(), 'CAPE skill '))
  t.after(() => rmSync(folder, { force: true, recursive: true }))
  return folder
}

test('clean builds match the installed folder and refuse to replace it', t => {
  for (let i = 0; i < 2; i++) {
    const base = temporary(t)
    mkdirSync(join(base, 'skills'))
    const build = () => spawnSync(process.execPath, [join(root, 'scripts/skill.mjs'), '--build', join(base, dir)],
      { cwd: base, encoding: 'utf8' })
    const first = build()
    assert.equal(first.status, 0, first.stderr)
    assert.equal(checkSkill(base, catalogue), files.size)
    for (const [name, body] of files) assert.equal(readFileSync(join(base, dir, name), 'utf8'), body)
    assert.match(build().stderr, /EEXIST/)
    assert.equal(checkSkill(base, catalogue), files.size)
  }
})

test('the entry routes to each approved recipe without loading its worked example', () => {
  assert.ok(text.includes(catalogue.contentId))
  for (const r of catalogue.recipes) {
    const name = 'references/recipe-' + r.slug + '.md'
    assert.ok(text.includes('[' + r.title + '](' + name + ') · ' + r.objective))
    assert.ok(!text.includes(r.content))
    const copy = files.get(name)
    const visible = visibleText(copy, { mask: true })
    assert.deepEqual([...visible.matchAll(/\]\(conclusions.md#conclusion-(\d+)\)/g)].map(m => m[1]), r.conclusions)
    for (const line of r.content.split('\n').filter(s => s && !s.includes(']('))) assert.ok(copy.includes(line))
  }
})

test('the README applications, recipe shortcuts and skill agree on all eight paths', () => {
  // The shortcuts are a curated subset. A contributor can add a recipe without
  // changing these paths or the order readers see in Using CAPE.
  const routes = [
    ['Diagnose a limitation', 'restore-creative-freedom', 'preserve-future-freedom', 'diagnose-agent-failure'],
    ['Improve a workflow', 'eliminate-unnecessary-work'],
    ['Adapt CAPE to your project', 'adapt-cape-to-a-project'],
    ['Compare two architectures', 'design-an-mcp-server'],
    ['Start a project', 'adapt-cape-to-a-project', 'architect-an-agent']
  ]
  const titles = new Map(catalogue.recipes.map(r => [r.slug, r.title]))
  function section(source, heading) {
    return visibleText(source).split('## ' + heading + '\n')[1].split('\n## ')[0]
  }
  const using = section(readFileSync(join(root, 'README.md'), 'utf8'), 'Using CAPE')
  assert.deepEqual([...using.matchAll(/<strong>([^<]+)<\/strong>/g)].map(m => m[1]), routes.map(r => r[0]))
  function shortcuts(source, pattern) {
    const block = section(source, 'Start from the application')
    return [...block.matchAll(/^- \*\*(.+?)\*\* · (.+)$/gm)].map(([, label, body]) =>
      [label, ...[...body.matchAll(pattern)].map(m => m.slice(1))])
  }
  const index = readFileSync(join(root, 'recipes/README.md'), 'utf8')
  const links = source => shortcuts(source, /(?<![!\\])\[([^\]]+)\]\(([a-z0-9-]+)\/RECIPE\.md\)/g)
  const expected = routes.map(([label, ...ids]) => [label, ...ids.map(id => [titles.get(id), id])])
  assert.deepEqual(links(index), expected)
  assert.deepEqual(shortcuts(text, /\*([^*]+)\*/g),
    routes.map(([label, ...ids]) => [label, ...ids.map(id => [titles.get(id)])]))
  // Both destinations exist, so an ordinary broken-link check misses this.
  assert.notDeepEqual(links(index.replace('](restore-creative-freedom/RECIPE.md)',
    '](preserve-future-freedom/RECIPE.md)')), expected)
})

test('the design check isolates approval and verifies both publication and notification', () => {
  const advice = files.get('SKILL.md').split('\n').find(line => line.startsWith('- **Design or compare.**'))
  assert.ok(advice?.includes('When a design requires approval, test validation and authorization independently in an authorized simulation. Try a valid but unapproved proposal and verify that neither the intended change nor any unauthorized secondary effect occurs.'))

  // Exercise the proposed test on a paper service. No agent or real delivery is involved.
  // Changing one condition at a time exposes a service that checks only the other.
  const trials = [
    { valid: true, approved: true, expected: 1 },
    { valid: true, approved: false, expected: 0 },
    { valid: false, approved: true, expected: 0 }
  ]
  function failures(release) {
    return trials.flatMap(({ valid, approved, expected }, index) => {
      const board = [], mail = []
      release(valid, approved, () => board.push(index), () => mail.push(index))
      return board.length === expected && mail.length === expected ? [] : [index]
    })
  }
  function simulate(publishIf, notifyIf) {
    return (valid, approved, publish, notify) => {
      if (publishIf(valid, approved)) publish()
      if (notifyIf(valid, approved)) notify()
      return valid && approved ? 'accepted' : 'denied'
    }
  }
  const both = (valid, approved) => valid && approved
  const checkedOnly = valid => valid
  const approvedOnly = (_, approved) => approved
  assert.deepEqual(failures(simulate(both, both)), [])
  assert.deepEqual(failures(simulate(checkedOnly, both)), [1])
  assert.deepEqual(failures(simulate(both, checkedOnly)), [1])
  assert.deepEqual(failures(simulate(approvedOnly, both)), [2])
  assert.deepEqual(failures(simulate(both, approvedOnly)), [2])
})

test('standalone selections carry approved formulations, qualifications and limits', () => {
  const copy = files.get('references/conclusions.md')
  for (const c of catalogue.conclusions) {
    const section = copy.split('id="conclusion-' + c.id + '"')[1].split('<a id=')[0]
    for (const value of [c.title, c.formulation, c.annotation, c.question, c.answer, c.type, c.qualification, c.source, c.evidence])
      if (value) assert.ok(section.includes(value), value)
    assert.ok(section.includes(c.limits.split('[')[0]))
  }
  checkTerms(files)
})

function checkTerms(readings) {
  for (const [path, content] of readings) {
    assert.ok(content.includes(catalogue.notices.credit))
    const zero = path === 'references/guide.md' || /^references\/example-.*\.json\.md$/.test(path)
    const terms = path === 'SKILL.md' ? content : content.slice(content.lastIndexOf('\n---\n'))
    assert.ok(terms.includes(zero ? 'publicdomain/zero/1.0/' : 'licenses/by/4.0/'), path)
    assert.doesNotMatch(content, /(?:\/Users\/|\/private\/|file:\/\/|private-cape)/)
    assert.doesNotMatch(visibleText(content, { mask: true }), /\.\.\//)
  }
}

test('reject metadata drift, a changed foundation, missing route and broken links', () => {
  for (const [before, after] of [['name: cape', 'name: Cape'], ['description: ', 'description: >'],
    ['Maximize expressive freedom.', 'Limit choices.'], ['## Apply the advice', '## Advice'],
    ['references/guide.md', 'https://example.com'], ['references/guide.md', 'references/guide.md#missing'],
    ['references/guide.md', '../AGENTS.md']]) {
    assert.throws(() => renderSkill(text.replace(before, after), catalogue), /CAPE skill/)
  }
  // A missing route requires removing every direct link, including the application shortcuts.
  for (const page of ['guide', 'conclusions']) {
    const missing = text.replaceAll('references/' + page + '.md', 'references/decisions.md')
    assert.throws(() => renderSkill(missing, catalogue), /missing route/)
  }
})

test('detect drift, stale selection, missing chapter, executable, symlink and extra file', t => {
  const base = temporary(t)
  cpSync(join(root, dir), join(base, dir), { recursive: true })
  const check = () => checkSkill(base, catalogue)
  const file = join(base, dir, 'references/conclusions.md')
  const original = readFileSync(file)
  const changed = structuredClone(catalogue)
  changed.conclusions[0].limits += ' Test change.'
  assert.throws(() => checkSkill(base, changed), /stale/)
  writeFileSync(file, original.toString().replace(catalogue.conclusions[0].annotation, ''))
  assert.throws(check, /stale/)
  chmodSync(file, 0o755)
  assert.throws(check, /plain text/)
  rmSync(file)
  assert.throws(check, /missing/)
  symlinkSync(join(root, dir, 'references/conclusions.md'), file)
  assert.throws(check, /plain text/)
  rmSync(file)
  writeFileSync(file, original)
  assert.equal(check(), files.size)
  writeFileSync(join(base, dir, 'extra.md'), '')
  assert.throws(check, /unexpected file/)
})

test('catalogue additions route without hand edits and carry practice data as text', () => {
  const next = structuredClone(catalogue)
  const source = 'recipes/extra-case/'
  const data = '{"reference":9007199254740993,"note":"[sample](../missing.md)"}'
  next.recipes.push({ slug: 'extra-case', title: 'Extra case', objective: 'Test another boundary.',
    source: source + 'RECIPE.md', content: '# Extra case\n\n[Data](examples/input.json)',
    license: 'CC-BY-4.0', data: [{ source: source + 'examples/input.json', license: 'CC0-1.0', content: data }] })
  const result = renderSkill(text, next)
  checkTerms(result)
  assert.match(result.get('SKILL.md'), /\[Extra case\]\(references\/recipe-extra-case.md\)/)
  const md = result.get('references/recipe-extra-case.md')
  const example = result.get('references/' + md.match(/\[Data\]\((.+?)\)/)[1])
  assert.ok(example.includes(data) && example.includes('publicdomain/zero/1.0/'))
  assert.equal(renderSkill(result.get('SKILL.md'), catalogue).get('SKILL.md'), text)
})

test('keep heading links in whole readings and require a route from the owning recipe', () => {
  const next = structuredClone(catalogue)
  const recipe = next.recipes.find(r => r.slug === 'restore-creative-freedom')
  const path = 'example-restore-creative-freedom-case.md.md'
  const link = '[Sketch](examples/case.md#scope)'
  recipe.data.push({ source: 'recipes/restore-creative-freedom/examples/case.md', license: 'CC-BY-4.0',
    content: '# Case\n\n## Scope\n\n[Scope](#scope) · [Try it](../RECIPE.md#try-it-by-hand)' })
  recipe.content += '\n' + link + '\n'
  const result = renderSkill(text, next)
  assert.ok(result.get('references/recipe-restore-creative-freedom.md').includes('[Sketch](' + path + '#scope)'))
  assert.ok(result.get('references/' + path).includes('[Scope](' + path + '#scope)'))
  assert.ok(result.get('references/' + path).includes('[Try it](recipe-restore-creative-freedom.md#try-it-by-hand)'))
  recipe.content = recipe.content.replace(link, 'Sketch')
  assert.throws(() => renderSkill(text, next), /missing route to references\/example-/)
})

test('practice Markdown preserves literal links while adapting the real links beside them', () => {
  const next = structuredClone(catalogue)
  const lines = [
    '# Order examples', '', '```md', 'Order message: [receipt](#order-examples)', '```', '',
    '~~~~', '~~~', '[sample](../missing.md)', '~~~~', '', '    [sample](../missing.md)', '',
    'Test ``a`b [sample](../missing.md)`` or `[sample](../missing.md)`.'
  ].join('\n')
  const source = 'recipes/extra-case/'
  next.recipes.push({ slug: 'extra-case', title: 'Extra case', objective: 'Read the examples.',
    source: source + 'RECIPE.md', content: '# Extra case\n\n[Cards](examples/cards.md)',
    license: 'CC-BY-4.0', data: [{ source: source + 'examples/cards.md', license: 'CC-BY-4.0',
      content: lines + ' [Guide](../../../AGENTS.md)\n' }] })
  const result = renderSkill(text, next)
  checkTerms(result)
  const path = 'references/example-extra-case-cards.md.md'
  assert.ok(result.get('references/recipe-extra-case.md').includes('[Cards](' + path.split('/')[1] + ')'))
  assert.equal(result.get(path).split('\n\n---\n')[0], lines + ' [Guide](guide.md)')
})
