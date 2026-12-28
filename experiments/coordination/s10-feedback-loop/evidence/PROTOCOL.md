# S10 · The Feedback Loop

## Before execution

Can one external input keep generating work after the user stops? Can a rule prevent re-saving a revision without losing a new revision of the same value? This is a local, deterministic model of the [filter example](../README.md). Its eight-tick result is already known by deduction. No production storage, timers, model participants, randomness or paid calls. All time units are logical ticks.

### Contract and inputs

The filter starts at revision 1, value 7, already saved exactly once. There is precisely one external input at time zero. The queue head is on the left. No more external work can arrive. Simulate three separate trials.

| Input | Screen | Store | Queue | Value of the incoming revision |
| --- | ---: | ---: | --- | ---: |
| 0 · Echo | 1 | 1 | S | 7, revision 1 |
| 1 · Save again | 2 | 1 | V | 7, revision 2 |
| 2 · Change | 2 | 1 | V | 8, revision 2 |

In the last two trials the user has just committed revision 2 on screen. The store must save it exactly once. Repeating a value intentionally creates a distinct revision. For Echo no further save is allowed. For every trial, count each save of an already saved revision as one duplicate, even if the display never changes. Score missing required saves separately at each checkpoint. A quiet system can fail this contract. Enabling or disabling listeners leaves the obligation unchanged.

### Mechanics

S is a storage notification addressed to listener A. A applies its revision to the screen, normally emitting V, a screen notification. V is addressed to listener B. B saves its revision to storage, normally emitting S. All events inherit the single input's revision and value. Each listener can be disabled independently. A disabled or rejecting listener consumes the notification without writing or emitting.

Begin with one queued notification and cooldown zero. A tick with an empty queue idles with cooldown zero. Otherwise a positive cooldown decreases by one without consuming work. When ready, remove exactly one head, dispatch it and append any outputs to the tail. Each emission appends f identical copies of the opposite event. If the resulting queue is nonempty, set cooldown to c−1, otherwise zero. Thus continuous work serves at ticks 1, 1+c, 1+2c and so on. There are no other timers, scheduler positions or pending tasks. There is one legal order per case.

| Policy | Rule for enabled listeners |
| --- | --- |
| 0 · Always | Apply or save and emit, regardless of equality. |
| 1 · Value | Accept and emit only if the target's current displayed value differs from the incoming value. |
| 2 · Revision | Accept and emit only if the incoming revision is newer than the target revision. |
| 3 · Origin | B saves and emits. A applies storage updates silently, preserving their origin by never converting a storage refresh into another user edit. |
| 4 · Fuse | Always apply or save. Start with ten emission credits shared by A and B. A successful callback with a credit emits f copies and spends one credit. Without a credit it writes and emits nothing further. |

Only the fuse has a mutable credit balance. Other policies record −1. No fuse credit is spent on idle ticks or disabled listeners.

### Grid and recordings

Loop from slowest to fastest over input 0,1,2, service interval c in 1,3, fan-out f in 1,2, policy 0 through 4 and listener mask 0 through 3 (neither, A only, B only, both). Record five space-separated integers per line of cases.txt. Run each case for 64 ticks, even after a proof or after draining. Score prefixes T in 1, 8, 16, 32, 64 without restarting. Never interpret the five views as independent trials.

Each raw line has 64 space-separated snapshots. A snapshot has seven comma-separated fields `delivered,write,screen,store,credits,cooldown,queue`. Delivered is S, V or - for idle. Write is 0 for none, 1 for screen, 2 for save. Screen and store are revision numbers after this tick. Queue is the exact ordered string of S and V, or - for empty. All lines end with LF. The fixed input identifies the payload of every notification.

### Outcome and proof standard

At each prefix report total deliveries, screen writes, storage saves, duplicates, missed saves, current and peak queue lengths (include tick zero), first duplicate tick and first empty tick. A missing tick is −1. Report the following mutually exclusive status in order.

1. **Settled** if the queue has drained. No future input exists.
2. **Recurrent** upon revisiting the same nonempty full state within this trial. Include the initial state at tick zero. Report the earliest second occurrence and its first matching tick. The key includes screen revision, store revision, credits, cooldown and every queued notification in order. The input, value mapping, listener mask, fan-out, policy and service interval are fixed per trial. Absolute time, output counters and trace history never influence the transition. Determinism then implies a positive period and infinitely many deliveries.
3. **Growing** only under the following invariant, confirmed against the prefix. With Always, both listeners and f=2, a nonempty queue delivers one event and appends two on each service. Idle ticks preserve the queue. Inductively after n deliveries there are exactly 1+n waiting. Another service always occurs within c ticks, so queue length is unbounded. Require at least one observed service and the invariant at every tick. Do not infer growth from a rising graph.
4. **Unresolved** if none of those certificates is present at T. This is a limit of the prefix classifier, including for a fuse that can be proved finite by a separate credit argument. The fuse allows at most 1+10f deliveries. Even at the slowest service, tick 61 suffices to check its eventual outcome.

For each input, c, f, policy and prefix, publish [neither, A only, B only, both, I] separately for duplicate saves, missed saves, deliveries and pending work. Compute $I=H(AB)-H(A)-H(B)+H(\varnothing)$. Deliveries count work, not necessarily harm. Do not combine obligations, throughput and waiting work into a single score.

### Commitments

Seal this protocol and predictions.json before implementation and any execution of S10 cases. Then seal implementations, generator, compiler identifiers, scoring, independent verification and corruption tests before running the grid. Evaluate each forecast as an exact integer equality once. Retain every miss. Do not replace trials. Document any post-freeze correction. Compilation failure, inconsistent traces or verification failure suspend interpretation.

Use strict TypeScript, its erased JavaScript twin with equivalent normalized emit and an independent native Koka port. A Python verifier must independently derive all cases, states, status witnesses, outcomes and contrasts, check the browser data and detect deliberate corruption. This finite grid tests mechanisms and their stated proofs. It does not estimate production prevalence, execution speed, a language ranking or the performance of an agent.
