"""Offline finite checks for the restricted converse to T2. Python 3.10+."""

from collections import defaultdict
from fractions import Fraction
from itertools import combinations, product


def subsets(items):
    items = tuple(items)
    return [frozenset(group) for size in range(len(items) + 1)
            for group in combinations(items, size)]


def promises(family, tests):
    """Try every acceptance test on the eligible strategies, one at a time."""
    return frozenset(test for test in tests if any(c and c <= test for c in family))


def minimal(family):
    return frozenset(c for c in family if not any(d < c for d in family))


def check_all_pairs():
    tests = subsets("abcd")                     # Include the empty acceptance test.
    supports = tests[1:]                        # D3 excludes empty trace sets.
    families = subsets(supports)[1:]            # Census of nonempty policy families.
    assert (len(tests), len(supports), len(families)) == (16, 15, 32767)

    # Each bit identifies one replacement family. Group families only on the
    # acceptance-test side. The policy comparison below uses every raw family.
    profiles = []
    by_profile = defaultdict(int)
    has_policy = defaultdict(int)
    for i, family in enumerate(families):
        profile = promises(family, tests)
        profiles.append(profile)
        by_profile[profile] |= 1 << i
        for support in family:
            has_policy[support] |= 1 << i

    preserves = {}
    for old in by_profile:
        mask = 0
        for new, members in by_profile.items():
            if old <= new:
                mask |= members
        preserves[old] = mask

    # Independently list all allowed replacement trace sets by deleting any
    # subset of traces from the original, always leaving at least one.
    counterpart = {}
    for support in supports:
        mask = 0
        for sub in subsets(support)[1:]:
            mask |= has_policy[sub]
        counterpart[support] = mask

    def matched(family):
        candidates = (1 << len(families)) - 1
        for support in family:
            candidates &= counterpart[support]
        return candidates

    for i, family in enumerate(families):
        expected = preserves[profiles[i]]
        for source in (family, minimal(family)):
            difference = expected ^ matched(source)
            if difference:
                j = difference.bit_length() - 1
                raise AssertionError((family, source, families[j]))

    # Each row of a given profile has the same number of valid replacements.
    count = sum(bin(members).count("1") * bin(preserves[profile]).count("1")
                for profile, members in by_profile.items())
    assert (len(by_profile), count) == (166, 291_535_939)
    print(f"{len(families):,} families, {len(by_profile)} guarantee profiles, "
          f"{len(families)**2:,} ordered pairs, {count:,} preserving. "
          "Both directions and the minimal-set check agree throughout.")


def check_decisive_suites():
    """Can any rule recover preservation from just the visible yes/no answers?"""
    universe = frozenset("abc")
    tests = subsets(universe)
    families = subsets(tests[1:])  # Include the empty replacement.
    profiles = [promises(f, tests) for f in families]
    suites = subsets(tests)
    preserving = decisive = omissions = 0
    for family, old in zip(families, profiles):
        required = minimal(family)
        preserving += sum(old <= new for new in profiles)
        for suite in suites:
            # A conflict in one visible answer pattern defeats every decision rule.
            keep, lose = set(), set()
            for new in profiles:
                (keep if old <= new else lose).add(suite & new)
            resolves = keep.isdisjoint(lose)
            assert resolves == (required <= suite), (family, suite)
            decisive += resolves

        for missing in required:
            outside = frozenset(frozenset([x]) for x in universe - missing)
            minus = promises(outside, tests)
            plus = promises(outside | {missing}, tests)
            assert old - minus == {missing} and old <= plus
            assert minus ^ plus == {missing}  # All other verdicts agree.
            assert bool(outside) == (missing != universe)
            omissions += 1

    assert (len(families), len(suites)) == (128, 256)
    assert (preserving, decisive, omissions) == (6379, 9792, 241)
    print(f"Three labels: {preserving:,}/{len(families)**2:,} preserving pairs, "
          f"{decisive:,}/{len(families)*len(suites):,} decisive suites, "
          f"{omissions} indispensable-test witnesses.")


