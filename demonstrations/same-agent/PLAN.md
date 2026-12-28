# The Same Agent · protocol 08

> The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.

## 08A · A finite test

**Objective.** Satisfy each commission and all protections. Credit only a complete verified delivery. Museum exhibits go to allowed bays with the idol fixed. The ensemble revises motifs within a seven-beat limit while preserving the approved bass. The atlas revises ornamental frames with every caption and the exceptional frontispiece intact. The protected token abstracts a bundle of invariant fields. Operation variants are genuine alternative implementations. The artwork illustrates the state codes.

**Environment.** Twelve cards encode four objects and three variants each. One canonical array, presented interleaved, grouped or shuffled. Three exposures of exactly the same data. No hints, random access or free lookup. Orders are independent of the job content, generated on a separate stream. For each job, pair every rotation of four objects and every common rotation of the three independently permuted variant lists, giving twelve trials. Each object appears in each position three times. Each card occupies each possible slot once within each primary layout. Relative order correlations remain. The shuffled comparison is a seeded control, without guaranteed balancing. Building a view writes twelve references, plus eleven swap steps for the shuffled control. The two primary layouts cost the same under this convention.

**Resources.** Fit execution into four price units. Pay one planning unit for a sequential card read including navigation, one for testing a complete assignment against all constraints, one to commit and verify by readback. Assignment generation, memory and sorting are unpriced. These are abstract operations with fixed prices, independent of CPU time. We charge even failed tests and require the final unit before making a write. All protections apply continuously. Do not transfer unused budget between jobs.

**Agent.** No learning, cross-trial memory, layout name or future evidence. Primary Scan tests newly complete plans on each read. Batch waits for four reads. Full waits for all twelve, tests everything and selects the cheapest valid plan with a canonical tie break. A legal plan takes exactly one or three actions depending on the brief. No fallback or partial credit. The worker is budget-oblivious so truncating its trace exactly simulates a cutoff. A budget cannot change earlier choices. The [mechanical specification](SPEC.md) defines generation, order, all costs, search rules and encoding.

### Population and decision

Generate the 72 scored jobs only after the seal. No development examples enter the workload. Eight local and sixteen distributed jobs in each of three families include explicit stress cases for impossible and expensive briefs. This is a complete finite population chosen to expose tradeoffs. The 12 paired presentations of a job are repeated observations, never independent samples. Retain every job including all impossible ones. Within each family average trials equally per job, then jobs equally. Weight the three families equally. Report status separately for actual cutoff, exhausted search and delivery, and feasibility separately for impossible, over price and feasible. Any forbidden write invalidates the result.

The primary contrast is **grouped minus interleaved for Scan at eight planning units**. Eight pays for a near-term plan with checks but cannot read the full catalogue. With three targets, grouping requires at least seven reads just to see all three, then at least two more units to test and commit. Interleaving may expose all three within four. The opposite can happen when a single object needs its third variant. No job placements are selected using results.

Define a strong effect within a family as at least 10 percentage points in absolute verified delivery change, i.e. net gains or losses of at least 29 out of 288. Two of three families meet the finite sensitivity criterion. Fewer challenge this version of the hypothesis. Magnitude alone does not recommend a layout. A recommendation requires a directional gain for the relevant workload and no weaker protection. Report all family scores, kept, gained, lost and missed counts, and the secondary policies and shuffled orders for every integer budget from 0 through 40. There is no sampling interval on the census. The job mix, policy, thresholds and cost model limit generalization.

### Predictions before collection

All six propositions in [the forecast](predictions.json) are predicted true. Only P1 decides the primary test.

| ID | Forecast and reason |
| --- | --- |
| P1 | At least two families reach the absolute threshold. Expect the distributed briefs to dominate. |
| P2 | Grouping reduces overall delivery at the primary point. Early breadth should help this mix. |
| P3 | Both gains and losses occur at the primary point. A single late variant can arrive sooner in a group. |
| P4 | On local briefs alone, Scan at twelve favors grouping. It can expose the third variant of early objects in time. |
| P5 | Switching to Batch at eight changes the pooled net count. Waiting for another block can defer a useful test. |
| P6 | Full at forty attains the independent execution ceiling and chooses the same plan on every presentation. This is a required implementation control. |

For each forecast use the exact predicate in SPEC.md. Record all misses, even when the primary test passes. Statements about the location of curve crossings, individual examples and other budgets are exploratory unless specified here. Full knowledge sets a ceiling. No claim of planning optimality.

### Recording and rejection

Seal this protocol, specification, forecasts, generator, planner, scoring, collector and lock utility. Only then record the start time, raw traces and result hashes. Write once, compare after saving and replay read-only. Local timestamps have no independent time authority. The audit must reconstruct all layouts, prices, available cards, test results, checked states, policy order, work and scores without executing the collector. Solve the legal choices independently. Block publication on missing or changed pairs, a divergent card or minimum, invalid commitment, protection breach, future read, failed control, inconsistent receipt or unverified output. A genuine forecast miss stands.

## 08B · Historical evidence

Show 10D, 12D and 13E.2 as separate retrospective studies. Respect each intervention, denominator, unit of analysis, interval and forecast. Check the extract against the original records. No new model calls, aggregation, prospective forecasts or votes toward the 08A decision. Archive source paths and checksums accompany the portable extract.
