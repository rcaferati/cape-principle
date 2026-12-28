// The reviewed checker anchors both inventories. The first describes historical
// bytes. Only the second can authorize a replacement or an omission.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inventory } from './inventory.mjs'
import { byPath } from './collection.mjs'

const original = 'scripts/evidence.sha256'
const changes = 'scripts/adaptations.json'
const archiveHash = '017918d5b656cc52f655de8593beef23495086bdb99c666fa78557ae77bb45b4'
const publicHash = '4a71860ab62b39df72980c74b2e9508df101d7b8b411a2fb16df6849045c1792'
const fail = message => { throw Error(message) }
const sha = data => createHash('sha256').update(data).digest('hex')
const entries = data => data.trimEnd().split(/\r?\n/).map(line => {
  const fields = /^([0-9a-f]{64})  (.+)$/.exec(line)
  if (!fields) fail('Malformed evidence entry')
  return fields.slice(1)
})

export function verifyEvidence(root, files) {
  const names = new Set([...files].map(file => relative(root,file).split(sep).join('/')))
  const read = name => readFileSync(join(root,name),'utf8')
  function check(name, hash) {
    if (!names.has(name) || !/^[a-f0-9]{64}$/.test(hash) || sha(readFileSync(join(root,name))) !== hash)
      fail('Changed or missing evidence: ' + name)
  }
  check(original, archiveHash)
  check(changes, publicHash)
  const { withheld, adapted, support } = JSON.parse(read(changes))
  const omitted = new Set(withheld)
  const published = new Map()
  const historical = new Map()
  for (const [hash, path] of entries(read(original))) {
    if (historical.has(path)) fail('Repeated path ' + path)
    historical.set(path, hash)
    if (omitted.has(path)) {
      if (names.has(path) || !path.endsWith('/source/README.md.frozen')) fail('Unexpected omission ' + path)
      continue
    }
    const change = Object.hasOwn(adapted,path) ? adapted[path] : null
    const name = change?.file ?? path
    const digest = change?.sha256 ?? hash
    if (published.has(name) || (name !== path && names.has(path))) fail('Conflicting evidence ' + path)
    check(name, digest)
    published.set(name, digest)
  }
  if (omitted.size !== withheld.length) fail('Duplicate omission')
  for (const path of [...withheld,...Object.keys(adapted)])
    if (!historical.has(path) || (omitted.has(path) && Object.hasOwn(adapted,path)))
      fail('Unaccounted adaptation ' + path)
  for (const [name, hash] of Object.entries(support)) check(name,hash)

  // Resolve each original member through its own path AND original digest.
  // A changed manifest, or a replacement for a different file, cannot authorize it.
  const relocations = JSON.parse(read('scripts/relocations.json'))
  const inputs = Object.create(null)
  let seals = 0, substitutions = 0
  function member(manifest, name, before, path) {
    const change = Object.hasOwn(adapted,path) ? adapted[path] : null
    const target = change?.file ?? path
    if (change && historical.get(path) !== before) fail('Historical identity mismatch ' + path)
    const expected = change?.sha256 ?? before
    if (published.has(target)) {
      if (published.get(target) !== expected) fail('Manifest mismatch ' + manifest + ' / ' + name)
    } else check(target,expected)
    if (change) {
      substitutions++
      const folder = posix.dirname(manifest)
      const table = inputs[folder] ??= Object.create(null)
      const versions = table[name] ??= Object.create(null)
      versions[before] = expected
    }
    seals++
  }
  for (const path of names) {
    const pkg = path.split('/').slice(0,path.startsWith('experiments/') ? 3 : 2).join('/')
    if ((byPath.has(pkg) && path !== pkg+'/README.md' || path.startsWith('docs/series/')) && !published.has(path))
      fail('Unregistered inherited evidence ' + path)
    if (path === original || !path.endsWith('.sha256')) continue
    const lookup = relocations[path] ?? {}
    for (const [hash, name] of entries(read(path))) {
      const target = Object.hasOwn(lookup,name) ? lookup[name] : posix.join(posix.dirname(path),name)
      member(path, name, hash, target)
    }
  }
  // The initial press used an earlier harness than the current one. Check that
  // entire archived inventory, including the files shared by the two versions.
  const press = 'demonstrations/printing-house/'
  const archive = press+'provenance/initial/'
  const ledger = archive+'evidence.sha256.frozen'
  for (const [hash, name] of entries(read(ledger))) {
    const prior = archive+name+'.frozen'
    member(ledger, name, hash, historical.has(prior) ? prior : press+name)
  }
  return { pinned: published.size, seals, substitutions, inputs }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = dirname(dirname(fileURLToPath(import.meta.url)))
  const {files, errors} = inventory(root,false)
  if (errors.length) fail(errors.join('\n'))
  const result = verifyEvidence(root,files)
  if (process.argv.length === 3 && process.argv[2] === '--inputs') {
    console.log(JSON.stringify(result.inputs))
  } else if (process.argv.length === 2) {
    console.log(result.pinned,'published evidence files,',result.seals,'manifest entries,',
      result.substitutions,'verified against public adaptations')
  } else fail('Usage: node scripts/evidence.mjs [--inputs]')
}