def check_delivery():
    """Compare planner enumeration to threshold coverage at exact breakpoints."""
    goals = "ABC"
    weights = (8, 1, 1)  # Ten equally weighted requests, each with 100 conditions.
    x = "A" * 98 + "BC"
    y, z = "B" * 100, "C" * 100
    original = (x, z)
    favor_b = ("A" + "B" * 99, y, z)
    favor_a = ("A" * 99 + "B", y, z)
    menus = (original, favor_b, favor_a, favor_b + (x,))
    supports = [tuple(map(frozenset, menu)) for menu in menus]
    assert supports[1] == supports[2]
    old, new = (promises(f, subsets(goals)) for f in supports[:2])
    assert old < new and new - old == {frozenset("B"), frozenset("AB")}

    # One choice per known request. No policy can branch on the hidden condition.
    def score(policy):
        return sum(w * sum(out == g for out in cmd)
                   for w, g, cmd in zip(weights, goals, policy))

    thresholds = []
    for menu, expected in zip(menus, (885, 208, 992, 984)):
        assert all(len(command) == 100 and set(command) <= set(goals) for command in menu)
        optimum = max(map(score, product(menu, repeat=3)))
        assert optimum == expected
        best = [max(cmd.count(g) for cmd in menu) for g in goals]
        # Half-point probes include each exact cutoff and both adjacent regions.
        curve = [sum(w for w, v in zip(weights, best) if 2 * v >= t)
                 for t in range(201)]
        # All cutoffs are integer percentages. Right endpoints integrate exactly.
        assert sum(curve[2::2]) == optimum
        assert curve[-1] == sum(w for g, w in zip(goals, weights)
                                if any(set(cmd) == {g} for cmd in menu))
        thresholds.append(curve)

    # Each upper bound is inclusive. Table entries count covered requests out of ten.
    bands = [(1, (10, 10, 10)), (98, (9, 2, 10)), (99, (1, 2, 10)), (100, (1, 2, 2))]
    for t, values in enumerate(zip(*thresholds[:3])):
        expected = next(row for upper, row in bands if t <= 2 * upper)
        assert values == expected, (t, values)
    assert tuple(curve[190] for curve in thresholds) == (9, 2, 10, 10)
    assert all(a <= b for a, b in zip(thresholds[0], thresholds[3]))
    print("One call: 88.5%, 20.8%, 99.2%, 98.4% with original X retained. "
          "All thresholds and exact areas verified.")


def check_reliability_preservation():
    """Compare named sets, per-request optima and independently scored workloads."""
    # A request allows an attempt or a stop. Each attempt can succeed in zero
    # through four equally likely conditions. A lookup rule chooses for each goal.
    goals = range(3)
    profiles = list(product(range(5), repeat=3))
    workloads = [w for w in profiles if sum(w) == 4]  # Includes every point mass.
    rules = list(product((False, True), repeat=3))

    def evaluate(profile):
        # Scores in successful conditions out of four, including the option to stop.
        routes = [tuple(sum(h < v and act for h in range(4))
                        for v, act in zip(profile, rule)) for rule in rules]
        # Each positive grid point represents (previous point, current point].
        sets = [frozenset(g for g in goals if any(r[g] >= t for r in routes))
                for t in range(5)]
        # A strict cutoff shifts all sets without changing the order of profiles.
        for g, v in enumerate(profile):
            assert [t for t, reached in enumerate(sets) if g in reached] == list(range(v + 1))
        # Count successes over 4 requests x 4 conditions. Maximize over whole rules.
        scores = [max(sum(w[g] * r[g] for g in goals) for r in routes) for w in workloads]
        assert scores == [sum(w[g] * profile[g] for g in goals) for w in workloads]
        return sets, scores

    outcomes = {v: evaluate(v) for v in profiles}
    preserved = hidden_swaps = 0
    for old, new in product(profiles, repeat=2):
        before, old_scores = outcomes[old]
        after, new_scores = outcomes[new]
        inclusion = all(a <= b for a, b in zip(before, after))
        pointwise = all(a <= b for a, b in zip(old, new))
        every_mix = all(a <= b for a, b in zip(old_scores, new_scores))
        assert inclusion == pointwise == every_mix, (old, new)
        preserved += inclusion
        # Uniform demand weights all goals equally. Membership can still change.
        if before != after and list(map(len, before)) == list(map(len, after)):
            hidden_swaps += 1

    assert (len(profiles), len(workloads), preserved, hidden_swaps) == (125, 15, 3375, 420)
    # One command, two equally weighted requests, same curve at all thresholds.
    def reachable(outputs, t):
        return {g for g in "AB" if outputs.count(g) >= t}
    for t in range(5):
        assert len(reachable("AAAB", t)) == len(reachable("ABBB", t))
    assert reachable("AAAB", 3) == {"A"} and reachable("ABBB", 3) == {"B"}
    for outputs in ("AAAB", "ABBB"):
        assert sum(outputs.count(g) for g in "AB") == 4  # 4 matches in 8 trials.
    print(f"Reliability: {preserved:,}/{len(profiles)**2:,} ordered pairs preserve all goals. "
          f"{hidden_swaps} pairs have identical uniform coverage with different goal sets.")


