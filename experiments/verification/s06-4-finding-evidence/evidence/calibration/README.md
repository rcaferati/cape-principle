# S06.4 · How much does the order of effects matter?

[Calibration tables](RESULTS.md) · [Study plan](../PLAN.md) · [Original L1 study](../README.md) · [Offline data](offline.json) · [Independent replay](verify_levels.py)

**Offline only.** The original six objectives remain intact as L1. Six L2 cases introduce different evidence requirements. Their six L3 counterparts add failed replies and competing revisions. All 18 cases passed independent replay. No participant sessions have run, no API calls were made and behavioral predictions remain open.

## What changed the decision?

On B, the same six objectives have **49 complete triples on L2 and six on L3**. A complete triple exposes all 20 single-writer policy substitutions. We can separate two reasons a promising test stops working by replaying the same 504 choices three ways.

| What the replay enforces | Complete triples | Lost at this step |
| --- | ---: | ---: |
| Requested modes, all replies successful and fresh | 49 | — |
| Also enforce the actual failures | 26 | 23 |
| Also compare each revision with the live row | 6 | 20 |

The sets are nested for these fixtures. C has the same inputs and results. We counted each set once using B. We deliberately required one complete L3 triple per objective and at least two apparently complete triples when overlooking revisions. These counts characterize the selected cases. They do not estimate how often such conflicts occur in production.

**A test can contain the right input while giving no evidence about its policy.** In the distributed JavaScript delivery task, the triple P9, P2 and P7 catches 20 mistakes on L2. It still appears complete if we account only for failures. It catches 18 on L3.

- In P9 the depot writer publishes revision 3. The route writer then receives a retry at revision 2. The live row blocks it even if the route policy incorrectly allows every mode.
- In P2 the ETA writer publishes revision 5. The handoff writer receives a restore at revision 4. The stale reply conceals a handoff policy that mistakenly permits only refreshes and manual replies. P7's handoff fails outright.
- Replace P2 with P4. The route writer now sees an informative restore and the handoff sees an informative retry. The resulting P9, P4 and P7 triple exposes all 20 faults.

The [rehearsal tests](calibration.test.mjs) check this example in both B and C. The [Python tests](test_verify_levels.py) independently replay all three timing assumptions.

## Does this avoid the ceiling?

| B or C selection rule | L1 coverage | L2 coverage | L3 coverage | L3 complete choices |
| --- | ---: | ---: | ---: | ---: |
| Uniform random | 85.00% | 91.07% | 84.25% | 1.19% |
| Maximize writers with both a write and a rejection | 100.00% | 95.76% | 90.94% | 3.09% |
| Optimize using modes alone | 100.00% | 100.00% | 91.94% | 13.60% |
| Also account for failures, assume fresh revisions | 100.00% | 100.00% | 95.29% | 30.42% |
| Greedy with exact marginal fault coverage | 95.83% | 99.93% | 97.92% | 65.28% |
| Exhaustive optimum | 100.00% | 100.00% | 100.00% | 100.00% |

**The number of choices is a poor guide to difficulty.** L2 has 84 triples versus L1's 15 pairs. Its greedy score is higher. L3 separates rules that track previous writes from rules that ignore them. It still permits a perfect strategy.

**An exact shortcut survives.** For a single-writer fault, both programs have the same state up to that writer. Replay only the reference and retain each writer's successful modes that beat the revision then visible, including eligible modes the policy rejects. M needs all three automatic modes to rule out every extra permission. A needs two distinct modes. R, F and S each need their permitted mode and one other. This rule classified all 3,294 sets correctly as complete or incomplete without simulating mutants. It does not rank incomplete sets. Finding the qualifying inputs still requires tracking the live state on L3.

**The CAPE distinction.** A and B have identical random means per objective. Moving the modes among writers raises the maximum from 19 to 20. Which strategies benefit depends on the choices they make. For example, the two strongest checks taken independently lose coverage from A to B on L1, while the corresponding three-check rule gains coverage on L3. B and C give a decision rule operating on decoded data identical information. Only a participant comparison can tell us whether presentation helps an agent discover and apply a strategy. C also uses fewer tokens. A behavioral difference would combine alignment and compactness.

