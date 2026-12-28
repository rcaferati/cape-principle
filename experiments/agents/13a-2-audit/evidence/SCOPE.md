# 13A.2 · Audit

Qwen generated a preparatory audit of up to 512 tokens for each decision on the same 240 tasks as 13A. Correct counts were 49, 46 and 40. The primary test failed. Across all arms, direct and audited decisions each scored 135 of 720. Audited decisions delivered 35 fewer solutions and made 35 more correct stops.

**Descriptive correction.** The change in Guide minus Baseline can be as large as two in either direction on a single task. Counting signs gave −1.25 points. Summing full signed differences gives −4 across 240 tasks, or −1.67 points. The verifier joins the [original direct flags](../../13a-direct/evidence/observations.json) on synthetic task ID and arm. The comparison changes the instructions and input as well as the computation allowance.

Each of 120 task pairs changes one condition. A route costs one plus the selected takes and must recover every required stem with receipts across three states, without a forbidden output or a budget overrun. A stop is correct exactly when no route qualifies. Each synthetic task has flags for correct decision, delivery, correct stop, unnecessary stop, forbidden feed and overrun by arm. These flags preserve the scores and pairing. They cannot verify how an original response was classified.

The primary comparison is Guide minus Baseline. The target requires at least five points of improvement, a positive lower endpoint, zero new unsafe decisions and no net delivery loss. Core comparisons are descriptive. The final decision has an eight-token ceiling. Order in the reported totals is Baseline, Core, Guide.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a`.

Core and Guide refer to the exact historical inputs. Their SHA-256 fingerprints are `e68809d711c42db5e583b985997757c4fc3f38cc82654ae62980b9dea58f9ccd` and `d23438b083d39cee2c96db6200e1752ec42082d47eeffe29351f2a2753e06f54` respectively. Current documents may differ.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Within each factor resample 24 whole task pairs in sorted pair order, with all three arms together. Use Python Random seed 130013, 10,000 draws and ranks 250 and 9,750.
