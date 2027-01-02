#!/usr/bin/env python3
"""The base game (rulebook v3.3) at 2 to 6 players: every seat is the strong player of engine_sim.py.

Set-up by the rulebook: 2-4 players use 62 cards (four energies, 2 wilds), 1 starting counter and
Enchantments up to 4 cards; 5-6 players use 79 cards (Echo added, 4 wilds), 2 starting counters and
Enchantments up to 5 cards. Always 7 cards each, 5 in the Array and 1 bound per player.

Drought arms (first --arms games): one seat at a time finishes the same Drought in other ways, while
the others stay as they were (nobody can affect anyone else in the Drought):
  full       plans all remaining turns, may use every action
  no look    may use every action but only looks at the current turn
  LE only    plans, but only Learn and Empower
  +Unlearn / +Reshape   plans, with just that one added to Learn and Empower

Usage: python3 playercount_sim.py --players 4 --trials 3000 --arms 400
"""
import argparse
import random
import statistics as st
from concurrent.futures import ProcessPoolExecutor

import drought_plan_sim as dp
import engine_sim as e
import strategy_sim as ss
from solo_rival_sim import pts

ARMS = ("no look", "LE only", "+Unlearn", "+Reshape")


def end(g, draws, i, arm):
    book, hand = g.snap[i][:2]
    turns = ([None] if i == g.first else []) + draws[i]
    rebuild = {"LE only": False, "+Unlearn": "unlearn", "+Reshape": "reshape"}.get(arm, True)
    for t, c in enumerate(turns):
        hand = hand + ((c,) if c is not None else ())
        later = 0 if arm == "no look" else len(turns) - 1 - t
        book, hand = dp.plan(book, hand, dp.grant(book), later, rebuild=rebuild)[2]
    return dp.score(book)


