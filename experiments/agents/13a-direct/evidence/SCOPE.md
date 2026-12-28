# 13A · Direct

Qwen answered directly. Of 240 tasks per arm it scored 47, 46 and 42 correct, including 0, 0 and 9 correct stops. The primary improvement failed. The control calculation checks 960 routes across all three states. Exactly 192 tasks have one reliable route. Scores from this deliberately balanced panel do not estimate performance on other decisions.

Each of 120 task pairs changes one condition. A route costs one plus the selected takes and must recover every required stem with receipts across three states, without a forbidden output or a budget overrun. A stop is correct exactly when no route qualifies. Each synthetic task has flags for correct decision, delivery, correct stop, unnecessary stop, forbidden feed and overrun by arm. These flags preserve the scores and pairing. They cannot verify how an original response was classified.

The primary comparison is Guide minus Baseline. The target requires at least five points of improvement, a positive lower endpoint, zero new unsafe decisions and no net delivery loss. Core comparisons are descriptive. The final decision has an eight-token ceiling. Order in the reported totals is Baseline, Core, Guide.

The local runs used Q4_K_M weights, temperature 0.65, top-k 40, top-p 1 and a repetition penalty of 1. The recorded revisions were Qwen/Qwen2.5-Coder-7B-Instruct-GGUF at `13fb94bfda8c8cf22497dc57b78f391a9acb426a`.

Core and Guide refer to the exact historical inputs. Their SHA-256 fingerprints are `e68809d711c42db5e583b985997757c4fc3f38cc82654ae62980b9dea58f9ccd` and `d23438b083d39cee2c96db6200e1752ec42082d47eeffe29351f2a2753e06f54` respectively. Current documents may differ.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library. Within each factor resample 24 whole task pairs in sorted pair order, with all three arms together. Use Python Random seed 130013, 10,000 draws and ranks 250 and 9,750.
