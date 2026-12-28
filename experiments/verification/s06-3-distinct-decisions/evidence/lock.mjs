import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hash,read} from './toolchain.mjs'

// Local commitment at 2026-12-21T23:40:27.937Z, before first execution.
export const seal='ba064c2992c9018ee4333b761b1d7a3fcf27e3edf88e59ad7ce2492ec4eac1e6'

export function freeze(get = read) {
  const edition = JSON.parse(read('edition.json'))
  assert.equal(hash(get('forecast.sha256')),'5d85d9abbd401ce796f94e7068f9ab113d992e0cae4e66d7ca0a2399b20957cf','Forecast commitment changed')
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
  console.log('Verified 12 published S06.3 inputs for historical seal', seal)
}
