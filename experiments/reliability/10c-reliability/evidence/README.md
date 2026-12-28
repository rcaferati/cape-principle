# CAPE 10C · Reliable expressive freedom

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/reliability/10c-reliability` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive experiment](index.html) · [Verified results](results.json) · [Simulator](model.js) · [Independent verification](verify.mjs) · [Tests](model.test.mjs)

**Which orders can one strategy guarantee within its call budget, even when execution is interrupted?**

[10A](../../../expression/10a-interfaces/evidence/README.md) measured the cheapest plan for each order. [10B](../../../expression/10b-freedom/evidence/README.md) measured which orders fit a budget. Here every architecture gets the same **swap and move** operations, starting order, targets, safety obligations and disturbance opportunities. Only the execution and recovery protocols change.

Open [index.html](index.html) directly in a browser. The page computes the results on the device. There is no network access, paid model call, live document or dependency installation.

## Try three comparisons

1. Select eight cards and **Quiet**. Direct execution guarantees every order in six calls. Either draft architecture needs eight. Each changed order requires a final readback, so the minimum here includes one more call than the edit count in 10B.
2. Choose **All disturbances** and move from four through thirteen calls. At four, direct execution leads. At eight, all three tie. At nine, verified execution takes the lead. At twelve it covers every order. Isolated execution catches up at thirteen.
3. Keep nine calls and switch to **Allow partial work**. The disturbances are identical. Direct execution now covers every order. This isolates the consequence of a visibility requirement. Allowing partial work would be inappropriate if the shared view must remain ready for review.

## The eight-card result

All 40,320 permutations count equally. The table gives the number guaranteed under all disturbances with the strict interruption rule.

| Calls per attempt | A · Direct | B · Isolated | C · Verified |
| ---: | ---: | ---: | ---: |
| 4 | 71 | 1 | 1 |
| 7 | 71 | 1 | 71 |
| 8 | 71 | 71 | 71 |
| 9 | 71 | 71 | 1,681 |
| 10 | 71 | 1,681 | 14,897 |
| 11 | 71 | 14,897 | 38,710 |
| 12 | 71 | 38,710 | 40,320 |
| 13 | 71 | 40,320 | 40,320 |

At **11 calls**, the guaranteed shares are **0.18%**, **36.95%** and **96.01%**. The two gaps have different causes.

- **Visibility sets a ceiling.** An interruption after the first edit of a multi-edit direct plan can expose a partial order. Once seen, a later repair cannot erase that observation. Only the unchanged order and 70 one-edit orders can be guaranteed. Direct execution must decline the other 40,249 before writing.
- **Recovery costs a call.** Isolated execution needs a read and potentially a retry after a missing reply. Verified execution can safely retry once with the same ID. There are 23,813 targets whose minimum is exactly four edits. That single call moves the entire group within the eleven-call limit. With the delivery disturbance disabled, both draft architectures have identical worst-case coverage here.

The visibility rule and call prices are assumptions of this experiment. The result gives a concrete condition under which the ranking reverses. It makes no universal claim about direct editing, drafts, or agent quality.

## Execution contract

Start from the known alphabetical order of two through eight distinct cards. A swap exchanges two positions. A move lifts one card and inserts it at a different final position, preserving the relative order of the other cards. The public document has an independent protected note, initially at revision zero. The objective changes only card order.

| Architecture | Execution | Handling a missing reply | Handling a concurrent note |
| --- | --- | --- | --- |
| A · Direct | Edit the public order in place. | Read the working order and retry only if the edit was dropped. | A permutation leaves the note intact. |
| B · Isolated | Open a private snapshot. Publish the entire snapshot in one call. | Read the draft and retry only if needed. | When a note change is possible, reserve the writer before opening. Release it after publication so a queued change takes effect. |
| C · Verified | Open a private snapshot. Publish only if the base revision still matches. | Retry the same logical edit ID. An existing receipt suppresses the duplicate. | On a stale revision, read the latest note into the draft, keep its order, then publish again. |

An altered order requires an independent final readback of the shared order and protected note. The simulator checks the note against the external writer’s expected revision. Every edit attempt, draft open, reservation, release, inspection, retry, resume read, publication attempt, refresh and final read costs one call. A rejected publication costs one, too. The unchanged order is already known and costs zero. No disturbance is triggered without an eligible action.

The budget counts agent-visible calls. It excludes computation, planning, elapsed time, receipt storage, waiting by the other writer and the offline verification of this experiment. In particular, B can delay another writer. A real design team may price that delay differently.

### Disturbances

The controller knows the allowed events in advance. It cannot see which ones will occur. Every enabled event can occur **once or never**. The experiment takes the Cartesian product of the choices, including the clean branch, and uses the same logical edit positions across architectures.

- **Interruption.** After any confirmed interior edit, a pause may expose the public order. The strict rule permits the original or final order at that boundary. The relaxed rule also permits partial orders. Resuming requires a paid attachment and read of the durable working order. A one-edit plan has no interior boundary. Visibility between interruptions falls outside this test.
- **Uncertain delivery.** At any one logical card edit, a request can be dropped before application or its reply can be lost after application. Both return the same unknown observation. Reconcile the outstanding edit before proceeding. A retry uses the original logical edit ID. Only C enforces deduplication. The retry is a charged response to uncertainty, never a free or independently forced duplicate.
- **Concurrent modification.** Another writer may change the note just before the final live edit or first publish attempt, after the last opportunity to read it. A reservation queues that same request until release. A preliminary read cannot protect a blind replacement against a later write. The note never changes the card objective.

If several events coincide, deliver the note request at its boundary, resolve the edit and its acknowledgement, then test any interior pause. All other calls are reliable. The model excludes repeated failures, lost publication replies, conflicting edits to the card order, permanent outages and unbounded contention.

For a shortest plan of length $d>0$, with every disturbance enabled, there are $d$ pause choices including no pause, $2d+1$ delivery choices and two choices for the note. A four-edit plan therefore has **72** possible schedules. The viewer lets you select any of them.

### One trace can fit while the guarantee fails

Select five cards and nine calls, then choose **All disturbances**. Follow `ABCDE` to `BEADC`. Swap positions 3 and 5, then move the first card to slot 3. Interrupt after edit one, leave the late note enabled and change only the delivery selector.

| First edit | A · Direct | B · Isolated | C · Verified |
| --- | --- | --- | --- |
| Applied, reply lost | Exposes `ABEDC` at the pause | 9 calls | 9 calls |
| Dropped before application | Exposes `ABEDC` after recovery | 10 calls | 9 calls |

The two hidden outcomes look identical to the controller. B must inspect before deciding whether to retry. C can use the same keyed retry in either world. The nine-call guarantee belongs only to C. A refuses before writing. Its simulated failure trace illustrates the reason for refusal.

## Mathematical definition

Fix a safety rule and a disturbance profile $D$. A policy $\pi$ may branch on the observations received so far. It must make the same decision for histories it cannot distinguish. Let $c_I(g,\pi,\omega)$ be the number of charged calls to verified completion on schedule $\omega$. Assign infinity if a safety condition fails, the target is never verified, or the policy refuses a required change.

$$
L_I^{\mathrm{safe}}(g;D)=\min_{\pi}\max_{\omega\in\Omega_D(\pi)} c_I(g,\pi,\omega),
\qquad
F_I^{\mathrm{safe}}(b;D)=
\frac{|\{g\in\mathcal G:L_I^{\mathrm{safe}}(g;D)\le b\}|}{|\mathcal G|}.
$$

One policy must handle every allowed branch for a given target. Selecting the cheapest plan separately after learning the hidden event would overstate coverage. Each order counts once. The reported percentage is a fraction of uniformly weighted objectives, with no probabilities assigned to faults.

The three disjoint outcomes are **guaranteed** for finite costs at most $b$, **over budget** for larger finite costs, and **refused** for infinite costs. Admission uses that worst-case result before any write. The replay runs without a budget cap in simulation so readers can inspect the witness for a refusal or a budget overrun.

### Deriving the optimum within these protocols

For $d>0$, let $t$ and $w$ indicate whether uncertain delivery and the late note are enabled. Let $p$ equal one if interruption is enabled and $d>1$, otherwise zero. The three costs are

$$
\begin{aligned}
L_A &= \begin{cases}
\infty & p=1 \text{ and partial orders are forbidden},\\
d+1+2t+p & \text{otherwise},
\end{cases}\\
L_B &= d+3+2t+2w+p,\\
L_C &= d+3+t+2w+p.
\end{aligned}
$$

The baseline is $d$ edits and one readback, plus open and publish for drafts. An unkeyed uncertain edit requires inspection because a blind retry can apply the same swap twice. A dropped request then requires another call. The keyed retry resolves either case in one call. A blind snapshot needs a reservation and release to exclude the late race. A conditional snapshot can be rejected and then requires a refresh and another publication. The adversary can combine all applicable costs. Each controller attains its bound.

Longer paths cannot reduce the mandatory work. When a target takes at least two edits, every path has an initial proper intermediate order. No detour protects direct execution at that first interruption. Every additional edit costs a call and leaves at least the same disturbance opportunities. This is why all targets with the same shortest length share the same protocol analysis. The proof depends on the permitted operations and safety rules above.

## Independent verification

The [runner](experiment.mjs) prints verified JSON by default. Compare that output with [results.json](results.json). Keep the frozen file intact. The snapshot orders its three coverage columns as direct, isolated and verified. Array index is the call budget. Profile flags are 1 for interruption, 2 for uncertain delivery, 4 for a note change and 8 for relaxed visibility when interruption is enabled. Profiles 7 and 15 differ only in visibility.

1. [The simulator](model.js) runs concrete edits and recovery calls, enumerating every schedule for each plan length. It takes the worst result. The closed forms above are independent predictions.
2. [The 10A certificate](../../../expression/10a-interfaces/evidence/verify.mjs) checks shortest lengths and witness paths using 138,696 path replays and 3,107,600 directed transitions across all 46,232 targets.
3. [The 10C verifier](verify.mjs) independently generates the schedules. A backward calculation minimizes over available recovery decisions before resolving the hidden delivery outcome. It checks **1,664,352 limits** across 46,232 targets, 12 profiles and three architectures.
4. The verifier checks **7,992 representative traces** across every size, distance, profile, architecture and eligible schedule. It also runs **277,392 additional replays** spanning every concrete target under the combined stress case with both visibility rules. It checks every charged step, response, public and private order, note revision, queue, pause and final status.
5. The runner rebuilds coverage from the certified per-target costs and checks 3,168 architecture and budget combinations, including a point beyond saturation. [Regression tests](model.test.mjs) deliberately corrupt limits, remove schedules, overwrite an external note and blindly retry a swap.

These checks establish a deterministic result for the specified bounded protocols. Real agents still need to discover a suitable strategy. Whether they find it, what it costs them to reason about it, and how it affects creative quality remain separate questions.
