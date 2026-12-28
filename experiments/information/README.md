# Information and memory

**What must the agent see or remember?**

Start with the decision a receipt must settle. Follow the cost of reading, retaining and refreshing that information. Compare F01’s offline test with F11’s incomplete live comparison.

Start with [X05 · Observation](x05-observation/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [X05 · Observation](x05-observation/README.md) | What must a receipt distinguish to settle the decision? | With six neighbors a count receipt left 62 worlds unresolved when one field was protected and none when all six were protected. | Full study |
| [09A · Tokens](09a-tokens/README.md) | How much text accompanies the same titles? | Across 45 eight-title selections the full Studies list averaged 51,263 tokens against 139.6 for projected strings under o200k_base. | Portable subset |
| [09B.1 · Copy and ranking](09b-1-copy-ranking/README.md) | Does representation change copying or ranking? | With a 256-token cap, GPT-6 Luna ranked 12 of 12 cases correctly from ordered strings, 10 from title layers, 10 from rows and 6 from the whole list. The inputs differed in ordering and selection as well as length. | Portable subset |
| [X09 · Memory](x09-memory/README.md) | When does checking a cache repay its cost? | Guarded reuse across nine requests cost 41 calls on stable data and 121 with constant relevant change. | Full study |
| [F01 · The Needle](f01-needle/README.md) | Can an agent retrieve eight ordered titles as the board grows? | Policies matched across three paths. With 32 lists and 256 tokens, paging fit all 45 requests with Studies first and none with it last. | Portable subset |
| [F11 · The Live Needle](f11-live-needle/README.md) | Can both live paths return F01’s titles within budget? | One live read returned eight titles. The paired integration reached its quota before reading the document. Only P3 was scored. | Reported evidence |
| [S05 · The Next Decision](s05-next-decision/README.md) | When can feedback prevent an error or enable repair? | With one edit and five checks, preview enabled 120 correct choices against 24 with later feedback. | Full study |
| [E01 · The Entropy of Consequences](e01-entropy-of-consequences/README.md) | Which past events matter for the next display update? | Across 92,460 orders and two rules identical visible histories could require different responses. One prediction missed. | Full study |
| [E02 · The Cost of Remembering](e02-cost-of-remembering/README.md) | When do index savings repay maintenance? | The same index cost 1,594 units against scans costing 968 early and 2,536 late. Two predictions missed. | Full study |

[What must we check, and where should a safeguard live?](../verification/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
