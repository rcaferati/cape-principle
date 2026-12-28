import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hash,read} from './toolchain.mjs'

// Local commitment at 2026-12-21T20:55:05.312Z, before first execution.
export const seal='57530b0026ced9c5f6e87f6388399017e3b09c35f80f0ed33a846f1ba7216296'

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
  console.log('Verified 13 published S01 inputs for historical seal', seal)
}
