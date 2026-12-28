# Mathematics

[Mathematical formalism](../../FORMALISM.md) · [Find a proof by question](../../FORMALISM.md#read-by-question) · [Challenge a claim](../../CONTRIBUTING.md#challenge-a-claim)

Cite the section and claim label, for example [§6, Theorem T6](../../FORMALISM.md#6-resources-and-operational-burden). Include the assumptions that determine whether the result applies.

[Study assumptions](study-notes.md) · [Preserving guarantees](guarantee-preservation.md) · [Future freedom](future-freedom.md) · [The cost of a decision](decision-cost.md) · [Interactive calculation](decision/index.html)

## The Promise Before the Read

[Derivation and scope](advance-promises.md) · [01 · What remains possible?](promise/index.html#choices) · [02 · Four changes](promise/index.html#changes) · [03 · When can we know?](promise/index.html#timing)

Open [the comparison](promise/index.html) locally in a browser. It enumerates all 20,160 histories offline. From the repository root, run `python3 -B scripts/advance_promises.py` for the [independent count](../../scripts/advance_promises.py). The standard replay also [compares the browser model with that count](../../scripts/promise-check.mjs). With the [browser dependencies](../../CONTRIBUTING.md#optional-browser-checks) available, run `node scripts/promise-browser.mjs` to [exercise all three views](../../scripts/promise-browser.mjs).

## The Two Clocks of a Promise

[Derivation and results](observation-window.md) · [Explore both clocks](observation/index.html) · [Predictions](observation/predictions.md) · [Original X05](../../experiments/information/x05-observation/README.md)

Compare the first observation with the same number of calls spent. The standard replay runs `node scripts/observation-check.mjs` against an [independent enumeration](../../scripts/observation_window.py). With the [browser dependencies](../../CONTRIBUTING.md#optional-browser-checks) available, run `node scripts/observation-browser.mjs` to check both clocks and the reversal map.

## The Price of Certainty

[Derivation and scope](predicting-the-path.md) · [01 · One Score, Many Paths](certainty/index.html#paths) · [02 · The Reversal](certainty/index.html#reversal) · [03 · What Must Be Predictable?](certainty/index.html#properties)

Open [the comparison](certainty/index.html) locally to trace a fixed program, vary the path limit and choose which effect to predict. Run `python3 -B scripts/predicting_the_path.py` for the [exhaustive audit](../../scripts/predicting_the_path.py). The standard replay [compares every score](../../scripts/certainty-check.mjs) with the browser’s construction. With the [browser dependencies](../../CONTRIBUTING.md#optional-browser-checks) available, run `node scripts/certainty-browser.mjs` to [exercise all three views](../../scripts/certainty-browser.mjs).

## The Conditions of Optimality

[Derivation and scope](conditions-of-optimality.md) · [01 · When the Winner Changes](conditions/index.html#choice) · [02 · The Price of Information](conditions/index.html#price) · [03 · What Prediction Buys](conditions/index.html#prediction)

Open [the retrospective comparison](conditions/index.html) locally to reweight 11E’s decisions, charge for a summary and compare three forecasts. Run `python3 -B scripts/conditions_of_optimality.py` for the [independent reconstruction](../../scripts/conditions_of_optimality.py). The standard replay [checks the browser calculations](../../scripts/conditions-check.mjs) against it. With the [browser dependencies](../../CONTRIBUTING.md#optional-browser-checks) available, run `node scripts/conditions-browser.mjs` to [exercise all three views](../../scripts/conditions-browser.mjs).

## Submit a proof, correction or counterexample

Use `research/mathematics/<short-name>.md` and link it here. Quote the exact claim and its assumptions. Show the derivation or the smallest case that satisfies the assumptions and contradicts the conclusion. State the effect on related results. A mathematical argument can stand on its own.

For example, a policy can promise fewer future requests only if that restriction can actually take effect. [§4 accounts for the cost of enforcing the restriction](../../FORMALISM.md#cost-of-restricting-requests). Its counterexample fits in one remaining action.

Run the [repository checks](../../CONTRIBUTING.md#checking-the-work) for links and manifests. Run `node scripts/replay.mjs` from the repository root for the 12 finite regression cases, the [restricted T2 check](../../scripts/guarantee_preservation.py) and study replays. The cases supplement the proofs. Keep frozen inputs intact. Cite the [formalism](../../FORMALISM.md) and the claim label when proposing a correction.
