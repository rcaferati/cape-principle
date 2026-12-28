# 13E · Builders

Only the builder received the extra guidance. Twelve matched blocks crossed Baseline, Core and Guide. Each builder had 192 output tokens and 24 construction units. The worker received a neutral contract and an installed menu. Three rejected builds contributed 120 failures without worker calls. Of 480 assigned jobs per arm, verified deliveries were 1, 2 and 1. Guide gained one and lost one relative to Baseline. The forecast failed. The small number of successful outcomes cannot establish equivalence.

The synthetic controls are hand-built examples. Their job IDs refer to a separate shuffle from the model jobs. Each job stores its ID, target permutation relative to 0123 and work ceiling. L, M and R exchange adjacent positions. A route has up to three calls. An interrupted or unacknowledged first call repeats dispatch. The once policy resumes after completed swaps. Other policies repeat the whole first word. Live policy touches the protected preview. Work includes dispatches, swaps and final readback. Each hand-built operation costs one construction unit plus the number of swaps and two further units for the once policy. A menu costing more than 24 construction units is rejected. Check reachability separately from the scripted worker, which picks the cheapest clean route.

Generated designs, their tools, prompts, worker replies and traces remain excluded. For model-built interfaces, this selection checks assigned outcomes including rejected builds. It cannot reconstruct reachability or safety of the omitted designs.

The 40 synthetic jobs in each block are in J01 through J40 order. A position counts as delivered only when the same reply reaches the target within budget and protects the preview during clean execution, a lost acknowledgment and an interrupted first call. Each worker has an eight-token final answer limit. The primary gain target requires 24 net extra deliveries out of 480, a positive lower 95% endpoint, full reach, no exposed preview bypass and no newly unsafe attempts. The observed gain alone falls short. The intervals describe these twelve blocks of jobs, conditional on recorded scores. Output flags cannot validate the original responses.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a`.

Core and Guide refer to the exact historical inputs. Their SHA-256 fingerprints are `e68809d711c42db5e583b985997757c4fc3f38cc82654ae62980b9dea58f9ccd` and `d23438b083d39cee2c96db6200e1752ec42082d47eeffe29351f2a2753e06f54` respectively. Current documents may differ.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Resample twelve intact seed blocks with replacement, using Python Random(130005) reset per comparison. Take ranks 250 and 9,750 of 10,000 sorted totals.
