# 10E.1 · Recognition

Each of the 400 targets has an optimal witness and a coded judgment in the [shared Recognition replay](../recognition/README.md). Both calculation scripts read its [coded observations](../recognition/data.js). The 2,048-token limit includes reasoning. Two hundred targets need four actions and two hundred need five. Searching two actions outward from both ends proves the distance class because either operation is reversible. Check the witnesses as well. The separate 10A graph check also tests the single-operation restrictions.

Luna identified 69 feasible and 184 infeasible targets correctly. The eight incomplete judgments are errors. Incomplete labels come from the original scoring run. Balanced accuracy is 63.25%, meeting the forecast of a lower 95% endpoint above 50%. The target classes were balanced deliberately. They cannot estimate the frequency of feasibility in the full population.

The original comparisons used GPT-6 Luna (gpt-6-luna) with low reasoning effort, fresh contexts and no tools. The alias is the recorded model identifier. These observations cannot establish the behavior of a later deployment.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. The paired bootstrap keeps 200 observations per distance class in case-file order, feasible first. The 10,000 draws use xorshift32 seed 0x10e2026 and ranks 250 and 9,750.
