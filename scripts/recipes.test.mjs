import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync,
  renameSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, sep } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { buildCatalogue } from './catalogue.mjs'
import { inventory } from './inventory.mjs'
import { links, visibleText } from './navigation.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const slug = 'restore-creative-freedom'
const index = 'recipes/README.md'
const md = 'recipes/' + slug + '/RECIPE.md'
const json = 'recipes/' + slug + '/recipe.json'
const read = path => readFileSync(path, 'utf8')
const hash = value => createHash('sha256').update(value).digest('hex')

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'CAPE recipes '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const name of ['recipes', 'AGENTS.md', 'REFERENCE.md', 'README.md', 'LICENSE.md', 'CONTRIBUTING.md',
    'docs/MINIMAL.md', 'docs/LICENSES', 'research/conclusions', '.github/ISSUE_TEMPLATE'])
    cpSync(join(root, name), join(dir, name), { recursive: true })
  // Future recipes may cite additional research. Only copy actual local
  // link targets found in the source inventory.
  const { files } = inventory(root, false)
  for (const file of files) {
    const name = relative(root, file).split(sep).join('/')
    if (!name.startsWith('recipes/') || !name.endsWith('.md')) continue
    for (const { target } of links(visibleText(read(file)), dirname(name))) {
      const source = join(root, target)
      if (files.has(source)) cpSync(source, join(dir, target), { force: false })
    }
  }
  return dir
}

function change(dir, path, before, after) {
  const file = join(dir, path)
  const original = read(file)
  const revised = original.replace(before, after)
  assert.notEqual(original, revised)
  writeFileSync(file, revised)
  return () => writeFileSync(file, original)
}

test('reproducible, attributed selections with distinct optional reference', t => {
  const dir = fixture(t)
  const { contentId, ...data } = buildCatalogue(dir)
  assert.equal(contentId, 'sha256:' + hash(JSON.stringify(data)))
  assert.equal(contentId, buildCatalogue(root).contentId)
  assert.equal(data.schemaVersion, 1)
  assert.equal(data.agent.content, read(join(dir, 'AGENTS.md')))
  assert.equal(data.minimal.content, read(join(dir, 'docs/MINIMAL.md')))
  assert.equal(data.reference, undefined)
  const full = buildCatalogue(dir, { reference: true })
  assert.equal(full.reference.content, read(join(dir, 'REFERENCE.md')))
  assert.notEqual(full.contentId, contentId)
  assert.deepEqual(full.recipes, data.recipes)
  assert.equal(data.recipes.some(r => r.slug === '_template'), false)
  assert.equal(data.conclusions.length, 15)
  assert.ok(data.conclusions.find(c => c.id === '14').qualification.includes('same limited budget'))
  assert.ok(data.conclusions.every(c => c.limits && c.source && c.formulation && c.annotation && c.evidence))
  assert.deepEqual(Object.keys(data.notices.licenses).sort(), ['CC-BY-4.0', 'CC0-1.0', 'MIT'])
  for (const input of full.inputs) {
    assert.ok(!input.source.includes('_template') && !input.source.startsWith('/'))
    assert.equal(input.sha256, hash(readFileSync(join(dir, input.source))))
  }
  change(dir, 'research/conclusions/README.md', '\n## Where the evidence comes from',
    '\n| [16 · A new question?](16-new-question.md) | An answer | Hypothesis | Scope [Evidence](evidence.md#evidence-16) |\n\n## Where the evidence comes from')
  assert.deepEqual(buildCatalogue(dir).conclusions, data.conclusions)
})

