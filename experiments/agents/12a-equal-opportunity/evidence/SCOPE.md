# 12A · Equal opportunity

A menu names faults already covered by a first test and the coverage of four alternatives. Select the one that covers all remaining faults. Mixed views permute the display positions independently. Aligned views sort by fault ID. In a tie the scripted decision picks the first alternative.

The verifier enumerates all 720 scripted choices. Matching by key solves both views. Matching by key within one position gains 49.17 points with alignment. Matching by position alone gains 77.50. These meet the scripted targets of perfect accuracy, +20 and +30 points respectively.

The 960 recorded model choices have fields menu, agent, repeat, view and success. Each final answer is limited to one token. Neither model reached the predicted gain of five points with a positive lower 95% endpoint. Qwen changed by −1.67 points and SmolLM2 by +0.83. The two repeats stay together. Later diagnostics are outside the forecast tests.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a` and HuggingFaceTB/SmolLM2-1.7B-Instruct-GGUF at `2d4a76a30b4af41ecd395c35725ac11688d4cfe4`.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Resample menus by fault count and solution position in original order using 10,000 paired draws, linear congruential generator seed 0x12a2026 and one-based ranks 250 and 9,750.
