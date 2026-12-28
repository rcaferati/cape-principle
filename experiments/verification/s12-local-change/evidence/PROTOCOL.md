# S12 · The Local Change

## Pre-execution commitment

How many facts suffice to judge the same cache edit as a system grows? The primary result is the minimum number of true answers sufficient to force the verdict in a particular configuration. Finding those answers without knowing that configuration is a different task, reserved for S13. This is a deterministic model, with no production data, paid services or live agent trials.

## The change

One edit requests revision 1 of a protected key at time 0. The key is empty. Revision 0 replies from earlier requests are already waiting. The owner will publish fresh revision 1 once. The edit moves the time at which the protected cache stops accepting old revisions.

- **0 · Original.** Raise the protected cache's minimum accepted revision to 1 when the user edits.
- **1 · Proposed.** Leave the minimum at 0 until the owner publishes. In both programs the owner sets the minimum to 1 and writes revision 1 atomically.

The desired revision is already 1 at time 0 in both programs. A local guard, when present, checks this intent before the cache checks its own minimum. No other rule changes. Every old write to the protected key is forbidden, including one later overwritten. Require exactly one owner publication, final protected revision 1 and all routed private updates exactly once by the end of slot **T = 6**. No other writes are allowed. Private keys are distinct, still at desired revision 0, initially empty, with minimum 0. Missing a required update fails the run. A configuration passes only if every legal schedule passes. Evaluate both programs. Suspend interpretation if the original fails in any case.

## Public structure, hidden facts

At size n there are n numbered module positions. Module 1, when present, is always connected to the protected key. Vary the other modules.

| Code | Added modules | Coupled writers k |
| --- | --- | --- |
| U | Unrelated, subscribed to a different event. Their slots do nothing. | 1 |
| P | Private, eligible to write only to their own key. | 1 |
| C | Coupled, eligible to write to the protected key. | n |

Use n = 0 and 1 with C alone as the shared anchors, then 2, 3, 4 and 5 with U, P and C in that order. At zero there are no writers. Structure, schedules and semantics are known. Hidden configuration x ranges from 0 through 4^n−1 in each structure, without correlations or exclusions. Bit 2(i−1) is route Rᵢ, bit 2(i−1)+1 is guard Gᵢ for one-based module i. Low bits come first. These bits exist even for unrelated modules, where they configure handling of the other event. A query returns one bit of x. There are no aggregate questions, traces, identity hints or verdict oracles in a review. No prior distribution is assumed.

Visit the module positions in ascending order. Insert the owner after exactly g positions, g = 0 through n inclusive. This is every legal interleaving of the fixed FIFO and one independent owner. Consume every position, including unrelated and disabled ones. Pad the end with idle slots to T. No other input, retries or concurrent commits. For n = 0 there is just one schedule. Each history starts from scratch.

## Recording

Generate cases in order n, structure, x, gap g, version (original then proposed). One line per history with these five fields separated by single spaces, for example `2 P 1 1 0`. Every file of lines ends in LF. Emit six space-separated tokens, one per slot. The token starts with the first applicable action below and ends with its module number (0 for owner or idle). A slash and the protected revision after that slot follow. Use a dash for an empty protected key. Examples include `W1/0`, `N0/1`, `F2/-`.

1. Owner slot N writes the new revision. Padding I changes nothing.
2. U modules after the first give U, regardless of hidden settings.
3. If the route is off give D.
4. If the guard is on and the reply is older than its key's desired revision give G.
5. If the reply is older than its key's cache minimum give F.
6. Otherwise commit. Give P for a required private save and W for a forbidden protected save of revision 0.

Retain all inputs and language traces. For each version and configuration report per-gap forbidden write count, missed required updates, private save count, first forbidden slot (one-based, −1 if absent) and final protected revision. A failure in any gap rejects the change even if the last state agrees in every gap.

## Minimum evidence and lower bounds

For a public size and structure let V(x) be the all-schedules verdict for one version. Query sets are integer masks on the same 2n bits. A set Q forces the verdict at x iff every y satisfying ((x XOR y) AND Q) = 0 has V(y) = V(x). Define

$$
C(x)=\min_{Q\text{ forces } V(x)} |Q|.
$$

Compute this from the recorded truth table. A missing full-information verdict is an error. Save the minimum size, every minimum mask sorted numerically, and for **every** smaller mask an explicit y with equal answers and opposite verdict. Order smaller masks by increasing numeric mask, store the smallest such y as a parallel list. For a constant verdict the unique minimum mask is 0 and the witness list is empty. A proposed forecast about a particular certificate size fails if any named case violates it. Compare passing and failing configurations separately. A short proof of failure need not be easy to discover.

Freeze the protocol and integer forecasts before writing scored programs or executing cases. Then seal the grid, programs, shared toolchain identifiers, scorer, independent reconstruction and corruption tests before the first execution. Record exact matches and misses once. Preserve failures. Suspend conclusions on any runtime disagreement or unsuccessful independent verification. Check all original and proposed histories in JavaScript erased from strict TypeScript, compiled TypeScript and native Koka. Require equal normalized JS/TS output. Reconstruct every slot, verdict and minimum proof in Python using an independent method. Check every lower-bound witness, the interactive payload and detection of corrupted evidence, including common faults.

The display must support hiding the configuration, submitting queries within a budget, inspecting remaining possible verdicts, revealing counterexamples and replaying original and proposed schedules. Count facts, updates and observed violations separately. The study does not estimate human effort, search cost, tokens, model intelligence or relative language quality. The two bits per module and the topology are part of the question. No two-mechanism interaction contrast is needed for this single-edit verdict.
