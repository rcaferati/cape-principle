// The collection indexes use inline links and pipe tables. Keep these checks
// offline and independent of study code. A rendered review also checks layout.
import { posix } from 'node:path'

export const labels = { Full: 'Full study', Subset: 'Portable subset', Report: 'Reported evidence' }

// Strip examples before looking for navigation. Keep line boundaries so that
// a blank line between table rows still ends the table. During link rewriting,
// mask examples with spaces so offsets still refer to the original Markdown.
export function visibleText(markdown, { mask = false } = {}) {
  const hide = s => s.replace(/[^\n]/g, mask ? ' ' : '')
  let fence
  const lines = markdown.split(mask ? '\n' : /\r?\n/).map(line => {
    if (fence) {
      if (fence.test(line)) fence = null
      return hide(line)
    }
    const start = /^ {0,3}(`{3,}|~{3,})/.exec(line)
    if (start) {
      const marker = start[1]
      fence = new RegExp('^ {0,3}' + marker[0] + '{' + marker.length + ',}\\s*$')
      return hide(line)
    }
    return /^( {4}|\t)/.test(line) ? hide(line) : line
  })
  return lines.join('\n').replace(/(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)|<!--[\s\S]*?(?:-->|$)/g, hide)
}

// Require a complete, labeled navigation link. A bare image or escaped
// opening bracket doesn't give a reader a way to reach the destination.
export function links(text, parent) {
  const result = []
  const pattern = /(?<![!\\])\[([^\[\]\n]+)\]\(([^()\s]+)\)|<a\b[^>]*?\shref=["']([^"']+)["'][^>]*>([^<\n]+)<\/a>/gi
  for (const [, mdLabel, mdURL, htmlURL, htmlLabel] of text.matchAll(pattern)) {
    const label = (mdLabel ?? htmlLabel).trim()
    const path = (mdURL ?? htmlURL).split(/[?#]/)[0]
    if (!label || !path || /^(?:\w+:|\/)/.test(path)) continue
    const target = posix.join(parent, decodeURIComponent(path)).replace(/\/$/, '')
    result.push({ label, target })
  }
  return result
}

export function pointsTo(link, path) {
  return link.target === path || link.target === path + '/README.md'
}

function cells(line) {
  return line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(s => s.trim())
}

export function checkFamilyTable(family, text, entries) {
  const file = family + '/README.md'
  const lines = text.split('\n')
  const start = lines.findIndex(line => cells(line).join('|') === 'Investigation|Question|Outcome|Evidence')
  if (start < 0) return ['Missing four-column study table in ' + file]
  const rule = cells(lines[start + 1] ?? '')
  if (rule.length !== 4 || !rule.every(cell => /^:?-+:?$/.test(cell)))
    return ['Expected four separator cells at ' + file + ':' + (start + 2)]

  const errors = []
  const seen = new Set()
  for (let i = start + 2; i < lines.length && lines[i].includes('|'); i++) {
    const row = cells(lines[i])
    const at = file + ':' + (i + 1)
    if (row.length !== 4 || row.some(cell => !cell)) {
      errors.push('Expected four nonempty cells at ' + at)
      continue
    }
    const targets = links(row[0], family)
    if (targets.length !== 1) {
      errors.push('Expected one visible study link at ' + at)
      continue
    }
    const link = targets[0]
    const study = entries.find(r => pointsTo(link, r.path))
    const named = entries.find(r => r.id && (link.label === r.id || link.label.startsWith(r.id + ' · ')))
    if (!study && !named) continue
    if (!study || study.id !== named?.id || posix.dirname(study.path) !== family) {
      errors.push('Study ID and destination disagree at ' + at)
      continue
    }
    if (seen.has(study.path)) errors.push('Duplicate row for ' + (study.id ?? study.path) + ' at ' + at)
    seen.add(study.path)
    if (study.id && row[3] !== labels[study.scope]) errors.push('Expected ' + labels[study.scope] + ' for ' + study.id + ' at ' + at)
  }
  for (const entry of entries)
    if (posix.dirname(entry.path) === family && !seen.has(entry.path))
      errors.push('Missing row for ' + (entry.id ?? entry.path) + ' in ' + file)
  return errors
}
