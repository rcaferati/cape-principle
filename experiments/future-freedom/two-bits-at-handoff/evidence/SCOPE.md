# Evidence and limits

The original [derivation](DERIVATION.md), [freeze](freeze.sha256), [source](replay.mjs), [corrected source](replay-v2.mjs), [results](results.json), [verifier](verify.py) and [regression tests](test_future.py) preserve both the failed withdrawal prediction and the subsequent one-line correction. The forecast of 20,160 withdrawals with five reads and one bit exceeded the verified count of 18,960 by 1,200. The audit and combined counts stayed at 11,760.

The verifier reads the unchanged E03 six-arrival population in a temporary layout and checks all 105 budget pairs. Both JavaScript sources require a private design export. The [separate F09 calculation](projection.py) reads the anonymous queue projection and compares all 128 outcomes with the archived bins. It can check completion and recorded prices, without inspecting the board. Use the root command below to supply the dependencies.

From the repository root, run `python3 -B scripts/extended.py "Two bits at handoff"`. Results are checked without changing the evidence.
