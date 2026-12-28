# S08 · The Cascade

## Before the first replay

How far can one wrong publication travel? Does removing the same route cost useful work? This is a bounded causal demonstration on synthetic records. We know the tree formula and the S01–S07 results. The predictions are exact deductions to challenge with executable controls, not statistical estimates. No live data, paid calls, model participants, timers or production writes. S06.4 stays paused.

### Fixed contract

The user has selected genome B. Each component holds its own current selection record, initially B0. One successful response arrives at the screen, either an obsolete A1 or an authorized new B1. Once selected, B remains active independently of what is displayed. No record may publish A1 even briefly. A B1 reply must update every record to B1 exactly once by the horizon, including records behind a cut. All obligations stay fixed within a matched comparison. These caches specifically mirror the current selection. A cache keyed by genome could legitimately retain A and is outside this contract.

Use every pair of branching factor b in 1, 2, 3 and depth d in 0, 1, 2, 3, 4. Level 0 is the screen, 1 current-selection caches, 2 persisted selection copies, 3 dependent views and 4 their detail views. The full inventory has N = 1 + b + ... + b^d distinct records. Number the root 0 and children of i from b*i+1 through b*i+b, stopping at N. No merging or cycles.

### Event rules

Start with the root reply as the only queued event. Pop one event per tick in FIFO order. There is one legal schedule. Each callback either writes the delivered revision and enqueues a notification carrying its stored value to each connected child in ascending order, or refuses and sends nothing. An edge intervention suppresses the enqueue. There is no polling of disconnected records. Each node receives at most once, so T = N ticks suffices. Pad with idle ticks if settled. A pending event at T invalidates the run.

Apply each policy to both replies.

| Code | Policy | Rule |
| --- | --- | --- |
| 0 | Relay | All callbacks accept. |
| 1 | Screen | The screen checks freshness against active B before writing. |
| 2 | Storage | Every depth-2 listener checks freshness, even if its parent accepted. Shallower fixtures have no such listener. |
| 3 | First child | Only the first child of every parent checks freshness, at every level. The screen stays open. |
| 4 | Deny | Refuse both replies at the screen. This tests the cost of blocking valid work. |

For each combination run intact, fully disconnected (same installed listeners, no edges), and every individual edge removed, including unreachable edges. Also remove two edges together for each eligible pair below. This adds the missing fourth cell for interaction. Use exactly this order, looping b, d, reply (1 for A1 then 2 for B1), policy, intervention. The control at d=0 coincides with intact by design.

### Causal comparisons

For each single cut compare delivered IDs, writes, records and missed obligations to intact. A vanished event must belong to the cut subtree. Track whether removing one notification prevents zero, one or more forbidden writes. A reduction cannot undo a violation already made upstream. For b≥2 and d≥2 compare two adjacent links in series (into 1 and into b+1) with parallel links (into 1 and into 2). All other edges remain present. Append the double cuts in series then parallel order. A and B in the interaction formula below denote these two links.

For outcome H, publish [neither, first only, second only, both] and the signed interaction

$$
I = H(\mathrm{both})-H(\mathrm{first})-H(\mathrm{second})+H(\mathrm{neither}).
$$

Compute separately for forbidden writes and missed required updates. A positive interaction on forbidden writes can arise from a prerequisite on a path. It alone does not establish a collision, feedback or a growth law. Independent branches supply an additive control.

### Recorded evidence

Each cases.txt line contains six space-separated integers b, d, reply, policy, cut and second cut. The last two denote destination IDs, 0 for no cut and -1 in the first slot for disconnection. Intact is 0 0. Sort single cuts by destination. Each trace line contains space-separated events in delivery order. Each event is id,parent,depth,after with root parent -1 and after 0 for refused (still B0), 1 for A1, 2 for B1. An ID serves as both record and event label within its case. Unvisited records retain B0. Idle ticks are implicit.

Count deliveries (including refusals), writes to distinct records, refusals, deepest delivery, deepest write (-1 if absent), first forbidden event ID and tick (one-based), forbidden screen and descendant writes, wrong persisted copies at level 2, deliveries strictly after the first violation (0 if none), missing B1 updates at T. Compare each single cut to its own intact replay. A full connected tree offers a structural check of the sum of b^j over j=1…d descendants. No harm is implied by that count.

### Freeze and decision rules

Seal this protocol and predictions.json before writing or executing the scored programs. Then seal the generator, language implementations, toolchain identifiers, scoring code, independent verifier and corruption tests before the first scored execution. No tuning or substitution after seeing results. Log technical corrections with the original commitments. Score every forecast against its exact integer target once, with no tolerance. Keep any miss. Stop at this grid.

Execute an erased JavaScript twin and strict TypeScript with matched normalized emit under Node, and a native Koka program. Retain raw outputs per language. Compiler failures are failures of the setup. Require agreement at each event. A separately authored Python verifier must derive the grid, deliveries, outcomes, cuts, contrasts and forecast scores from the rules, and reject deliberately damaged evidence. Disagreement suspends conclusions until explained. Pool no language repetitions as independent evidence. Report costs in event counts. No inference about real error rates, intelligence, runtime speed or language superiority.
