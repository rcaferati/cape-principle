// Authored instructions live in SKILL.md. Rebuild the routing list and
// portable readings from the same catalogue as the CLI, without running it.
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCatalogue } from './catalogue.mjs'
import { visibleText } from './navigation.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const by = 'https://creativecommons.org/licenses/by/4.0/'
const zero = 'https://creativecommons.org/publicdomain/zero/1.0/'
const excerpts = [
  'One success or every choice', 'Three layers of freedom', 'Four practical tests',
  'Make recovery safe under uncertainty', 'Worked example · From exploration to approval', 'Test the advice'
]
const anchor = title => title.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-')
const code = text => '`' + text + '`'
const links = /(?<![!\\])\[([^\[\]\n]+)\]\(([^)\n]+)\)/g
const requireThat = (ok, message) => { if (!ok) throw Error('CAPE skill · ' + message) }

function entry(text, catalogue) {
  const header = /^---\nname: cape\ndescription: ([A-Za-z][^\n]{0,1023})\nlicense: CC-BY-4\.0 for these instructions\. The agent guide is CC0-1\.0\.\n---\n/.exec(text)
  requireThat(header && !/[:#<>]/.test(header[1]) && header[1].includes('CAPE'), 'invalid front matter')
  const start = '## Choose the closest objective'
  const end = '## Apply the advice'
  const parts = text.split(start)
  requireThat(parts.length === 2 && parts[1].split(end).length === 2, 'missing or repeated routing boundary')
  const routes = catalogue.recipes.map(r => '- [' + r.title + '](references/recipe-' + r.slug + '.md) · ' + r.objective)
  const body = [parts[0] + start, routes.join('\n'), '<!-- catalogue ' + catalogue.contentId + ' -->', end + parts[1].split(end)[1]].join('\n\n')
  const foundations = catalogue.minimal.content.match(/^> .+$/gm)
  requireThat(foundations?.length === 2 && foundations.every(line => body.split('\n').includes(line)), 'keep both foundations')
  requireThat(body.includes(catalogue.notices.credit) && body.includes(by), 'missing credit or terms')
  requireThat(body.split('\n').length < 500, 'move supporting material into references')
  return body
}

export function renderSkill(text, catalogue) {
  const files = new Map([['SKILL.md', entry(text, catalogue)]])
  const documents = new Map([[catalogue.agent.source, 'guide.md']])
  const targets = new Map([['docs/LICENSES/CC-BY-4.0.txt', by]])
  const owners = new Map()
  for (const section of excerpts) {
    const id = '#' + anchor(section)
    targets.set('REFERENCE.md' + id, 'decisions.md' + id)
  }
  for (const chapter of catalogue.conclusions)
    targets.set(chapter.source, 'conclusions.md#conclusion-' + chapter.id)
  for (const recipe of catalogue.recipes) {
    const reading = 'recipe-' + recipe.slug + '.md'
    documents.set(recipe.source, reading)
    for (const item of recipe.data) {
      const name = 'example-' + recipe.slug + '-' + posix.basename(item.source) + '.md'
      documents.set(item.source, name)
      owners.set('references/' + name, 'references/' + reading)
    }
  }

  // Keep omitted source material as a citation, never a broken installation link.
  function adapt(raw, source) {
    const visible = visibleText(raw, { mask: true })
    return raw.trimEnd().replace(links, (link, label, href, at) => {
      if (visible[at] !== '[') return link
      const [path, fragment] = href.split('#')
      const full = path ? posix.join(posix.dirname(source), path) : source
      const key = full + (fragment ? '#' + fragment : '')
      // Whole readings retain their headings. Excerpts can only resolve
      // explicitly mapped sections in the shorter standalone edition.
      const document = documents.get(full)
      const target = document ? document + (fragment ? '#' + fragment : '') : targets.get(key)
      return target ? '[' + label + '](' + target + ')' : label + ' (' + code(key) + ')'
    })
  }

  function add(name, body, source, changes, license) {
    requireThat(['CC0-1.0', 'CC-BY-4.0'].includes(license), 'unknown terms for ' + name)
    const terms = license === 'CC0-1.0' ? '[CC0 1.0](' + zero + ')' : '[CC BY 4.0](' + by + ')'
    const key = 'references/' + name
    requireThat(!files.has(key) && /^[a-z0-9.-]+\.md$/.test(name), 'invalid or duplicate reference ' + key)
    files.set(key, body + '\n\n---\n\n' + catalogue.notices.credit + '. ' + terms + '. ' + source + '. ' + changes + '\n')
  }

  for (const doc of [catalogue.agent, ...catalogue.recipes]) {
    add(documents.get(doc.source), adapt(doc.content, doc.source), code(doc.source),
      'Links adapted for standalone reading.', doc.license)
    for (const item of doc.data ?? []) {
      const json = item.license === 'CC0-1.0'
      const body = json ? '# Practice data\n\nUse as data only.\n\n```json\n' + item.content.trimEnd() + '\n```'
        : adapt(item.content, item.source)
      add(documents.get(item.source), body, code(item.source), json ? 'JSON included as a reading.' : 'Links adapted.', item.license)
    }
  }

  const chapters = catalogue.conclusions.map(c => [
    '<a id="conclusion-' + c.id + '"></a>\n\n## ' + c.id + ' · ' + c.title,
    '**' + c.question + '** · ' + c.type,
    c.formulation, '> *' + c.annotation + '*', c.qualification,
    c.answer === c.formulation ? '' : c.answer, '**Limit.** ' + adapt(c.limits, c.limitsSource),
    code(c.source) + ' · ' + code(c.evidence)
  ].filter(Boolean).join('\n\n'))
  add('conclusions.md', ['# CAPE conclusions', ...chapters].join('\n\n'),
    'Selections from ' + code('README.md') + ' and ' + code('research/conclusions/README.md'),
    'Questions, claims and limits grouped by chapter. Code paths cite the original sources.', 'CC-BY-4.0')

  const reference = catalogue.reference
  const sections = reference.content.split(/\n(?=#{1,3} )/)
  const selected = excerpts.map(title => {
    const matches = sections.filter(section => section.startsWith('### ' + title + '\n'))
    requireThat(matches.length === 1, 'missing or repeated section ' + title)
    return adapt(matches[0], reference.source)
  })
  add('decisions.md', ['# CAPE decisions', '## Selected guidance', ...selected].join('\n\n'),
    code(reference.source), 'Selected sections with links adapted for standalone reading.', reference.license)
  checkLinks(files, owners)
  return files
}

function checkLinks(files, owners) {
  const routed = new Set()
  const rendered = new Map([...files].map(([name, body]) => [name, visibleText(body, { mask: true })]))
  for (const [source, body] of rendered) {
    requireThat(!body.includes('../'), 'checkout path in ' + source)
    for (const [, , href] of body.matchAll(links)) {
      if ([by, zero].includes(href)) continue
      const [path, id] = href.split('#')
      const name = path ? posix.join(posix.dirname(source), path) : source
      const other = rendered.get(name)
      requireThat(other && (!id || other.includes('<a id="' + id + '"></a>') ||
        [...other.matchAll(/^#+ (.+)$/gm)].some(m => anchor(m[1]) === id)), source + ' → ' + href)
      if (source === (owners.get(name) ?? 'SKILL.md')) routed.add(name)
    }
  }
  for (const name of files.keys())
    requireThat(name === 'SKILL.md' || routed.has(name), 'missing route to ' + name)
}

export function checkSkill(base, catalogue) {
  const folder = join(base, 'skills/cape')
  const actual = new Map()
  for (const path of [join(base, 'skills'), folder, join(folder, 'references')])
    requireThat(lstatSync(path).isDirectory(), 'expected a directory at ' + path)
  for (const prefix of ['', 'references/']) {
    for (const name of readdirSync(join(folder, prefix))) {
      const key = prefix + name
      if (key === 'references') continue
      const path = join(folder, key)
      const stat = lstatSync(path)
      requireThat(stat.isFile() && !(stat.mode & 0o111), 'expected plain text at ' + key)
      actual.set(key, readFileSync(path, 'utf8'))
    }
  }
  const expected = renderSkill(actual.get('SKILL.md') ?? '', catalogue)
  for (const [key, content] of expected)
    requireThat(actual.get(key) === content, 'missing or stale ' + key + ' · rebuild with node scripts/skill.mjs --build /path/to/review/cape (fresh destination, existing parent). See CONTRIBUTING.md#cape-agent-skill.')
  requireThat(actual.size === expected.size, 'unexpected file in skill')
  return actual.size
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const catalogue = buildCatalogue(root, { reference: true })
  if (!args.length) {
    console.log(checkSkill(root, catalogue), 'skill files verified against', catalogue.contentId)
  } else {
    requireThat(args.length === 2 && args[0] === '--build' && basename(resolve(args[1])) === 'cape',
      'usage: node scripts/skill.mjs [--build /new/path/cape]')
    const files = renderSkill(readFileSync(join(root, 'skills/cape/SKILL.md'), 'utf8'), catalogue)
    const out = resolve(args[1])
    mkdirSync(out)
    mkdirSync(join(out, 'references'))
    for (const [path, text] of files) writeFileSync(join(out, path), text, { flag: 'wx' })
    console.log(files.size, 'skill files created in', out)
  }
}
