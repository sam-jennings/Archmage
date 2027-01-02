#!/usr/bin/env python3
"""Is an early Enchantment worth it? The same deals played twice by a strong player (engine_sim.py).

Once it learns an Enchantment at the first chance in its first few turns; once it learns none in
those turns and does the best thing it can see instead. Up to that chance both games are identical.
Only deals where the chance came are compared. Opponents are unchanged strong players.
"""
import argparse
import statistics as st
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor

import engine_sim as e


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--trials", type=int, default=600)
    ap.add_argument("--players", type=int, default=3)
    ap.add_argument("--until", type=int, default=3)
    ap.add_argument("--seed", type=int, default=20261500)
    ap.add_argument("--extra", default="", help='settings for the studied player, e.g. "/v=4"')
    ap.add_argument("--field", default="eng")
    ap.add_argument("--free", action="store_true", help="also show the player choosing freely")
    a = ap.parse_args()
    with ProcessPoolExecutor(4) as ex:
        opp = [a.field] * (a.players - 1)
        E, N, X = (e.lineup(ex, [f"eng{x}/until={a.until}{a.extra}"] + opp, a.trials, a.seed) if x or a.free else None
                   for x in ("/open=E", "/open=no", ""))
    X = X or N
    rows = defaultdict(list)
    for x, y, z in zip(E, N, X):
        if x[0][10]:
            turn, size = x[0][10]
            for key in ("all", f"{size}-card", f"turn {turn}", f"{size}-card, turn {turn}"):
                rows[key].append((x, y, z))
    print(f"{a.players} players, first {a.until} turns, settings '{a.extra}', field {a.field}, seed {a.seed}: chance came in {len(rows['all'])} of {a.trials} games")
    for key in sorted(rows):
        rs = rows[key]
        if len(rs) < 40:
            continue
        w = [[e.ss.share_of_win([q[0] for q in r[j]], 0) for r in rs] for j in range(3)]
        d = [p - q for p, q in zip(w[0], w[1])]
        ds = [r[0][0][0] - r[1][0][0] for r in rs]
        m = lambda j, c: st.mean(r[j][0][c] for r in rs)
        print(f"  {key:15s} n={len(rs):4d}: win {st.mean(w[0]):.0%} with, {st.mean(w[1]):.0%} without ({st.mean(d):+.1%}, s.e. {st.stdev(d)/len(d)**.5:.1%}); {f'free choice {st.mean(w[2]):.0%}; ' if a.free else ''}"
              f"score {m(0,0):.1f} v {m(1,0):.1f} ({st.mean(ds):+.1f}, s.e. {st.stdev(ds)/len(ds)**.5:.1f}); casts {m(0,2):.1f} v {m(1,2):.1f}; counters at Drought {m(0,4):.1f} v {m(1,4):.1f}; cards {m(0,1):.1f} v {m(1,1):.1f}; rounds {m(0,6):.1f}")


if __name__ == "__main__":
    main()
