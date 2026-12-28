"""Emit independent policy expectations to stdout for policies.test.mjs.

Only the audit's public priors and rules are inputs. The JavaScript engine,
its decisions and the recorded aggregate scores are not inputs.
"""
import json

import verify as v


def diagnostic_tree(group, k, cap, forced):
    """Expand the winning whole stopping rule into its observable branches."""
    rule = v.stopping_rule(group, k, cap, forced)
    if rule is None:
        return None
    total, expense, depths = rule

    def stop(worlds, readings):
        value, plan = v.optimum(worlds, k - readings)
        return dict(sum=value, scans=0, x=plan)

    if not depths:
        return stop(group, 0)
    first, second, _ = [i for i in v.FIELDS if group[0][i]]
    children = []
    for batch, depth in zip(v.partition(group, lambda w: w[first]), depths):
        if depth == 1:
            branch = stop(batch, 1)
        else:
            leaves = [dict(need=leaf[0][second], n=len(leaf), **stop(leaf, 2))
                      for leaf in v.partition(batch, lambda w: w[second])]
            branch = dict(i=second, children=leaves, scans=len(batch),
                          sum=sum(leaf["sum"] for leaf in leaves))
        children.append(dict(need=batch[0][first], n=len(batch), **branch))
    return dict(i=first, children=children, sum=total, scans=expense)


def policies():
    for family, needs in v.NEEDS.items():
        worlds = v.skies(needs)
        for report in v.REPORTS:
            for group in v.buckets(worlds, report):
                schedules = []
                for k in v.BUDGETS:
                    row = {}
                    for worker in v.AGENTS:
                        vector, order = v.schedule(group, k, worker)
                        row[worker] = dict(x=vector, order=order)
                    schedules.append(row)
                # The engine receives total thresholds including the survey.
                skies = [[n + 1 for n in world] for world in group]
                case = dict(family=family, report=report, skies=skies, schedules=schedules)
                if family == "mixed" and report == "ids":
                    case["diagnostics"] = [
                        dict(k=k, cap=cap, forced=forced, tree=diagnostic_tree(group, k, cap, forced))
                        for k in v.BUDGETS for cap in range(3) for forced in (False, True)]
                yield case


if __name__ == "__main__":
    print(json.dumps(list(policies()), separators=(",", ":")))
