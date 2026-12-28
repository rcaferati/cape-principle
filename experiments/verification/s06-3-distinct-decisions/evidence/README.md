# S06.3 · The Cost of Distinct Decisions

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s06-3-distinct-decisions` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive study](index.html) · [Frozen protocol](FORECAST.md) · [Numerical predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case study findings](../../../README.md#side-effects)

**Five writers, the same rules, the same patch length, different verification costs.** Moving the rules between writers reduced the minimum from three previews to two in a matched example. The average cost rose with the number of policies, but policy count alone could not predict the answer.

[Try the paired example](index.html#examples). Select `RRRFS` and `RRFSR` in turn. Both assign three retry rules, one refresh rule and one restore rule. Both take 51 tokens with a grouped, guarded edit. At a budget of two, only the second assignment exposes every modeled policy substitution.

## What we tested

In [S06.2](../../s06-2-interacting-effects/README.md), 96 coding agents could apply one uniform rule and all passed. This deterministic follow-up keeps all five writers active and varies which replies each writer must accept. It isolates publication to one visible row. It excludes cache and status changes. No model makes decisions in this study.

Every writer requires the correct login epoch, success and a revision strictly newer than the visible one. Every policy accepts manual replies. M accepts only manual replies. R, F and S additionally accept retries, refreshes and restores respectively. A accepts all modes. The letters in each assignment give the policies of writers 1 through 5. The same valid reply mode can require a different action at a different writer.

In the **distributed** implementation, a writer can change its policy or omit any of the three checks. In the **guarded** implementation, a writer can change its policy while the shared operation still enforces those checks. Each writer has four alternative policies. That gives 20 substitutions per objective. Distributed editing also permits 15 local omissions. Three further controls remove checks from the shared operation itself, one at a time.

We ran all 1,925 ordered assignments using exactly 1, 2, 3 or 5 policies, including all placements within each group. Each faced nine public previews and 366 reserved histories. For a known assignment, let $F$ be the edits that change a required action or intermediate state on at least one reserved history. Let $D(p)$ be the edits detected by public preview $p$. The cost in previews is

$$
C(F) = \min_{P \subseteq \{0,\ldots,8\}} \left\{ |P| \;\middle|\; F \subseteq \bigcup_{p\in P} D(p) \right\}.
$$

We searched all 512 subsets. For a limited budget, we maximized the number of harmful edits exposed, breaking ties by fewer checks and then the smallest numerical subset mask. A public preview costs one five-reply replay. The measure assumes an informed choice from the menu. It gives no estimate of how much reasoning an agent needs to make that choice.

## Minimum previews

| Distinct policies | Objectives | Distributed | Trusted guard | Audited guard | Trusted guard needs just two |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 5 | 5.2 | 2.2 | 5.2 | 4/5 |
| 2 | 300 | 5.4 | 2.4 | 5.4 | 180/300 |
| 3 | 1,500 | 5.658 | 2.658 | 5.658 | 513/1,500 |
| 5 | 120 | 6 | 3 | 6 | 0/120 |

Each mean weights assignments equally within its row. Moving from one policy to five increased the mean by **0.8 previews** in both architectures. The endpoint comparison changes which policies are present. All five-policy assignments include M. Only one uniform assignment includes M.

**A reversal.** In `MMMMM`, the reviewer needs to see every writer reject retry, refresh and restore. Otherwise at least one mistaken permission could escape. In `RRRRF`, two previews, retry and refresh, suffice. Each writer accepts one mode and rejects the other, identifying its exact rule. The single-policy assignment costs more to verify.

**A matched placement comparison.** Among 60 unordered mixes of three policies, six had different minimum costs across placements. For `RRFSR`, Mix 1 sends `RFSRF` and Mix 3 sends `SRFSR`. Every writer accepts one of the two modes it receives and rejects the other. That response pair rules out the other four policies at its site. For `RRRFS`, no pair on the menu achieves this for all five writers. The grouping, number of entries, explicit patch length and grouped patch length stay fixed. The same change takes distributed checks from six previews to five.

### What the guard saves

The three common omissions have dedicated previews for expired logins, unsuccessful replies and tied revisions. Each test catches the corresponding omission at every site. Those tests never expose a policy substitution. The six mode previews never exercise a failed safety check.

Consequently, trusting the guard removes exactly three required previews in every assignment. **When the shared checks themselves are in scope, the minimum is identical to distributed checking on all 1,925 assignments.** This equality follows from how the menu separates the risks. A test that combines several failure modes, or a guard independently verified and reused over many changes, could produce different costs.

| Preview budget | Distributed edits exposed | Guarded policy edits exposed | Objectives fully checked, distributed / guarded |
| ---: | ---: | ---: | ---: |
| 0 | 0 / 67,375 | 0 / 38,500 | 0 / 0 |
| 1 | 25,453 / 67,375 | 25,453 / 38,500 | 0 / 0 |
| 2 | 36,464 / 67,375 | 36,464 / 38,500 | 0 / 697 |
| 3 | 46,089 / 67,375 | 38,500 / 38,500 | 0 / 1,925 |

These are coverage counts across the complete frame. A guarded local edit cannot drop a common check. Such attempts contribute nothing to its denominator. Zero previews offer no testing evidence even though the mechanical protection remains.

## Cost of expressing the rule

| Policies | Mean grouped entries | Distributed grouped | Guarded grouped | Distributed explicit | Guarded explicit |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 36.4 | 18.4 | 183 | 93 |
| 2 | 2.667 | 97.067 | 49.067 | 183 | 93 |
| 3 | 3.6 | 133.56 | 68.76 | 183 | 93 |
| 5 | 5 | 182 | 92 | 183 | 93 |

Numbers after the entry count are mean `o200k_base` tokens of [actual edit payloads](index.html#length). The explicit control sends five predicates. Averaged over the balanced policy labels at each site, its size stays flat. Grouping sends the most frequent policy once and names each exception. Both spellings expand to identical writer predicates. With five distinct policies the guarded mean is five times the uniform mean. The corresponding verification cost rose from 2.2 to 3. Text length and verification effort follow different curves.

## Forecast record

Six of nine intervals matched, including deductions from the design. We retained all three misses. Scores use the unrounded observations.

| Frozen measure | Prediction | Observation | Result |
| --- | ---: | ---: | --- |
| Increase in mean minimum from one policy to five | 0.79–0.81 | 0.8 | Match |
| Guarded mean with three policies | 2.61–2.68 | 2.658 | Match |
| Three-policy mixes sensitive to placement | 4–6 | 6 | Match |
| Mean saving with trusted guard | 3 | 3 | Match |
| Assignments retaining a saving under audit | 0 | 0 | Match |
| Policy substitutions exposed by one optimal preview | 50–63% | 66.11% | Miss |
| Largest range in mean explicit tokens | 0 | 0 | Match |
| Growth in guarded grouped tokens | 3.9–4.9× | 5× | Miss |
| Shared vs mean local expiry fault reach | 1.1–2.4× | 4.84× | Miss |

The first miss reflects how much one preview can exercise across five writers. The second is exact under this encoding because a five-policy assignment includes one term of each type. The third deserves a caution. Per objective, removing the epoch check from the shared commit affected 121 reserved histories. Removing it at one writer affected 121, 1, 1, 1 or 1. The mean local reach is 25. **The shared fault tied the worst local fault.** Only writer 1 carries an expired reply throughout the 120 mixed login permutations. The other writers encounter expiry in the reversed witness. The 4.84× ratio is specific to this schedule mix and says nothing about fault likelihood.

## After collection · When is another default cheaper?

For each guarded assignment we tried every policy present as the default, named the exceptions in writer order and counted the tokens in the complete JSON edit. The [comparison test](experiment.test.mjs) checks that each edit expands to the same five predicates before execution. The [original rule](FORECAST.md#encoding-control) chose the most frequent policy and broke ties in a fixed order.

Another default shortened **640 of 1,925** edits. In 630 cases a different tie-break kept the exception count unchanged. In ten, naming more exceptions saved tokens. For `MMMAA`, the explicit edit cost 93 tokens. Using manual-only as the default required two lengthy all-mode overrides and cost 72. Writing the all-mode rule once and naming three short manual-only overrides cost **61**. In every case publication still required the same login, success and revision checks.

These figures measure the size of the chosen edit. They exclude the search for a shorter description and leave the original forecast scores unchanged.

## Verification and reproduction

The [prediction commitment](forecast.sha256) was announced before any replay. The [second commitment](freeze.sha256) pins 12 inputs, including the verifier and forecasts. Both are local SHA-256 commitments. No amendments were required.

| Record | UTC, 2026-12-21 | SHA-256 |
| --- | --- | --- |
| Predictions | 23:37:40 | `5d85d9abbd401ce796f94e7068f9ab113d992e0cae4e66d7ca0a2399b20957cf` |
| Execution inputs | 23:40:27 | `ba064c2992c9018ee4333b761b1d7a3fcf27e3edf88e59ad7ce2492ec4eac1e6` |
| Results | After both commitments | `735a534697532ad062764fdd040034ea924b9339163383815a44f34c07ac65dd` |

[Node](record.mjs) executes the [TypeScript and JavaScript twins](program.mjs), checks identical emitted programs and observed actions, and checks the revision and visible writer after every reply. A string-to-number assignment produced the expected compiler error. A separate [influence check](replay.mjs) flips the first writer's success in matched histories and shows each of the five can prevent another writer from publishing.

[Python](verify.py) regenerates the assignments, mode permissions and histories independently. It computes the correct state at each step, locates the first action each fault would change and enumerates all subsets with a separate algorithm. The checks cover 73,150 fault records, 38,500 budget selections and 1,925 guard audits. Each record stores a public detection mask and reserved counts partitioned into extra or missed first writes. The [secondary audit](audit.py) checks all verdicts and aggregates and rejects five tampered archives. [Regression tests](experiment.test.mjs) also re-tokenize all payloads and check ties, hidden transient errors and the placement example.

The full replay matched the archive byte for byte. The optional browser check covers 12 viewport widths, 657 public fault inspections, the placement and reversal examples, chart data, payloads, forecasts and export. The [standalone report](index.html) also works directly from disk.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S06.3 --native` to repeat compilation, execution and token checks.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S06.3 --browser`.

### What remains open

We tested single edits in a fixed vocabulary. The reserved histories include deliberate witnesses, with overlap in purpose between the two suites. No claim extends to arbitrary code, new fault classes, engineering cost or model success. A useful next test would give coding agents the two matched placements, the same allowance and the same code access, then compare the previews they choose with the attainable coverage. Score final behavior and checking strategy independently.
