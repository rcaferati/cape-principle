// Static checks for the portable tree. Never load or execute a study here.
import { verifyEvidence } from './evidence.mjs'
import { readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkFamilyTable, labels, links, pointsTo, visibleText } from './navigation.mjs'
import { byPath, records } from './collection.mjs'
import { contributions, checkFolder, familyFolders } from './contribution.mjs'
import { inventory } from './inventory.mjs'
import { buildCatalogue } from './catalogue.mjs'
import { checkSkill } from './skill.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const release = process.argv[2] === '--release'
if (process.argv.length > (release ? 3 : 2)) throw new Error('Usage: node scripts/check.mjs [--release]')
const { files, errors } = inventory(root, release)
const anchors = new Map()
let references = 0

function ids(file) {
  if (!anchors.has(file)) {
    const content = readFileSync(file, 'utf8')
    const names = new Set([...content.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]))
    for (const [, title] of content.matchAll(/^#+ (.+)$/gm)) {
      names.add(title.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-'))
    }
    anchors.set(file, names)
  }
  return anchors.get(file)
}

function checkLink(file, raw) {
  if (/^(https?:|mailto:|data:)/i.test(raw)) return
  references++
  const [path, anchor] = raw.split('#')
  let target = path ? resolve(dirname(file), decodeURIComponent(path.split('?')[0])) : file
  if (!files.has(target) && files.has(join(target, 'README.md'))) target = join(target, 'README.md')
  if (!files.has(target) || (anchor && !ids(target).has(decodeURIComponent(anchor))))
    errors.push(relative(root, file) + ' → ' + raw)
}

if (errors.length) throw Error(errors.join('\n'))
const { pinned, seals, substitutions } = verifyEvidence(root, files)
const folders = contributions()
const read = p => readFileSync(join(root,p),'utf8')
const studies = folders.filter(p => p.startsWith('experiments/') && p !== 'experiments/_template')
  .map(path => byPath.get(path) ?? { path })
const guides = new Map()
function guideFor(parent) {
  if (!guides.has(parent)) {
    const source = read(parent+'/README.md')
    const text = visibleText(source)
    guides.set(parent, { source, text, links: links(text, parent) })
  }
  return guides.get(parent)
}
function hasLink(parent, to) {
  return guideFor(parent).links.some(link => pointsTo(link, to))
}
if (folders.length !== new Set(folders.map(s=>s.toLowerCase())).size) errors.push('Case collision in collection paths')
for (const p of ['demonstrations/_template','experiments/_template', ...byPath.keys()])
  if (!folders.includes(p)) errors.push('Missing entry ' + p)
for (const family of familyFolders()) {
  if (!folders.some(p => p.startsWith(family+'/'))) errors.push('Empty family ' + family)
  if (!hasLink('experiments',family)) errors.push('Unlisted family ' + family)
  errors.push(...checkFamilyTable(family, guideFor(family).text, studies))
}
for (const p of folders) {
  checkFolder(p)
  const parent = dirname(p)
  if (!hasLink(parent,p)) errors.push('Missing index entry for '+p)
  if (!p.endsWith('/_template') && !hasLink(p,parent)) errors.push('Missing return link from '+p)
  const entry = byPath.get(p)
  if (!entry) continue
  const guide = guideFor(p)
  if (!entry.views) {
    const citations = guideFor('experiments').links.filter(link => link.label === entry.id)
    if (!citations.length || citations.some(link => !pointsTo(link, p)))
      errors.push('Missing or incorrect series entry for '+p)
    const title = guide.text.split('\n',1)[0]
    if (!(title === '# '+entry.id || title.startsWith('# '+entry.id+' · ')) ||
        !guide.text.includes('## '+labels[entry.scope]+'\n')) errors.push('Wrong citation or scope for '+p)
    if (entry.scope === 'Report' && guide.source.includes('contribution.mjs test')) errors.push('Report claims a replay '+p)
  } else {
    for (const file of entry.views)
      if (!hasLink('demonstrations',p+'/'+file)) errors.push('Unlisted view '+p+'/'+file)
  }
  for (const n of entry.citedBy)
    if (!guide.links.some(link => link.target.startsWith('research/conclusions/'+n+'-'))) errors.push(p+' missing conclusion '+n)
}
for (const file of files) {
  if (!/\.(md|html|css)$/i.test(file)) continue
  // Practice data can illustrate Markdown syntax without creating a link.
  // Keep the original, exhaustive inventory check for the research corpus.
  const raw = readFileSync(file, 'utf8')
  const local = relative(root, file).split(sep).join('/')
  const text = /^(recipes|skills\/cape)\//.test(local) ? visibleText(raw, { mask: true }) : raw
  if (file.endsWith('.md')) {
    for (const [, raw] of text.matchAll(/\]\(([^)\n]+)\)/g)) checkLink(file, raw)
  }
  const links = file.endsWith('.css') ? /url\(["']?([^)'"\n]+)["']?\)/g :
    /(?:src|href)=["']([^"']+)["']/g
  for (const [, raw] of text.matchAll(links)) checkLink(file, raw)
}
if (errors.length) throw Error(errors.join('\n'))
const catalogue = buildCatalogue(root, { reference: true })
const { recipes } = catalogue
const skillFiles = checkSkill(root, catalogue)
console.log(files.size, 'files,', records.filter(r=>!r.views).length, 'investigations,',
  records.filter(r=>r.views).length, 'demonstrations,', folders.length-records.length-2,'new experiments or demonstrations, 2 starters for those collections,',
  references, 'links,', pinned, 'published evidence files,', seals, 'manifest entries,', substitutions, 'adapted entries,', recipes.length, 'recipes,', skillFiles, 'skill files')
