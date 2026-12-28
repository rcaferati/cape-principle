# 10E.2 · Planning

The 200 four-action orders from the [shared Recognition replay](../../10e-1-recognition/recognition/README.md) each received one plan with and one without an explicit feasibility cue. The 2,048-token cap includes reasoning. The cutoff labels are recorded classifications. Replay the normalized steps from ABCDEFGH. A plan passes only if at most four legal actions produce the target. Incomplete responses and false abstentions are recorded categories.

The cue lost 38 solves and gained 21. Delivery fell from 69 to 52, a change of −8.5 points. The primary forecast required at least +10 points with a positive lower 95% endpoint. It missed. False abstentions fell from 98 to 35, meeting the secondary prediction. The later comparison of overlap between recognition and planning is retrospective.

The original comparisons used GPT-6 Luna (gpt-6-luna) with low reasoning effort, fresh contexts and no tools. The alias is the recorded model identifier. These observations cannot establish the behavior of a later deployment.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Both tests use the [shared Recognition observations](../../10e-1-recognition/recognition/data.js). Resample whole pairs in case order using the same 10,000 stratified xorshift32 draws as 10E.1, seed 0x10e2026, ranks 250 and 9,750.
