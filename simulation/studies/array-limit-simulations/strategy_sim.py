#!/usr/bin/env python3
"""Which spell types go with winning, 3 players, base game (rulebook v3.3).

books       Final Spellbooks of the 1,200 games in drought_plan_sim.py (same seed), by finishing
            place, with and without Drought planning. Shows what goes with winning, not why.
strategies  One player changes how they treat one spell type BEFORE the Drought, against two
            unchanged "mixed" players; everyone plans the Drought freely. The strategist's place in
            the turn order rotates, and every strategy gets the same deals. An unchanged player
            wins a third of the time by symmetry. This is the fairer test of a strategy.
              first    learns that type whenever it can and takes cards that build towards it
              without  never learns it before the Drought

Usage: python3 strategy_sim.py books --trials 400
       python3 strategy_sim.py strategies --trials 1000
"""
import argparse
import random
import statistics as st
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor

import base_3p_sim as b3
import drought_plan_sim as dp
import solo_rival_sim as base
from solo_rival_sim import WILD, pts

NAMES = {"P": "Perfect Transmutation", "E": "Enchantment", "T": "Transfiguration", "C": "Conjuration"}
REAL = {k: dict(v) for k, v in base.TABLE.items()}


def styled(kind, bonus, parent=b3.Mixed):
    """A player that adds `bonus` to every spell of one type when choosing (never when scoring)."""
    if bonus is None:           # Enchantments for their points only: cancel the +3 per counter
        table, bonus = {n: v - 3 * base.E_CAPACITY[n] for n, v in REAL["E"].items()}, 0
    else:
        table = {n: v + bonus for n, v in REAL[kind].items()}

    def patched(fn, *a):        # a plain function, so that combined styles can nest
        base.TABLE[kind] = table
        try:
            return fn(*a)
        finally:
            base.TABLE[kind] = REAL[kind]

    class Styled(parent):
        def best_action(self, drought):
            return patched(super().best_action, drought)

        def card_value(self, card, hand=None):
            hand = self.hand if hand is None else hand
            if card[0] == WILD:
                return 6.0
            e, r = card
            if kind == "E" and bonus < 0:                  # ignore matching numbers
                hand = [c for c in hand if c[1] != r or c[0] == WILD]
            v = patched(super().card_value, card, hand)
            nat = [c for c in hand if c[0] != WILD]
            if kind == "T" and bonus < 0 and v == 2.5:
                v = 0.5
            if bonus > 0:
                ranks, mine = {c[1] for c in nat}, {c[1] for c in nat if c[0] == e}
                towards = {"E": r in ranks, "P": bool({r - 1, r + 1} & mine), "C": len(mine) >= 2,
                           "T": r not in ranks and any({r + a, r + b} <= ranks for a, b in ((-2, -1), (-1, 1), (1, 2)))}
                if towards[kind]:
                    v = max(v, 3.5)
            return v

        def _protected(self, nat):
            if kind == "E" and bonus < 0:
                es = set(nat)
                return {c for c in nat if (c[0], c[1] - 1) in es or (c[0], c[1] + 1) in es}
            return super()._protected(nat)
    return Styled


for _k in "PETC":
    b3.STYLE[f"{_k} first"] = styled(_k, 20)
    b3.STYLE[f"{_k} without"] = styled(_k, -60)


def add_style(name):
    """Combined styles are written like "E-C+": without Enchantments, Conjurations first.
    "E~" takes Enchantments for their points only, ignoring the extra counters.
    A leading "runs" starts from the runs player instead of mixed."""
    if name in b3.STYLE:
        return
    cls = b3.Runs if name.startswith("runs") else b3.Mixed
    spec = name.removeprefix("runs").strip()
    for kind, sign in zip(spec[::2], spec[1::2]):
        cls = styled(kind, {"+": 20, "-": -60, "~": None}[sign], cls)
    b3.STYLE[name] = cls


def setup(styles, seed, t):
    """Play to the Drought, let the greedy players finish, and return what the planner needs."""
    g = dp.Snap(random.Random(seed * 100003 + t), styles)
    for p in g.p:
        learn = p.learn_phase

        def hooked(drought, learn=learn):
            if drought and g.snap is None:
                g.take_snap(g.now)
            learn(drought)
        p.learn_phase = hooked
    g.play()
    draws, i = [[] for _ in styles], g.first
    for c in reversed(g.pile):
        i = (i + 1) % len(styles)
        draws[i].append(c)
    return g, draws


def planned(g, draws, i):
    """Final (Spellbook, hand) of seat i when it plans the Drought."""
    book, hand = g.snap[i][:2]
    turns = ([None] if i == g.first else []) + draws[i]
    for t, c in enumerate(turns):
        hand = hand + ((c,) if c is not None else ())
        owned = hand + tuple(x for s in book for x in s[2])
        book, hand = dp.plan(book, hand, dp.grant(book), len(turns) - 1 - t)[2]
        dp.check(book, hand, owned)
    return book, hand


def shape(book):
    return tuple(sorted((s[0], len(s[2])) for s in book))


def one(args):
    styles, seed, t = args
    for s in styles:
        add_style(s)
    g, draws = setup(styles, seed, t)
    out = []
    for i in range(3):
        book, hand = planned(g, draws, i)
        owned = len(hand) + sum(len(s[2]) for s in book)
        out.append((shape(g.snap[i][0]), shape([dp.to_tuple(s) for s in g.p[i].book]), shape(book), owned, g.casts[i]))
    return out


def val(sh):
    return sum(pts(k, n) for k, n in sh)


def share_of_win(scores, i):
    top = max(scores)
    return 1 / scores.count(top) if scores[i] == top else 0


