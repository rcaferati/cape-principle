# How to test CAPE

[Research](../README.md) · [Formalism §10](../../FORMALISM.md#10-testing-claims) · [Design a study](../../CONTRIBUTING.md#run-an-experiment)

**Does the environment matter? Can we choose a better one? Can we teach an agent to use it better?** Each question requires a different comparison. A harmful intervention can reveal a large environmental effect. A successful recommendation can tie a simpler rule. A useful design can work even when a guide adds nothing.

| Question | Comparison | What counts as a fresh case? |
| --- | --- | --- |
| [Environmental effects](environmental-effects.md) | Change one feature and measure the same agent under matched conditions. | An independently sampled comparison in a declared population |
| [Architectural decisions](architectural-decisions.md) | Give CAPE and a credible engineering alternative the same problem and resources. | A new design problem with a decision made before evaluation |
| [Guide efficacy](guide-efficacy.md) | Cross three instruction conditions with two interfaces. | An independent task or matched block, with all six conditions kept together |

**Status.** These are prospective protocols. Each future trial needs a separate registration before data collection. Each protocol ends with a retrospective check using existing records. Those calculations were selected after the results were known. They inform the next design and do not change an earlier verdict.

**Before collecting data**, check [what the interval can resolve](environmental-effects.md#can-the-proposed-test-resolve-the-question), [whether a worker distinguishes nearby tasks](guide-efficacy.md#can-the-worker-distinguish-two-nearby-tasks) and [which choices a design must protect](architectural-decisions.md#shared-evaluation-contract).

## Before collecting outcomes

Use a separate pilot to check that the task can distinguish the proposed alternatives. If the comparator already wins, ask whether a decision can improve. If every worker fails, check whether the worker can use the available operations. Keep the pilot outside the evaluation. A pilot can inform a design without guaranteeing that the final panel will be informative.

Copy the [experiment starter](../../experiments/_template/README.md) into a fresh study folder. Complete the following record in its `PLAN.md`. Replace every open choice with a value, rule or file identifier. Freeze the record, candidate artifacts, assignments, scoring code and predictions together before the first reserved observation. Keep a dated commitment outside the results it authenticates. A checksum alone establishes neither chronology nor independence.

| Record | Decide in advance |
| --- | --- |
| Claim | Name the protocol, primary comparison, unit, practical threshold, direction, safety conditions and result that would challenge the claim. |
| Population | List the sampling frame, strata, target weights, exclusions, pilot separation and how shared task origins, workers and designers will be tracked. |
| Intervention | Pin texts, versions, feature differences, information available at each decision, operator training, authority, budgets and disturbances. Give the comparator the same access. |
| Assignment | Record the randomization unit, seed, pairing, order balance, fresh contexts, blinding, independent sample size, repeats per unit and stopping rule. |
| Outcomes | Specify the objective, denominator, observable history, verification receipt, scorer, tie rule and the handling of abstentions, missing records, invalid builds, timeouts and retries. |
| Resources | Record construction, instructions, search, execution, recovery and verification. Declare the limits, prices, amortization horizon and any conversion to utility. Report physical units separately. |
| Analysis | Fix the estimator, confidence level, clustering, uncertainty procedure, multiplicity policy and treatment of low-information panels. Freeze all planned subgroup and price comparisons. |

## Making a decision

- **Size the comparison for the claim.** Use disjoint pilot data or conservative assumptions to simulate the declared assignment and analysis. Specify power at a meaningful alternative and precision around the decision boundary. Count independent problems first. Extra permutations or retries measure variation within a problem. If the planned sample cannot resolve the claim, narrow it or record an exploratory study.
- **Keep pairings intact.** Score each condition on the same reserved cases. For paired mean differences, compute differences within units, then average within strata and apply the declared population weights. For independent units within strata, one option is a stratified bootstrap of whole units with all associated observations retained. With repeated designers or workers across problems, account for both sources of dependence or restrict the claim to the named participants. Use the separate prevalence procedure for threshold counts.
- **Define success and uncertainty separately.** For a gain claimed to exceed a practical margin, require the lower confidence bound to exceed that margin. Report an upper bound below it as evidence against a gain of that size. Otherwise report uncertainty. A positive point estimate alone does not establish a useful gain. Prespecify one primary contrast or control the error rate across the confirmatory family. Report all planned estimates and intervals, including failures.
- **Enforce the contract.** Use isolated tasks and simulated external effects. Score lost options, unauthorized attempts and actual violations separately. Test hard promises across every required history when a guarantee is claimed. For a statistical safety margin, specify the maximum extra risk in advance and require the upper bound to meet it. Zero observed incidents cannot prove zero risk.
- **Keep every assignment visible.** Count a missing required receipt or rejected build as failed delivery. Mark unobserved safety outcomes unknown. Freeze any infrastructure exception and retry limit before collection. Retain the original attempt, cost, reason and sensitivity to missing outcomes. Publish the planned analysis first even if the holdout reaches a floor or ceiling.

## Why freeze the controls?

These retrospective checks revisit three examples discussed in the [referee report](../../docs/attribution.md#research-provenance) (p. 9).

- **Selecting a comparator.** On [10E.1](../../experiments/agents/10e-1-recognition/recognition/README.md), predicting feasibility when the total absolute displacement of the eight cards is at most 26 gets 309 of 400 right. The model scored 253. The reviewer chose this feature retrospectively from six candidates and reported fitting the cutoff on other orders. The replay scores the fixed rule. It cannot reproduce the feature selection or fit. A fair test would freeze the rule before new orders and disclose its development cost.
- **Repeating a contrast.** In [10E.2](../../experiments/agents/10e-2-planning/README.md), confirming feasibility yielded 21 gains and 38 losses. At the same allowance in [10F](../../experiments/agents/10f-replication/README.md), the report counted 43 unaided and 47 confirmed solves on fresh attempts at 178 reused targets. Pairing the recorded outcomes by target gives 30 gains and 26 losses. Raising the confirmed allowance from 2,048 to 8,192 yielded 31 gains and 27 losses. Reusing targets limits the scope of replication.
- **Interpreting several tests.** On [12D](../../experiments/agents/12d-competence-window/evidence/SCOPE.md) at 512 report tokens, alignment produced 116 gains and 55 losses for Qwen, 76 gains and 50 losses for SmolLM2. With independent fair signs on discordant pairs, two-sided conditional probabilities are approximately 0.0000036 and 0.0255. Only the first falls below 0.05 divided by eight. This retrospective screen does not replace the original eight pointwise tests.

## Four retrospective extensions

Which conclusions survive a change of assumptions? Each comparison below starts from a published specification or retained observations. The questions and comparison rules were chosen after the original results were known. Each study keeps its original verdict.

| Study | What varies? | What changes? |
| --- | --- | --- |
| [A4 and 11C · Bookbinding](bookbinding.md) | The reliability required of a particular brief | Two designs tie on delivery under every disturbance. Their ranking reverses as the requirement rises. |
| [08A · The Same Agent](job-schedules.md) | Whether jobs share a presentation schedule | The mean advantage stays the same. The chance of clearing the threshold in multiple families changes. |
| [10D · The workload mix](workload-mix.md) | The share of newly reachable goals | The estimated advantage of a larger menu crosses zero at a 6.42% share. |
| [11E · Forecasting](album-forecasts.md) | The album sample, forecast and weight of assured delivery | Preview still leads on mean delivery. A mixed objective selects a different design on the larger panel. |

Run all four with `node scripts/replay.mjs` or use the individual offline commands in each note. The extra albums use the original generator and controller. No new model responses enter these comparisons.

## Reproduce the retrospective checks

From the repository root with Python 3.10 or later, run `python3 -B scripts/empirical_controls.py`. The [offline runner](../../scripts/empirical_controls.py) also runs the three protocol checks. [Standard replay](../../scripts/replay.mjs) includes them. No model, network connection or private input is required.

The checks recompute comparisons from the retained traces, masks, choices and outcome flags. They cannot authenticate omitted prompts, individual token records, model identity or collection times. The 89-study [collection](../../experiments/README.md) remains the source of the evidence.

The [referee report](../../docs/attribution.md#research-provenance) proposed the three tests on p. 16. Its retrospective comparisons on pp. 8–13 motivate the controls in these protocols. The linked protocols distinguish those calculations from the original studies and subsequent checks. The shared design follows [Test the advice](../../REFERENCE.md#test-the-advice).