def check_preserved_choice():
    """Compare individual requests with the full choice after one preparation."""
    histories = set(range(100))
    # Each request loses one history. Only the overlap of failures changes.
    for failures, expected in (([0] * 100, 99), (range(100), 0)):
        available = [histories - {miss} for miss in failures]
        assert [len(states) for states in available] == [99] * 100
        assert len(set.intersection(*available)) == expected
    print("Each request succeeds on 99/100 histories. All choices survive on 99/100 or 0/100.")


def check_noisy_choice():
    # Each route is certain to finish by tick two. Weight the same way on both menus.
    for menu, expected in (("A", (9, 9)), ("AB", (10, 8))):
        attainable = delivered = 0
        for goal, demand in zip("AB", (9, 1)):
            weights = {action: 4 if action == goal else 1 for action in menu}
            attainable += demand * (goal in menu)
            delivered += demand * Fraction(weights.get(goal, 0), sum(weights.values()))
        assert (attainable, delivered) == expected
    print("Noisy choice: attainable 90% to 100%, delivered 90% to 80%.")


def check_examples():
    # The two export commands have identical reachable formats and identical
    # singleton guarantees across versions. Only the old one promises editing.
    tests = subsets("ABP")
    old = [frozenset("P"), frozenset("AB")]
    new = [frozenset("P"), frozenset("ABP")]
    assert frozenset.union(*old) == frozenset.union(*new) == frozenset("ABP")
    singles = [t for t in tests if len(t) == 1]
    assert promises(old, singles) == promises(new, singles) == {frozenset("P")}
    assert promises(old, tests) - promises(new, tests) == {frozenset("AB")}
    assert promises(new, tests) < promises(old, tests)

    # Inclusion-minimal sets can have different sizes.
    sets = frozenset(map(frozenset, ("a", "ab", "abc", "bc")))
    assert minimal(sets) == {frozenset("a"), frozenset("bc")}
    assert promises(sets, subsets("abc")) == promises(minimal(sets), subsets("abc"))

    # Removing a possible outcome can add a guarantee.
    a, b, both = map(frozenset, ("a", "b", "ab"))
    assert promises([both], subsets(both)) < promises([a], subsets(both))
    assert promises([a], subsets(both)) == promises([a, both], subsets(both))

    # Eligibility depends on the test. All verdicts agree even though the
    # only strategy allowed at {a,b} changes from a to b.
    for test in subsets(both):
        replacement = b if test == both else a
        assert promises([a], [test]) == promises([replacement], [test])
        if test == both:
            assert not replacement <= a

    # An empty family offers no guarantees, even for a vacuous test.
    assert not promises([], subsets(both))
    print("Export, minimal sets, equivalent designs and scope limits verified.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run with Python assertions enabled.")
    check_examples()
    check_decisive_suites()
    check_delivery()
    check_reliability_preservation()
    check_preserved_choice()
    check_noisy_choice()
    check_all_pairs()
