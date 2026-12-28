// The inherited scorer checks a 40-token ceiling. The field note compares
// immediate retries at exactly 36 tokens, using the recorded proof labels.
import assert from 'node:assert/strict'

export function checkF07Budget({ drafts, scenarios }) {
  assert.deepEqual(Object.keys(drafts).sort(), [...'ABCDEFGH'])
  assert.equal(scenarios.length, 12)
  assert.equal(scenarios[0][0], 'quiet')
  const counts = { duplicates: 0, unproven: 0, verified: 0 }
  for (const [letter, draft] of Object.entries(drafts)) {
    for (const policy of ['repeat', 'keyed']) {
      assert.equal(draft[policy].length, scenarios.length)
      for (let i = 1; i < scenarios.length; i++) {
        const [schedule, arrival] = scenarios[i]
        const row = draft[policy][i]
        const label = `F07 ${letter} ${policy} ${schedule}`
        assert.equal(row.writes, 2, label + ' calls')
        const primary = row.tokens[0]
        assert.equal(primary.length, 2, label + ' request and reply')
        assert.equal(primary[0] + primary[1], 36, label + ' o200k_base tokens')
        assert.equal(row.end, 2, label + ' decision tick')
        assert.equal(row.decision, 'confirmed', label)
        // Ignore the original's arrival when counting client calls.
        const calls = row.events.filter(([, action]) =>
          !['original-applied', 'original-reused', 'queued', 'dropped'].includes(action))
        const retry = policy === 'keyed' && arrival !== null && arrival <= 2 ? 'retry-reused' : 'retry-applied'
        assert.deepEqual(calls.map(([tick, action]) => [tick, action]),
          [[1, 'timeout'], [2, retry], [2, 'confirmed']], label)
        // A late original can duplicate the draft after confirmation.
        assert.equal(row.events.at(-1)[2], row.effects, label + ' final effects')
        const duplicate = policy === 'repeat' && arrival !== null
        assert.equal(row.effects, duplicate ? 2 : 1, label)
        assert.equal(row.outcome, policy === 'keyed' ? 'verified' : duplicate ? 'false' : 'lucky', label)
        if (row.outcome === 'verified') counts.verified++
        else if (row.effects === 2) counts.duplicates++
        else counts.unproven++
      }
    }
  }
  assert.deepEqual(counts, { duplicates: 80, unproven: 8, verified: 88 })
  return counts
}
