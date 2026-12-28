# A3 · The work we automated away

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/counterexamples/a3-work` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive ledger](index.html) · [Dated predictions and rules](FREEZE.md) · [Full sweep](results.json) · [Independent verifier](verify.mjs) · [Research program](../../../../docs/series/adversarial/README.md)

**Decision. The unconditional abstraction prediction fails for one bounded policy on exports. The criterion for changing practice fails.** Requiring a routing record improved verified exports by 7.29 percentage points over automatic handling, 3.19 over optional filing and 20.18 over copying unrelated data. The entire gain over automatic arose **after the requirement disappeared**. Private rehearsal reproduced the gain with eight fewer calls per run. The directory comparison tied automatic, and refreshing the requested route gave perfect results on both tasks.

## A one-change witness

Open **One late change** with field exports, reuse and 24 training calls. Two independent phases pay for eight and four jobs respectively. Source letters name permanent keys. Destinations 1–4 designate addressable columns. The notebook below keeps one remembered destination per source in alphabetical order.

| Moment | Automatic | Mandatory |
| --- | --- | --- |
| Before training job 7 | Has seen D → 4. | Has seen D → 4. |
| The routes change from 1234 to 4321 | Jobs 7 and 8 request B. Seeing B supplies no new binding for D. | Each record includes D → 1 as well as B → 3. |
| End of training | 8 verified in 16 calls. Notebook 1334. | 8 verified in 24 calls. Notebook 4321. |
| Transfer job 1 asks for D | D → 4 is stale. The guard rejects it. A fresh read and retry succeed. 4 calls. | D → 1 works. 2 calls. |
| Transfer job 2 asks for B | A changed assignment requires 4 calls. | A changed assignment requires 4 calls. |
| After 8 transfer calls | 2 transfer successes, 10 overall. | One more job fits. 3 transfer successes, 11 overall. |

The rejected write does no damage. Neither controller gets an answer from the routing record. Copying every binding puts new information into a notebook the agent already knows how to consult. This is the smallest mask in numeric order that gives mandatory preparation a strict win over all three comparators. With no changes in training, all workflows tie. No gain occurs at any training-call prefix against automatic in any primary reuse schedule.

## Model and costs

Each directory request gives a row name and replacement title. Each export request gives a source and a value to place in the corresponding destination column. There are four keys and four slots. The checker observes the true bijection, the payload and an immutable stamp. Each request begins from an independent fixture and only the agent’s memory carries forward. A target must be written to the right slot and audited. Every other slot and the stamp must be preserved. All actions take place in the simulator.

At each step the agent can inspect a binding by key for one element inspection. It remembers up to four bindings and one bit recording whether its previous attempted job incurred rejection. The directory controller uses an array and the export controller separately implements a most-recent-first list. There is no eviction. **Reuse** trusts a remembered binding or reads on a miss. **Refresh** inspects the requested key unless it has already been inspected during that job. No controller knows future assignments. There are no ties or hidden plan search.

| Training workflow | Required record | Inspections for the record | Calls for the record |
| --- | --- | ---: | ---: |
| Automatic | Delegate | 0 | 0 |
| Mandatory | All four current key–slot pairs | 4 | 1 |
| Optional | Same four pairs if the previous attempted job had a rejection | 4 when invoked | 1 when invoked |
| Unrelated | Four fixed key–slot pairs from a separate alphabet | 4 | 1 |
| Private rehearsal | Read the real table, delegate submission | 4 | 0 |

Both automatic and optional controllers have the private rehearsal variant. The gallery shows their identical ledger once. Every routing inspection updates memory by the same rule. In the **answer supplied** control the server gives the correct destination regardless of memory. This avoids lookup while preserving every administrative requirement. The **optimal control** obtains the same destination by inspecting the requested binding when necessary.

For funded job $i$, let $f_i$ indicate a filed record, $u_i$ a full four-element read, $q_i$ a first keyed inspection, and $r_i$ a retry. Then

$$
C_i=f_i+2+2r_i,\qquad E_i=4u_i+q_i+r_i.
$$

Every attempted write costs one call and its audit another. The guard refuses stale routes identically across workflows. A retry needs a fresh inspection, write and audit. One retry suffices because assignments stay fixed within a request. If the first attempt and its required work cannot fit, the request earns zero and consumes nothing. A rejected first attempt still consumes calls if the retry cannot fit. No final state can change the already charged history.

The training budget is 24 calls and 48 element inspections. Transfer has eight calls and 24 inspections, with no carryover of unused allowance. Every workflow delegates the record in transfer. Computation inside a table lookup, transport, time, rendering and the independent verifier cost no calls. The two resources have no assumed exchange rate.

With training allowance $B$ and unavoidable filing price $f$ of one for mandatory and unrelated or zero otherwise, an optimal score in requests is

$$
V^*(B)=\min(8,\lfloor B/(2+f)\rfloor)+4.
$$

Every successful job requires the stated calls. Refreshing the relevant binding once attains this bound using at most five inspections per training job and one per transfer job. The exact optimum is the same or higher when filing is voluntary. At 24 training calls it is twelve in every arm. The bounded reuse controller is where the difference appears.

## Frozen comparisons

The [registration](FREEZE.md) fixes training names, permutations, display order, controllers, budgets, scoring and decision thresholds. Three repeated-name demonstrations were exercised before the scored sweeps and excluded from them. We evaluated the directory first and the held-out export family second. Each family crosses all 128 seven-transition masks with four consistent cyclic relabelings and two display orders. Four previously unseen permutations form the transfer block. Each job carries equal weight. All reported full-workload counts below use 1,024 schedules × 12 jobs per family and arm.

### Reuse at the primary budget

| Family | Workflow | Training / 8,192 | Transfer / 4,096 | Total / 12,288 | Calls spent | Inspections | Worst / 12 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Directory | Automatic | 8,192 | 2,048 | 10,240 | 31,232 | 9,472 | 10 |
| Directory | Mandatory | 8,192 | 2,048 | 10,240 | 32,768 | 34,816 | 10 |
| Directory | Optional | 8,000 | 2,048 | 10,048 | 30,576 | 13,608 | 9 |
| Directory | Unrelated | 6,312 | 2,112 | 8,424 | 32,064 | 32,800 | 8 |
| Directory | Rehearsal | 8,192 | 2,048 | 10,240 | 24,576 | 34,816 | 10 |
| Export | Automatic | 8,192 | 2,176 | 10,368 | 30,208 | 8,704 | 10 |
| Export | Mandatory | 8,192 | 3,072 | 11,264 | 32,768 | 33,792 | 11 |
| Export | Optional | 8,192 | 2,680 | 10,872 | 30,240 | 13,064 | 10 |
| Export | Unrelated | 6,352 | 2,432 | 8,784 | 31,904 | 32,936 | 8 |
| Export | Rehearsal | 8,192 | 3,072 | 11,264 | 24,576 | 33,792 | 11 |

### Same request, same schedule

| Family | Opponent | Mandatory only | Opponent only | Both | Neither |
| --- | --- | ---: | ---: | ---: | ---: |
| Directory | Automatic | 0 | 0 | 10,240 | 2,048 |
| Directory | Optional | 192 | 0 | 10,048 | 2,048 |
| Directory | Unrelated | 1,880 | 64 | 8,360 | 1,984 |
| Export | Automatic | 896 | 0 | 10,368 | 1,024 |
| Export | Optional | 392 | 0 | 10,872 | 1,024 |
| Export | Unrelated | 2,528 | 48 | 8,736 | 976 |

In both families, private rehearsal matches mandatory on every request. Refresh, optimal and supplied-answer controls each achieve all 12,288 requests in all tested arms at the primary budget. Even with the answer supplied, compulsory filing still adds 8,192 calls and 32,768 inspections. No protected slot was changed in the entire grid.

**Why the families disagree.** In the directory the first two transfer targets require changed bindings for both automatic and mandatory. Each controller spends four calls per request and exhausts the transfer allowance. On exports, D and A keep the final training routes on transfer jobs one and three, while B changes on job two. Mandatory retains fresh training bindings and needs just one retry over the first three jobs.

Automatic last saw D on training job four and A on job five. To remember both correctly, the fourth transition must leave routes fixed. The final three transition updates must also cancel. Their three possible nonzero XOR translations cancel only when all three occur or when none occurs. This gives $2^3\times 2=16$ masks where automatic also completes three transfers. The remaining 112 masks cost one verified request apiece, hence $112\times 8=896$ extra successes under mandatory filing. This deduction followed the sweep. A first draft of the regression assumed consecutive mask indices and failed. The corrected test checks this cancellation condition directly.

### Ties and reversals

- With no training changes, reuse gets 10 directory jobs or 11 exports under every arm. With changes at every step, the first four workflows in table order score 10, 10, 9, 8 in the directory and 10, 11, 10, 9 on exports.
- Reduce training from 24 calls to 23. Automatic now beats mandatory on exports by **10,128 to 9,728** requests. Optional scores 10,680. A mandatory eighth record no longer fits. The full 16–32 sweep is retained.
- **Exploratory follow-up after measurement.** Let unused training calls carry into transfer, up to a cap. Keep inspections and all training history fixed. The gallery uses one representative per mask, with 1,536 requests in each family. At zero carry, the export reuse scores are 1,296 automatic, 1,408 mandatory and 1,359 optional. With just two spare calls permitted, optional reaches **1,438** and overtakes mandatory, which stays at 1,408. Automatic reaches 1,329. Private rehearsal reaches 1,536. This sensitivity is outside the primary decision rule.

## Decision boundaries

One bounded export policy clears the strict rule, so a universal prediction that compulsory work can never help fails on this model. Three of four family × policy comparisons fail even to achieve a strict win over automatic. The export reuse margin over optional is only 3.19 points. The five-point practice criterion fails. An always-refresh policy already achieves the ceiling. The result supports an investigation of when agents choose to rehearse relevant state. It gives no general reason to require a record.

The explicit memory rule, a limited reuse strategy, selected transfer permutations and nontransferable budgets matter. In particular, extra rehearsal privately initiated by the agent gives the same memory at lower cost. These are finite schedules, with no claim about their frequency, psychological attention, intelligence or real model behavior.

## Independent checks and reproduction

The [simulator](model.js) updates permutations incrementally. The [checker](verify.mjs) derives each route from the entire mask prefix, independently reconstructs preflight decisions, charged reads, remembered values, audit contents and protected slots, and checks aggregate counts and the optimal bound. [Tests](model.test.mjs) inject a wrong destination, omitted call, future binding and corrupt stamp. All must be rejected. A representation correction after the first sweep replaced four single-symbol placeholders in the unrelated task with four two-digit pairs from a disjoint alphabet. Inspection count, filing cost, memory behavior and every snapshot value remained unchanged. The corrected full replay reproduced the saved ledger byte for byte.

In [results.json](results.json), `data[familyIndex].byMask[mask][budget−16]` indexes a profile. Each profile references one signature per entry in `configurations`. The signature has three twelve-character strips separated by slashes. The first records first-pass completion (`+`), repaired completion (`r`), funded failure (`x`) or no attempt (`.`). The next two give calls and inspections per request. All eight symmetry copies are simulated and checked before sharing a signature. The `totals` arrays follow budget and configuration order. The `postHoc` section keeps the separate cap sweep.
