# 05 · The Freedom to Remain Uncertain

[All conclusions](README.md) · [How much information should an interface expose?](../../FORMALISM.md#4-information-and-choice) · [The Anatomy of Agency](12-choosing-and-acting.md)

## Where the question started

The display shows revision 7. Someone withdraws it. We know six distinct revisions arrived and we can read the two newest entries in the log. Can we guarantee which revision should replace 7?

In [E03 · The Cost of Forgetting](../field-notes/studies.md#e03), the controller knows that the possible IDs run from 1 through 8. It sees the leader, the count and the two reads. We can inspect the complete histories afterward.

| Evidence | A | B |
| --- | --- | --- |
| Full history, oldest first | 7 3 2 1 6 4 | 7 6 1 2 3 4 |
| Two reads, newest first | 4, then 6 | 4, then 3 |
| Compatible histories | 96 | 96 |
| Required reply across those histories | All 96 require 6 | 72 require 6 and 24 require 5 |
| Actual answer | 6 | 6 |

In A, seeing 6 settles the question. In B, the history `1 2 5 7 3 4` fits everything observed and would require 5. A controller that guessed 6 twice would have a perfect score on this pair. Only the first answer was certain.

### How much uncertainty remains?

In a [post-run calculation](../field-notes/studies.md#e03), we give every original history equal weight. After two reads, both observations leave $\log_2 96 \approx 6.585$ bits of uncertainty about the history. The required reply has zero entropy in A. In B, its two possible values have probabilities $3/4$ and $1/4$.

$$
H_{\mathrm{reply}}(4,3)=-\frac{3}{4}\log_2\frac{3}{4}-\frac{1}{4}\log_2\frac{1}{4}\approx 0.811\text{ bits}.
$$

Read two more entries in B. Only four histories remain, but now two require 6 and two require 5. Uncertainty about the history falls to 2 bits while uncertainty about the answer **rises to 1 bit**. This can happen along a particular path even though the expected uncertainty about the answer cannot increase with more evidence.

## What we can conclude

> **An agent can remain uncertain about the world while being completely certain about what it should do.**

When the task has one correct answer, information is sufficient when every remaining possibility requires the same decision. For a history $h$, let $R(h)$ be the evidence available to the agent and $D(h)$ the required decision. Across all permitted histories, a sufficient representation satisfies

$$
R(h_1)=R(h_2)\quad\Longrightarrow\quad D(h_1)=D(h_2).
$$

If several actions are valid, let $A(h)$ contain the authorized, affordable responses that guarantee the required result in history $h$ under every admitted disturbance. Use the same response names throughout. For a reachable observation $r$, a guaranteed choice exists exactly when all compatible histories share at least one valid response. In symbols,

```math
\bigcap_{h\,:\,R(h)=r} A(h)\ne\varnothing.
```

[Theorem T3](../../FORMALISM.md#4-information-and-choice) requires a rule that can select a common response for each observation within budget. For a sequence of decisions, apply the test to complete plans that branch only on evidence available in time. A shared first step can still lead to incompatible decisions later. When the brief requires delivery, a safe refusal alone cannot fulfill it.

## One success or every choice?

One page accepts layouts A and B. Another accepts A and C. If the brief permits any valid layout, A works on both without knowing which page is open. If the user must retain **every valid choice**, the interface needs one bit to distinguish the menus.

[Theorem T4](../../FORMALISM.md#4-information-and-choice) generalizes this example. Suppose A always works and any subset of $k$ optional layouts can also work. Each command selects one layout directly. An encoder knows the menu and sends a fixed-length message that supplies the agent’s only evidence about the menu. Assume encoding, communication and selection are free and leave the options unchanged.

- **One valid result needs zero bits about the menu.** Choose A every time.
- **Preserving the exact menu requires $k$ bits.** The $2^k$ possible menus need distinct messages. One bit per optional layout suffices.

Always returning A can earn a perfect delivery score while silently taking B or C away from the user.

## When can the interface remove the question?

> **What intelligence needs to know before it acts depends on what its environment can guarantee.**

> *We can remain uncertain about the world while being certain about what to do next.*

**An environment can eliminate the need to answer a question by making its answer irrelevant to the correct action.** When the remaining cases have no common response, the designer has two ways to help.

1. **Improve the evidence.** Reveal the distinction that changes the decision while the agent can still act on it.
2. **Change the operation.** Make one authorized response work across the remaining possibilities while preserving the original brief.

In [F07 · The Lost Confirmation](../field-notes/studies.md#f07), a request to create one editable draft times out. An empty tray is consistent with a dropped request and a delayed one. The replay starts with an empty tray, one writer and one intent. Every recovery call returns reliably in one tick. The original can arrive as late as tick 9, before the read at that tick. Waiting until then settles the question, but misses the tick 3 deadline in all 88 cases. A dropped request needs a replacement at tick 10.

Alternatively, the executor can make an immediate retry safe. Both attempts must use the same identifier and exact request. From the first attempt onward, the executor atomically binds that identifier to one intent, payload and result. It rejects conflicting reuse and retains the binding through late arrivals. Each attempt requires its own authorization. The executor must [store the result and coordinate attempts](12-choosing-and-acting.md#one-request-two-ways-to-restore-the-choice).

**Retrospective calculation.** Both immediate retry policies skipped inspection. Fix one of the eight designs and one retry policy. All 11 disturbed schedules give the client the same transcript. Apply [Definition D7](../../FORMALISM.md#3-freedom-and-prediction) to the final draft count. Here $U$ is the base-two logarithm of the number of possible counts, independent of their probabilities.

| Retry policy | Possible final counts | $U$ | Verified deliveries |
| --- | --- | ---: | ---: |
| Repeat an ordinary append | 1 or 2 | 1 bit | 0 of 88 |
| Enforce one result per intent | 1 | 0 bits | 88 of 88 |

The reliable retry guarantees at least one draft. Enforcement guarantees at most one. Together they let the client verify exactly one draft by tick 2 without learning which attempt created it. If both attempts could be lost, preventing duplicates alone would still allow zero drafts.

> **One of the freedoms an intelligent environment can provide is the freedom to leave uncertainty unresolved.**

## A test for an interface

Try to construct two histories that look identical through the interface and require incompatible actions. One such pair is enough to disprove sufficiency. If several actions are valid, check the full intersection too. The menus AB, BC and AC overlap in pairs yet have no common choice.

In [E04 · The Cost of Coordination](../field-notes/studies.md#e04), panels 2, 3 and 4 share a setting. Panel 4 is visible. If 2 or 3 closes, the display still shows 4 and the version advances once in either case. Closing 4 must now reveal 3 or 2, respectively.

A version counter for the setting can tell the executor to check again. It does not, by itself, identify the new owner. Evidence sufficient to **invalidate an old decision** can still be insufficient to **make a new one**.

## What does it cost to find sufficient evidence?

In [the five-writer cache review](../mathematics/decision-cost.md), one fact per writer proves a safe change. Either its route is off or its check works. All settings are possible, each question reveals one setting, and the reviewer cannot inspect the execution trace.

Ask first about a route and the answer can be “on.” Ask first about a check and the answer can be “broken.” Either leaves the other fact decisive. This can happen for all five writers. **Five facts suffice for a proof. Finding them can take ten questions.**

The cost depends on what the interface can reveal in one step. In this example, running the owner last in an isolated test and inspecting the whole trace would expose every failure. Count the cost of arranging the schedule and observing intermediate writes when comparing that test with ten individual questions.

## Recognizing a possibility and finding a plan

Separate three questions. Does the evidence settle the decision? Can the agent obtain it in time? Can the agent use it to construct a valid plan?

In [10E.1](../../experiments/agents/10e-1-recognition/recognition/index.html#recognition), GPT-6 Luna judged whether it could rearrange eight cards in four actions. Its balanced accuracy was 63.25% across 200 feasible orders and 200 that required a fifth action. On the feasible orders it answered YES 69 times. In a separate planning test it solved 69 orders unaided.

A [comparison after scoring](../field-notes/studies.md#cape-10e2) found only 30 orders in both sets. Filtering by YES would have discarded 39 valid solutions, including 37 on orders judged NO and two without a usable verdict. Each request started fresh. The planner never saw the recognition verdict.

In [10E.2](../field-notes/studies.md#cape-10e2), a separate test supplied a verified statement of feasibility without any moves. We predicted an improvement. Under the same output allowance, verified solutions fell from 69 to 52. Neither comparison reveals how the model reasoned within a request.

## What remains open

The test above demands a guarantee over the histories we admit. A task that tolerates mistakes needs a separate account of their likelihood and cost. A summary that suffices today also needs another test whenever the user gains a new operation, such as withdrawal or audit. Which future questions should the system promise to answer?

---

[Evidence and limits](evidence.md#evidence-05) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
