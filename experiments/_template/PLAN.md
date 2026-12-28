# Example plan · The six-cell press

This is an illustrative plan written with a known answer. It makes no claim of advance registration.

**Question.** How many distinct target prints remain possible after an accidental first stamp? Does an undo option help at every budget?

**Conditions.** Cells A through F begin blank. Stamping one blank cell costs one action. Action one always stamps A. The target is then revealed. A may already be useful. One press can undo A for one action immediately after the accident. The other cannot erase. Either press can stop for free. No reset, batching or other operations are available.

**Comparison.** Test all 64 subsets, including the empty set, at each total budget from one through seven. A target counts once if any legal sequence reaches it within budget. Retain ties and failures.

**Expected pattern.** At one action both presses must keep A. Above one action, undo should add at least the blank print. The five-mark target excluding A should first fit at seven. An earlier success would contradict the stated cost model.

**Independent check.** If A stays, select up to budget minus one of the other five cells. If A is absent, pay for both the accident and undo before selecting up to budget minus two. The classes are disjoint. Compare the resulting binomial sums with the search at every budget.
