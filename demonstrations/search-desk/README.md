# The Search Desk

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [06](../../research/conclusions/06-correctness-and-history.md) · [13](../../research/conclusions/13-intentional-variation-and-creative-freedom.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/search-desk`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 01*

**[Visualization 01 · The Replay](index.html)** · **[Visualization 02 · The Outcome Atlas](atlas.html)** · [Frozen plan](PLAN.md) · [Predictions](predictions.json) · [Observations](results.json) · [Independent verifier](verify.py)

You type **Eye**, then **Eye color**. The heading says Eye color. The count belongs to the new search. The preview describes an item from the old one. Can the component guarantee that every displayed reply belongs to the active search?

**A correct final screen can conceal an earlier violation.** In the full-overlap scenario, the unguarded implementation finishes correctly in 840 of 10,080 possible orders. In all 840, an obsolete response has already changed visible state. Both protected implementations preserve freshness at every step of every order.

## Visualization 02 · See all 10,080 orders at once

[The Outcome Atlas](atlas.html) gives each legal order from the full-overlap panel one fixed point. The 16 sectors correspond to the 16 unguarded end states. Sector size is proportional to the number of orders it contains. Within a sector, points run from fewer to more slots with stale data under A, then by replay number. Changing policy keeps each point in place. This lets you see how the very same orders behave under a different rule.

Choose **sector 01**, then switch from **Final screen** to **Whole history**. All 840 orders in that sector end correctly under A. Count the slots after which at least one old value is still present. Among those 840, 12 have four such slots, 66 have five, 228 have six and **534 have seven**. In the last group, only the final reply clears the screen of stale data. The **Isolate the 534** and **Apply the shared gate** controls keep that group fixed for comparison.

This is a retrospective readout of the same schedules. The 534 count was derived after the original freeze. It describes model states after discrete slots, including a skipped slot if a request never started. It says nothing about elapsed time, actual screen paints or the frequency of these schedules in service. The [point checks](atlas.test.mjs) independently reconstruct each field from reply positions and check all intermediate counts, sector geometry and ordering against the [recorded full-overlap results](results.json).

## Visualization 01 · Try three counterexamples

Open the downloaded `index.html` directly in a browser. Everything needed for the interactive replay is inside the file.

1. **Check the path to a correct screen.** Choose *Full overlap* and *Looks right at the end*. Rewind and step forward. All four fields end current in A, yet its stale-write counter reaches four. A test that checks only the final screen passes.
2. **Find a missing check that the first scenario cannot detect.** In B, choose *Omit preview*. The full-overlap results stay perfect. Select *Test it with a preview in flight*. Now an old preview can arrive after the new one. The missing check spoils 840 of 2,520 final screens.
3. **Change the component.** Choose *Add suggestions*, then *Omit suggestions* in B. Half the 907,200 final screens now contain the wrong suggestion. C routes the new reply through its existing gate. Return to *Full overlap* and disable C’s shared gate to see the risk of putting the policy in one place.

Select a revision pattern in the results section to load a matching order. The numbered order input accesses every legal schedule in the chosen panel. The slider derives larger panels algebraically. The four- and five-field overlap panels were enumerated.

## The component and its contract

[The JavaScript implementation](desk.mjs) runs the same synthetic search against three policies. A submission advances the revision, updates a local query and URL, clears the selection, resets fields to loading and issues requests for results, filters and count. Accepting results selects the first item and issues a preview request for that item and revision. The extension issues a request for suggestions too. The driver holds requests in memory. Its timing comes entirely from the chosen order.

| Policy | Who decides whether a reply may write? | What happens to an obsolete results reply? |
| --- | --- | --- |
| **A · Uncoordinated** | Every callback writes to its own field. | Selects an obsolete item and requests its preview. |
| **B · Local guards** | Each handler checks the revision before doing anything. | The results handler drops the reply before either effect. |
| **C · Shared gate** | One pure transition checks the revision before returning the next state and any command. | State stays unchanged. The transition emits no command. |

Both B and C allow independent fields to appear progressively. They use logical cancellation. In-flight responses can still arrive and cost a check. A shared runner counts operations and observes stale writes after they occur. This observer cannot reject or repair them.

The contract includes two guarantees. **Final correctness** requires all fields to belong to revision 2 with matching selection, preview, query and URL. **Continuous freshness** requires zero obsolete writes, including transient ones. A final screen is *all old* if every asynchronous field comes from revision 1, even though the search text itself has changed. *Mixed* means both origins are present. A skipped slot stands for a request never issued.

The model uses successful nonempty replies, one response per issued request, two submissions and no manual selection, retries, failures or hidden batching. Empty results and repeated query text are separate controls. The counts below describe this finite model, with no assumption about the frequency of actual network timings. No production records or inference calls are involved.

## Derivation

Write $R_i,F_i,C_i,P_i$ for results, filters, count and preview of revision $i$. Count is a field here. The architecture label C refers to the shared gate. A response order must satisfy $R_1<P_1$ and $R_2<P_2$. The orders include a potential slot for each preview, even if a guard prevents its request. This pairs the three implementations on identical external inputs. Some potential orders thus collapse to the same effective trace under protection.

### How many orders can end correctly?

For $n$ fields per revision, full overlap produces $2n$ distinguishable response slots. The two independent precedence constraints each halve the number of permutations.

$$
S(n)=\frac{(2n)!}{4}
$$

In A, the last write to a field wins. The two results and their previews have six possible relative orders. Both new replies win in exactly two of them.

| Relative order | Last results | Last preview |
| --- | --- | --- |
| R₁ P₁ R₂ P₂ | New | New |
| R₁ R₂ P₁ P₂ | New | New |
| R₁ R₂ P₂ P₁ | New | Old |
| R₂ P₂ R₁ P₁ | Old | Old |
| R₂ R₁ P₂ P₁ | Old | Old |
| R₂ R₁ P₁ P₂ | Old | New |

Every additional independent field pair halves the **fraction** of orders that end fully current. Swapping its two labels preserves the precedence constraints, and exactly one of the two orientations puts the current reply last. The total number of orders grows. Going from four fields to five, the fraction falls from 1/12 to 1/24 while the count rises from 840 to 37,800. Results and preview are correlated, so treating all fields as independent coin flips would give the wrong answer.

$$
\frac{N_{\mathrm{current}}}{S(n)}
=\frac{2}{6}\left(\frac12\right)^{n-2}
=\frac{1}{3\cdot 2^{n-2}}
$$

By symmetry the fully old count is the same. The remaining orders are mixed. For $n=4$, this gives $10{,}080 / 12=840$ current, 840 old and 8,400 mixed. All four outcomes of the results/preview pair are possible. The other $n-2$ pairs can be independently oriented, giving $4\cdot 2^{n-2}=2^n$ distinct terminal origin vectors in A. The vectors are not equally frequent.

### Why can the first test miss a broken preview guard?

Under full overlap B rejects the obsolete results reply, so the old preview never starts. Omitting the preview check preserves the same visible states and freshness on every schedule in this panel. The new preview still arrives, so removing its check reduces the number of checks per order from seven to six.

In the second panel, the old results arrived while still current. The old preview was already requested when the new search began. The old results field is cleared. There are $7!/2=2{,}520$ orders of the remaining seven events. Among the three permitted relative orders of $P_1,R_2,P_2$, only $R_2,P_2,P_1$ leaves the old preview last. A missing preview check therefore corrupts 840 final screens and permits an obsolete write in **all 2,520**.

In this second panel, omitting B’s **results** check preserves freshness because both results arrive while current. That omission reduces checks per order from eight to six. A also needs the new filters and count to win. Its correct total is $2{,}520\times (2/3)\times(1/2)^2=420$. Its results field is always new. No final vector can be entirely old in this panel.

### Why do the protected implementations agree?

After a submission, each displayed field is empty or belongs to the current revision. Assume this invariant before a response. A stale reply produces no write and no follow-up. A fresh reply can write only its own data. A fresh results reply also selects from that data and issues a preview with the same revision. A new submission clears the fields and advances the revision. Each transition preserves the invariant. Successful completion populates every field with the latest data.

The proof needs both the revision check and coverage of every effect. A stale handler that fires a command before checking the revision escapes the argument. Using the query text as identity would also confuse separate submissions of identical text.

## Measured outcomes

The following counts describe A. B and C end current with zero obsolete writes on every order in all three panels.

| Panel | Potential orders | Current | Mixed | All old | Distinct final patterns in A |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full overlap | 10,080 | 840 | 8,400 | 840 | 16 |
| Preview already in flight | 2,520 | 420 | 2,100 | 0 | 8 |
| Full overlap with suggestions | 907,200 | 37,800 | 831,600 | 37,800 | 32 |

### The cost of enforcing the guarantee

The driver counts one logical write per accepted response. This includes selection when results arrive. Fixed submission work is excluded. For each implementation the following counts are constant across every order in its panel.

| Panel | Policy | Requests | Writes | Stale writes | Checks executed | Active policy sites |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Full overlap | A | 8 | 8 | 4 | 0 | 0 |
| Full overlap | B | 7 | 4 | 0 | 7 | 4 |
| Full overlap | C | 7 | 4 | 0 | 7 | 1 |
| Preview in flight | A | 8 | 8 | 3 | 0 | 0 |
| Preview in flight | B | 8 | 5 | 0 | 8 | 4 |
| Preview in flight | C | 8 | 5 | 0 | 8 | 1 |
| Suggestions | A | 10 | 10 | 5 | 0 | 0 |
| Suggestions | B | 9 | 5 | 0 | 9 | 5 |
| Suggestions | C | 9 | 5 | 0 | 9 | 1 |

For full overlap, A issues $2n$ requests and accepts $2n$ writes. B and C issue $2n-1$ requests, check each reply and accept $n$ writes. An obsolete results reply cannot launch a preview. Both designs avoid one request and $n$ writes at the cost of $2n-1$ checks.

A simple **conditional cost model** assigns weights $q,w,g$ to one issued request, accepted write and revision check respectively. For additive costs, ignoring everything outside those three categories,

$$
K_A-K_{B,C}=q+nw-(2n-1)g.
$$

At four fields, enforcement saves work in this model if $q+4w>7g$. If checks are sufficiently expensive, enforcement can increase modeled cost while still providing the required guarantee. The weights are unspecified. These logical counts cannot establish a CPU, latency or energy saving.

### What an omission can break

Each row disables exactly one decision. Counts are **incorrect final screens** across all potential orders of that panel.

| Removed check | Full overlap | Preview in flight | Suggestions |
| --- | ---: | ---: | ---: |
| B · Results | 5,040 | 0 | — |
| B · Filters | 5,040 | 1,260 | — |
| B · Count | 5,040 | 1,260 | — |
| B · Preview | 0 | 840 | — |
| B · Suggestions | — | — | 453,600 |
| C · Shared gate | 9,240 | 2,100 | — |

A dash means the omission was outside the declared panel. The mutations show what specific defects can break. They provide no evidence about how often those defects occur.

**B and C perform the same number of checks.** The difference appears when reviewing a change. B places the revision decision in each applicable callback. C has one decision to inspect, plus an obligation to establish that every handler passes through it. Removing that single decision makes C behave like A. Local callbacks could also share a wrapper. The result depends on these implementations.

### How much must a reviewer know?

This is a **conditional derivation after the run**. Suppose a reviewer must decide whether *every* schedule in scope avoids stale writes. The reviewer knows the event graph and payload contract. Each question reveals whether one specific guard is intact, or whether one specific handler can bypass a gate. The hidden facts are fixed and independent. Computation between questions is free. The reviewer must give the correct verdict even if all hidden facts are favorable.

| Scope | B, independent guards | C, mandatory gate | C, one unknown bypass per relevant handler |
| --- | ---: | ---: | ---: |
| Full overlap alone | 3 | 1 | 4 |
| Both four-field timings | 4 | 1 | 5 |
| Both timings plus the suggestion extension | 5 | 1 | 6 |

Under full overlap, checking R, F and C suffices in B. If R works, an old preview cannot start. If R fails, an obsolete write is already possible. Adding the in-flight case makes P independently decisive. The extension adds S, assuming all earlier checks keep the same settings across panels.

With $k$ relevant handlers, B needs $k$ questions in the worst case. Checking them all suffices. On a safe instance, leaving any one unchecked would also admit a world with just that check missing. The two worlds require opposite verdicts. A guaranteed common path reduces the question to one gate. If each handler might instead write directly, the gate and all $k$ bypass facts become decisive on the safe instance, for $k+1$ questions.

**The review saving depends on evidence that the shared rule is unavoidable.** This is an information cost under an explicit access model. A reviewer who can inspect a trusted routing proof or all guard settings in one operation faces different costs. See [the related decision-cost derivation](../../research/mathematics/decision-cost.md) for a model where even the available routes can be unknown.

For [CAPE](../../README.md#the-cape-principle), the useful observation is that the component can preserve every current field’s opportunity to render while excluding obsolete writes. The number of reachable screen patterns describes incidental variation at a fixed intention. The number of policy sites describes a feature of the code. Neither measures how much reasoning an agent actually spends, and this constructed example cannot establish the magnitude of the Effective Intelligence Hypothesis.

## Freeze and independent reproduction

The [local commitment](lock.json) sealed the [five inputs](freeze.sha256) at 15:50:57.854 UTC on 23 December 2026. The [run](run-start.json) began at 15:51:03.472 UTC. The [receipt](receipt.json) identifies the exact archived output and records no prediction misses. The timestamps document local ordering without external attestation. The prospective record covers the numeric predictions and controls in the plan. The weighted cost example above is an interpretation of those counts.

The runner executed **919,800 potential schedules** across the three panels. Including intentional omissions there were **3,729,600 executions** and **220 predicted numeric entries**, all matched. The entries share dependencies. They are exact consistency checks, not independent statistical trials.

The [component](desk.mjs) uses a pending request map. The [runner](run.mjs) generates valid orders directly and compares B and C after every response. [Python](verify.py) filters permutations and computes the winning fields from response positions. It independently reconstructs each origin histogram, operation total and ordered digest of schedules, admissions and final revisions.

### Corrections after the freeze

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

- In the derivation, the factor of one half applies to the fraction of schedules ending current when a field pair is added. The larger panel has more schedules.
- In prediction 2, omitting the results check in the in-flight panel has no effect on **freshness**. It saves two checks. Omitting the preview check under full overlap saves one check without changing freshness.
- In the in-flight panel, the one-third figure for a missing preview check describes **incorrect endings**. Every history includes an obsolete write under that omission.

The corrected replay reports the selected guard settings. Applying the shared gate to the 534 recoveries now retains the selected order, and selecting another highlighted dot keeps the same 534 orders in scope.

The [history test](history.test.mjs) adds a separate check after both submissions and every response slot, including skipped slots. It checks each implementation against the expected state across **44,553,600 snapshots**. That matters because two implementations could share a defect and still agree with each other. A negative control makes a rejected suggestion briefly appear before a fresh reply replaces it. The test must catch that write even though the final screen recovers.

Use Node.js 24.2+ and Python 3.10+ from the repository root. No packages, accounts, API calls or web server are required for the demonstration or its numerical checks.

```sh
node scripts/contribution.mjs test demonstrations/search-desk
```

For the optional browser checks, run `cd demonstrations/search-desk` from the repository root first.

The [replay browser test](check-page.mjs) and [atlas browser test](check-atlas.mjs) are optional. Use a local Playwright installation and Chromium, then run `node check-page.mjs` and `node check-atlas.mjs`. Set PLAYWRIGHT_ENTRY and CHROME_PATH if those installations are outside the normal lookup paths. Both use a fresh offline headless context.

The collection checker validates the original observations and the independently verified views.

To build a different experiment, copy the five frozen inputs to a fresh directory and change the plan and code there. Run `node lock.mjs --freeze` before `node run.mjs --record`. Adapt the independent verifier to the new contract and pin its new commitment separately. Preserve this archive for comparison.
