# Preflight correction · S01

The [initial manifest](preflight/freeze.sha256) was pinned as `2478fef4b4ea92b418d5d7744f8cfb5551edb8b87d20210f424c710569b64454` before the first compiler check. The original preflight **failed** at the exact normalized code comparison. The JavaScript printer preserved the opening comment on the file. TypeScript removed the comment with its first type alias. The entire remainder matched byte for byte. Execution stopped in `compile()` before either runtime module was loaded, before schedule enumeration and before creating any results or browser evidence.

We archived every original input and the original lock in [preflight](preflight/FORECAST.md). From there, `node lock.mjs` checks the first seal. To reproduce the preflight failure from that directory with the original toolchain, set `S01_TYPESCRIPT` to the absolute path of the TypeScript package and run `node experiment.mjs --check`.

For the second commitment we removed only that first comment line from each twin and added this disclosure to the manifest. Both prints must still match exactly. No change to any prediction, criterion, policy, schedule, compiler option, check, verifier or scoring rule was allowed. We compare the two manifests against those constraints in the regression tests.

P1 is reported on the corrected fixtures alongside the original failed preflight. The correction occurred before any trial. Both commitments are local hashes without an external timestamp.
