#!/usr/bin/env python3
"""Candidate rule simplifications (base game v3.3), alone and with the two changes under consideration.

Strong player of engine_sim.py in every seat. Options, joined with "+":
  now       current rules (now with two-spell Reshape in the Drought planner, unlike earlier scripts)
  fair      everyone gets equal turns (turn_order_sim "finish+whole")
  swap      T and PT casts: discard 1, take 1; from `step` cards take 2 (step 4 unless given)
  sN        one size step for every cast: Conjurations draw 2 and exchanges take 2 from N cards
  flat      T and PT casts: discard 1, take 2, whatever the size
  late      counters are counted once, at the start of the turn: losses also wait until next turn
  noreshape no Reshape (Learn, Empower and Unlearn only)
  pairs     Reshape at most two spells together (the earlier runs; otherwise any number)
  allE      every seat likes Enchantments more before the Drought (eb=6)
  nobind    no card bound to the Arcane Reserve; deal 6 instead of 7
Usage: python3 simplify_sim.py PLAYERS TRIALS CONFIG [CONFIG ...]     a config may end in "/ban=T": seat 0 never learns T before the Drought
"""
import random, statistics as st, sys, os
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
import base_3p_sim as b3, drought_plan_sim as dp, engine_sim as e, strategy_sim as ss, turn_order_sim as to

LAST = None
LOG = []
_learn = to.Fair.learn


def learn(self, i, later):
    """On a seat's last turn, also work out what that same turn would be worth with the other timing."""
    p = self.p[i]
    if later == 0:
        book, hand, was = p.tup(), tuple(p.hand), dp.OPT.get("lateloss")
        val = []
        for late in (False, True):
            dp.OPT["lateloss"] = late
            dp.edits  # losses are applied in moves(), so the cached edits stay valid
            r = dp.plan(book, hand, dp.grant(book), 0)
            val.append((r[0], len(set(book) - set(r[2][0]))))
        dp.OPT["lateloss"] = was
        LOG.append((i, val[0], val[1], dp.grant(book)))
    _learn(self, i, later)


to.Fair.learn = learn
def one(a):
    global LAST
    n, seed, t, cfg = a
    base, _, ban = cfg.partition("/")
    o = set(base.split("+"))
    step = next((int(x[1:]) for x in o if x[0] == "s" and x[1:].isdigit()), None)
    rule = dict(x3=(1, 1), x4=(1, 2), pt=1, step=step or 4) if "swap" in o else {}
    if step: rule["cstep"] = step
    if "flat" in o: rule = dict(x3=(1, 2), x4=(1, 2), pt=1)
    e.set_rule(rule)
    dp.OPT.clear(); dp.OPT.update(pair=1, most=2 if "pairs" in o else 9, lateloss="late" in o, noreshape="noreshape" in o)
    b3.DEAL, b3.BIND = (6, False) if "nobind" in o else (7, True)
    if LAST != base or t % 25 == 0:
        LAST = base
        for f in (e.F, e.pre_learns, dp.pick, dp.learns, dp.edits, dp.promise, dp.rebuild, dp.rough): f.cache_clear()
    names = ["eng"] * n
    seat = t % n
    if "allE" in o: names = ["eng/eb=6"] * n
    if ban: names[seat] = "eng/" + ban
    for x in names: e.make(x)
    to.Fair.rules = ("finish", "whole") if "fair" in o else ("now",)
    LOG.clear()
    g = to.Fair(random.Random(seed * 100003 + t), names).play()
    return dict(sc=[p.score() for p in g.p], start=g.start, pre=list(g.pre), dry=g.dry_turns, casts=g.casts, seat=seat,
                stats=[dict(x) for x in g.stats], books=[ss.shape(p.tup()) for p in g.p], rr=g.res_at, last=list(LOG))

def main():
    n, N, cfgs = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3:]
    seed = int(os.environ.get("SEED", 77001))
    with ProcessPoolExecutor(4) as ex:
        base = first = None
        for c in cfgs:
            gs = list(ex.map(one, [(n, seed, t, c) for t in range(N)], chunksize=5))
            if "/" in c:
                w = [ss.share_of_win(g["sc"], g["seat"]) for g in gs]
                mine = [x for g in gs for x in g["last"] if x[0] == g["seat"]]
                print(f"  {n}p {c:30s} studied seat wins {st.mean(w):.1%} (s.e. {st.stdev(w)/N**.5:.1%}), score {st.mean(g['sc'][g['seat']] for g in gs):.1f}; counters on its last turn {st.mean(x[3] for x in mine):.1f}; counting once adds {st.mean(x[2][0]-x[1][0] for x in mine):+.2f} there, 10+ points in {st.mean(x[2][0]-x[1][0] >= 10 for x in mine):.1%}", flush=True); continue
            w = [st.mean(ss.share_of_win(g["sc"], i) for g in gs) for i in range(n)]
            m = lambda f: st.mean(f(g, i) for g in gs for i in range(n))
            tot = sum(sum(g["sc"]) for g in gs)
            kinds = " ".join(f"{k}{sum(ss.pts(*s) for g in gs for b in g['books'] for s in b if s[0]==k)/tot:.0%}" for k in "PTEC")
            cs = " ".join(f"{k}{m(lambda g,i: g['stats'][i].get('cast'+k,0)):.2f}" for k in "CTP")
            mean = [st.mean(g["sc"]) for g in gs]
            d = "" if base is None else f" ({st.mean(x-y for x,y in zip(mean,base)):+.1f} s.e. {st.stdev([x-y for x,y in zip(mean,base)])/N**.5:.1f})"
            base = base or mean
            last = [x for g in gs for x in g["last"]]
            gain = [x[2][0] - x[1][0] for x in last]
            print(f"      last turns: counting once adds {st.mean(gain):+.2f} (any gain {st.mean(x > 0 for x in gain):.1%}, 10+ points {st.mean(x >= 10 for x in gain):.1%}, most {max(gain)}); 3+ spells changed in {st.mean(x[1][1] >= 3 for x in last):.1%} now, {st.mean(x[2][1] >= 3 for x in last):.1%} counting once")
            for lo, hi in ((1, 1), (2, 3), (4, 99)):
                b = [x[2][0] - x[1][0] for x in last if lo <= x[3] <= hi]
                if b: print(f"        with {lo}-{hi} counters: {len(b)/len(last):.0%} of last turns, counting once adds {st.mean(b):+.2f}, any gain {st.mean(x > 0 for x in b):.0%}, 10+ points {st.mean(x >= 10 for x in b):.1%}")
            if first:
                dd = [b - a for x, y in zip(first, gs) for a, b in zip(x["sc"], y["sc"])]
                win = lambda g: [i for i, v in enumerate(g["sc"]) if v == max(g["sc"])]
                print(f"      against the first row: {st.mean(x != 0 for x in dd):.0%} of scores differ, {st.mean(abs(x) >= 10 for x in dd):.1%} by 10+; winner differs in {st.mean(win(x) != win(y) for x, y in zip(first, gs)):.1%}")
            first = first or gs
            print(f"  {n}p {c:44s} score {st.mean(mean):.1f}{d}; seats {'/'.join(f'{x:.0%}' for x in w)}; turns {m(lambda g,i:g['pre'][i]):.1f}+{m(lambda g,i:g['dry'][i]):.1f}; casts {cs}; reserve {st.mean(g['rr'] for g in gs):.1f}; points {kinds}; margin {st.mean((lambda s:s[-1]-s[-2])(sorted(g['sc'])) for g in gs):.1f}", flush=True)

if __name__ == "__main__":
    main()
