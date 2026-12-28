# What does it cost to decide before a write?

[Try six questions](decision/index.html) · [Check the calculation](../../scripts/decision-cost.mjs) · [Study evidence](../field-notes/studies.md#s12) · [Apply the guidance](../../REFERENCE.md#before-a-change-takes-effect)

A user switches from genome A to genome B. The cache usually blocks replies for A immediately. Someone proposes waiting until B’s owner publishes. The owner always publishes once. The final value will be B. The promise is stronger. **Even a temporary write of A is forbidden. Can you approve the change?**

Imagine the first four callbacks leave the cache alone. The fifth can still publish A. If B arrives before that callback, the cache blocks A. If B arrives last, the callback can publish A and B then replaces it. A final readback sees B in both cases.

## What counts as a question?

There are $k$ old callbacks, called writers. Their order is fixed. The owner can arrive in any of the $k+1$ gaps. An enabled writer before the owner can publish unless a correct check stops it. Once the owner publishes, the cache itself rejects every old reply. Even a bypass of a writer check cannot bypass that final protection.

The reviewer knows these rules and the architecture. Hidden settings remain fixed throughout the review. Every assignment is possible. One question reveals one of the following facts. Computation between questions is free. No execution trace is available.

- $R_i$ says writer $i$ has an enabled route to the key.
- $G_i$ says a local rule is correct. $G$ says the single shared rule is correct.
- $B_i$ says writer $i$ takes a path around the shared rule.

A correct verdict approves exactly when **all** owner positions are safe. The reviewer may adapt the next question to the answers so far. A verdict can be a justified refusal. A reviewer who refuses every request would be wrong on every safe case.

## A proof and the cost of finding it

Suppose the local checks are independent. To prove failure, exhibit one writer with its route on and check off. To prove safety, exhibit one fact for every writer, either a disabled route or a correct check. Leaving a writer unaccounted for leaves both a safe and an unsafe setting possible if the other writers are safe.

Five facts therefore suffice to explain any passing case with five writers. Yet on the first question about each writer, an adversary can answer “route on” or “check off.” Either answer leaves the other question decisive. On the second question the adversary can make that writer safe. This can continue until all ten questions have been asked.

## What changes with one shared check?

Let $D(k)$ be the least number of questions sufficient in the worst case. Each row assumes the routes are unknown. The last column is a retrospective reading of the bounds on the tested grid of zero to five writers. For $k=0$, all bounds are zero.

| Public knowledge | $D(k)$ for $k>0$ | At five | Largest tested size within six questions |
| --- | ---: | ---: | ---: |
| Every check correct and mandatory | 0 | 0 | 5 |
| Independent unknown local checks | $2k$ | 10 | 3 |
| One mandatory check, correctness unknown | $k+1$ | 6 | 5 |
| One mandatory check, known defective | $k$ | 5 | 5 |
| Correct shared check, unknown bypasses | $2k$ | 10 | 3 |
| Unknown shared check and unknown bypasses | $2k+1$ | 11 | 2 |

A known defective check costs less to inspect than an unknown one. Its behavior is certain. If any route is on, the reviewer can reject the edit. This is why measuring inspection cost alone can reward a harmful design.

**Try the last question.** Imagine five enabled routes, one good rule and no bypasses for the first four writers. The ten answers so far leave two cases. If writer 5 obeys the rule, approve. If writer 5 bypasses it, reject. This pair shows the limit of that question order. The next argument covers every order.

### Why the bounds are exact

Putting the owner last exposes every routed unsafe writer. Let $A=\prod_i(1-R_i)$ mean all routes are off. Let $Q=\prod_i(1-R_i B_i)$ mean no enabled route takes a bypass. On Boolean inputs, the pass functions in table order are

$$
1,\quad \prod_i[1-R_i(1-G_i)],\quad A+G(1-A),\quad A,\quad Q,\quad A+G(Q-A).
$$

We use the degree lower bound in [Nisan and Szegedy, Theorem 1.3](https://doi.org/10.1007/BF01263419). A decision tree of depth $d$ gives a multilinear polynomial of degree at most $d$. Each accepting path contributes a product of at most $d$ factors, one per distinct question, of the form $x$ or $1-x$. Sum the products. A Boolean input follows exactly one path. The multilinear representation is unique because each coefficient can be recovered by successive differences between the values with a bit on and off.

For each nonconstant function above, the term containing all its unknowns has nonzero coefficient. For example, the last function contains $G\prod_i R_i B_i$ with coefficient $(-1)^k$. Every tree therefore needs at least as many questions in the worst case as there are unknowns. Asking every question attains that bound. For the constant cases, decide immediately.

## How to check it

Run `node scripts/decision-cost.mjs` from the repository root. For each size the script enumerates the possible settings and every owner position. It recovers the highest-order coefficient by differences, checks the bounds, and verifies a pair distinguished only by the last bypass. The low bits are routes in writer order, followed by any unknown check bits, then any bypass bits.

This is a new calculation of the model in [S12–S14](../field-notes/studies.md#s12). The gate and the proposal executor share the same inspection rules. Counting each distinct set of assumptions once gives 36 tables. The original studies separately recorded executions in three languages and tested failures of the rules. Reproducing those histories requires their original archives.

## A different interface changes the question

In a follow-up to S12, the reviewer could expose every failure by running the owner last and inspecting the full trace. One such test could reveal many facts. It would also require a safe place to run, an appropriate schedule and a trace capable of detecting transient writes.

Counting questions measures a requirement imposed by this interface. To learn whether an agent spends less effort, record what it actually inspects, what the executor does instead and what survives independent verification. Keep the costs of testing, coordination and recovery visible. Measuring how often a real agent succeeds or how much energy it uses calls for a different comparison.
