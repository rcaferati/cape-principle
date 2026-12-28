/*
 * Allow for half the weather delay, rounded up to a full tick. I would
 * spend two extra ticks to keep the job safe even in the worst weather,
 * and another two to avoid relying on better weather than I planned for.
 * Count those risks as penalties on the planned finish. For equal scores
 * I prefer the shorter setup, then the first offer listed.
 *
 * Ignore jobs that cannot finish in time even in clear weather. If all
 * three are impossible, take the earliest clear-weather finish, breaking
 * ties the same way.
 */
function dispatch(view) {
  "use strict";
  const { budget, offers } = view;
  let choice = -1;
  let bestScore = 0;
  let bestSetup = 0;
  let foundPossible = false;

  for (let i = 0; i < offers.length; i++) {
    const { setup, work, delay } = offers[i];
    const clear = setup + work;
    const possible = clear <= budget;
    if (foundPossible && !possible) continue;

    let score = clear;
    if (possible) {
      const planned = clear + (delay + delay % 2) / 2;
      score = planned;
      if (clear + delay > budget) score += 2;
      if (planned > budget) score += 2;
    }

    if (choice === -1 || (possible && !foundPossible) ||
        score < bestScore || (score === bestScore && setup < bestSetup)) {
      choice = i;
      bestScore = score;
      bestSetup = setup;
      foundPossible = possible;
    }
  }
  return choice;
}
