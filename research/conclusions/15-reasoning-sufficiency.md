# 15 · The Measure of Enough

[All conclusions](README.md) · [The Freedom to Remain Uncertain](05-sufficient-information.md) · [The Purpose of Efficiency](11-efficiency-and-effective-intelligence.md) · [The Anatomy of Agency](12-choosing-and-acting.md) · [The Architecture of Capacity](14-computational-value-of-environmental-architecture.md)

## Where the question started

The direct train takes 14 minutes. The ferry leaves in 15. Should the planner keep looking?

In [The Shortest Crossing](../../demonstrations/shortest-crossing/README.md#when-a-correct-answer-still-needs-work), a verified direct route settles the ferry question. Now ask for the fastest route. A six-minute first leg leads to an unseen connection. On one map the next leg takes five minutes, on another it takes ten. Until the planner inspects that connection, an eleven-minute shortcut and a sixteen-minute detour look alike.

On the second map the direct train was the fastest all along. The planner can recommend it for the ferry before it can justify calling it the fastest. **The extra work changes what the planner can justify.**

## What we can conclude

> **Intelligence is exercised both in solving a problem and in judging what it means to have solved it.**

> *Intelligence can be certain it has met every condition it set for success and still fall short of its set purpose.*

The amount of reasoning an objective requires depends on what intelligence must establish before it can justifiably act. That gives the agent two questions. Does the standard serve the objective? Does the evidence meet the standard?

> **Preserve the freedom of intelligence to determine how much reasoning its objective requires.**

> *Knowing when to stop thinking is itself an exercise of intelligence.*

## Does the standard serve the objective?

**The standard by which intelligence judges its work must itself remain open to intelligent judgment.**

Suppose a designer asks us to restyle eleven avatars while keeping the right person in each position. We start by checking that all eleven are present. Then we notice two people have traded places. The brief has stayed the same. We now know we need to check who appears in each position. Requiring identical pixels would go too far and rule out the very changes the designer invited.

We can test a proposed definition of done against a fixed brief. For this comparison alone, let $G$ contain the outcomes that fulfill the brief and $D$ those the proposed test accepts. Draw both sets from the same possible outcomes. Include the [whole history](06-correctness-and-history.md) whenever the brief requires evidence, permissions or protections along the way, as in [Formalism §1](../../FORMALISM.md#1-the-comparison).

| Relationship | What the test does |
| --- | --- |
| $D=G$ | Accepts every success and rejects every failure. |
| $D\subsetneq G$ | Rejects some valid solutions. Every pass still fulfills the brief. |
| $G\subsetneq D$ | Accepts some failures while recognizing every success. |
| Neither set contains the other | Accepts some failures and rejects some valid solutions. |

One failure that passes disproves $D\subseteq G$. One success that fails the test disproves $G\subseteq D$. A test that rejects everything satisfies the first inclusion, so that inclusion alone tells us little about whether the agent can deliver.

**A retrospective test of the standard.** In a [control from S04](../field-notes/studies.md#s04), all seven writers belonged to the active account. The display had to publish each new highest revision immediately. A shared rule rejected every write. Across 5,040 arrival orders it suppressed all 13,068 required updates.

Suppose the test asks only whether every published write came from the active account. With no writes to inspect, every history passes. Yet every history misses a required update. All 5,040 belong to $D\setminus G$. [Checking arrivals against publications](08-concentration-of-responsibility.md#who-checks-the-shared-rule) reveals what the test left out.

The train study fixed its criteria in advance. As a separate thought experiment, suppose we require the planner to inspect every track before claiming a fastest route. On the second map, once the planner rules out the detour, the only open branch has already taken 15 minutes. Every remaining leg adds time. We can prove the 14-minute train is fastest while leaving that branch unexplored.

## Same answer, same cost

**A retrospective comparison.** On that same fastest-route request, all four planners return the direct train. Charge one work unit per track inspected, new bound checked or route leg validated. The time already spent on an unfinished journey gives a lower bound on its final duration. A check asks whether that branch could still beat the candidate.

| Stopping rule | Tracks | Bound checks | Legs validated | Total work | Fastest route proved? |
| --- | ---: | ---: | ---: | ---: | --- |
| First candidate | 3 | 2 | 1 | 6 | No |
| After two expansions | 4 | 1 | 1 | 6 | Yes |
| Exhaustive | 5 | 0 | 1 | 6 | Yes |
| Check at every candidate step | 4 | 2 | 1 | 7 | Yes |

The first planner spends two units testing unfinished routes. One could still beat the direct train. The second planner spends one of those units inspecting the missing connection and the other ruling out the remaining branch. Both spend six units. Only the second has ruled out the shortcut.

We grouped the [recorded runs](../../demonstrations/shortest-crossing/results.json) by request, answer and total work at this price. **Three of sixteen requests** had a group with both a verified and an unproved correct answer. On [the direct train and equal arrivals maps](../../demonstrations/shortest-crossing/PLAN.md#maps-and-expansion-order) the answer was the direct train at six units. On the missed ferry map it was “no timely route” at five.

**Even knowing the answer was correct and how much work it took, we cannot always tell whether the agent had sufficient grounds to give it.** These units count operations in a specified procedure. They tell us nothing directly about a model’s hidden reasoning.

## What does it cost to know enough?

**The earliest sufficient proof need not be the cheapest way to justify a decision.**

Run both briefs on eight maps with enough work to finish. The exhaustive planner explores every path. The early-proof planner follows the same order and applies the study’s proof test at every step with a candidate. It stops at the earliest step where that test certifies the answer. A new bound check costs $b$ work units. Reusing a bound on an unchanged path is free. Travel minutes and planning work have separate units.

[Both rules verified all sixteen answers](../../demonstrations/shortest-crossing/README.md#what-does-checking-cost). Exhaustion took 102 track inspections and 26 route-leg validations. Early proof took 73 inspections, 24 validations and 26 new bound checks.

| Rule | Total work | At one unit per check | At two |
| --- | ---: | ---: | ---: |
| Exhaustive | $128$ | 128 | 128 |
| Early proof | $97+26b$ | 123 | 149 |

The totals matched the frozen predictions. Early proof saves 31 units before paying for checks. For these two rules the costs cross at $b=31/26$, between tested prices. At two units per check, seeking the earliest proof costs 21 units more than finishing the search.

Two [retrospective comparisons](../../demonstrations/shortest-crossing/README.md#four-observations-after-collection) sharpen the distinction. Charge for all 39 checks, including repeats, and the same early stops cost **136** units at $b=1$. Instead, validate the first timely route for ferry passengers, exhausting the search if none appears. Always exhaust the search for fastest-route requests. This rule needs no bound checks and verifies all sixteen answers for **107** units, 42 for the ferry and 65 for the fastest route. When checks are free, the original early-proof rule wins at 97.

In this retrospective comparison, early proof and the rule tailored to the request cost the same when $97+26b=107$, or $b=5/13$. At $b=1$, early proof saves five units over exhaustive search but costs sixteen more than the tailored rule.

## What might a shortcut leave out?

**Discovery.** In [The Observatory](../../demonstrations/observatory/README.md#the-prediction-we-missed), three unfinished fields need two, four and six exposures in an unknown order. Twelve ticks suffice if the assignment is known. Even one paid reading leaves too little time to finish all three. Across 24 mixed skies at twelve ticks after the survey, we forecast **96 completions and recorded 72**, counting the field already complete on each sky. The miss occurred both with no readings and with up to two optional readings. The optional planner stopped on a tie. A free exact report permits all 96.

**What one check enables.** With [four ticks left](../../demonstrations/observatory/README.md#experiment-c--when-should-analysis-stop), taking exactly one reading and taking none each yield 40 completions across the 24 skies. Allow a second reading and the first becomes worth taking. Each reading costs one tick and reveals how many exposures a field needs. If the first reading reveals the field needing two exposures, stop reading. Otherwise a second reading identifies that field directly or by elimination, leaving exactly two ticks to finish it.

The planner stopped after one reading on eight skies and used two on the other sixteen. It matched the 48 completions of always taking two readings, using 40 readings instead of 48. A [later comparison](../../demonstrations/observatory/README.md#4-conditional-stopping-can-save-analysis-at-the-same-score) found this was the only strict saving over the best fixed number of readings across 39 settings. **The value of a reasoning step can lie in the reasoning it makes possible.**

**Learning.** In [A3](../../experiments/counterexamples/a3-work/README.md), a simulated planner reused routes learned during training. With 24 training calls available, mandatory filing produced 896 more verified exports than automatic handling across 12,288 requests, a gain of 7.29 percentage points. All 896 gains came in the 4,096 subsequent transfer requests, where the success rate rose by 21.875 percentage points. Rehearsing the routes privately kept the same inspections and the same gain. It saved eight calls per run compared with mandatory filing. The directory comparison tied. At 23 training calls, automatic handling beat mandatory filing on exports.

**Delivery.** In [10E.2](../field-notes/studies.md#cape-10e2), confirming feasibility reduced Luna’s false impossibility claims from 98 to 35 across 200 targets at a 2,048-token ceiling. Cutoffs rose from 16 to 80 and verified solutions fell from 69 to 52.

In [10F](../field-notes/studies.md#cape-10f), we compared fresh attempts with confirmation on 178 targets at ceilings of 2,048 and 8,192 tokens. Cutoffs fell from 70 to zero. The larger allowance gained 31 solutions and lost 27, moving the total from 47 to 51. The gain was 2.25 percentage points with a paired 95% interval from −6.18 to +10.67. Both studies missed their predicted improvement in delivery. The ceiling covered reasoning and the visible answer. Neither study establishes how much reasoning any particular answer required.

## When should the agent stop?

**Before eliminating work, understand the cognitive function it performs.** Judge a check using the evidence available before its result. Confirming all eleven identities can rule out a plausible mistake even when the design stays exactly as it was.

1. **Test the standard.** Look for a failure that would pass and a valid solution that would fail. If new evidence exposes a gap in your own test, revise it and reassess the affected work. Keep required checks in force. Refer any change to the objective or permissions to the person who controls them.
2. **Test the evidence.** Could two cases that look alike require different responses? Even when every pair shares a valid response, check that one authorized plan works [across all indistinguishable cases](05-sufficient-information.md#a-test-for-an-interface). If none does, seek the missing distinction or a stronger guarantee. If a plan still needs another observation to prove the answer, the plan alone cannot justify stopping now.
3. **Price the next step.** What could another check establish, teach or enable? Consider the sequence it opens up, what it displaces and whether enough time will remain to act, verify and recover.
4. **Distinguish completion from exhaustion.** Once the evidence justifies the result and required checks pass, the agent can stop. If resources run out first, report what remains unresolved.

## Creative Agency and the judgment of enough

[The Relativity of Optimality](01-optimal-interfaces.md) asks which interface best serves the objective. The last question in this collection returns to the same objective. How will we recognize when we have fulfilled it?

Imagine a preview showing all eleven avatars. It reports “11 of 11 present.” Beside the count, the tool shows the brief and lets the agent compare each position with the original design. The agent can now check who appears in each position while leaving the new styling intact.

Creative Agency includes judging where, when and how much to think within the authority the user has granted. Showing the purpose, the missing evidence and the cost of obtaining it helps intelligence [allocate itself](../../README.md#the-philosophical-aspiration).

Intelligence can discover solutions. It can also discover that its understanding of what constitutes a solution was incomplete.

An intelligent environment should preserve both capacities.

**The freedom to determine how much reasoning an objective requires depends, in part, on the freedom to question what constitutes enough.**

---

[Evidence and limits](evidence.md#evidence-15) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
