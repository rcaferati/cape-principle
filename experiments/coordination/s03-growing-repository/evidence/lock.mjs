import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hash,read} from './toolchain.mjs'

// Local commitment at 2026-12-21T21:22:27.055Z, before first execution.
export const seal='2e7654172adb8d228add74a2e061e8394fd7197e7f868ad836140b30c2b1e1b4'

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
  console.log('Verified 13 published S03 inputs for historical seal', seal)
}
