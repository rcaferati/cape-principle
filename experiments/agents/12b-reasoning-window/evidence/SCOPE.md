# 12B · Reasoning window

The main test has 96 held-out menus at five budgets. A separate calibration on 24 menus informed selection of the 512-token comparison. The 128-token finding is exploratory. Of 1,920 decisions, 498 reused an earlier completion at the same effective report length. Count every scheduled decision for the corresponding budget.

The primary forecast required Qwen’s alignment effect at 512 tokens to grow by five points relative to direct choice with a positive lower 95% endpoint. The estimated interaction was +10.42 points, but its interval included zero. Only Qwen’s gain across views at 512 cleared both criteria.

Each row records the menu ID, model, view, report cap and pass flag followed by reuse status. A cap of zero means direct choice. The other budgets select available prefixes of a preparatory report. Scheduled choices share a final sampling seed within each menu. The final decision has one token. Each menu stays paired across views and budgets. Ordered groups preserve the eight sampling strata by fault count and correct position. A pass means the chosen test covers every remaining fault.

Alignment compares aligned with mixed order. Interaction subtracts alignment at zero. Work gain compares success averaged across both views with direct choice. The margin above a fixed answer subtracts 25%. Each model forecast requires a gain of at least five points and a positive lower endpoint.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a` and HuggingFaceTB/SmolLM2-1.7B-Instruct-GGUF at `2d4a76a30b4af41ecd395c35725ac11688d4cfe4`.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Resample within each stratum in recorded order, using 10,000 draws, linear congruential generator seed 0x12b2026 and one-based ranks 250 and 9,750. Intervals are pointwise and conditional on the recorded flags.
