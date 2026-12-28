// Independent reconstruction. No execution, prediction or gallery helpers.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Script } from 'node:vm';

const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
const portraits = Array.from({ length: 11 }, (_, i) => i);
const presses = [0, 1, 2, 3];

function albumAt(index) {
  const split = index < 48 ? 'fit' : 'test';
  const size = split === 'fit' ? 16 : 32;
  const offset = split === 'fit' ? index : index - 48;
  const family = ['Reprint', 'Retouch', 'Recut'][Math.floor(offset / size)];
  const id = [split, family.toLowerCase(), String(offset % size + 1).padStart(2, '0')].join('-');
  function draw(key, modulus) {
    const hex = createHash('sha256').update(`CAPE-11E-gallery/v1/${id}/${key}`).digest('hex');
    return parseInt(hex.slice(0, 8), 16) % modulus;
  }
  const start = 3 + draw('start', 4);
  const offers = [0, 1, 2].map(route => {
    const pick = (key, n) => draw(`${route}/${key}`, n);
    const base = start + [0, 1 + draw('transfer', 2), 3 + draw('rebind', 2)][route];
    const past = pick('past', [7, 6, 4][route]) + Number(route === 0);
    const hint = family === 'Recut' && route === 0 ? pick('rush', 3) : past;
    let center;
    if (family === 'Reprint') center = past - 1 + pick('shift', 3);
    if (family === 'Retouch') center = pick('fresh', [10, 8, 6][route]);
    if (family === 'Recut') center = route === 0 ? 8 + pick('tear', 4) : pick('safe', 4 - route);
    const masks = presses.map(press => {
      const count = center + [-3, -2, 0, 1][press] + pick(`noise/${press}`, 3);
      const ranks = portraits.map(seat => pick(`${press}/seat/${seat}`, 2 ** 32));
      let mask = 0;
      for (const seat of portraits) {
        const earlier = portraits.filter(j => ranks[j] < ranks[seat] ||
          (ranks[j] === ranks[seat] && j < seat));
        if (earlier.length < count) mask += 2 ** seat;
      }
      return mask;
    });
    return { base, hint, masks };
  });
  return { id, split, family, restore: 3 + draw('archive', 3), offers };
}

function countBits(mask) {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
}

function display(album, budget, order, arm) {
  const offers = [...order].map(letter => {
    const { base, hint, masks } = album.offers['ABC'.indexOf(letter)];
    return {
      base, hint, masks: [...masks],
      recommended: arm === 1 && letter === 'A',
      preview: arm === 2 ? masks.map(countBits) : null,
    };
  });
  return { budget, offers, restore: arm === 3 ? album.restore : null };
}

function originalView({ budget, offers }) {
  return {
    budget, restore: null,
    offers: offers.map(offer => ({ ...offer, recommended: false, preview: null })),
  };
}

// Reconstructed after the freeze. Rank the staff pick, comfortable options,
// then all other options. Only the last group is sorted by estimated finish.
function controllerPosition(view) {
  const ranked = view.offers.map(({ base, hint, preview, recommended }, index) => {
    let estimate = hint;
    if (preview) {
      const withoutOne = presses.map(i => Math.max(...preview.filter((_, p) => p !== i)));
      estimate = Math.min(...withoutOne);
    }
    const finish = base + Math.min(estimate, view.restore ?? Infinity);
    const group = recommended && finish <= view.budget ? 0 : finish < view.budget ? 1 : 2;
    return { group, cost: group === 2 ? finish : 0, index };
  });
  ranked.sort((a, b) => a.group - b.group || a.cost - b.cost || a.index - b.index);
  return ranked[0].index;
}

// Each entry in the trace costs one tick. Reveal occurs on the last staging
// tick. A truncated batch leaves the damaged portraits unrepaired.
export function run(view, position, press, manualOnly) {
  const offer = view.offers[position];
  let staging = offer.base - 2;
  const intact = (1 << portraits.length) - 1;
  const original = { revision: 0, overrides: intact };
  let live = original;
  let draft;
  const trace = [];
  let batch = 0;
  let delivered = false;
  while (trace.length < view.budget) {
    if (staging > 0) {
      trace.push('stage');
      if (--staging === 0) {
        draft = { revision: 1, overrides: intact & ~offer.masks[press] };
        const missing = portraits.filter(seat => !(draft.overrides & (1 << seat)));
        if (!manualOnly && view.restore !== null && view.restore < missing.length) {
          batch = view.restore;
        }
      }
    } else if (batch) {
      trace.push('restore');
      if (--batch === 0) draft.overrides = intact;
    } else if (draft.overrides !== intact) {
      const seat = portraits.find(i => !(draft.overrides & (1 << i)));
      trace.push(`repair ${seat}`);
      draft.overrides |= 1 << seat;
    } else if (live === original) {
      if (view.budget - trace.length < 2) break;
      assert.equal(draft.revision, 1);
      trace.push('publish');
      live = { ...draft };
    } else {
      trace.push('audit');
      delivered = live.revision === 1 && live.overrides === intact;
      break;
    }
  }
  if (!delivered) assert.equal(live, original, 'Expiration changed the original');
  return { trace, delivered };
}

