#!/usr/bin/env python3
"""Summarise sim output. Usage: sim ... | rep.py [label]   Seats are players in the order listed ("studied" = first)."""
import sys, statistics as st
from collections import defaultdict
K="t seat who score turns dry casts slots cC cT cP atdry cap en cards pC pT pP pE lp nsp capend rr opened arr locked firstT broke".split()
def load(f):
    g=defaultdict(list)
    for l in f:
        v=l.split()
        if len(v)==len(K): r=dict(zip(K,map(int,v))); g[r['t']].append(r)
    for rs in g.values():
        rs.sort(key=lambda r:r['seat']); top=max(r['score'] for r in rs); c=sum(r['score']==top for r in rs)
        for r in rs: r['win']=(r['score']==top)/c
    return [g[t] for t in sorted(g)]
def se(x): return st.stdev(x)/len(x)**.5 if len(x)>1 else 0
def summary(gs,label=""):
    n=len(gs[0]); R=[r for g in gs for r in g]; m=lambda k,xs=R: st.mean(r[k] for r in xs)
    seat=[[r['win'] for g in gs for r in g if r['seat']==i] for i in range(n)]
    who=[[r for g in gs for r in g if r['who']==i] for i in range(n)]
    tot=sum(r['score'] for r in R) or 1
    mar=[(lambda s:s[-1]-s[-2])(sorted(r['score'] for r in g)) for g in gs]
    w=[r['win'] for r in who[0]]
    d=[g_[0] for g_ in []]
    print(f"{label} [{n}p, {len(gs)} games] score {m('score'):.1f} (s.e. {se([st.mean(r['score'] for r in g) for g in gs]):.1f}); seats {' / '.join(f'{st.mean(x):.0%}' for x in seat)} (s.e. {se(seat[0]):.1%}); "
      f"studied wins {st.mean(w):.1%} (s.e. {se(w):.1%}), score {m('score',who[0]):.1f} v {st.mean(r['score'] for x in who[1:] for r in x):.1f}; margin {st.mean(mar):.1f}; turns {m('turns'):.1f}+{m('dry'):.1f}; "
      f"casts C{m('cC'):.2f} T{m('cT'):.2f} P{m('cP'):.2f}, unused {1-m('casts')/m('slots'):.0%}; at Drought {m('atdry'):.1f} pts, {m('cap'):.1f} counters, Ench {m('en'):.2f}; end counters {m('capend'):.1f}; reserve {st.mean(g[0]['rr'] for g in gs):.1f}; "
      f"points P{sum(r['pP'] for r in R)/tot:.0%} T{sum(r['pT'] for r in R)/tot:.0%} E{sum(r['pE'] for r in R)/tot:.0%} C{sum(r['pC'] for r in R)/tot:.0%}; longest PT {m('lp'):.1f}; Array {m('arr'):.1f}",flush=True)
if __name__=="__main__": summary(load(sys.stdin)," ".join(sys.argv[1:]))
