# The Shortest Crossing · Protocol 07

**Minimize unnecessary reasoning. Preserve the capacity for necessary reasoning.**

When can a worker stop searching with sufficient evidence? Under a shared work limit, does the effort saved justify the effort spent checking? This tests stopping rules on finite maps, with no hidden travel information or live services.

## The four specifications

- **Objective.** For each map answer F, reach Pier within 15 minutes inclusive or correctly report no timely route, and T, find a fastest journey. A tie for fastest is acceptable. Score truth and sufficient justification separately.
- **Environment.** Directed positive integer travel minutes. Each job starts at Central (S) and ends at Pier (P). The reader sees the full map. The worker's protocol processes edges only by expanding the next path in its queue. It cannot use the evaluator's solution. No service delays or effects on other jobs.
- **Resources.** Travel minutes and planning work are independent. Inspecting one outgoing edge costs one work unit. Checking one previously unchecked open path's lower bound costs b units. Validating a submitted route costs one unit per leg. Summation, queue maintenance, comparison of already checked bounds and offline evaluation are free. There is no refund for failure.
- **Agent.** All workers use the same search, memory, tie rule and final certification. Only the stopping rule varies. Each new job resets all state.

## Maps and expansion order

Each token gives origin, destination and minutes. Expand all outgoing edges of a path as one batch in the order printed. Process pending simple paths first in, first out. Add a complete journey to the candidates immediately on reaching P. Never expand P. Use the minimum travel time among candidates, breaking ties by earliest discovery. An open path's elapsed minutes bound every continuation from below.

| ID | Map | Edges |
| --- | --- | --- |
| detour | The faster detour | SP14 SA6 SB15 AP5 BP1 |
| twin | The direct train | SP14 SA6 SB15 AP10 BP1 |
| clear | High ground | SP14 SA14 SB16 AP2 AC1 BP1 BD2 CP1 DP1 |
| tie | Equal arrivals | SP14 SA6 SB15 AP8 BP1 |
| late | The missed ferry | SP18 SA9 SB16 AP9 BP1 |
| weak | The long way round | SP14 SA4 SB3 AP12 AC1 BP9 BD2 CP12 DP8 |
| rescue | The last connection | SP19 SA8 SB4 AP10 BP8 |
| link | Two transfers | SA4 SB6 AP12 AC3 BP12 BD3 CP5 DP2 |

All maps have a route. Open paths have distinct node sequences. The maps deliberately include difficult and easy cases. No frequencies of real journeys are assumed.

## Evidence and prices

At an expansion boundary let U be the best complete time, L the smallest elapsed time among open paths, with infinity for an empty set. With no candidate and unfinished paths all rules continue. With a candidate the worker submits the best discovered route, except that F submits the answer NONE if U exceeds 15. A NONE answer has no route legs to validate.

- F with U ≤ 15 needs only a validated route.
- F with U > 15 requires L > 15 to justify NONE. L = 15 is insufficient under this deliberately conservative test.
- T requires U ≤ L and a validated route. Exhausting the search also settles the question. If no journey exists after exhaustion the answer is NONE.
- Whenever a bound test is needed, check all open paths. A checked prefix stays checked until expanded. Its numeric bound can be compared with later candidates for free. A child has its own bound. Charge for a new prefix once even if a proof fails. No bound tests before the first candidate. A failed test does not turn a guess into a certificate.

A **sufficient step** means the first search boundary at which this rule could certify the answer, assuming it pays for those checks and validation. It can precede actual stopping. Keep the bound test separate from final validation. A successful test at the stopping boundary is reused, never billed again.

## Four rules

1. **first** stops at the first boundary with a candidate.
2. **fixed** stops after two expansions, or later if it still has no candidate.
3. **all** stops at exhaustion.
4. **enough** checks the evidence at every boundary with a candidate and stops as soon as sufficient.

All rules stop at exhaustion at the latest. The first three check evidence only on stopping. Every submitted route is validated even if the bound test fails. A route is correct on F if timely, on T if globally fastest. NONE is correct only if no qualifying route exists. Classify completed answers as verified, correct without proof, or wrong. A time limit alone never authorizes a claim of impossibility.

## Experiments

1. **One decision.** Compare the two briefs on each map, with particular attention to the common first step on detour and twin. Use independent exhaustive ground truth.
2. **Cost of proof.** For b = 0, 1, 2, 3 record the stopping boundaries and cost components for every rule on every job. Test where checking costs more than finishing the search.
3. **The evening queue.** Give every worker an identical list of 16 jobs with one common work allowance per worker. Forward alternates F then T in table order. Reverse reverses that entire list. Ferry first groups all F then all T in table order. No skipping or sharing work. Spend sequentially until the next job finishes or the limit is hit. A partial job consumes all remaining work, earns no answer and counts as unfinished along with unstarted jobs. The records store cumulative finish costs, which determine every integer budget from 0 through 192 inclusive. The primary comparison uses forward order, b=1 and 60 work units. Each verified answer earns one point. Retain raw correctness and unused work too. Secondary settings cannot replace the primary verdict.

## Before and after

Freeze this plan, schema, predictions, engine, collector and locking utility before any scored run. Store local UTC times and digests. Record observations before checking predictions. Preserve discrepancies. Reject a prediction if its recorded numbers differ. A false certificate, an unaccounted branch, a duplicate charge or a chronology failure invalidates the affected evidence. Reconstruct the study independently with Python, using all simple routes and their prefixes. Mutate evidence in memory, including an omitted open branch. Check the offline pages separately. No claims about universal search optimality, travel advice or hidden reasoning tokens.
