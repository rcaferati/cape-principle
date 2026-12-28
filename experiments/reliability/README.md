# Reliable execution

**What stays correct when timing, delivery or ownership changes?**

Start with three reads returning out of order. Check final state, visible history, retries and recoverability separately. F12 and F12B test a simulator.

Start with [01 · One request, six timelines](01-order/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [01 · One request, six timelines](01-order/README.md) | Who controls the ranking if three successful reads finish in any order? | Indexing writes restored the final ranking. Waiting for all three reads also guaranteed one publication. | Full study |
| [10C · Reliability](10c-reliability/README.md) | Which orders survive the same faults? | Under the strict publication rules at 11 calls, Direct guaranteed 71 orders, Isolated 14,897 and Verified 38,710. | Full study |
| [X04 · Predictability](x04-predictability/README.md) | How do lost replies change the price of a guaranteed finish? | With eight lines, an inspection price of two and registration of one, a third interruption raised worst-case inspection cost from eight to eleven. Keyed replay needed six. | Full study |
| [F02 · The Single Edit](f02-single-edit/README.md) | Does checking the final board protect other layers throughout one edit? | Across 3,072 cases a final comparison missed two types of temporary change. All eight offline predictions held. | Portable subset |
| [F06 · The Invisible Change](f06-invisible-change/README.md) | Can a matching image hide broken avatar overrides or inheritance? | Of 601 pixel matches, 300 failed the fuller contract for editability and inheritance. | Portable subset |
| [F07 · The Lost Confirmation](f07-lost-confirmation/README.md) | When can a timeout be retried without duplicating a draft? | At two calls and 36 tokens ordinary retries yielded 80 duplicates and eight unproven singles. Enforcing one result per intent verified all 88. P10 missed. | Portable subset |
| [F08 · The Collaborator](f08-collaborator/README.md) | Which dependencies must stay valid until publication? | At 35 tokens a separate check lost 144 human edits and misplaced 48 illustrations. Nine of ten predictions held. | Portable subset |
| [F12 · Architectural simulator](f12-architectural-simulator/README.md) | Which read, write and recovery claims can a shared model test? | The simulator recorded four temporary attachments in each of four creation fixtures. Those 16 events account for one failed prediction. Of the other 35 checks, 29 held and six remained unscored. | Portable subset |
| [F12B · Contained creation](f12b-contained-creation/README.md) | Can earlier ownership tracking contain failed moves? | With two submissions and 350 drawing tokens the updated recovery path raised guaranteed coverage from zero to five designs. Initial attachment still occurred. | Portable subset |
| [S01 · The Late Reply](s01-late-reply/README.md) | Does a current request ID authorize a second publication? | Checking the current request ID gave the correct final state in all 64 schedules but permitted a duplicate write in 24. | Full study |
| [S02 · The Cleanup Order](s02-cleanup-order/README.md) | Which cleanup rules preserve the live owner’s setting? | Clearing to default preserved 12 of 48 histories. Tracking live panels preserved all 48. | Full study |

[What happens when several writers or rules interact?](../coordination/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
