# 03 · Unknown Objectives

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/future-freedom/unknown-objectives` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive survey](index.html) · [Results](RESULTS.md) · [Frozen predictions](FORECAST.md) · [Design and proof](DESIGN.md) · [Retrospective test](DIAGNOSTIC.md) · [The price of future freedom](../README.md)

**How much should we spend today when we don't know what tomorrow's objective will be?**

You can pay to keep a checkpoint at a distant station. After you decide, a survey brief arrives. You learn which places you need to scan, in what order, and where you must file the result. You can still reach every station by road. Keeping the checkpoint buys a cheaper way to do some jobs. Each use costs extra.

The experiment asks whether the cost of recreating that option gives a good price for preserving it. The buyer minimizes the worst extra cost relative to someone who already knows the brief. There are no assigned probabilities. A call is a unit of simulated work.

## Start here

Open [index.html](index.html) directly in a browser. The page works offline with the adjacent files. No server or account is required.

1. **The eight-call shortcut.** At station L, a walk costs 11 and an opening jump costs 3. The buyer knows only that the gross saving lies between 0 and 8. The two worst regrets balance at a price of 4. Move the price through 3, 4 and 5. Check the route with and without the shortcut.
2. **A second chance.** Scan D, then deliver to I. Compare departure with one use at any time. The opening shortcut saves nothing. A jump after the scan saves nine calls. This is a constructed control.
3. **An overpriced option.** Repeated access at I, price 10. Brief 106 alone saves three calls net. Across the paired transects the worst regret is 10 for buying and 3 for skipping. A single successful purchase can still be the worse policy for the family.
4. **A shortcut left unused.** The same opening choice that helped brief 34 costs three extra calls on brief 1. The first scan must happen at A.
5. **Two families disagree.** At G, repeated access costs four up front in this example. Two families strictly prefer skipping and two strictly prefer buying. See [the hindsight limit](DIAGNOSTIC.md).

The map replays one specific brief. Its dropdown includes the four controls at the end. The pricing chart always uses held-out families, independently of the example on the map. Select a site and permission in the comparison table, then choose a family and price in the grid. The frozen decision never uses either the brief or its family.

## What changed with the objectives?

If a capability can save any amount from zero to $U$, paying $s$ risks wasting $s$, while skipping risks losing up to $[U-s]_+$. Deterministic minimax regret calls for buying below $U/2$. Either choice is optimal at equality. The frozen policy skips ties.

The departure rule at L was correct for all 52 tested family and price combinations even though only 39 of 144 briefs benefited before the fee. Both extremes appeared in every family. The same logic applied to a much wider interval for repeated access. There, all three savings ceilings held but the rule overpaid in 95 of 156 combinations. See [every verdict and the two missed forecasts](RESULTS.md).

This study values recoverable work. It does not assign a value to losing an irreplaceable choice or missing a deadline. Its conclusions are conditional on a finite map, a cost objective, deterministic decisions, optimal planning and the stated task grammar. No claim about expected demand or a learned agent follows from these counts.

## Forecast custody

A separate author specified the four families in [sealed.py](sealed.py). The forecasting step had its fingerprint, the task grammar and the map. It did not see the objectives. The generator and test implementations were fixed before calculating ceilings. The second seal included the numerical predictions for every site, permission and length. Only then were the briefs generated and the routes computed. Both seal digests were recorded in the conversation before reveal. This is a local integrity record without external timestamping or technical isolation.

| Stage | File | SHA-256 |
| --- | --- | --- |
| Before computing bounds | [Design manifest](design.sha256) | `519db72ee3ff4e3b7c7be9cb2b5c8573fc8134e70391c2c515e1ed3bc55cccc8` |
| Before generating briefs | [Forecast manifest](freeze.sha256) | `bd4a609761bdae6de7a80476306251283b4ea48970f2d50ad77bbd6e89219bfe` |
| After reveal | [Route and price results](results.json) | `5d9ec0beafc079c40da34dc4c8e7c96073a7c08577b76da9c7f471cdbb95eaaf` |

The three structural checks and seven empirical estimates were frozen. Summaries across settings, the interactive examples, the length analysis and the six-error lower bound are retrospective. Reproducing the run checks consistency. It cannot recreate the original uncertainty.

## Reproduce locally

Use the [portable verification command](../README.md) from the repository root.

- [lock.mjs](lock.mjs) checks the nested manifests and regenerates [all 90 ceilings](bounds.json) using only the [map](map.json). Compare its output to the pre-reveal digest above. The initial creation flags are unnecessary for replay.
- [experiment.mjs](experiment.mjs) regenerates the [144 briefs](briefs.json), reruns the [action search](model.mjs) and [scoring](score.mjs), then checks the recorded outputs and [browser data](evidence.js) byte for byte.
- [verify.py](verify.py) solves the same problem independently by optimizing scan orders over road distances. It recomputes the ceilings backwards, replays 1,440 held-out routes, and tests rejection of an illegal jump, a suboptimal route and a changed ceiling.
- [audit.py](audit.py) adds the 40 control routes, all 585 price decisions including the pooled rows, all ten verdicts and the browser payload. It rejects two more altered records. [diagnostic.py](diagnostic.py) covers the separate post-reveal analysis.
- [Regression tests](study.test.mjs) pin both original commitments and the recorded outputs. They also check the price interval derived after reveal against the independently audited decisions.
- Optional **browser regression** with `python3 -B scripts/extended.py "Unknown Objectives" --browser` from the repository root requires [both `PLAYWRIGHT_ENTRY` and `CHROME_PATH`](../../../../CONTRIBUTING.md#optional-study-toolchains) for Playwright and local headless Chromium. It checks the offline page, controls, all 1,480 route displays and all pricing rows across the study. The study itself has no Playwright dependency.