def rate(rows):
    n = len(rows)
    return f"{st.mean(rows):4.0%} of {n}" if n else "-"


def books(a, ex):
    all_games = []
    for name, styles in (("mixed", ["mixed"] * 3), ("runs", ["runs"] * 3), ("blend", ["runs", "mixed", "mixed"])):
        gs = list(ex.map(one, [(styles, a.seed, t) for t in range(a.trials)], chunksize=5))
        all_games += [(name, g) for g in gs]
    for k, label in ((1, "NO PLANNING"), (2, "DROUGHT PLANNED")):
        for only in (None, "mixed", "runs"):
            gs = [g for n, g in all_games if only in (None, n)]
            print(f"\n== {label}, {'all three mixes' if only is None else 'all ' + only} ({len(gs)} games)")
            place = [[], [], []]
            for g in gs:
                for j, r in enumerate(sorted(g, key=lambda r: -val(r[k]))):
                    place[j].append(r)
            for j, rs in enumerate(place):
                tot = sum(val(r[k]) for r in rs)
                by = {t: sum(pts(x, n) for r in rs for x, n in r[k] if x == t) / len(rs) for t in "PETC"}
                cnt = {t: sum(x == t for r in rs for x, n in r[k]) / len(rs) for t in "PETC"}
                big = st.mean(max([n for x, n in r[k] if x == "P"], default=0) for r in rs)
                print(f"  place {j+1}: {tot/len(rs):.1f} pts; points (spells) " +
                      ", ".join(f"{t} {by[t]:.1f} ({cnt[t]:.2f})" for t in "PETC") +
                      f"; longest PT {big:.1f}; cards owned {st.mean(r[3] for r in rs):.1f}; casts {st.mean(r[4] for r in rs):.1f}")
            if only is None:
                feats, recipe = defaultdict(list), defaultdict(list)
                for g in gs:
                    sc = [val(r[k]) for r in g]
                    for i, r in enumerate(g):
                        w, c = share_of_win(sc, i), Counter(x for x, _ in r[k])
                        lp = max([n for x, n in r[k] if x == "P"], default=0)
                        feats[f"longest PT {lp if lp < 8 else '8+'}"].append(w)
                        feats[f"4-card Enchantments: {min(2, sum(x == ('E', 4) for x in r[k]))}{'+' if sum(x == ('E', 4) for x in r[k]) > 1 else ''}"].append(w)
                        feats[f"PTs: {min(3, c['P'])}{'+' if c['P'] > 2 else ''}"].append(w)
                        cap = 1 + sum(base.E_CAPACITY[n] for x, n in r[0] if x == "E")
                        feats[f"counters entering the Drought: {'1' if cap == 1 else '2-3' if cap < 4 else '4+'}"].append(w)
                        recipe["+".join(t for t in "PETC" if c[t]) or "none"].append((w, val(r[k])))
                print("  win rate by feature:")
                for f in sorted(feats):
                    print(f"    {f}: {rate(feats[f])}")
                print("  types in the final Spellbook (share of players, win rate, mean score):")
                n = sum(map(len, recipe.values()))
                for f, rs in sorted(recipe.items(), key=lambda x: -len(x[1])):
                    print(f"    {f}: {len(rs)/n:.0%}, {st.mean(x[0] for x in rs):.0%}, {st.mean(x[1] for x in rs):.1f}")
        # luck: cards owned against score
        xs = [(r[3], val(r[k])) for _, g in all_games for r in g]
        print(f"  correlation of cards owned with score: {st.correlation(*zip(*xs)):.2f}")


def strategies(a, ex):
    names = ["mixed", "runs"] + [f"{k} {w}" for k in "PETC" for w in ("first", "without")]
    if a.only:
        names = a.only.split(",")
    print(f"field: {a.field}; {a.trials} games each")
    print("strategy: win rate (s.e.), strategist's mean score, opponents' mean score | win rate when nobody plans | Drought start: score, counters, cards owned at end, casts")
    for name in names:
        jobs = []
        for t in range(a.trials):
            styles = [a.field] * 3
            styles[t % 3] = name
            jobs.append((styles, a.seed + 1 + a.shift, t))
        gs = list(ex.map(one, jobs, chunksize=10))
        w = {k: [share_of_win([val(r[k]) for r in g], t % 3) for t, g in enumerate(gs)] for k in (1, 2)}
        me = [g[t % 3] for t, g in enumerate(gs)]
        opp = [val(r[2]) for t, g in enumerate(gs) for i, r in enumerate(g) if i != t % 3]
        cap = [1 + sum(base.E_CAPACITY[n] for x, n in r[0] if x == "E") for r in me]
        print(f"{name:10s}: {st.mean(w[2]):.1%} ({st.stdev(w[2])/len(gs)**.5:.1%}), {st.mean(val(r[2]) for r in me):.1f}, {st.mean(opp):.1f}"
              f" | {st.mean(w[1]):.1%} | {st.mean(val(r[0]) for r in me):.1f}, {st.mean(cap):.1f}, {st.mean(r[3] for r in me):.1f}, {st.mean(r[4] for r in me):.1f}", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("what", choices=["books", "strategies"])
    ap.add_argument("--trials", type=int, default=400)
    ap.add_argument("--seed", type=int, default=20261228)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--only", default="", help="comma-separated strategies")
    ap.add_argument("--field", default="mixed", help="what the two opponents play")
    ap.add_argument("--shift", type=int, default=0, help="use different deals")
    a = ap.parse_args()
    with ProcessPoolExecutor(a.jobs) as ex:
        {"books": books, "strategies": strategies}[a.what](a, ex)
