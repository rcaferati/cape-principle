# The six-cell press

*Worked example for contributors. This starter is outside the numbered demonstration series.*

Open [index.html](index.html) locally. A press has already stamped A by mistake. Can it still deliver the print you want? Choose the required cells and change the total action budget. Both presses start from the same accident.

1. At six actions the initial target BCDE fits only with undo.
2. Add F. Even with undo the press now needs seven actions.
3. Raise the budget to seven. All 64 targets fit with undo.
4. Return to one action. Only A fits on either press.

A recovery operation can preserve future freedom, yet recovery itself costs an action. This example counts distinct reachable patterns, including blank paper. It assumes the operator knows the target immediately after the accident. The counts say nothing about how often an agent finds a plan.

Run `node verify.mjs` in this folder. The [verifier](verify.mjs) compares the page’s cost calculation with an independent search over legal operations. It checks every target at all seven budgets. Try the steps above to check the controls and labels.

**For your own demonstration**, replace the example with one question, a way to try it and a way to detect an incorrect answer. Record the assumptions and limits. Choose the medium and style that best explain the idea.

Link the new folder from the [demonstrations index](../README.md). In your copy’s `README.md`, include the return link `[Demonstrations](../README.md)`.
