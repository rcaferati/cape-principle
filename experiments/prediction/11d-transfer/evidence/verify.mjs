// Independent reconstruction from DESIGN.md. No simulator, forecast or controller imports.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

function fieldBook() {
  return Array.from({ length: 96 }, (_, index) => {
    const family = Math.floor(index / 24);
    const site = index % 24 + 1;
    function draw(key, lo, hi) {
      const input = `alpine-11d/${family}/${site}/${key}`;
      const hex = createHash('sha256').update(input, 'utf8').digest('hex');
      return lo + parseInt(hex.slice(0, 8), 16) % (hi - lo + 1);
    }
    const goal = family === 0
      ? [draw('x', 3, 9), draw('y', 3, 9)]
      : [draw('goal', [0, 10, 1, 18][family], [0, 24, 23, 96][family])];
    const gear = [0, 1, 2].map(option => ({
      fit: draw(`${option}/fit`, 1, 4),
      load: draw(`${option}/load`, 1, 4),
      pace: draw(`${option}/pace`, [1, 2, 1, 2][family], [4, 6, 4, 4][family]),
      delay: draw(`${option}/delay`, 0, 10),
    }));
    return { family, site, goal, gear };
  });
}

// Calculate the state at an arbitrary unit of work without replaying previous ticks.
function path({ family, goal: [x, y] }, pace) {
  const unitsFor = distance => Math.ceil(distance / pace);
  if (family === 0) {
    const corner = unitsFor(x);
    return {
      units: corner + unitsFor(y),
      at: n => [Math.min(x, pace * n), Math.min(y, pace * Math.max(0, n - corner))],
    };
  }
  if (family === 1) {
    return { units: unitsFor(x), at: n => [Math.min(x, pace * n)] };
  }
  if (family === 2) {
    const distance = Math.min(x, 24 - x);
    const direction = x <= 12 ? 1 : -1;
    return {
      units: unitsFor(distance),
      at: n => [(24 + direction * Math.min(distance, pace * n)) % 24],
    };
  }
  let units = 0;
  while (pace ** units < x) units++;
  return { units, at: n => [Math.min(x, pace ** n)] };
}

function itinerary(brief, gear, design) {
  const { units, at } = path(brief, gear.pace);
  const batch = design === 1 ? 2 : 1;
  const fit = Math.ceil(gear.fit / batch);
  const loaded = fit + Math.ceil(gear.load / batch);
  const setup = loaded + [0, 0, 1, 2][design];
  const speed = design === 2 ? 2 : 1;
  const work = Math.ceil(units / speed) + 1;
  const delay = design === 3 ? Math.ceil(gear.delay / 3) : gear.delay;

  function history(budget, weather) {
    const ready = setup + Math.ceil(weather * delay / 3);
    const due = ready + work;
    return Array.from({ length: Math.min(budget, due) }, (_, i) => {
      const tick = i + 1;
      if (tick <= fit) return ['fit', at(0)];
      if (tick <= loaded) return ['load', at(0)];
      if (tick <= setup) return [design === 2 ? 'couple' : 'shelter', at(0)];
      if (tick <= ready) return ['wait', at(0)];
      if (tick === due) {
        assert.deepEqual(at(units), brief.goal);
        return ['receipt', at(units)];
      }
      return ['work', at(Math.min(units, (tick - ready) * speed))];
    });
  }
  return {
    ledger: gear.fit + gear.load + units + 1,
    offer: { setup, work, delay },
    history,
  };
}

// Reconstructed after reveal. Sort all three offers, ranking every feasible
// offer first and using the clear finish as the fallback for infeasible offers.
function decision({ budget, offers }) {
  const ranks = offers.map(({ setup, work, delay }, index) => {
    const clear = setup + work;
    const room = budget - clear;
    const half = Math.ceil(delay / 2);
    const penalties = [half, delay].filter(wait => wait > room).length;
    const score = room < 0 ? clear : clear + half + 2 * penalties;
    return { impossible: Number(room < 0), score, setup, index };
  });
  ranks.sort((a, b) => a.impossible - b.impossible || a.score - b.score ||
    a.setup - b.setup || a.index - b.index);
  return ranks[0].index;
}

export function makeAudit(sites) {
  const population = fieldBook();
  assert.deepEqual(sites, population, 'Field book differs from DESIGN.md');
  let decisions = 0;
  let executions = 0;
  let ticks = 0;
  let invalid = false;

  function check(row) {
    assert(!invalid, 'Audit previously failed');
    invalid = true;
    assert(decisions < 6912, 'Extra decision');
    const family = Math.floor(decisions / 1728);
    const design = Math.floor(decisions / 432) % 4;
    const slack = [0, 2, 5][Math.floor(decisions / 144) % 3];
    const site = Math.floor(decisions / 6) % 24 + 1;
    const order = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'][decisions % 6];
    const brief = population[24 * family + site - 1];
    const plans = brief.gear.map(gear => itinerary(brief, gear, design));
    const budget = Math.min(...plans.map(plan => plan.ledger)) + slack;
    const offers = [...order].map(letter => plans['ABC'.indexOf(letter)].offer);
    const view = { budget, offers };
    const position = decision(view);
    const runs = plans.map(plan => [0, 1, 2, 3].map(weather => plan.history(budget, weather)));
    assert.deepEqual(row, { family, site, design, slack, order, view, position, runs },
      `Decision ${decisions + 1} differs from the independent reconstruction`);

    const counts = runs.map(weathers => weathers.filter(run => run.at(-1)[0] === 'receipt').length);
    const chosen = order[position];
    const v = Math.max(...counts);
    const s = counts['ABC'.indexOf(chosen)];
    for (const run of runs.flat()) {
      ticks += run.length;
      executions++;
    }
    decisions++;
    invalid = false;
    return { counts, chosen, v, s, g: v - s, safe: Number(s === 4) };
  }

  function finish() {
    assert(!invalid, 'Audit previously failed');
    assert.equal(decisions, 6912, 'Incomplete decision sequence');
    assert.equal(executions, 82944, 'Incomplete weather coverage');
    return { decisions, executions, ticks };
  }
  return { check, finish };
}
