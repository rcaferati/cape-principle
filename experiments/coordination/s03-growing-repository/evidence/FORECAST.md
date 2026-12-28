# S03 · The Growing Repository | Pre-run commitment

Which changes increase the number of histories relevant to one display? We separate a larger repository, more writers and more writers interacting with the protected state. Then we ask whether reducing the number of visible histories preserves every required update.

These predictions concern deterministic behavior in a bounded family. There are no coding agents, timing measurements, paid calls or claims about effort, navigation, type-checking speed or real-world error rates.

## Frozen task

A revision display begins at 0. Every active module delivers exactly one numbered revision. Its ID is also its revision rank. The latest **received** display revision is the maximum delivered to the display so far, regardless of arrival order. It must appear immediately and remain visible until a newer one arrives. Each new high must publish once. Older revisions must never publish. Each independent writer must save its own ID to its own initially empty cache once, without changing the display. Passive helpers are pure formatters with no delivery callback.

Every one of the $W!$ permutations is legal. Use ascending lexicographic order, no sampling, redeliveries, clocks, races within a callback or outside writes. Reset all mutable state between schedules, policies and languages. Record one complete pass. Later replays must match it byte for byte. No selection on outcomes.

| Intervention | Changed dimension | Held fixed |
| --- | --- | --- |
| Append pure modules | $N=8,16,32,64,128,256$ modules | $W=3,\ k=2$ |
| Replace helpers with independent cache writers | $W=2,3,4,5,6,7$ writers | $N=64,\ k=2$ |
| Redirect independent writers to the display | $k=1,2,3,4,5,6,7$ display sources | $N=64,\ W=7$ |

Use the union of these three sweeps. Run shared anchors once, keeping first occurrence. Module positions 1 through $k$ target the display, the remainder through $W$ write to private caches, and positions $W+1$ through $N$ are unrelated. Thus $k$ describes relevance to the **display contract**, even if a faulty policy suppresses a required update. Cache integrity is checked separately for every run. When routing changes, the highest eligible revision number changes with it. The acceptance rule stays fixed.

Each repository is a selection of $N$ concrete, virtual ES modules from the frozen [source catalog](modules.json). The experiment and display store are shared infrastructure outside $N$. Compile and load the complete reusable library of 256 helpers and seven writer positions in each of two roles. Bind the selected modules for each case. No source-size or build-time experiment is implied. The generator uses only static erasure to prepare the paired files before the freeze. Strict TypeScript must emit a complete normalized match with the JavaScript sources before collection. A mismatched toolchain, source or emit invalidates the control and stops collection. Record the diagnostics for a separate [wrong-type assignment](bad-shape.ts).

## Interventions and measurements

1. **direct** publishes every arriving display revision. It is the deliberately regression-prone control.
2. **newest** publishes only an arriving revision higher than the displayed value. This is the expected solution.
3. **target** publishes only revision $k$. Give this negative control advance knowledge of the final rank. It should always finish correctly but sometimes withhold a required earlier result.

Every policy runs every schedule separately in JavaScript and in compiled TypeScript. A trace encodes the $W$ writes followed by the $W$ display snapshots. Digits represent display writes, lowercase a through g indicate private writes by ID 1 through 7, and a dot records no write. A private writer can only store its own immutable ID under its own ID. The display starts at 0.

- **Input orders** project full schedules onto display deliveries. **Visible histories** keep the ordered display publications. Both omit private events. Histories also omit rejected requests. The full traces include every event, including unchanged displays. An ambiguous input has more than one visible history across its different embeddings for a given policy.
- **Final** counts schedules ending on $k$. **Correct** requires every snapshot, action and cache delivery to satisfy the contract. **Hidden** counts correct final values with an earlier violation. **Stale** and **missed** count schedules with at least one obsolete publication or missing required publication respectively. Writes count actions, with no time weighting.
- **Relevance witnesses.** Under direct publication compare an empty legal prefix to the prefix containing only writer $i$. Also move that writer from first to last around all remaining IDs in ascending order, recording both complete public histories. If $k=1$ the only display writer changes the prefix, even though no competing public order exists. Check all private embeddings for invariance across the full grid.

## Ten frozen predictions

The [machine-readable records](predictions.json) require exact equality of all values within each prediction. Ordered rule vectors use direct, newest, target. Sweeps follow the increasing values in the table above. Retain all misses. An independent trace discrepancy invalidates the evidence separately from forecast accuracy.

| ID | Quantity | Exact prediction |
| --- | --- | --- |
| P1 | Valid and malformed diagnostic codes, normalized equivalence, catalog count | [], [2322], true, 270 |
| P2 | Unique configurations, paired policy runs, steps per language, unequal traces, unequal role maps | 17, 108546, 756264, 0, 0 |
| P3 | Distinct complete policy records and role maps across $N$ | 1, 6 |
| P4 | Across $W$, schedules, direct histories, direct passes | [2,6,24,120,720,5040], [2,2,2,2,2,2], [1,3,12,60,360,2520] |
| P5 | Across $k$, projected input counts and visible histories | Inputs and direct [1,2,6,24,120,720,5040], newest [1,2,4,8,16,32,64], target always 1 |
| P6 | Direct final passes across $k$ | [5040,2520,1680,1260,1008,840,720] |
| P7 | Complete passes across $k$ | Direct [5040,2520,840,210,42,7,1], newest always 5040, target [5040,2520,1680,1260,1008,840,720] |
| P8 | Hidden failures across $k$ | Direct [0,0,840,1050,966,833,719], newest always 0, target [0,2520,3360,3780,4032,4200,4320] |
| P9 | Ambiguous projections, bad cache schedules, positive and negative prefix witnesses, writers whose move changes the complete direct history | 0, 0, 48, 36, 47 |
| P10 | When $k=W=7$, total display writes, stale schedules, missed schedules, distinct final values | [35280,13068,5040], [5039,0,0], [0,0,4320], [7,1,1] |

**Derivation.** Every protected order has $W!/k!$ embeddings. Direct emits all $k!$ orders, and only increasing order passes throughout. The final display is correct whenever $k$ arrives last among the protected deliveries. Newest can show any subset of the smaller revisions in increasing order followed by $k$, giving $2^{k-1}$ histories. Every such history can be realized by sending those revisions first, then $k$, then the rest. Each is also required by the contract on at least one input. Summing record probabilities gives $W!\sum_{j=1}^k 1/j$ writes over the complete grid of orders at that configuration. Target yields just one history, correct throughout only if $k$ arrives first among display writers.

## Verification boundary

Freeze the text, numeric predictions, protocol, generator, catalog, fixture twins, malformed control, toolchain, compiler identity, scoring, runner and independent verifier before execution in a local SHA-256 manifest. Announce its hash before running. The local clock is not an external timestamp authority. Keep any preflight amendment distinct from an executed experiment.

The mutable Node implementations enumerate actual policy runs. A separate Python verifier must reconstruct the grid, schedules, role assignments, actions, values and witnesses from prefixes, derive summary statistics analytically, compare both recordings field by field, and check forecast verdicts and the browser payload. Node replay independently checks the compiler and exact result bytes. All comparisons use synthetic data.
