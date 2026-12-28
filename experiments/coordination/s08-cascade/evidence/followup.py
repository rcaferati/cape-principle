"""Post-run decomposition of the frozen ineffective-cut count, outside the 17 forecasts."""
from verify import read, verify, require


def audit():
    rows = verify()["rows"]
    traces = read("traces/js.txt").decode().splitlines()

    def delivered(i):
        return {int(record.split(",")[0]): int(record.split(",")[-1])
                for record in traces[i].split()}

    cases = {(r["reply"], r["cut"]): i for i, r in enumerate(rows)
             if (r["b"], r["d"], r["policy"], r["second"]) == (3, 4, 3, 0)}
    stale = delivered(cases[1, 0])
    valid = delivered(cases[2, 0])
    groups = {"not reached": [], "refused": [], "wrote stale": []}
    for edge in range(1, 121):
        a, b = (delivered(cases[reply, edge]) for reply in (1, 2))
        eliminated = set(stale) - set(a)
        lost = set(valid) - set(b)
        require(edge in lost and all(valid[i] == 2 for i in lost), "valid route")
        category = ("not reached" if edge not in stale else
                    "refused" if stale[edge] == 0 else "wrote stale")
        require((not eliminated) == (category == "not reached"), "unreachable cut")
        require((eliminated == {edge} and stale[edge] == 0) == (category == "refused"),
                "refusal cut")
        require((rows[cases[1, edge]]["prevented"] > 0) == (category == "wrote stale"),
                "prevented harm")
        groups[category].append(edge)

    counts = {name: len(edges) for name, edges in groups.items()}
    require(counts == {"not reached": 75, "refused": 15, "wrote stale": 30}, "report counts")
    print("First-child policy, b=3 and d=4. Every individual cut lost a valid update.")
    print(counts)


if __name__ == "__main__":
    audit()
