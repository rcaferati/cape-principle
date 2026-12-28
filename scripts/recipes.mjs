// Static only. Recipe folders are data, including any contributed examples.
import { lstatSync, readdirSync } from 'node:fs'
import { join, posix } from 'node:path'
import { visibleText } from './navigation.mjs'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const fields = ['schemaVersion', 'slug', 'objective', 'searchTerms', 'conclusions', 'incompatibleWith', 'examples']
const headings = ['Give this to an agent', 'Set the test', 'Trace the decision', 'Try it by hand',
  'When to change course', 'Why these conclusions', 'CAPE foundations']
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const text = s => typeof s === 'string' && s.trim() === s && s.length > 0 && !/[\p{Cc}\p{Cf}]/u.test(s)
const unique = values => new Set(values.map(s => s.normalize('NFC').toLowerCase())).size === values.length

function requireThat(ok, path, message) {
  if (!ok) throw Error(path + ': ' + message)
}

function json(raw, path) {
  // JSON.parse silently keeps the last duplicate field. Count lexical keys
  // before parsing and compare with the surviving keys, including escaped names.
  let keys = 0
  for (const token of raw.matchAll(/"(?:[^"\\]|\\.)*"(\s*:)?/g)) if (token[1]) keys++
  let result
  try {
    result = JSON.parse(raw, (_, value) => {
      if (value && typeof value === 'object' && !Array.isArray(value)) keys -= Object.keys(value).length
      return value
    })
  } catch {
    throw Error(path + ': invalid JSON')
  }
  requireThat(keys === 0, path, 'duplicate JSON key')
  return result
}

function validateMetadata(raw, slug, chapters) {
  const path = 'recipes/' + slug + '/recipe.json'
  const data = json(raw, path)
  const check = (ok, why) => requireThat(ok, path, why)
  check(data && equal(Object.keys(data).sort(), [...fields].sort()), 'expected exactly ' + fields.join(', '))
  check(data.schemaVersion === 1, 'expected schemaVersion 1')
  if (slug === '_template') {
    check(data.slug === '' && data.objective === '' &&
      fields.slice(3).every(key => equal(data[key], [])), 'keep starter metadata empty')
    return data
  }
  check(data.slug === slug, 'slug must match its folder')
  // This sentence appears directly in the skill menu, outside the Markdown
  // checks on the recipe body. Keep links and formatting in the body.
  check(text(data.objective) && !/[<>\[\]*\\\x60\p{Zl}\p{Zp}]|~~|(?:^|\s)_\S.*_|https?:\/\/|www\./iu.test(data.objective),
    'write a one-line objective in plain text')
  for (const key of fields.slice(3)) {
    const values = data[key]
    check(Array.isArray(values) && values.every(text) && unique(values), key + ' must contain distinct nonempty strings')
  }
  check(data.searchTerms.length > 0, 'include search terms')
  check(data.conclusions.length > 0 && data.conclusions.every(id => chapters.has(id)), 'missing or unknown conclusion')
  for (const name of data.examples)
    check(/^examples\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:md|json)$/.test(name), 'unsafe example path ' + name)
  return data
}

