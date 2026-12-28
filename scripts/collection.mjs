// Stable citation keys and the explicit exceptions for inherited packages.
// New contributions use the starter contract and need no registry entry.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export const root = fileURLToPath(new URL('../', import.meta.url))
export const records = JSON.parse(readFileSync(new URL('collection.json', import.meta.url), 'utf8'))
export const byId = new Map(records.map(r => [r.id, r]))
export const byPath = new Map(records.map(r => [r.path, r]))
export const extended = r => ['Side effects', 'Energy', 'Future Freedom'].includes(r.series)
export const suite = r => r.source?.includes('/') ? r.source.split('/')[0] : null
