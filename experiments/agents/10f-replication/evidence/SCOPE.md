# 10F · Replication

Each row is a new anonymous target in replication schedule order. The columns pair baseline and confirmed plans at ceilings of 1,024, 2,048, 4,096 and 8,192 tokens including reasoning. Only pass earns a delivery. The 178 targets have 1,424 coded attempts. Two unverified attempts remain failures, separately labeled. Exclusion of the interrupted run’s 22 targets requires its private export.

Raising the confirmed ceiling from 2,048 to 8,192 changed verified solves from 47 to 51. The 2.25-point gain missed the ten-point forecast. The difference in gains between conditions was zero, missing the five-point test. The fall in cutoffs exceeded 20 points. The late comparison’s 95% interval exceeded the ±5-point plateau boundaries. Dropping both affected targets yields a separate sensitivity estimate of 2.84 points for the confirmed gain on 176 targets.

The original comparisons used GPT-6 Luna (gpt-6-luna) with low reasoning effort, fresh contexts and no tools. The alias is the recorded model identifier. These observations cannot establish the behavior of a later deployment.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Use 10,000 paired xorshift32 bootstrap draws of 178 whole targets with replacement, seed 0x10f2026 and one-based ranks 250 and 9,750.