// Use simple, visible, local Markdown links in recipes. Code and comments
// cannot serve as headings, chapter citations or index entries.
function markdown(path, raw, files, read) {
  const check = (ok, why) => requireThat(ok, path, why)
  const body = visibleText(raw)
  check(!/^#!|<\/?[a-z!][^>]*>|!\[|^\s*\[[^\]]+\]:/im.test(body),
    'use plain Markdown and inline local links, without HTML, images or link definitions')
  const refs = []
  const link = /(?<![!\\])\[([^\[\]\n]+)\]\(([^()\s]+)\)/g
  for (const match of body.matchAll(link)) {
    const [, label, href] = match
    check(label.trim() && /^[\w./-]*(?:#[\w-]+)?$/.test(href) && !href.startsWith('/'), 'unsafe link ' + href)
    const [dest, anchor] = href.split('#')
    const target = dest ? posix.join(posix.dirname(path), dest) : path
    check(!target.startsWith('../') && files.has(target), 'broken link ' + href)
    if (anchor) {
      check(target.endsWith('.md'), 'expected Markdown for fragment ' + href)
      const source = read(target)
      const ids = [...source.matchAll(/^#+ (.+)$/gm)].map(m =>
        m[1].trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-'))
      check(ids.includes(anchor) || source.includes('id="' + anchor + '"'), 'unknown fragment ' + href)
    }
    refs.push({ label, target, at: match.index })
  }
  check(!body.replace(link, '').includes(']('), 'malformed inline link')
  return { body, refs, raw }
}

function checkDocument(path, document, meta, chapters, foundations, starter) {
  const { body, refs, raw } = document
  const check = (ok, why) => requireThat(ok, path, why)
  const title = /^# (.+)\n/.exec(body)?.[1]
  check(text(title) && raw.startsWith('# ' + title + '\n') && body.match(/^# /gm)?.length === 1, 'expected one plain title')
  const marks = [...body.matchAll(/^## (.+)$/gm)]
  check(equal(marks.map(m => m[1]), headings), 'missing, duplicated or out-of-order recipe section')
  const sections = marks.map((m, i) => body.slice(m.index + m[0].length, marks[i + 1]?.index).trim())
  check(sections.every(Boolean) && /^> \S/.test(sections[0]), 'fill every section and quote the agent request')
  const table = sections[1].split('\n').filter(line => line.startsWith('|'))
  const names = ['Objective', 'Environment', 'Resources', 'Agent']
  check(table.length === 6 && sections[1].includes(table.join('\n')) &&
    /^\| Specification \| [^|]*\S \|$/.test(table[0]) && /^\| ---+ \| ---+ \|$/.test(table[1]) &&
    names.every((name, i) => table[i + 2].startsWith('| ' + name + ' | ') &&
      /^\| [^|]+ \| [^|]*\S \|$/.test(table[i + 2])), 'keep the four specifications in a complete table')
  check(sections[6].startsWith(foundations + '\n') &&
    raw.includes('## CAPE foundations\n\n' + foundations + '\n'), 'preserve the two foundations verbatim')
  const targets = new Set(refs.map(r => r.target))
  check(targets.has('AGENTS.md') && targets.has('research/conclusions/evidence.md'), 'link the guide and evidence')
  if (starter) {
    check(title !== starter.title && sections.slice(0, 6).every((s, i) => s !== starter.sections[i]),
      'replace the starter instructions')
    const citations = refs.filter(r => r.at > marks[5].index && r.at < marks[6].index &&
      /^research\/conclusions\/\d\d-/.test(r.target))
    check(equal(citations.map(r => r.target), meta.conclusions.map(id => chapters.get(id).source)),
      'link the selected chapters in metadata order under Why these conclusions')
    for (const { label, target } of citations) {
      const chapter = chapters.get(posix.basename(target).slice(0, 2))
      check(label === chapter.id + ' · ' + chapter.title, 'chapter number or title disagrees with ' + target)
    }
    for (const name of meta.examples)
      check(targets.has(posix.join(posix.dirname(path), name)), 'link example ' + name)
    check(targets.has('docs/LICENSES/CC-BY-4.0.txt') || targets.has('LICENSE.md'), 'link the terms for adapted writing')
  }
  return { title, sections }
}

function checkIndex(body, recipes) {
  const path = 'recipes/README.md'
  const remaining = new Map(recipes.map(r => [r.slug, r.title]))
  const lines = body.split('\n')
  const start = lines.indexOf('| I want to… | Start here |')
  requireThat(start >= 0 && lines[start + 1] === '| --- | --- |', path, 'missing objective table')
  for (let i = start + 2; lines[i]?.startsWith('|'); i++) {
    const row = /^\| ([^|]+) \| \[([^\]]+)\]\(([a-z0-9-]+)\/RECIPE\.md\) \|$/.exec(lines[i])
    requireThat(row && row[1].trim() && remaining.get(row[3]) === row[2], path,
      'invalid, duplicate or mismatched listing on line ' + (i + 1))
    remaining.delete(row[3])
  }
  requireThat(!remaining.size, path, 'missing listing for ' + [...remaining].join(', '))
}

export function collectRecipes(root, files, read, chapters, foundations) {
  // Inspect actual entries even where the general inventory skips local caches.
  function entries(path, directories) {
    const result = readdirSync(join(root, path)).sort()
    for (const name of result) {
      const file = path + '/' + name
      const stat = lstatSync(join(root, file))
      if (directories(name)) requireThat(stat.isDirectory(), file, 'expected a real directory')
      else requireThat(stat.isFile() && !(stat.mode & 0o111) && files.has(file), file, 'expected a non-executable local file')
    }
    return result
  }
  requireThat(lstatSync(join(root, 'recipes')).isDirectory(), 'recipes', 'expected a real directory')
  const parents = ['README.md', 'FORMAT.md']
  const names = entries('recipes', name => !parents.includes(name))
  const folders = names.filter(name => !parents.includes(name) && name !== '_template')
  requireThat(folders.length && names.includes('_template'), 'recipes', 'expected starter and recipes')
  const index = markdown('recipes/README.md', read('recipes/README.md'), files, read)
  markdown('recipes/FORMAT.md', read('recipes/FORMAT.md'), files, read)
  let starter
  const recipes = []
  for (const slug of ['_template', ...folders]) {
    const folder = 'recipes/' + slug
    requireThat(slug === '_template' || (slugPattern.test(slug) && slug !== 'coverage'), folder, 'invalid or reserved slug')
    // The CLI's 96-character managed key includes the seven characters in "recipe:".
    requireThat(slug.length <= 89, folder, 'recipe slugs must be at most 89 characters')
    const parts = entries(folder, name => name === 'examples')
    const hasExamples = parts.includes('examples')
    requireThat(equal(parts.filter(n => n !== 'examples'), ['RECIPE.md', 'recipe.json']), folder, 'expected RECIPE.md and recipe.json only')
    const meta = validateMetadata(read(folder + '/recipe.json'), slug, chapters)
    const actual = hasExamples ? entries(folder + '/examples', () => false).map(n => 'examples/' + n) : []
    requireThat(equal(actual, [...meta.examples].sort()) && (!hasExamples || actual.length), folder, 'example files and manifest disagree')
    const source = folder + '/RECIPE.md'
    const content = read(source)
    const doc = checkDocument(source, markdown(source, content, files, read), meta, chapters, foundations, starter)
    if (slug === '_template') {
      starter = doc
      continue
    }
    for (const other of meta.incompatibleWith)
      requireThat(other !== slug && folders.includes(other), folder, 'unknown or self incompatibility ' + other)
    const data = meta.examples.map(name => {
      const path = folder + '/' + name
      const raw = read(path)
      if (path.endsWith('.json')) json(raw, path)
      else markdown(path, raw, files, read)
      return { source: path, content: raw, license: path.endsWith('.json') ? 'CC0-1.0' : 'CC-BY-4.0' }
    })
    recipes.push({ ...meta, title: doc.title, source, content, data, license: 'CC-BY-4.0' })
  }
  requireThat(unique(recipes.map(r => r.title)), 'recipes', 'duplicate title')
  checkIndex(index.body, recipes)
  return recipes
}
