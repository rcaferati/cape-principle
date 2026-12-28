# Agent performance

**What can a worker actually deliver with the same opportunities?**

Start with Move and Swap. Follow the gap from recognition to planning, then compare labels, guidance, builders and workers. Keep each collection and its decision rule visible.

Start with [10D · Realization gap](10d-realization-gap/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [10D · Realization gap](10d-realization-gap/README.md) | Does adding Swap to Move improve delivery? | Weighted to the 40,320-order population, delivery rose by 13.46 percentage points. All five predictions held. | Portable subset |
| [10E.1 · Recognition](10e-1-recognition/README.md) | Can Luna separate four-action from five-action orders? | Balanced accuracy was 63.25% on 400 judgments with eight incomplete answers counted wrong. | Portable subset |
| [10E.2 · Planning](10e-2-planning/README.md) | Does a truthful feasibility cue help? | Contrary to the primary prediction, confirming feasibility reduced solves from 69 to 52 on 200 targets and raised cutoffs from 16 to 80. | Portable subset |
| [10F · Original](10f-original/README.md) | Can four ceilings reveal when extra allowance helps? | Collection stopped with 171 verified receipts from 172 submissions. No verdict was possible. All 22 touched targets were excluded from the replacement study. | Reported evidence |
| [10F · Replication](10f-replication/README.md) | Does confirmed delivery improve from 2,048 to 8,192 tokens? | The primary forecast missed. With feasibility confirmed, fresh attempts on 178 targets from 10E.2 yielded 47 solves at 2,048 tokens and 51 at 8,192. Two unverified attempts counted as failures. | Portable subset |
| [12A · Equal opportunity](12a-equal-opportunity/README.md) | Does aligning labels help with one-token choices? | All three scripted checks held. Both model predictions missed on the 120 menus. | Portable subset |
| [12B · Reasoning window](12b-reasoning-window/README.md) | Does report space increase the benefit of alignment? | The main interaction missed on 96 held-out menus. Only Qwen’s average gain at 512 tokens met its forecast. | Portable subset |
| [12C · Replication](12c-replication/README.md) | Does the 128-token effect repeat? | At 128 tokens all four alignment forecasts missed on 192 fresh menus. Qwen gained 3.65 points and SmolLM2 lost 1.56. | Portable subset |
| [12D · Competence window](12d-competence-window/README.md) | Does the 512-token gain replicate, and does order matter? | At 512 tokens across 384 fresh menus alignment added 15.89 points for Qwen and 6.77 for SmolLM2. Three SmolLM2 predictions missed. | Portable subset |
| [13A · Direct](13a-direct/README.md) | Does guidance improve route selection or stopping? | Qwen made 47 correct decisions out of 240 with the brief alone, 46 with the frozen core added and 42 with the earlier agent guide added. The predicted gain and both safeguards missed. | Portable subset |
| [13A.2 · Audit](13a-2-audit/README.md) | Does a 512-token audit change the guide’s effect? | With up to 512 tokens for an audit, Qwen made 49 correct decisions out of 240 with the brief alone, 46 with the frozen core added and 40 with the earlier agent guide added. The predicted gain and both safeguards missed. | Portable subset |
| [13E · Builders](13e-builders/README.md) | Can guidance help Qwen build tools for a second worker? | Of 36 builds, three were rejected. Across 480 jobs per condition, the worker delivered 1 when the builder received the brief alone, 2 with the frozen core added and 1 with the earlier agent guide added. The gain and protection criteria missed. | Portable subset |
| [13E.2 · Direct worker](13e-2-direct-worker/README.md) | Can a worker without the guide exploit reliable shortcuts? | Joined delivered 13 of 480 jobs against Single’s 17. The worker realized one of 144 newly affordable opportunities. | Portable subset |
| [13E.3 · Worker audit](13e-3-worker-audit/README.md) | Does a separate route audit help on the same jobs? | With up to 512 tokens for the audit, Joined delivered 7 of 480 jobs and Single 1 of 480. The five-point forecast missed. Across five menus, deliveries fell from 47 to 14 per 2,400 assignments. Total compute is uncertain. | Portable subset |

[Which outcomes do the available operations put within reach?](../expression/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
