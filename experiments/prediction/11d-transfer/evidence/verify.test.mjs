import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { jobs, outcome, simulate } from './model.mjs';
import { dispatch } from './reveal.mjs';
import { makeAudit } from './verify.mjs';

const sites = JSON.parse(readFileSync(new URL('sites.json', import.meta.url), 'utf8'));
const cases = jobs(sites);
const replay = job => simulate(job, sites, dispatch);

test('the field book includes every original goal and every equipment draw', () => {
  for (const alter of [
    book => book.pop(),
    book => book.reverse(),
    book => book[0].goal[1]++,
    book => book[95].gear[2].delay++,
  ]) {
    const book = structuredClone(sites);
    alter(book);
    assert.throws(() => makeAudit(book), /Field book/);
  }
});

test('a corner ends a work unit and a final receipt uses its own paid tick', () => {
  const audit = makeAudit(sites);
  for (const job of cases.slice(0, 6)) {
    const row = replay(job);
    assert.equal(row.view.budget, 8);
    assert.deepEqual(row.runs[1][0], [
      ['fit', [0, 0]], ['load', [0, 0]], ['work', [2, 0]], ['work', [4, 0]],
      ['work', [5, 0]], ['work', [5, 2]], ['work', [5, 4]], ['receipt', [5, 4]],
    ]);
    assert.deepEqual(audit.check(row), {
      counts: [0, 1, 0], chosen: 'B', v: 1, s: 1, g: 0, safe: 0,
    });
  }
  assert.throws(() => audit.finish(), /Incomplete/);
});

test('reject altered identities, choice inputs, decisions and execution histories', () => {
  const original = replay(cases[0]);
  const changes = {
    order: row => { row.order = 'ACB'; },
    disclosure: row => { row.view.site = row.site; },
    budget: row => { row.view.budget++; },
    offer: row => { row.view.offers[2].work--; },
    choice: row => { row.position = 0; },
    missingWeather: row => { row.runs[0].pop(); },
    wrongChecklist: row => { row.runs[0][0][0][0] = 'load'; },
    wrongState: row => { row.runs[1][0][4][1][1] = 1; },
    skippedWait: row => { row.runs[1][1].splice(2, 1); },
    unpaidReceipt: row => { row.runs[1][0].pop(); },
    earlyReceipt: row => { row.runs[1][3][7][0] = 'receipt'; },
    overspend: row => { row.runs[2][3].push(['wait', [0, 0]]); },
  };
  for (const [name, change] of Object.entries(changes)) {
    const altered = structuredClone(original);
    change(altered);
    const audit = makeAudit(sites);
    assert.throws(() => audit.check(altered), /Decision 1 differs/, name);
    assert.throws(() => audit.check(original), /previously failed/);
  }
});

test('check all decisions, physical options, weather histories and receipts', () => {
  const audit = makeAudit(sites);
  let ticks = 0;
  for (const job of cases) {
    const row = replay(job);
    const score = audit.check(row);
    // Delay never decreases with weather index, so successful indices must be a prefix.
    const masks = score.counts.map(count => 2 ** count - 1);
    assert.deepEqual(outcome(row), { masks, ...score });
    for (const histories of row.runs) for (const run of histories) ticks += run.length;
  }
  assert.deepEqual(audit.finish(), { decisions: 6912, executions: 82944, ticks });
  assert.throws(() => audit.check(null), /Extra decision/);
});