def one(args):
    n, seed, t, arms = args
    e.set_players(n)
    e.make("eng")
    old, dp.Snap = dp.Snap, e.EngineTable
    try:
        g, draws = ss.setup(["eng"] * n, seed, t)
    finally:
        dp.Snap = old
    rows = []
    for i in range(n):
        book, hand = ss.planned(g, draws, i)
        start = g.snap[i][0]
        rows.append(dict(score=dp.score(book), owned=len(hand) + sum(len(s[2]) for s in book), inbook=sum(len(s[2]) for s in book),
                         casts=g.casts[i], slots=g.cast_slots[i], start=dp.score(start), counters=dp.grant(start),
                         pre=g.pre[i], dry=len(draws[i]), book=ss.shape(book),
                         trace=g.trace[i][:g.pre[i]], ench=sum(s[0] == "E" for s in start), arms=[end(g, draws, i, a) for a in ARMS] if arms else None))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--players", type=int, default=3)
    ap.add_argument("--trials", type=int, default=1000)
    ap.add_argument("--arms", type=int, default=400)
    ap.add_argument("--seed", type=int, default=20261231)
    a = ap.parse_args()
    n = a.players
    with ProcessPoolExecutor(4) as ex:
        gs = list(ex.map(one, [(n, a.seed, t, t < a.arms) for t in range(a.trials)], chunksize=5))
    seats = [r for g in gs for r in g]
    m = lambda f, xs=seats: st.mean(f(r) for r in xs)
    print(f"\n== {n} players, {len(gs)} games, seed {a.seed}")
    print(f"  turns each before the Drought {m(lambda r: r['pre']):.1f} (rounds {st.mean(max(r['pre'] for r in g) for g in gs):.1f}), in it {m(lambda r: r['dry']):.1f}; Drought share of turns {sum(r['dry'] for r in seats)/sum(r['dry']+r['pre'] for r in seats):.0%}")
    places = list(zip(*(sorted((r["score"] for r in g), reverse=True) for g in gs)))
    print(f"  score {m(lambda r: r['score']):.1f}; by place {' / '.join(f'{st.mean(p):.1f}' for p in places)}; margin first to second mean {st.mean(x-y for x, y in zip(*places[:2])):.1f}; won by 5 or less {sum(x-y<=5 for x, y in zip(*places[:2]))/len(gs):.0%}; ties for first {sum(x==y for x, y in zip(*places[:2]))/len(gs):.1%}")
    print(f"  before the Drought {m(lambda r: r['start']):.1f}, share of points gained in it {1-m(lambda r: r['start'])/m(lambda r: r['score']):.0%}")
    lead = []
    for g in gs:
        top = max(r["start"] for r in g)
        who = [i for i, r in enumerate(g) if r["start"] == top]
        sc = [r["score"] for r in g]
        lead.append(st.mean(ss.share_of_win(sc, i) for i in who))
    print(f"  leader at the Drought wins {st.mean(lead):.0%} (even chance {1/n:.0%})")
    print(f"  casts {m(lambda r: r['casts']):.1f}; casting counters unused {1-sum(r['casts'] for r in seats)/sum(r['slots'] for r in seats):.0%}; counters at the Drought {m(lambda r: r['counters']):.1f}; learned an Enchantment before it {m(lambda r: r['ench'] > 0):.0%}")
    print(f"  cards owned {m(lambda r: r['owned']):.1f}, in Spellbook {m(lambda r: r['inbook']):.1f}")
    tot = sum(r["score"] for r in seats)
    print("  points from " + ", ".join(f"{k} {sum(pts(x, z) for r in seats for x, z in r['book'] if x == k)/tot:.0%}" for k in "PETC")
          + f"; longest PT, all {m(lambda r: max([z for x, z in r['book'] if x == 'P'], default=0)):.1f}, winner "
          + f"{st.mean(max([z for x, z in max(g, key=lambda r: r['score'])['book'] if x == 'P'], default=0) for g in gs):.1f}; players with no spell {m(lambda r: not r['book']):.1%}")
    print("  5-card Enchantments per player " + f"{m(lambda r: sum(x == ('E', 5) for x in r['book'])):.3f}")
    print("  by turn order: " + "; ".join(
        f"{i+1}: win {st.mean(w):.1%} (s.e. {st.stdev(w)/len(w)**.5:.1%}), score {st.mean(g[i]['score'] for g in gs):.1f}, turns {st.mean(g[i]['pre'] for g in gs):.2f}+{st.mean(g[i]['dry'] for g in gs):.2f}"
        for i in range(n) for w in [[ss.share_of_win([r['score'] for r in g], i) for g in gs]]))
    for label, f in (("turns before the Drought", lambda r: r["pre"]), ("turns in the whole game", lambda r: r["pre"] + r["dry"])):
        eq = [g for g in gs if len({f(r) for r in g}) == 1]
        if len(eq) > 60:
            w = [[ss.share_of_win([r["score"] for r in g], i) for g in eq] for i in range(n)]
            print(f"    only games with equal {label} ({len(eq)}): wins " + " / ".join(f"{st.mean(x):.0%}" for x in w) + f" (s.e. {st.stdev(w[0])/len(eq)**.5:.1%})")
    for k in (1, 2):
        now = [[g[i]["trace"][k - 1] if len(g[i]["trace"]) >= k else 0 for g in gs] for i in range(n)]
        print(f"    score after {k} turn{'s' * (k > 1)} each: " + " / ".join(f"{st.mean(x):.1f}" for x in now))
    ag = gs[:a.arms]
    if ag:
        full = st.mean(r["score"] for g in ag for r in g)
        print(f"  Drought arms ({len(ag)} games): full {full:.1f} (start {st.mean(r['start'] for g in ag for r in g):.1f}); " + "; ".join(
            f"{name} {st.mean(r['arms'][j] for g in ag for r in g):.1f}, wins {st.mean(ss.share_of_win([g[k]['arms'][j] if k == i else g[k]['score'] for k in range(n)], i) for g in ag for i in range(n)):.0%}"
            for j, name in enumerate(ARMS)), flush=True)


if __name__ == "__main__":
    main()
