import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hash,read} from './toolchain.mjs'

// Local commitment at 2026-12-21T22:00:19.325Z, before first execution.
export const seal='5db60dd3053a1df6a3c0edda2c051eb0328ab288db43482e00c63db37eee84ee'

export function freeze(get = read) {
  const edition = JSON.parse(read('edition.json'))
  const manifest = get('freeze.sha256')
  assert.equal(hash(manifest), seal, 'Manifest changed')
  const entries = manifest.trimEnd().split('\n')
  assert.equal(entries.length, 13)
  for (const line of entries) {
    const [expected, file] = line.split('  ')
    assert.equal(hash(get(file)), edition[file]?.[expected] ?? expected, 'Changed input '+file)
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  freeze()
  console.log('Verified 13 published S05 inputs for historical seal', seal)
}
