# How many prints can undo recover?

*Worked example for contributors. This starter illustrates a method and is outside the CAPE study count.*

A press stamps cell A by mistake before the customer chooses a pattern. Compare the same six cells and action limits with and without an immediate undo. Count distinct reachable prints, including blank paper.

At six actions, undo raises coverage from **32 to 63 of 64**. Undo spends action two. Only four stamps remain for a target that omits A, so the print containing all five other marks still fails. At seven actions all 64 fit with undo. At one action the two presses tie.

This model assumes free stopping, exact knowledge of the requested print and a reliable undo. It measures reachable outcomes. It cannot tell us which plan a person or model will choose.

## Reproduce

From this directory, run the following offline.

```sh
node run.mjs --check
node verify.mjs
```

The [runner](run.mjs) explores legal actions and compares them with [all saved counts](results.json). The [verifier](verify.mjs) checks the counts by combinatorics. Neither command changes files.

## Adapt this copy

1. Replace this question and the [example plan](PLAN.md). Name the claim, comparison, costs and a result that would challenge it.
2. Replace the runner and verifier. Remove the sample result **in your new folder only**. Record any advance predictions before evaluation. Label exploratory analysis as such.
3. Run `node run.mjs` to print JSON. To capture a **new** result, use `node run.mjs > results.json` only when the destination is absent. Preserve prior observations and failed predictions.
4. Repeat both checks. Report what changed, what stayed fixed and where the result stops applying. A visualization is optional.
5. Add a row to your family’s index with a link to the new folder, the question, the result and the evidence scope. In your copy’s `README.md`, link back with `[Family](../README.md)`. Replace “Family” with the family name.
