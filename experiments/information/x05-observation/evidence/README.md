# 05 · The cost of observation

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/information/x05-observation` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction and competing explanation

**Before measurement.** Sending a title edit cheaply should tell us little about the price of proving it worked. A paid change record should beat individual reads on a long document when every other field is protected. Checking just the title should favor a focused read. A complete snapshot could erase the first advantage when several fields fit in one call.

The sharper test is whether *relaxing* a preservation rule can make the verdict harder to establish. A trusted record might reveal how many fields changed while hiding which ones. Try requiring all fields to survive, then just the accent color, then none. Hold the write, the hidden state and the evidence constant. If the same record always suffices, this counterexample fails.

## What stays fixed and what changes

[Open the experiment](index.html). Try the three briefs without buying any reads. Switch back to the accent brief and buy an Accent read.

One write requests “Studies” → “Research”. The agent knows the original field values. Each field either stays intact or takes one known alternate value. Every combination is admissible. All four strategies face the same final document, well-defined success predicate and requirement to **decide correctly in every possible state**, including recognizing failure. One set of observations suffices if every document consistent with those observations gives the same verdict.

## Model, costs and excluded work

Let $t$ mark the requested title, $x$ mark changes among $n$ neighbors and $J$ index the neighbors that must survive. The independent observer checks $P_J(t,x) = [t=1]\land[\sum_{j\in J}x_j=0]$. World ID is $t+\sum_{j=1}^n 2^j x_j$ with Accent first. There are $2^{n+1}$ worlds. Define the equivalence class $E(s)$ of worlds giving the same observed transcript as $s$. A verdict is possible at $s$ iff $|\{P_J(z): z\in E(s)\}|=1$.

Each strategy pays one call to submit the write. Additional costs are worst-case calls per attempted edit.

| Evidence | Setup | Observation | Why |
| --- | ---: | ---: | --- |
| Acknowledgement | 0 | 0 | Every result returns “Edit received.” No guaranteed verdict. |
| Targeted reads | 0 | $1+\lvert J\rvert$ | Read the title then required neighbors until the first failure. On a clean result each unread required bit could negate success. |
| Full snapshot | 0 | $\lceil (n+1)/p\rceil$ | The snapshot protocol returns a complete document in pages of $p$ fields. |
| Trusted receipt | $f$ | 1 | Log before writing. Report $(t,k)$ where $k=\sum_j x_j$. Count every changed neighbor, reveal no identities. |

All observations are accurate over one immutable result. Inputs, contracts and probe order are public. Computation, external audit, bandwidth, latency, retries and remediation are outside the price. Decision and coordination require no additional calls. The comparison isolates the four evidence channels. The live example permits mixing them and charges each read.

## Smallest example and independent check

With just Accent, a count identifies its change. Add Layout. Worlds 5 (Layout changed) and 3 (Accent changed) both return **Research, one neighbor changed**. The accent brief passes in 5 and fails in 3. No rule on this receipt alone can decide both. One Accent read resolves them. Requiring all neighbors to survive fails both worlds, and checking only the title passes both.

The verifier enumerates boolean documents from strings and groups by transcript. It reconstructs the targeted read path up to the first mismatched requirement. The model instead filters masks against purchased evidence. They agree on 12,240 terminal transcripts, 8,160 additional combinations of probe subsets, receipts, worlds and goals through four neighbors, and all 2,400 method prices. Tests inject an incorrect witness ID and a missing setup charge.

## Results, ties and reversals

The sweep crosses 1–8 neighbors, three briefs, page capacities 1, 2, 4, 8, 16 and setup fees 0–4. These are **600 matched comparisons**. A dash means some worlds cannot be decided. Prices include the write.

| Six neighbors | Page | Fee | Acknowledgement | Targeted | Snapshot | Receipt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| All protected | 2 | 1 | — | 8 | 5 | 3 |
| Only Accent protected | 2 | 1 | — | 3 | 5 | — |
| Title only | 2 | 1 | — | 2 | 5 | 3 |
| All protected | 4 | 1 | — | 8 | 3 | 3 |
| All protected | 8 | 1 | — | 8 | 2 | 3 |

## What surprised us

**Relaxing a requirement can make the verdict harder to prove.** For the accent brief and receipt $(1,k)$ there are $\binom{n-1}{k}$ passing and $\binom{n-1}{k-1}$ failing documents. Both exist for $0<k<n$. Summing these mixed classes gives $2^n-2$ unresolved worlds, **62 of 128** with six neighbors. Neither stricter preservation nor title alone leaves any unresolved. These counts carry no probability assumption.

**Extension beyond the three briefs.** For any $j>0$ protected neighbors, a successful title and $k$ changed fields leave the result unresolved exactly when $1\leq k\leq n-j$. One can put all $k$ changes outside the protected subset or move one inside. With more changes, damage to a protected field is certain. Summing the sizes of these ambiguous classes gives $\sum_{k=1}^{n-j}\binom{n}{k}$. Protecting zero neighbors is a separate case with zero ambiguity.

For six neighbors, protecting 0 through 6 fields leaves **0, 62, 56, 41, 21, 6, 0** unresolved worlds respectively. The hardest brief protects exactly one neighbor. A separate theorem test checks all 510 protected subsets over 1–8 neighbors, including noncontiguous groups. The interactive comparison and snapshot retain the three original briefs.

## Limits and possible implications for CAPE

**Contradiction of the cheap-write heuristic.** Bare submission costs one call and never establishes the outcome. When other evidence is available, its price can reverse the ranking. **Refinement.** An exact count preserves the information needed to check one invariant while erasing another. A receipt listing field identities, a query keyed to the protected subset or a transaction that already enforces preservation would change this result. That makes the contract of a summary a design variable. No universal advantage for logging follows from the model.

## How to reproduce

[Results](results.json) stores one row per brief and neighbor count. Within a row, prices iterate page size first and setup fee second, in the listed order. Method order is shared across rows. A null bound denotes impossibility.
