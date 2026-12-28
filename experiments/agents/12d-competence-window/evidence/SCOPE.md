# 12D · Competence window

The 384 new menus yield six model and budget comparisons, with 4,608 decisions. Only the 512-token comparisons enter the eight frozen tests. The 128-token results are descriptive. Earlier estimates stay outside these comparisons.

Qwen's four forecasts held. Its gain across views was 20.96 points. SmolLM2 cleared the alignment test at +6.77 points. Its gain across views, margin over 25% and interaction forecasts missed.

Each row records the menu ID, model, view, report cap and pass flag. A cap of zero means direct choice. The other budgets select available prefixes of a preparatory report. Scheduled choices share a final sampling seed within each menu. The final decision has one token. Each menu stays paired across views and budgets. Ordered groups preserve the eight sampling strata by fault count and correct position. A pass means the chosen test covers every remaining fault.

Alignment compares aligned with mixed order. Interaction subtracts alignment at zero. Work gain compares success averaged across both views with direct choice. The margin above a fixed answer subtracts 25%. Each model forecast requires a gain of at least five points and a positive lower endpoint.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a` and HuggingFaceTB/SmolLM2-1.7B-Instruct-GGUF at `2d4a76a30b4af41ecd395c35725ac11688d4cfe4`.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Resample within each stratum in recorded order, using 10,000 draws, linear congruential generator seed 0x12d2026 and one-based ranks 250 and 9,750. Intervals are pointwise and conditional on the recorded flags.
