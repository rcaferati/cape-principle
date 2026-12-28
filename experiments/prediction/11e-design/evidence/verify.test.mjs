import assert from 'node:assert/strict';
import test from 'node:test';
import { readInput, run, verify } from './verify.mjs';

const input = await readInput();

test('reserve both publication ticks and repair in seat order on a price tie', () => {
  const offer = { base: 4, masks: [0, 1029, 2047, 7] };
  const view = { budget: 6, offers: [offer], restore: 3 };
  const repairs = ['stage', 'stage', 'repair 0', 'repair 2', 'repair 10'];
  assert.deepEqual(run(view, 0, 1, false), { trace: repairs, delivered: false });
  view.budget++;
  assert.deepEqual(run(view, 0, 1, false), {
    trace: [...repairs, 'publish', 'audit'], delivered: true,
  });
});

test('recovery is optional and can rescue a failed manual route after the reveal', () => {
  const view = { budget: 6, offers: [{ base: 3, masks: [0, 0, 0, 2047] }], restore: 3 };
  assert.deepEqual(run(view, 0, 0, false).trace, ['stage', 'publish', 'audit']);
  assert.deepEqual(run(view, 0, 3, false), {
    trace: ['stage', 'restore', 'restore', 'restore', 'publish', 'audit'], delivered: true,
  });
  assert.deepEqual(run(view, 0, 3, true), run({ ...view, restore: null }, 0, 3, false));
  assert.equal(run(view, 0, 3, true).delivered, false);
});

test('independent replay covers every calibration and test decision', () => {
  const counts = verify(input);
  assert.equal(counts.calibration, 48 * 3 * 6 * 4);
  assert.equal(counts.decisions, 96 * 3 * 6 * 4);
  assert.equal(counts.executions, counts.decisions * 3 * 4);
  assert.equal(counts.manualReplays, counts.decisions * 3 / 4 * 3 * 4);
  assert.equal(counts.projections, (counts.decisions + counts.calibration) * 3 / 4);
  const misses = input.predictions.choices.filter((choice, i) => choice !== input.results.choices[i]);
  assert.equal(counts.forecastMisses, misses.length);
});

function tamper(name, mutate, error) {
  test(name, () => {
    const copy = structuredClone(input);
    mutate(copy);
    assert.throws(() => verify(copy), error);
  });
}

tamper('a changed old price invalidates the gallery', ({ albums }) => {
  albums[0].offers[0].base++;
}, /Album 0/);

tamper('a changed calibration choice fails replay', ({ calibration }) => {
  calibration[0] = (calibration[0] + 1) % 3;
}, /Calibration at/);

tamper('replacing the controller breaks independent reconstruction', copy => {
  copy.source = 'function choose() { return 0 }';
}, /Controller mismatch/);

tamper('a changed test choice fails replay', ({ results }) => {
  results.choices[0] = (results.choices[0] + 1) % 3;
}, /Result choice at/);

tamper('even a jointly altered unchosen route fails the physical replay', ({ predictions, results }) => {
  // The first decision is displayed in ABC order.
  const other = (results.choices[0] + 1) % 3;
  results.outcomes[0][other] ^= 1;
  predictions.outcomes[0][other] ^= 1;
}, /Result masks at/);

tamper('a prediction mask is checked even if results are correct', ({ predictions }) => {
  predictions.outcomes[3][2] ^= 8;
}, /Prediction masks at/);

tamper('a missing last test row fails coverage', ({ results }) => {
  results.outcomes.pop();
}, /results outcomes length/);
