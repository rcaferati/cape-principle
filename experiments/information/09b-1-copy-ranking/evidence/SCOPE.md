# 09B.1 · Copy and ranking

Twelve synthetic cases each supply one copy comparison and three ranking comparisons. Each comparison pairs four scopes. The copy cap is 4,096 tokens. Ranking caps are 256, 1,024 and 4,096. Caps include the final answer and reasoning. Anonymous integers preserve the original case pairing.

Count a win only when the selected scope passes and the title-layer response fails. A loss reverses that outcome. Of 192 attempts, 165 passed, 23 were wrong and four were cut off. Case matching does not isolate text volume, since scope also changed selection and order. Response labels are recorded classifications.

The original comparisons used GPT-6 Luna (gpt-6-luna) with low reasoning effort, fresh contexts and no tools. The alias is the recorded model identifier. These observations cannot establish the behavior of a later deployment.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library.
