# Experiments

**What changes when the same agent works through a different interface?** Choose a question or [find the original study code](#series). These 89 investigations include complete tests, selected calculations and comparisons that stopped early. The [eight demonstrations](../demonstrations/README.md) let you try related decisions.

[Start with a working example](_template/README.md) · [Submit an experiment](../CONTRIBUTING.md#run-an-experiment) · [Challenge a claim](../CONTRIBUTING.md#challenge-a-claim) · [Conclusions](../research/conclusions/README.md)

<a id="research-collection"></a>

## Find a question

| Family | Question | First study |
| --- | --- | --- |
| [Resource budgets](budgets/README.md) | How far does a fixed budget go? | [02](budgets/02-budget/README.md) |
| [Information and memory](information/README.md) | What must the agent see or remember? | [X05](information/x05-observation/README.md) |
| [Expressive freedom](expression/README.md) | Which outcomes do the available operations put within reach? | [10A](expression/10a-interfaces/README.md) |
| [Future freedom](future-freedom/README.md) | Which choices survive the action taken today? | [Unknown Objectives](future-freedom/unknown-objectives/README.md) |
| [Reliable execution](reliability/README.md) | What stays correct when timing, delivery or ownership changes? | [01](reliability/01-order/README.md) |
| [Interacting effects](coordination/README.md) | What happens when several writers or rules interact? | [S09](coordination/s09-collision/README.md) |
| [Verification and maintenance](verification/README.md) | What must we check, and where should a safeguard live? | [S04](verification/s04-who-may-write/README.md) |
| [Prediction and transfer](prediction/README.md) | Can we predict performance before changing the interface? | [11A](prediction/11a-prediction/README.md) |
| [Agent performance](agents/README.md) | What can a worker actually deliver with the same opportunities? | [10D](agents/10d-realization-gap/README.md) |
| [Challenges to CAPE](counterexamples/README.md) | When can a restriction, surprise or extra work help? | [A1](counterexamples/a1-constraint/README.md) |
| [Energy and measurement](energy/README.md) | Do computational savings translate into physical savings? | [E05](energy/e05-physical-machine/README.md) |

<a id="series"></a>

## Find by code or series

Each code links to its single study entry. A new investigation can use a descriptive name without a number.

| Original series | Study codes |
| --- | --- |
| <a id="numbered-through-12d"></a>Numbered through 12D | [01](reliability/01-order/README.md) · [02](budgets/02-budget/README.md) · [03](budgets/03-overhead/README.md) · [04](budgets/04-scaling/README.md) · [05](budgets/05-crossover/README.md) · [06](budgets/06-upgrades/README.md) · [07](budgets/07-interaction/README.md) · [08](budgets/08-allocation/README.md) · [09A](information/09a-tokens/README.md) · [09B.1](information/09b-1-copy-ranking/README.md) · [10A](expression/10a-interfaces/README.md) · [10B](expression/10b-freedom/README.md) · [10C](reliability/10c-reliability/README.md) · [10D](agents/10d-realization-gap/README.md) · [10E.1](agents/10e-1-recognition/README.md) · [10E.2](agents/10e-2-planning/README.md) · [10F · Original](agents/10f-original/README.md) · [10F · Replication](agents/10f-replication/README.md) · [11A](prediction/11a-prediction/README.md) · [11B](prediction/11b-value/README.md) · [11C](prediction/11c-interface/README.md) · [11D](prediction/11d-transfer/README.md) · [11E](prediction/11e-design/README.md) · [12A](agents/12a-equal-opportunity/README.md) · [12B](agents/12b-reasoning-window/README.md) · [12C](agents/12c-replication/README.md) · [12D](agents/12d-competence-window/README.md) |
| <a id="cape-13"></a>CAPE 13 | [13A](agents/13a-direct/README.md) · [13A.2](agents/13a-2-audit/README.md) · [13E](agents/13e-builders/README.md) · [13E.2](agents/13e-2-direct-worker/README.md) · [13E.3](agents/13e-3-worker-audit/README.md) |
| <a id="exploratory"></a>Exploratory | [X01](expression/x01-choice/README.md) · [X02](future-freedom/x02-reversibility/README.md) · [X03](future-freedom/x03-commitment/README.md) · [X04](reliability/x04-predictability/README.md) · [X05](information/x05-observation/README.md) · [X06](expression/x06-composition/README.md) · [X07](expression/x07-coverage/README.md) · [X08](coordination/x08-interference/README.md) · [X09](information/x09-memory/README.md) · [X10](future-freedom/x10-exploration/README.md) |
| <a id="adversarial"></a>Adversarial | [A1](counterexamples/a1-constraint/README.md) · [A2](counterexamples/a2-forecast/README.md) · [A2b](counterexamples/a2b-exploration/README.md) · [A3](counterexamples/a3-work/README.md) · [A4](counterexamples/a4-combined/README.md) |
| <a id="future-freedom"></a>Future Freedom | [Two bits at handoff](future-freedom/two-bits-at-handoff/README.md) · [Unknown Objectives](future-freedom/unknown-objectives/README.md) |
| <a id="figma"></a>Figma | [F01](information/f01-needle/README.md) · [F02](reliability/f02-single-edit/README.md) · [F02B](verification/f02b-cost-of-assurance/README.md) · [F03](expression/f03-composition/README.md) · [F04](future-freedom/f04-second-idea/README.md) · [F05](future-freedom/f05-revision/README.md) · [F06](reliability/f06-invisible-change/README.md) · [F07](reliability/f07-lost-confirmation/README.md) · [F08](reliability/f08-collaborator/README.md) · [F09](future-freedom/f09-canon/README.md) · [F10](budgets/f10-design-session/README.md) · [F11](information/f11-live-needle/README.md) · [F12](reliability/f12-architectural-simulator/README.md) · [F12B](reliability/f12b-contained-creation/README.md) · [F13](expression/f13-creative-session/README.md) |
| <a id="side-effects"></a>Side effects | [S01](reliability/s01-late-reply/README.md) · [S02](reliability/s02-cleanup-order/README.md) · [S03](coordination/s03-growing-repository/README.md) · [S04](verification/s04-who-may-write/README.md) · [S05](information/s05-next-decision/README.md) · [S06.1](verification/s06-1-maintenance/README.md) · [S06.2](verification/s06-2-interacting-effects/README.md) · [S06.3](verification/s06-3-distinct-decisions/README.md) · [S06.4](verification/s06-4-finding-evidence/README.md) · [S07](verification/s07-cost-of-operational-guarantees/README.md) · [S08](coordination/s08-cascade/README.md) · [S09](coordination/s09-collision/README.md) · [S10](coordination/s10-feedback-loop/README.md) · [S11](coordination/s11-amplification/README.md) · [S12](verification/s12-local-change/README.md) · [S13](verification/s13-breaking-point/README.md) · [S14](verification/s14-containment/README.md) |
| <a id="energy"></a>Energy | [E01](information/e01-entropy-of-consequences/README.md) · [E02](information/e02-cost-of-remembering/README.md) · [E03](future-freedom/e03-cost-of-forgetting/README.md) · [E04](coordination/e04-cost-of-coordination/README.md) · [E05](energy/e05-physical-machine/README.md) · [E06](energy/e06-intelligent-machine/README.md) · [E07A](energy/e07a-retrospective-frontier/README.md) · [E07B](energy/e07b-prospective-frontier/README.md) |

[Exploratory gallery](../docs/series/explorations/index.html) · [Findings](../docs/series/explorations/REVIEW.md) · [Adversarial gallery](../docs/series/adversarial/index.html) · [Counterexamples](../docs/series/adversarial/REVIEW.md)

<a id="evidence"></a>

## What you can verify

- **49 full studies** provide a complete offline check of their stated comparison. A simulation establishes a result within its model. Rechecking a saved trace and rebuilding a native fixture are different operations.
- **38 portable subsets** let you check a narrower statement. Each identifies its source, selection, omissions and limitations. A calculation on recorded outcomes adds no new participant, model run or measurement.
- **Two reports** document [an interrupted collection](agents/10f-original/README.md) and [a blocked comparison](information/f11-live-needle/README.md). Their missing observations stay missing.

The evidence label describes what a reader can inspect. A failed prediction can have a full replay. [The Alpine Survey](prediction/11d-transfer/README.md) is one example. [S06.4](verification/s06-4-finding-evidence/README.md) verifies calibration only. Several studies reuse observations or compare different questions on one sample.

Run the command in each study’s opening guide from the repository root. Open HTML files locally with their neighboring assets. Some frozen source documents name the original study folders. The checker reconstructs those paths in a temporary directory and verifies the [original and adapted inputs](../docs/ADAPTATIONS.md). The entry guide gives the current instructions and any corrections. The exploratory and adversarial series each run a shared suite. [More about verification](../CONTRIBUTING.md#checking-the-work).

## Your first experiment

Compare two ways of recovering from a mistake in the [six-cell press](_template/README.md). Then choose the family that best fits the comparison. Give your study a fresh folder beside an example such as [Unknown Objectives](future-freedom/unknown-objectives/README.md). Add one row to the family guide and link back from your study. Keep your plan separate from observations and show how someone else can check your result.

[Copy and verify the starter](../CONTRIBUTING.md#run-an-experiment) · [Research](../research/README.md) · [Project overview](../README.md)
