"""S12 post-hoc comparisons. These deductions do not change the frozen score."""

import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def records():
    data = json.loads((ROOT / "results.json").read_bytes())
    worlds = {(w["n"], w["kind"], w["x"]): w["proposed"] for w in data["worlds"]}
    traces = defaultdict(dict)
    files = [(ROOT / "traces" / f"{lang}.txt").read_bytes() for lang in ("js", "ts", "kk")]
    assert files[0] == files[1] == files[2]
    with (ROOT / "cases.txt").open() as cases:
        for case, raw in zip(cases, files[0].splitlines(keepends=True), strict=True):
            n, kind, x, gap, version = case.split()
            history = traces[int(n), kind, int(x)]
            slot = int(gap), int(version)
            assert slot not in history
            history[slot] = raw
    assert worlds.keys() == traces.keys()
    for (n, _, _), history in traces.items():
        assert history.keys() == {(g, v) for g in range(n + 1) for v in (0, 1)}
    return worlds, traces


def matched_histories(worlds, traces):
    print("P vs C, all gaps and both versions. Sizes below concern the proposed edit.")
    for n in range(2, 6):
        counts = Counter()
        for x in range(4**n):
            private, coupled = (n, "P", x), (n, "C", x)
            same = traces[private] == traces[coupled]
            # Every extra route must be off. An enabled private save gives
            # token P, which can never occur in a coupled history.
            assert same == all((x >> (2 * j)) & 1 == 0 for j in range(1, n))
            if same:
                a, b = worlds[private], worlds[coupled]
                assert a["pass"] == b["pass"]
                counts[a["pass"], a["size"], b["size"]] += 1
        # Module 1 has three safe settings and one unsafe setting.
        # Each other module still has two possible guard values.
        guards = 2 ** (n - 1)
        assert counts == {(True, 1, n): 3 * guards, (False, 2, 2): guards}
        different = sum(count for (_, p, c), count in counts.items() if p != c)
        print(f"n={n}   identical {sum(counts.values())}/{4**n}   different sizes {different}"
              f"   pass 1→{n} {counts[True, 1, n]}   fail 2→2 {counts[False, 2, 2]}")


def examples(worlds, traces):
    print("n=5 examples. Count writes per proposed schedule, including the owner.")
    for x, kinds in [(682, "PC"), (1023, "UP")]:
        for kind in kinds:
            key = 5, kind, x
            result = worlds[key]
            assert result["pass"]
            writes = {sum(t[:1] in (b"P", b"N", b"W") for t in raw.split())
                      for (_, v), raw in traces[key].items() if v == 1}
            assert writes == {5 if x == 1023 and kind == "P" else 1}
            print(f"x={x} {kind}   writes {writes.pop()}   minimum facts {result['size']}"
                  f"   minimum masks {len(result['masks'])}   owner last",
                  traces[key][5, 1].decode().strip())


def schedules(worlds, traces):
    counts = Counter()
    for key, result in worlds.items():
        n, kind, x = key
        # Each added slot before the owner exposes at most one more unguarded
        # stale route. Earlier violations persist in the history after repair.
        stale = [traces[key][g, 1].count(b"W") for g in range(n + 1)]
        assert stale == result["stale"] == sorted(stale)
        assert not any(result["missed"]) and result["final"] == [1] * (n + 1)
        accepted = tuple(g for g, total in enumerate(stale) if total == 0)
        assert result["pass"] == (n in accepted)
        if n == 5 and kind == "C":
            counts[accepted] += 1
    # The first unguarded active writer j gives 3 choices for every
    # earlier writer, 1 for j and 4 for each later writer.
    expected = {tuple(range(j)): 3**(j - 1) * 4**(5 - j) for j in range(1, 6)}
    expected[tuple(range(6))] = 3**5
    assert counts == expected
    print("C at n=5. All unlisted subsets have count zero.")
    for gaps, count in sorted(counts.items()):
        print(f"Accepted gaps {gaps}   configurations {count}   {'pass' if 5 in gaps else 'fail'}")
    print(f"The owner-last trace detects every failure across {len(worlds)} configurations."
          " The review interface supplies individual facts only, never this trace.")


if __name__ == "__main__":
    print("Post-hoc S12 analysis")
    answers, raw_traces = records()
    matched_histories(answers, raw_traces)
    examples(answers, raw_traces)
    schedules(answers, raw_traces)
