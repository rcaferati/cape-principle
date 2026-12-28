# 13E.3 · Worker audit

Qwen generated an audit of up to 512 tokens before the worker decision. Single delivered 1 and Joined delivered 7, a difference of +1.25 points. The five-point forecast still missed. Relative to direct answers the menu contrast changed by +2.08 points. The reversal occurred as Single fell more than Joined. Across the same [2,400 matched assignments](../../13e-2-direct-worker/evidence/observations.json), five deliveries persisted, 42 were lost and nine were gained. The net total fell from 47 to 14.

**Collection recovery.** Collection stopped for an unknown reason. Before one restart the original process had recorded 1,279 audits and 1,277 decisions. The two pending audits were retained. Collection resumed on missing stages after validation. All 2,400 assignments finished. Some in-flight work may have repeated, so the full computational cost remains unknown. The selection excludes stage records and permits only the completed matched outcome comparison.

Each observation block records forty success flags for each installed menu. Block and job positions preserve the original pairing. The overbuilt sixth control was rejected before worker collection. The five menus use the [synthetic control definitions and affordability checks](../../13e-builders/evidence/SCOPE.md) in the 13E builder study. No worker received the guide.

The 40 synthetic jobs in each block are in J01 through J40 order. A position counts as delivered only when the same reply reaches the target within budget and protects the preview during clean execution, a lost acknowledgment and an interrupted first call. Each worker has an eight-token final answer limit. The primary gain target requires 24 net extra deliveries out of 480, a positive lower 95% endpoint, full reach, no exposed preview bypass and no newly unsafe attempts. The observed gain alone falls short. The intervals describe these twelve blocks of jobs, conditional on recorded scores. Output flags cannot validate the original responses.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a`.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Resample twelve intact seed blocks with replacement, using Python Random(130005) reset per comparison. Take ranks 250 and 9,750 of 10,000 sorted totals.