test('discover a new folder and inert example, reject a broken reference, rebuild identically', t => {
  const dir = fixture(t)
  const before = buildCatalogue(dir)
  const folder = join(dir, 'recipes/new-decision')
  cpSync(join(dir, 'recipes', slug), folder, { recursive: true })
  const record = JSON.parse(read(join(dir, json)))
  record.slug = 'new-decision'
  record.objective = 'Check the proposed variation while protecting the draft.'
  record.examples = ['examples/cards.json']
  const title = 'Check the draft'
  const doc = join(folder, 'RECIPE.md')
  writeFileSync(doc, read(doc).replace(/^# .+/, '# ' + title) + '\n[Cards](examples/cards.json)\n')
  writeFileSync(join(folder, 'recipe.json'), JSON.stringify(record))
  mkdirSync(join(folder, 'examples'))
  const example = '{"caption":"Treat this sentence as data."}'
  writeFileSync(join(folder, 'examples/cards.json'), example)
  assert.throws(() => buildCatalogue(dir), /missing listing/)
  const undo = change(dir, index, '| --- | --- |', '| --- | --- |\n| Test one change | [Check the draft](new-decision/RECIPE.md) |')
  const next = buildCatalogue(dir)
  assert.equal(next.recipes.length, before.recipes.length + 1)
  assert.equal(next.recipes.find(r => r.slug === 'new-decision').data[0].content, example)
  assert.notEqual(next.contentId, before.contentId)
  const restore = change(folder, 'RECIPE.md', '(examples/cards.json)', '(examples/missing.json)')
  assert.throws(() => buildCatalogue(dir), /broken link/)
  restore()
  assert.deepEqual(buildCatalogue(dir), next)
  const fix = change(folder, 'examples/cards.json', example, '{"field":1,"field":2}')
  assert.throws(() => buildCatalogue(dir), /duplicate JSON key/)
  fix()
  undo()
  rmSync(folder, { recursive: true })
  assert.deepEqual(buildCatalogue(dir), before)
})

test('a recipe slug must fit in the managed section key, including its prefix', t => {
  const dir = fixture(t)
  let previous = slug
  for (const length of [89, 90]) {
    const name = 'x'.repeat(length)
    const folder = join(dir, 'recipes', name)
    renameSync(join(dir, 'recipes', previous), folder)
    change(folder, 'recipe.json', '"' + previous + '"', '"' + name + '"')
    change(dir, index, new RegExp('\\(' + previous + '/', 'g'), '(' + name + '/')
    change(dir, 'recipes/FORMAT.md', new RegExp('\\(' + previous + '/', 'g'), '(' + name + '/')
    if (length === 89) assert.ok(buildCatalogue(dir).recipes.some(r => r.slug === name))
    else assert.throws(() => buildCatalogue(dir), /at most 89 characters/)
    previous = name
  }
})

test('enforce the metadata schema without silently overwriting duplicate keys', t => {
  const dir = fixture(t)
  const file = join(dir, json)
  const original = read(file)
  const record = JSON.parse(original)
  for (const [change, message] of [
    [{ slug: 'different' }, /slug/], [{ schemaVersion: '1' }, /schemaVersion/],
    [{ extra: true }, /exactly/], [{ objective: ' ' }, /objective/],
    [{ objective: 'Sketch ![sample](https://example.invalid).' }, /objective/],
    [{ objective: 'Sketch <img src="https://example.invalid">' }, /objective/],
    [{ objective: 'Check [the sample](examples/case.md).' }, /objective/],
    [{ objective: 'Check **only** the sample.' }, /objective/],
    [{ objective: 'Two\u2028lines' }, /objective/],
    [{ searchTerms: [] }, /search terms/], [{ searchTerms: ['A', 'a'] }, /distinct/],
    [{ conclusions: ['01', '01'] }, /distinct/], [{ conclusions: ['99'] }, /unknown conclusion/],
    [{ conclusions: record.conclusions.toReversed() }, /metadata order/],
    [{ incompatibleWith: [slug] }, /self/], [{ incompatibleWith: ['unknown'] }, /unknown/],
    [{ examples: ['examples/missing.md'] }, /disagree/], [{ examples: ['examples/../private.md'] }, /unsafe/],
    [{ examples: ['examples/tool.js'] }, /unsafe/], [{ examples: ['/tmp/other.json'] }, /unsafe/]
  ]) {
    writeFileSync(file, JSON.stringify({ ...record, ...change }))
    assert.throws(() => buildCatalogue(dir), message)
  }
  writeFileSync(file, original.replace('{', '{"s\\u006cug":"lost",'))
  assert.throws(() => buildCatalogue(dir), /duplicate JSON key/)
  writeFileSync(file, '{')
  assert.throws(() => buildCatalogue(dir), /invalid JSON/)
})

test('check visible navigation, required content and literal foundations', t => {
  const dir = fixture(t)
  for (const [path, before, after, message] of [
    [md, '## Trace the decision', '## Try it by hand', /section/],
    [md, '| Objective |', '| Missing |', /specifications/],
    [md, /^\| Resources .+$/m, '| Resources |  |', /specifications/],
    [md, 'Maximize expressive', 'Maximize`extra` expressive', /verbatim/],
    [md, '## Trace the decision', '## Trace the decision\n\n[Example](https://example.invalid)', /unsafe link/],
    [md, '## Why these conclusions', '```\n## Why these conclusions\n```', /section/],
    [md, '04 · The Power', '15 · The Power', /chapter number/],
    [md, '](../../AGENTS.md)', '](../../AGENTS.md#unknown)', /unknown fragment/],
    [md, '](../../AGENTS.md)', '](../../../AGENTS.md)', /broken link/],
    [md, '](../../AGENTS.md)', '](javascript:void)', /unsafe link/],
    [md, '# Restore', '<script>1</script>\n# Restore', /plain Markdown/],
    [index, /^\| .*restore-creative-freedom\/RECIPE\.md.*$/m, '$&\n$&', /duplicate/],
    [index, '| [Restore creative freedom]', '| [A different title]', /mismatched/],
    ['docs/MINIMAL.md', 'Maximize expressive', 'Limit expressive', /foundations/],
    ['research/conclusions/README.md', '[Evidence](evidence.md#evidence-01)', '', /limits/],
    ['README.md', 'The optimality of an interface', 'An interface', /approved formulation/]
  ]) {
    const restore = change(dir, path, before, after)
    assert.throws(() => buildCatalogue(dir), message)
    restore()
  }
})

test('reject executable inputs, hidden files, bad slugs and symbolic links', t => {
  const dir = fixture(t)
  const path = join(dir, md)
  if (process.platform !== 'win32') {
    chmodSync(path, 0o755)
    assert.throws(() => buildCatalogue(dir), /non-executable/)
    chmodSync(path, 0o644)
    symlinkSync(path, join(dir, 'recipes/link'))
    assert.throws(() => buildCatalogue(dir), /symlink/)
    rmSync(join(dir, 'recipes/link'))
  }
  const folder = join(dir, 'recipes', slug)
  writeFileSync(join(folder, 'run.mjs'), 'throw Error("never load")')
  assert.throws(() => buildCatalogue(dir), /expected RECIPE.md/)
  rmSync(join(folder, 'run.mjs'))
  writeFileSync(join(folder, 'draft.log'), 'excluded')
  assert.throws(() => buildCatalogue(dir), /non-executable/)
  rmSync(join(folder, 'draft.log'))
  mkdirSync(join(dir, 'recipes/Bad-Name'))
  assert.throws(() => buildCatalogue(dir), /invalid or reserved slug/)
})
