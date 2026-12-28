# 01 · The paradox of choice

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/expression/x01-choice` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive study](index.html) · [Research board](../../../../docs/series/explorations/README.md)

## Prediction and competing explanation

**Claim under test.** Adding a command that the planner is free to ignore can only help.

**Before measuring.** I expect the shortest executable plans to survive intact, yet a planner that has to read a menu may finish fewer briefs when an alias or even a useful shortcut displaces a required command. If the added commands sit at the end, the original reading strategy should still work. A searchable index might remove the penalty or merely shift it to repeated matches. If losses persist with direct lookup, check whether the old commands still have the same price and effects.

Compare seven nonempty combinations of tags A, B and C. Add an alias for A and a command that applies A and B together, separately and jointly. Sweep every menu order, zero through five inspected entries and one through three execution calls. Distinguish the planner that knows the menu, one that reads an indexed list, a bounded scan and a compulsory full scan.

## What counts as solving a brief

A brief is an exact tag set. Each attempt starts empty, receives the brief up front and gets $k$ menu reads and $b$ execution calls. Each ordinary command adds its named tag, A′ adds A and AB adds both. Repeated applications leave existing tags alone. There is no removal or recovery. The planner observes command effects as it reads and can use only disclosed commands.

| Rule | Records available for planning | Discovery cost |
| --- | --- | --- |
| Known commands | Entire catalog | Zero |
| Indexed search | First $k$ records whose effects fit inside the brief, larger effects first and menu order within ties | One per record read |
| Menu scan | First $k$ entries in order | One per record read |
| Required review | Same prefix, with permission to act only after a complete scan | One per record read |

Each paid rule reads the full allowed prefix or stops at the end. Ranking and filtering are free in the index. The planner searches only the disclosed records and issues a shortest successful plan if one fits. Otherwise it abstains. Effects are deterministic, so checking intermediate states involves no further interaction. Internal planning, verification, latency, coordination and index construction have no price here. Reads and calls cannot substitute for each other.

Write $D(M,g,k)$ for the disclosed commands in menu $M$ for brief $g$, and $p$ for permission to act. Let $E(c)$ be command $c$’s effect. The shortest plan cost and mean count out of seven are

$$
d(D,g)=\min_{S\subseteq D}\{|S| : \bigcup_{c\in S} E(c)=g\},\qquad
F(k,b)=\frac{1}{|\mathcal M|}\sum_{M\in\mathcal M}\sum_g
\mathbf1[p\land d(D(M,g,k),g)\le b].
$$

An empty feasible family has cost infinity. Subsets suffice because the additions commute and are idempotent. The model instead uses breadth-first search to recover a concrete path. If permission is preserved and $D_{old}\subseteq D_{new}$ for every matched case, every old plan still works. The claim holds with known commands and with append-only expansion under ordinary scanning. Inserting an item before a read cutoff can break that inclusion. Mandatory review can independently break permission.

## Findings

Mean briefs completed with **three reads and two calls**, averaging every permutation uniformly. The original order for each comparison is obtained by deleting just the additions. This also induces a uniform order on the original commands.

| Search rule | Original | + A′ | + AB | + both |
| --- | ---: | ---: | ---: | ---: |
| Known | 6 | 6 | 7 | 7 |
| Indexed | 6 | 6 | 6⅔ | 6½ |
| Scan | 6 | 4½ | 4¾ | 4.1 |
| Review | 6 | 0 | 0 | 0 |

- **First loss.** With one read and one call, change [A, B, C] to [AB, A, B, C]. A now fails while AB succeeds. Coverage still equals one. The identities matter even at the first positive budget.
- **Reversal.** In the default trace [AB, B, C, A], three reads lose AC because A is hidden and AB adds an unwanted B. The very same menu gains ABC in two calls. Across all 24 shortcut orders, six complete three briefs, twelve complete five and six complete six. At four reads **every** shortcut order completes all seven, beating the original six.
- **An index still wastes reads.** For ABC, the index always starts with AB. In eight of 24 menus the next two records repeat covered tags A and B, leaving C unread. Ranking by additional uncovered tags could recover C here. A′ can similarly crowd out B for AB at two reads.
- **Compulsory review is a different intervention.** With three reads, changing the placement of the fourth record cannot restore permission. The entire catalog must fit first.

This is a counterexample to an unconditional discovery claim and a positive control for execution optimality. The effects come from fixed disclosure and pricing rules. They do not measure human choice overload, model skill or real interface latency. Caching across attempts, learning common briefs and charging index costs could change the comparison. A follow-up could test a relevance index that deduplicates effects before charging for reads.

## Independent check and reproduction

[Model](model.js) · [Verifier](verify.mjs) · [Tests](model.test.mjs) · [Results](results.json)

The checker inserts records into permutations independently, rebuilds each visible list and enumerates command subsets using literal letters. It checks permission, disclosure cost, shortest plans, every intermediate state and the final brief. It compares all 288 settings over 174 distinct menus and 87,696 matched decisions. The snapshot gives successes in target order, a histogram indexed by completed brief count and total reads and executed calls per setting. Tests corrupt a path and permute per-target totals while preserving the mean.

Use the [portable verification command](../README.md) from the repository root.
