# 07 · The Timing of Information

[All conclusions](README.md) · [The Freedom to Remain Uncertain](05-sufficient-information.md) · [The Integrity of the Path](06-correctness-and-history.md)

## Where the question started

We have one edit and one check. Should we spend the check on a proposed change, or on the implementation we just applied? Either way, the checker tells us exactly the same thing about that proposal. What could the order change?

## What we can conclude

> **The value of information for a decision depends on the freedom that remains at the moment it becomes available.**

> *An intelligence can become certain of the right choice at the very moment it loses the freedom to make it.*

In [S05 · The Next Decision](../field-notes/studies.md#s05), a controller must choose one of five proposed programs. It sees queue positions and the verdicts it requests. It cannot inspect the programs. Only E satisfies the contract. The checker can distinguish E perfectly in this set.

Try the order A, E, B, C, D. The checker rejects A in both cases.

- **Before the edit**, the controller can skip A. It spends its one edit on E without another check.
- **After the edit**, the controller has already installed A. It knows the program is faulty and has no edit left to replace it.

Across all 120 orders, each route used 120 edits and 120 checks. Both succeeded in the 24 orders with E first. In the other 96 orders, the preview rejected the first choice and the controller took the second unchecked. It chose correctly in 24 of those cases. **Preview reached 48 correct endings against 24 for later feedback.** The verdict ruled out the first proposal without identifying the right one.

We selected this comparison after the run from the frozen grid. It follows from the pre-run formula.

## When can retries recover the same result?

Give the controller $w$ edits and $q$ checks per order. After a rejection it moves to the next proposal if it has an edit left. If it has no checks left, it installs that proposal unchecked. The [tested limits](../field-notes/studies.md#s05) were $1\le w\le5$ and $0\le q\le5$.

A preview lets the controller reach position $k=\min(5,q+1)$ if every earlier proposal fails. Checking after installation costs an edit for every rejection, limiting the search to $\min(k,w)$ positions. Each position leaves $4! = 24$ ways to arrange the four proposals other than E. The counts of correct endings are therefore

$$
N_{\mathrm{before}}=24k,\qquad N_{\mathrm{after}}=24\min(k,w).
$$

Now apply [The Integrity of the Path](06-correctness-and-history.md). Suppose the brief also forbids installing a faulty program even temporarily. Preview installs only its final choice, so all $24k$ successful paths satisfy that condition. Checking afterward always installs the first proposal. Only the 24 orders with E first can pass throughout.

**Post-run derivation.** Subtracting the later count from the preview count gives the advantage in orders out of 120 for each objective.

$$
\Delta_{\mathrm{result}}=24\max(0,k-w),\qquad
\Delta_{\mathrm{path}}=24(k-1).
$$

Once $w\ge k$, retries close the gap in correct endings. The first faulty installation remains part of the history however many retries follow. Across the 30 budget pairs, preview improved both counts in 14, improved only the path in 11 and tied on both in the five with no checks.

With five edits and five checks available, both routes finished correctly in all 120 orders. Each used 360 checks. Preview used 120 edits. The controller receiving later feedback used 360, spending **240 additional edits** to repair faulty installations in 96 orders. These were simulated edits.

## When does a better choice improve delivery?

In [CAPE 11A · The Island Post](../../experiments/prediction/11a-prediction/evidence/README.md#results), a courier takes the lowest displayed quote. Travel time depends on the tide. The courier learns the tide either before choosing a harbor or upon arrival.

At a deadline of six ticks, the Sailing display quotes only the next leg. The courier delivers 117 of 216 letters on time whether it learns the tide early or late. The Through display includes onward connections. With those quotes, learning the tide early raises deliveries from 186 to 216. Under both displays, the best attainable count rises from 204 to 216.

**Post-run comparison.** We paired the [recorded jobs](../../experiments/prediction/11a-prediction/evidence/results.json) under the Through display. Earlier information changed 74 harbor choices. Of those, 48 routes required fewer ticks to complete. At six ticks, 18 of those jobs already met the deadline. The remaining 30 gained enough time to deliver the letter and issue its receipt.

| Deadline in ticks | 4 | 5 | 6 | 7 | 8 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Harbor choices changed | 74 | 74 | 74 | 74 | 74 |
| Additional deliveries on time | 0 | 18 | 30 | 12 | 0 |

At four ticks, none of the time savings rescued a late delivery. At eight, all 216 jobs already met the deadline.

## Can an accurate forecast hurt?

In [A2 · The Misleading Forecast](../../experiments/counterexamples/a2-forecast/README.md), the aim is to finish with four lamps lit. One planner chooses the route with the highest expected number of lamps after the first move. In one test, the forecast steers it away from a route that lights two lamps and finishes with four. It chooses a route that lights three and stays at three.

The [protocol](../../experiments/counterexamples/a2-forecast/evidence/FREEZE.md) also specified a separate comparison across all 625 possible tables of final lamp counts. The preview helped this planner in 100, hurt it in 100 and left its score unchanged in 425. A planner optimizing the chance of finishing with four lamps gained in 32 and lost in none.

The [proof in §8](../../FORMALISM.md#value-of-a-free-check) explains the distinction. Suppose a check is optional, free and safe. It only reveals information, leaves the same actions available and permits one feasible rule to choose an optimal action for each signal. Let $u(a,x)$ be the expected score of action $a$ given signal $x$. The gain in **optimal expected score** is

$$
\Delta^*=\mathbb E_x[\max_a u(a,x)]-\max_a\mathbb E_x[u(a,x)]\ge0.
$$

For a finite set of signals, the gain is zero exactly when the same action is optimal for every signal with positive probability. A particular agent can still lose by using the signal to optimize the wrong objective.

## How can an environment keep a decision open?

> **An environment can increase the value of information by delivering it earlier or by preserving the freedom to act upon it longer.**

Suppose an editor resets customized avatars when duplicating a page. A preview can warn the agent in time to choose another method. The editor could also keep the duplicate private until the agent checks it. Then even a warning after duplication arrives in time to prevent publication of the faulty copy. After the page goes live, the same warning can guide a repair or prompt an [independent review](06-correctness-and-history.md).

## What remains open

How much should we spend to make evidence available earlier? A slow preview can [consume the time needed to act](15-reasoning-sufficiency.md#when-should-the-agent-stop). A cheap retry can make late feedback sufficient. A useful next comparison would charge for both and measure which decisions the agent can still change when the answer arrives.

---

[Evidence and limits](evidence.md#evidence-07) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
