# The two bits that preserve a choice

[The mathematical argument](../../../../research/mathematics/future-freedom.md) · [Pre-run derivation, including the missed claim](DERIVATION.md) · [All counts](results.json) · [Independent check](verify.py)

**At five reads, two additional bits are necessary and sufficient to keep both requests available on all 20,160 histories.** One bit preserves the choice on 11,760 histories. The separate prediction that one bit could settle every withdrawal failed.

## What changed

Keep the [original E03 log](../../e03-cost-of-forgetting/evidence/README.md). Before the reader chooses between an exact chronological audit and a withdrawal of the highest revision, the writer can leave a short message. The writer knows the read limit. Its message must work for either subsequent request. The reader knows the maximum, the count and the code. It can inspect the log newest first. The controller gives an answer only when the evidence forces it.

Five reads reveal all but the oldest of six distinct IDs from 1 through 8. Group histories by their maximum and the five newest IDs in order. In 3,960 groups only one first ID is possible. There are also 1,800 groups of two and 4,200 groups of three.

A one-bit message can label the two candidates of a pair separately. Among three candidates it can identify at most one, since the remaining two must share a label. An audit needs a unique history. A successful audit also settles the withdrawal. So one bit can preserve both branches on at most

$$
3{,}960+2(1{,}800)+4{,}200=11{,}760
$$

histories. The code achieves the bound by signaling whether the missing ID is the largest possible. Two bits distinguish all three candidates. The [general proof](DERIVATION.md#an-exact-bound) extends to any read budget in this experiment.

| Extra bits at handoff | Certified withdrawals | Certified audits | Either choice available | Can promise either before reading |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 13,560 | 3,960 | 19.64% | 3.57% |
| 1 | 18,960 | 11,760 | 58.33% | 58.33% |
| 2 | 20,160 | 20,160 | 100% | 100% |

**The second bit restores more choices than the first.** The first adds 7,800 histories and the second adds 8,400. A three-way ambiguity explains the jump. The first bit can separate one member of a triple. The second separates both remaining members.

The last column concerns what the reader can guarantee from the public maximum and message alone, before spending any reads. At zero bits, 720 histories have maximum 6 and guarantee either answer in five reads. Another 3,240 histories allow both answers in fact, but the reader cannot promise this from the maximum alone. The message assignment affects how much the reader knows in advance.

## The prediction that failed

The [frozen derivation](DERIVATION.md#work-through-five-reads) assumed the only relevant distinction was whether the missing ID was one below the maximum. Consider an observed suffix of `2 3 4 5 8` in chronological order.

| Missing first ID | Is it the largest candidate? | Required answer after withdrawing 8 |
| ---: | --- | ---: |
| 7 | Yes | 7 |
| 6 | No | 6 |
| 1 | No | 5 |

Learning that 7 is absent leaves a second question. Is 6 present? Three possible histories demand three different replies. **Every binary message must leave at least two of them unresolved.**

This happens precisely when the suffix contains 8 and four IDs from 1 through 5. There are $\binom54 5!=600$ such suffixes. Each forces at least two failures. On every other suffix our one-bit code suffices for withdrawal. The true optimum is therefore $20{,}160-2(600)=18{,}960$, or **94.05%**.

The [post-run tests](test_future.py) enumerate every binary labeling in every type of five-read group. They also isolate a design choice. Signaling whether the missing ID is the **smallest** possible preserves both branches on exactly 11,760 histories as well, but settles only 16,560 withdrawals. Which histories receive the guarantee changes too. Equal joint coverage can conceal a loss of 2,400 single-request answers.

## How much can the reader afford to inspect?

| Maximum log reads | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Largest group sharing the same evidence | 15,120 | 2,520 | 360 | 60 | 12 | 3 | 1 |
| Minimum fixed message length for every history, in bits | 14 | 12 | 9 | 6 | 4 | 2 | 0 |

The message design can change with the agreed read budget. These are additional bits beyond the existing log and public facts. The method assumes exact observations and free inference. Preparing a message may itself require substantial work. The experiment leaves physical storage, time, energy and an agent's ability to discover the code unpriced. The result concerns a specified finite system.

## Audit trail

The [manifest](freeze.sha256) covers the [original derivation](DERIVATION.md), [original replay](replay.mjs) and [independent verifier](verify.py). Its SHA-256 was `b60fae041ca4a0699b88ecdbb99600b1d76beae8d7f4abc6b4df8eefbc234f1d` before the extension ran. The original studies were already known. The local freeze records the predictions and code without an external timestamp.

The original replay stopped before writing a result when the one-bit withdrawal assertion expected 20,160 and saw 18,960. The [corrected replay](replay-v2.mjs) changes only that expected count. The frozen Python calculation independently returned 18,960. The [results](results.json) have SHA-256 `6573fba841e92b2d1598e352671a3f033840f9be49eed42da4f6d2c7d0d39fa0`.

| Pre-run check | Outcome |
| --- | --- |
| 1. Unmodified log | Matched all seven read limits. |
| 2. One bit, five reads | Joint optimum held. Universal withdrawal missed by 1,200. |
| 3. Two bits, five reads | Necessary and sufficient. |
| 4. Promise before reading | Matched 720 and 11,760 histories. |
| 5. Worst group size and minimum message length | Matched at every limit. |
| 6. Construction reaches the joint bound | Matched all 105 read and message budgets. |

The JavaScript replay enumerates ordered histories and groups them by evidence and message. The Python verifier counts sets of visible IDs with their ordering multiplicities. It checks the optimal isolation bound independently by exhaustive labeling on small groups. The additional tests check the missed prediction, the F09 geometry, the cover comparison, the E03 preference threshold and four corruptions. These checks verify a finite calculation. All checks use the same historical population.

Run the portable check from the repository root.

```sh
node scripts/contribution.mjs test experiments/future-freedom/two-bits-at-handoff
```

The [evidence guide](SCOPE.md) explains the independent Python calculation, the F09 projection and the private design export required by the two original JavaScript replays.