**Before freezing.** Keep L1 as a calibration control, L2 as the matched fresh comparison and L3 as the strongest candidate for testing interacting effects. Keep five percentage points as a proposed practical benchmark. If B matched greedy on L3, perfect C could improve mean coverage by only 2.08 points even though the complete-choice rate could rise by 34.72 points. Record complete choices, gaps, patch outcomes and missing outcomes separately. The 216 briefs are a candidate bank. The proposed budget remains 72 sessions. Level allocation, scoring priorities and numerical predictions still need a decision.

## Design and controls

| Level | Requests | Choices | Writer policies | Public inputs |
| --- | ---: | --- | --- | --- |
| L1 · Complementary evidence | 6 | 2 of 6 | R, F, S in two group patterns | Original fresh replies |
| L2 · Heterogeneous evidence | 6 | 3 of 9 | M, R, F, S, A once each | Fresh replies |
| L3 · Interacting evidence | 6 | 3 of 9 | Exactly L2 | Same modes, failures and tied or older revisions |

All five policies accept manual replies. M adds none, R retry, F refresh, S restore, A all three. The three safety checks for login, success and freshness still run automatically outside the policy budget. Within each level and request, source, patch, test budget and fault bank match across menus. A is the limited list. B permutes the mode columns while retaining the list format and event schedules. C transposes B into a writer-by-preview matrix.

- **Selection.** An [exploratory sample](screen.mjs) of 400,000 fresh nine-row menus with three appearances per mode per writer produced a minimum of three complete triples. That sample allowed repeated rows and provides no impossibility proof. The final [deterministic search](fixtures.mjs) requires distinct rows. It uses mode frequencies 2, 3 and 4, rotating all six permutations across domains. Each writer receives each mode 18 times per level and interface. The random mean matches exactly within each trio.
- **Matching.** Each L3 row has an adjacent tie or inversion. Five of the nine include a failed reply. Every menu has a failure, a tie and a stale reply that actually block an otherwise allowed reference write. Each scenario keeps its L2 positions, labels and correct patch. The search retains the first fixture meeting the structural constraints. No participant scores informed selection. L1 to L2 changes several factors together. L2 to L3 isolates the schedule in the simulation, while the written prompt also gains status and revision details.
- **Execution.** The original archive is checked by SHA-256 and reverified. Every reference and its 20 substitutions run against the same 366 reserved histories in distributed and guarded JavaScript and TypeScript. L2 and L3 reuse the same 120 substitutions. Each history checks all actions and intermediate states. A grouped edit and an explicit five-writer edit must agree with the compiled callbacks. Every uniform policy fails.
- **Verification.** The two independent Python checks reconstruct the task scores and decode the actual briefs. The JavaScript pass rehearses all 13,176 reference choices across the four variants. Both or all three IDs lock before feedback. B and C feedback must match. Candidate labels and positions in the 24 unique L3 complete selections each appear eight times for B and C.
- **Strategies.** The [tables](RESULTS.md) give all nine rules. Individual strength sums single-preview scores. Greedy adds the largest unseen fault count at each step. Both use true fault information as analytical benchmarks. Publish and contrast use reference write outcomes. Diversity sums distinct modes per writer. The two timing approximations optimize under their own assumptions, then receive the real score. Random and exhaustive selection bound the comparison. Ties are uniform across maximizing sets, or among the best continuations at each greedy step. Reported probabilities describe these rules, not observed agents.

## Reproduce

Run `node scripts/contribution.mjs test experiments/verification/s06-4-finding-evidence` from the repository root. This checks the recorded menus and the three levels independently. To repeat the optional build with the [L1 toolchain](../README.md#reproduce-or-inspect), use `python3 -B scripts/extended.py S06.4 --native`. Both commands reconstruct the required directories in temporary storage.

The [archive](offline.json) contains search metadata, canonical probes, masks, choices, reference patches and 144 new briefs. The 72 L1 briefs remain in [their original archive](../offline.json). From this directory, use the goal codes in the [tables](RESULTS.md#per-objective) to display a single brief without its answer key.

```sh
python3 -B report.py --brief L1 RRRFS A distributed js
python3 -B report.py --brief L2 MRFSA B distributed js
python3 -B report.py --brief L3 MRFSA C distributed js
```
