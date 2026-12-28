# CAPE 10E · Recognition and exploitation

[Open the interactive replay](index.html) · [Field notes](../../../../research/field-notes/studies.md#cape-10e) · [Reasoning sufficiency](../../../../AGENTS.md#reasoning-sufficiency)

**Does knowing that a solution exists help an agent find it?** This offline view preserves all 400 card orders from the GPT-6 Luna study. It replays the recorded choices. No model or server is needed. Keep the files in this folder together and open [index.html](index.html) in a browser.

## Three cases to try

1. [FADHGCBE](index.html?target=FADHGCBE#replay) received YES. The unaided plan reaches the goal in four steps. With confirmation Luna ran out of tokens.
2. [GDEHCABF](index.html?target=GDEHCABF#replay) received NO. The unaided attempt declared it impossible. With confirmation two moves and two swaps solved it.
3. [BEHDGCAF](index.html?target=BEHDGCAF#replay) has a four-step solution. The unaided submission used one move and four swaps and still missed the target. Step five is visible for inspection. Any plan longer than four actions fails.

The examples were chosen after scoring. Use the comparison above them to see how often each type of outcome occurred. Select a group or a verdict to inspect its members. Open the action lists for the exact positions. A swap exchanges two current positions. A move takes out one card and inserts it at its final position.

## What the replay establishes

**10E.1** asked for a feasibility judgment on each order. Four-action orders required both operations. Five-action orders could not be solved in four. The two groups had 200 orders each. The balanced accuracy of 63.25% counts all eight incomplete answers as incorrect.

**10E.2** asked for two plans on every four-action order in fresh contexts. The only prompt difference was a line confirming feasibility. The primary forecast required at least a ten-point gain with the paired 95% interval above zero. Delivery fell by 8.5 percentage points. The [two secondary predictions](index.html#audit) held. Incomplete answers stay in the denominator throughout.

The increase in exhausted allowances does not identify the reason. Only one output limit was tested. Applying the [Reasoning Sufficiency Principle](../../../../AGENTS.md#reasoning-sufficiency) means checking what extra investigation or verification achieves at a given allowance and what could be lost by cutting it short.

## Verify offline

From the portable repository root, use Node.js 24.2 or later.

```sh
node experiments/agents/10e-1-recognition/recognition/verify.mjs
```

The [verifier](verify.mjs) reads the [derived orders](data.js) as data, validates their fields and uses the [10A solver](../../../expression/10a-interfaces/evidence/model.js) to check minimum distances, witnesses and submitted plans. The [comparison code](model.js) recomputes the three forecast decisions and both 95% intervals against the independent audit’s published values. For 10,000 resamples it draws 200 orders per group with replacement in the original case order. Each feasible order keeps all three answers together. The endpoints are the 250th and 9,750th ordered values.

The portable file contains target orders, shortest solutions, coded outcomes, normalized actions and aggregate token counts. It omits raw responses, identifiers, per-request usage and the request schedule. The original audit supplied the output-limit labels and token counts. This replay cannot independently verify individual token use, parse the original replies, establish when the study was frozen or provide a fresh replication.