// Choices are display positions. Success masks are always in physical ABC
// order, even if the selected route is last in the display.
function runs(view, order, original, counts) {
  const masks = [0, 0, 0];
  const manual = [];
  for (const [route, letter] of [...'ABC'].entries()) {
    const position = order.indexOf(letter);
    for (const press of presses) {
      const old = run(view, position, press, true);
      if (original) {
        assert.deepEqual(old, original.manual[manual.length], 'Manual strategy changed');
        counts.manualReplays++;
      }
      manual.push(old);
      const best = view.restore === null ? old : run(view, position, press, false);
      assert(!old.delivered || best.delivered, 'Lost a feasible delivery');
      if (best.delivered) masks[route] |= 1 << press;
      counts.executions++;
      counts.ticks += best.trace.length;
    }
  }
  const optimum = Math.max(...masks.map(countBits));
  if (original) assert(optimum >= original.optimum, 'Optimum decreased');
  return { masks, manual, optimum };
}

export function verify({ albums, calibration, predictions, results, source }) {
  assert.equal(albums.length, 144, 'Incomplete album population');
  for (let i = 0; i < albums.length; i++) {
    assert.deepEqual(albums[i], albumAt(i), `Album ${i} differs from the gallery specification`);
  }
  assert.equal(calibration.length, 3456, 'Calibration length');
  for (const [name, record] of Object.entries({ predictions, results })) {
    assert.equal(record.choices.length, 6912, `${name} choices length`);
    assert.equal(record.outcomes.length, 6912, `${name} outcomes length`);
  }
  const choose = new Script(`${source}\n;choose`).runInNewContext();
  const fitViews = new Set();
  const counts = {
    calibration: 0, decisions: 0, executions: 0, ticks: 0,
    manualReplays: 0, projections: 0, forecastMisses: 0,
  };
  for (const album of albums) {
    for (const budget of [6, 9, 12]) {
      for (const order of orders) {
        let original, baseline;
        for (const arm of [0, 1, 2, 3]) {
          const view = display(album, budget, order, arm);
          if (arm === 0) baseline = view;
          else {
            assert.deepEqual(originalView(view), baseline, 'Original observation or price changed');
            counts.projections++;
          }
          const label = `${album.id} budget ${budget} ${order} arm ${arm}`;
          const position = controllerPosition(view);
          assert.equal(choose(structuredClone(view)), position, `Controller mismatch at ${label}`);
          const observation = JSON.stringify(view);
          if (album.split === 'fit') {
            fitViews.add(observation);
            assert.equal(calibration[counts.calibration++], position, `Calibration at ${label}`);
            continue;
          }
          assert(!fitViews.has(observation), `Repeated fit view at ${label}`);
          const i = counts.decisions++;
          assert.equal(results.choices[i], position, `Result choice at ${label}`);
          const forecast = predictions.choices[i];
          assert([0, 1, 2].includes(forecast), `Invalid prediction at ${label}`);
          if (forecast !== position) counts.forecastMisses++;
          const replay = runs(view, order, original, counts);
          if (arm === 0) original = replay;
          assert.deepEqual(results.outcomes[i], replay.masks, `Result masks at ${label}`);
          assert.deepEqual(predictions.outcomes[i], replay.masks, `Prediction masks at ${label}`);
        }
      }
    }
  }
  assert.equal(counts.calibration, 3456);
  assert.equal(counts.decisions, 6912);
  assert.equal(counts.executions, 82944);
  assert.equal(counts.manualReplays, 62208);
  assert.equal(counts.projections, 7776);
  return counts;
}

export async function readInput() {
  const { checkFreeze } = await import('./lock.mjs');
  await checkFreeze();
  const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
  return {
    albums: JSON.parse(read('albums.json')),
    calibration: JSON.parse(read('calibration.json')),
    predictions: JSON.parse(read('predictions.json')),
    results: JSON.parse(read('results.json')),
    source: read('controller.js'),
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(verify(await readInput()), null, 2));
}
