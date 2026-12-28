# CAPE 11E · The Portrait Gallery

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/prediction/11e-design` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Protocol](DESIGN.md) · [Sealed forecast](FORECAST.md) · [Observed results](RESULTS.md)

**Can a prediction help us choose a better interface?** Preview won on mean delivery and realization gap. The prediction overstated its gain by 5.90 points. Recovery won on guaranteed coverage.

Open `index.html` directly in a browser. The page reads local scripts and shares the CAPE journal stylesheet with the other studies. No build, server, network, API key or Figma session is required. The simulator works on fictional albums and abstract time units.

## Reading the gallery

- Switch from **Delivery** to **Guaranteed**. Requiring success across all four presses changes the winning design.
- Move the share of reprints. The alternate collection weights are an exploratory calculation after reveal. They never change the official choice. The nine-row table opens individual cases.
- Try **Preview loses**. Choose Original and Preview in turn, then inspect the route, press, reset portraits, repair work and deadline. Open the disclosure below the replay to see what was visible before commitment.
- Read the [cell errors and adverse subsets](RESULTS.md). Aggregate delivery can improve while individual cases get worse. The original strategy remains available in every interface.

## Reproduce and verify

Use the [portable verification command](../README.md) from the repository root.

The repository command runs [the experiment](experiment.mjs) with `--check`. It verifies both commitments, reconstructs the fit and forecast, reruns the reserved controller, compares primary traces against independent tick-level executions, invokes the statistical audit and checks the generated files byte for byte. `--write` regenerates only `results.json`, `RESULTS.md` and `evidence.js`. It cannot replace a locked prediction. The repository command also runs both independent checks separately.

[Execution verification](verify.mjs) reconstructs album generation, view projection, the controller's decision rule and publication transitions without using the main implementation. [Statistical verification](statistics-audit.mjs) independently reconstructs the fitted rule, prediction arrays, analytic masks, counts, choice, regrets, paired interval and verdicts. These are separate implementations within one project. They do not constitute external replication.

## Commitments

| Phase | SHA-256 of manifest |
| --- | --- |
| [Design before calibration](design.sha256) | `88a6870c98235c28049e7d08f0a7b340348d7ecf4846883c7e9d69e50ab699c6` |
| [Predictions before reserved evaluation](freeze.sha256) | `7fd5e85e6cf4d3f3282bd606f5791dfd815c19f5d02ce4aaf82803fb49b45399` |

Both commitments were recorded in the conversation. The [controller](controller.js) was written separately and its contents withheld from the forecaster until the second digest was posted. [Calibration](calibrate.mjs) returned display positions for fit albums only. [Forecasting](forecast.mjs) used those positions and the public specification. The reserved physical outcomes can be calculated exactly from the masks. Only the controller's choices needed behavioral prediction. [Reveal](reveal.mjs) checks the second lock before querying the reserved controller.

The labels, data and forecasts can also be regenerated to standard output and compared without touching the commitments.

## Record layout

Use [albums.json](albums.json) in file order, restricted to the relevant split. For test album index a, deadline index b, order index o and arm i, the decision index is `((a * 3 + b) * 6 + o) * 4 + i`. [Predictions](predictions.json) and [observations](results.json) use zero-based display positions in `choices`. `outcomes` always lists success masks in physical A, B, C order. Bit zero denotes press I. To inspect a matched loss, compare the set bits of Original's chosen mask with those of the alternative's chosen mask at the same a, b and o. [The protocol](DESIGN.md) lists weighting, ordering and rejection rules.

## What remains open

One synthetic policy, one deliberately stratified workload and one preselected intervention establish a bounded result. Even carrying the calibration ranking forward would have selected Preview. A future test of the extra value of fitting a behavioral model would need several independent design choices, fixed comparators and workloads on which their recommendations disagree.
