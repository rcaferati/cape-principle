import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hash,read} from './toolchain.mjs'

// Local commitment at 2026-12-21T21:08:11.042Z, before first execution.
export const seal='1928a4ec087325a9129abdec1adde7aa542d3c7d7c95865a057d11fc8252f230'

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
  console.log('Verified 12 published S02 inputs for historical seal', seal)
}
