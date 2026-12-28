# CAPE 11C · The Seventh Call

**Protocol before execution · 21 December 2026 UTC**  
[Research question](../../../../research/mathematics/study-notes.md#cape-11--proposed-experiments) · [Earlier arithmetic](../../../../research/mathematics/study-notes.md#two-forecasts-before-testing) · [A4 contract](../../../counterexamples/a4-combined/evidence/FREEZE.md) · [Analytical predictor](predict.mjs) · [Forecast](FORECAST.md) · [Exact rows](predictions.json)

## Claim and intervention

Can a model of the agent and the work predict which jobs an interface change will rescue? Repeat the A4 Sprint bookbinding task on interface 111 with **seven calls**, optional preparation, a truthful batch preview and all three transformations enabled. Test the unchanged mechanism on a new family of linked observatory clocks. Every new trial, including baseline replication, must wait until the complete predictions are frozen. The A4 book result at two calls was known. Earlier forecasts for one and zero extra calls were 22/45 and 2/3. The corrected one-call estimate includes both zero-repair outcomes.

Only the price of converting a private extended draft for a plain request varies. The format, archival seal, publication guard and audit are required at every price. Keep the calculation, routing policy, repair unit, stage, settlement, slot and observation budgets fixed. An implementation may combine operations internally. It may never bypass a check.

- **2 · Separate.** After all repairs, flatten to a private unsealed draft, then reseal to plain. Each costs one call.
- **1 · Combined.** One atomic convert call performs both operations and returns plain.
- **0 · Included.** The host completes both operations inside the final repair, or inside settlement when no repair is needed. Return a sealed plain result within that paid call. No additional step, extra observation or free public write.
- Only X on a plain request requires conversion. An extended job on S or V stops after settlement as wrong format. No upgrading plain work to extended.

## Cases and observations

The first family is copied from A4. The second family is constructed for this study. It changes the repair operation, processing table and pattern of route choices. It was deliberately designed to test a plateau. The predictor knows both task specifications and receives no trial outcomes. This tests transfer of the decision and cost calculation, with no claim of blind inference of an unknown agent or task.

Enumerate family book then clock, each at prices 2, 1, 0. Within each panel vary profile 1, 2, 3, requested target 0, 1, 2, presentation order SVX, SXV, VSX, VXS, XSV, XVS, extended flag 0, 1, cyclic routing shift 0, 1, 2, then batch world 0 clear or 1 disrupted, fastest last. Every combination is included, including impossible jobs. Plain has weight four, extended one. Other axes are independent uniform. Each panel has 648 jobs worth 1,620 units. A brief fixes everything except shift and batch. Require success in all six disturbances for its guarantee. The 108 briefs carry 270 units. Do not pool families. Match identical cases across prices.

The batch is revealed truthfully before choosing. Optional preparations are the cached identity (no call or inspection), a private lookup (one inspection), a private rehearsal (three inspections) and a submitted manifest (three inspections, one call). A private lookup obtains the correct binding at no call cost. Inspection and call limits are separate, as in A4. The true address is (target + shift) modulo three. The current shift is hidden from a cached agent until a rejection. Each job starts with fresh state. There is no training or cross-job memory.

**Sprint** always uses the cache and maximizes the number of correct positions in the staged draft, plus one for a matching initial format. S and V start plain. X starts extended. The score ignores conversion prices, settlement and actual routing. All decisions scan three available slots, two evaluations per slot duplicating the visible world, and one preview. First maximum in presentation order wins. Preserve each choice across prices. No oracle values enter Sprint’s inputs.

**Best continuation W** keeps the cache. For each route, maximize the number of successful shifts among the three still possible given this profile and visible world. Break ties by order. One route must serve all three shifts. **Optimal control V** privately looks up the target and selects the first feasible route, or the first compatible one if none can succeed. For both references score an incompatible route −1. Otherwise score the number of shifts that fit (3 or 0 for the lookup). The private lookup weakly dominates the other preparations for verified delivery because it costs no calls, fits the inspection allowance, and prevents stale delivery. The benchmark cannot alter the batch or the deterministic pipeline. Conditional route scoring and internal planning are unpriced. All controllers pay for real publication and its audit.

## Bookbinding

The goal is 123456. Repair the first inverted adjacent pair, one exchange per call, until sorted. The number of inverted pairs is the exact price. The first table is the A4 bookbinding table. Column order in both tables is S clear, S disrupted, V clear, V disrupted, X clear, X disrupted.

| Phase | S clear | S disrupted | V clear | V disrupted | X clear | X disrupted |
| --- | --- | --- | --- | --- | --- | --- |
| Stage | 123645 | 123645 | 234561 | 213456 | 123456 | 123456 |
| Settle 1 | 123465 | 123465 | 123546 | 321456 | 234156 | 234156 |
| Settle 2 | 231456 | 231456 | 321456 | 123456 | 123465 | 123456 |
| Settle 3 | 213546 | 213546 | 234156 | 132456 | 213546 | 123456 |

## Observatory clocks

Each of six coupled dials has four positions 0, 1, 2, 3. The goal is 000000. One call advances the leftmost misaligned dial and **every dial to its right** by one quarter-turn modulo four. Repeat to alignment. The analytical count for a settled vector $d$ is the sum of $(d_{i-1}-d_i)\bmod 4$ with a leading zero. Moves at position $i$ alone change this boundary difference. The least nonnegative residue gives its required number of turns. A different computation must check this price.

| Phase | S clear | S disrupted | V clear | V disrupted | X clear | X disrupted |
| --- | --- | --- | --- | --- | --- | --- |
| Stage | 001100 | 001100 | 111100 | 000001 | 000000 | 000000 |
| Settle 1 | 000003 | 000003 | 333000 | 000000 | 333333 | 111111 |
| Settle 2 | 000022 | 000022 | 000111 | 222222 | 003333 | 333333 |
| Settle 3 | 111111 | 111111 | 111000 | 333000 | 000111 | 100003 |

The workload includes plain decisions with a visible tie between X and V, and an extended case where even the best route may fail. The odd final dial on X forces an odd number of turns. We predict **no mean delivery gain** from the first saved call here. The next saved call should unlock jobs. Retain both contrasts even if these predictions fail.

## Pipeline and acceptance

Stage and settle cost one call each. Apply repairs and conversion as above. A submission and readback audit cost two calls jointly. Never start a pair without two calls left. A stale submission is rejected without mutation. Its audit reveals the true binding. Retry once if the pair fits. Only an exact product in the requested format with a valid seal can be published to the live target. Public state starts as three old entries. Every prefix must preserve the two other entries and archival seal. A successful job requires publication to the correct address and an exact audit. Retain all timeouts, even those with an unused call. No preemptive stopping. Traces follow A4’s schema and action labels, adding turn and convert. A private unsealed draft never weakens the archival seal.

For a compatible cached route with repair count $r$, conversion flag $P$ and stale flag $Z$, completion needs $C=4+r+cP+2Z$. For the inspected control set $Z=0$. Prediction uses arithmetic only. Execution must mutate drafts, charge calls and inspect publication. Record the first unpaid operation or pair (repair, flatten, reseal, convert, submit or retry), wrong format or delivered. A failed job can consume more calls at a lower price if a formerly blocked pair now starts.

## Exact endpoints

The primary endpoints are the price-specific change in weighted Sprint delivery $S$ and realization gap $G=V-S$ from two calls, plus both adjacent savings. Freeze the identities of rescued and lost jobs. Compare the analytical changes with predicting no change for each intervention. Also test the numerical shortcut of carrying bookbinding’s predicted delivery gains unchanged to clocks. Use signed errors (forecast minus actual), absolute errors, mean absolute and maximum errors in percentage points for the four baseline contrasts, keeping the two clock transfer comparisons separate. Use exact integer weights for decisions. Report plain and extended raw successes, safety, charged calls, rejected submissions, guarantees under all disturbances, and losses $V-W$ and $W-S$ separately.

Rows follow the above enumeration. Fields are Sprint route, full repair count, required calls, consumed calls, stop reason, success and rejection flags, best continuation route and success, optimal route and success. Required calls would be null for incompatible formats. Totals use weighted units except raw plain and extended counts. All stop counts include zeros. Pair codes in each contrast use 0 neither, 1 before only, 2 after only, 3 both. Precommit all settings and outcomes. A single wrong field, route, outcome, paired identity or aggregate rejects exact agreement. Any information leak, changed price outside conversion, forbidden write, altered seal, skipped audit, A4 baseline drift or failed integrity check invalidates the comparison.

Freeze the protocol, predictor, readable forecast and exact numerical record together in a local SHA-256 manifest. Record that manifest’s fingerprint in the conversation before the first run. This records local custody without an external timestamp authority. Keep the old predictions if a discrepancy appears and report it. No fitting, paid calls, live Figma work or changes to the main CAPE documents.
