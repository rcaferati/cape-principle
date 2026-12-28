import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hash,read} from './toolchain.mjs'

// Local commitment at 2026-12-21T20:54:07.165Z, before first execution.
export const seal='2478fef4b4ea92b418d5d7744f8cfb5551edb8b87d20210f424c710569b64454'

export function freeze(get = read) {
  const edition = JSON.parse(read('edition.json'))
  const manifest = get('freeze.sha256')
  assert.equal(hash(manifest), seal, 'Manifest changed')
  const entries = manifest.trimEnd().split('\n')
  assert.equal(entries.length, 12)
  for (const line of entries) {
    const [expected, file] = line.split('  ')
    assert.equal(hash(get(file)), edition[file]?.[expected] ?? expected, 'Changed input '+file)
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  freeze()
  console.log('Verified 12 published S01 inputs for historical seal', seal)
}
