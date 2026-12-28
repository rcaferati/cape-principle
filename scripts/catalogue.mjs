// Offline, deterministic input to CAPE tools. Emit one complete JSON document
// only after validation. Never run contributed text, hooks or example code.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inventory } from './inventory.mjs'
import { collectRecipes } from './recipes.mjs'

const digest = input => createHash('sha256').update(input).digest('hex')
const root = fileURLToPath(new URL('../', import.meta.url))
const folder = 'research/conclusions/'
const index = folder + 'README.md'
const writing = 'CC-BY-4.0'
const guide = 'CC0-1.0'

function selections(read) {
  const chapters = new Map()
  const overview = read('README.md')
  const evidence = read(folder + 'evidence.md')
  // New research can enter the question index before it is selected for
  // distribution. Only the fifteen reviewed selections belong to this edition.
  const rows = read(index).split('\n').filter(line => /^\| \[(?:0[1-9]|1[0-5]) · /.test(line))
  for (const row of rows) {
    const [question, answer, type, scope] = row.split(' | ')
    const match = /^\| \[(\d\d) · (.+?)\]\((\d\d-[a-z0-9-]+\.md)\)$/.exec(question)
    if (!match) throw Error('Invalid conclusion index row in ' + index)
    const [, id, prompt, file] = match
    const source = folder + file
    const chapter = read(source)
    const heading = chapter.split('\n', 1)[0].slice(2)
    const link = 'evidence.md#evidence-' + id
    const suffix = ' [Evidence](' + link + ') |'
    if (chapters.has(id) || !file.startsWith(id + '-') || !heading.startsWith(id + ' · ') ||
        !prompt.trim() || !answer?.trim() || !type?.trim() || !scope?.endsWith(suffix) || !scope.slice(0, -suffix.length).trim() ||
        !evidence.includes('id="evidence-' + id + '"') || !evidence.includes('### ' + heading + '\n'))
      throw Error('Check conclusion ID, title, limits and evidence for ' + id)

    // A chapter may offer several pairs. Select exactly the one featured in
    // the README, including the synthesis and any qualification beside it.
    const entry = id === '12' ? '## The operational synthesis\n' : '### ' + heading + '\n'
    const block = overview.split(entry)[1]?.split('</table>')[0] ?? ''
    const pairs = [...chapter.matchAll(/^> \*\*(.+)\*\*\n\n> \*([^*].+)\*$/gm)].filter(([, claim, note]) =>
      block.includes('\n' + (id === '12' ? '**' + claim + '**' : claim) + '\n\n> *' + note + '*'))
    if (pairs.length !== 1 || !block.includes('](' + source + ')'))
      throw Error('Expected one approved formulation and annotation for ' + source)
    const [, formulation, annotation] = pairs[0]
    const qualification = block.match(/^<sub>(.+)<\/sub>$/m)?.[1]
    if (id === '14' && !qualification) throw Error('Missing shared budget qualification for 14')
    chapters.set(id, {
      id, title: heading.slice(5), question: prompt, answer, type,
      formulation, annotation, qualification,
      limits: scope.slice(0, -suffix.length), limitsSource: index,
      source, evidence: folder + link, license: writing
    })
  }
  for (let n = 1; n <= 15; n++)
    if (!chapters.has(String(n).padStart(2, '0'))) throw Error('Missing conclusion ' + n)
  return chapters
}

export function buildCatalogue(base = root, { reference = false } = {}) {
  const inventoryResult = inventory(base, false)
  if (inventoryResult.errors.length) throw Error(inventoryResult.errors.join('\n'))
  const files = new Set([...inventoryResult.files].map(f => relative(base, f).split(sep).join('/')))
  const inputs = new Map()
  function read(path) {
    if (!files.has(path)) throw Error('Missing catalogue source ' + path)
    if (!inputs.has(path)) {
      const bytes = readFileSync(join(base, path))
      const content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
      if (content.includes('\0')) throw Error('Expected text in ' + path)
      inputs.set(path, content)
    }
    return inputs.get(path)
  }
  const document = (source, license) => ({ source, license, content: read(source) })
  const agent = document('AGENTS.md', guide)
  const minimal = document('docs/MINIMAL.md', guide)
  const foundations = minimal.content.match(/^\*\*The Effective Intelligence Hypothesis\*\*\n\n> (.+)\n\n\*\*The CAPE Principle\*\*\n\n> (.+)$/m)
  if (!foundations || !foundations.slice(1).every(line => agent.content.includes('> **' + line + '**\n') &&
      read('README.md').includes('> **' + line + '**\n')))
    throw Error('Preserve both foundations in the guide, short brief and README')

  const chapters = selections(read)
  const recipes = collectRecipes(base, files, read, chapters, foundations[0])
  const payload = {
    schemaVersion: 1,
    agent, minimal, recipes, conclusions: [...chapters.values()],
    ...(reference ? { reference: document('REFERENCE.md', writing) } : {}),
    notices: {
      credit: 'The CAPE Principle for Agentic Systems · Rafael Caferati and CAPE contributors (2026)',
      changes: 'The short brief adapts the agent guide. Conclusion selections pair published wording with limits from the question index. The recipes identify their adaptations.',
      metadata: 'MIT',
      terms: document('LICENSE.md', writing),
      licenses: Object.fromEntries([guide, writing, 'MIT'].map(key => [key, read('docs/LICENSES/' + key + '.txt')]))
    }
  }
  // Input fingerprints name only the selected sources. The starter, authoring
  // instructions and link checks do not contribute material to this package.
  const selected = new Set([agent.source, minimal.source, 'README.md', index, folder + 'evidence.md',
    ...payload.conclusions.map(c => c.source),
    ...recipes.flatMap(r => [r.source, 'recipes/' + r.slug + '/recipe.json', ...r.data.map(d => d.source)]),
    ...(reference ? ['REFERENCE.md'] : []), 'LICENSE.md',
    ...Object.keys(payload.notices.licenses).map(key => 'docs/LICENSES/' + key + '.txt')])
  payload.inputs = [...selected].sort().map(source => ({ source, sha256: digest(read(source)) }))
  return { contentId: 'sha256:' + digest(JSON.stringify(payload)), ...payload }
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 1 || args[0] !== '--reference'))
    throw Error('Usage: node scripts/catalogue.mjs [--reference]')
  process.stdout.write(JSON.stringify(buildCatalogue(root, { reference: args.length === 1 })) + '\n')
}
