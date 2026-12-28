# Evidence and limits

A warm, repeated benchmark compared rescanning each prefix with carrying its maximum. The [window data](data.json) include six combinations of scope and length, eight rounds, nine idle windows and the synthetic deck tapes. Each sample gives elapsed nanoseconds, process CPU nanojoules, all-CPU millijoules, onboard watts and temperature in °C. Both cumulative counters start at zero in each window. This translation leaves increments unchanged. Host details, settings snapshots and wall-clock timestamps stay private.

The [audit](verify.py) reconstructs the decks, controls, order, per-trace rates and paired medians. All 48 process CPU comparisons favored remembering the maximum. The ratio at 128 arrivals including setup and verification was 0.05595. P12 and P13 missed. The unchanged-settings flag is a reported input. These estimates depend on the observed machine and conditions.

Process energy uses the [XNU resource counter](https://github.com/apple-oss-distributions/xnu/blob/main/bsd/sys/resource.h) and its [accounting conventions](https://github.com/apple-oss-distributions/xnu/blob/main/osfmk/kern/recount.h). The [IOReport](https://github.com/exelban/stats/blob/master/Modules/Sensors/readers.swift) and [SMC](https://github.com/sebhildebrandt/macos-smc/blob/main/docs/smc-keys.md) readings provide distinct, overlapping boundaries. Never add them or assume they measure wall power. The checker performs arithmetic only. It has no sensor interface.

From the repository root, run `python3 -B scripts/extended.py E05`. Results are checked without changing the evidence.
