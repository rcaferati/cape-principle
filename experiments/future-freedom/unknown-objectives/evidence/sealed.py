"""Deterministic survey briefs on the row-major A–L grid."""


def objectives():
    """Return fresh briefs in family order, with one-based identifiers."""
    briefs = []

    def stations(indices):
        return "".join("ABCDEFGHIJKL"[i] for i in sorted(indices))

    def add(family, stages, finish):
        briefs.append(dict(id=len(briefs) + 1, family=family,
                           stages=stages, finish=stations(finish)))

    # 12 distinct antipodal destinations × 3 nested pickup sets.
    for base in range(12):
        row, col = divmod(base, 4)
        stripe = [4 * r + col for r in range(3)]
        wings = [4 * row + c for c in range(4) if c not in (col, 3 - col)]
        for options in ([base], stripe, stripe + wings):
            add("Column pickup", [[1, stations(options)]], [11 - base])

    # 6 overlapping 2×2 blocks × 2 quotas × 3 delivery rows.
    for corner in (0, 1, 2, 4, 5, 6):
        block = stations(corner + d for d in (0, 1, 4, 5))
        for quota in (2, 3):
            for row in range(3):
                add("Block quota", [[quota, block]], range(4 * row, 4 * row + 4))

    # 12 origins × 3 other columns. Cross to the reflected row, then
    # deliver in either unused column of the original row.
    for origin in range(12):
        row, col = divmod(origin, 4)
        for other in range(4):
            if other == col:
                continue
            target = 4 * (2 - row) + other
            finish = [4 * row + c for c in range(4) if c not in (col, other)]
            add("Paired transect", [[1, stations([origin])], [1, stations([target])]], finish)

    # 6 outer bases × 2 local quotas × 3 handoff rows in the opposite half.
    # The base must be scanned again after surveying the other two rows.
    for edge in (0, 3):
        home = (0, 1) if edge == 0 else (2, 3)
        for row in range(3):
            base = stations([4 * row + edge])
            area = stations(4 * r + c for r in range(3) if r != row for c in home)
            for quota in (2, 3):
                for handoff in range(3):
                    finish = [4 * handoff + (3 - c) for c in home]
                    add("Edge return", [[1, base], [quota, area], [1, base]], finish)

    return briefs
