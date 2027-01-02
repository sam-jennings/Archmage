#!/usr/bin/env python3
"""Compare trials_solver output with the normal score of the same games.
Usage: python3 trials_report.py books.txt out*.tsv"""
import sys, statistics as st
from collections import defaultdict
books=[l.rstrip("\n").split("\t") for l in open(sys.argv[1])]
score=[[int(c.split("|")[0]) for c in b[2:]] for b in books]
seat=[int(b[1]) for b in books]
base=[]
for s in score:
    m=max(s); base.append([1/s.count(m) if x==m else 0 for x in s])
rows=defaultdict(dict)
for f in sys.argv[2:]:
    for l in open(f):
        a=l.split("\t")
        if len(a)==13: rows[a[1]][int(a[0])]=[float(x) for x in a[2:]]
def ms(x): return f"{st.mean(x):6.1%}±{1.96*st.stdev(x)/len(x)**.5:.1%}"
for k,r in rows.items():
    g=sorted(r); t=[r[i][seat[i]] for i in g]; b=[base[i][seat[i]] for i in g]
    d=[x-y for x,y in zip(t,b)]
    keep=[sum(r[i][q]*base[i][q] for q in range(3)) for i in g]
    last=[r[i][min(range(3),key=lambda q:score[i][q])] for i in g]
    fav=[max(r[i][:3]) for i in g]
    sure=sum(x>.95 for x in fav)/len(fav)
    cas=[r[i][3+seat[i]] for i in g]
    pur=[r[i][8+seat[i]] for i in g]
    print(f"{k:12s} n={len(g)} strategist {ms(t)} base {st.mean(b):.1%} change {ms(d)} | casual {st.mean(cas):.1%} | normal winner wins {st.mean(keep):.0%} lowest wins {st.mean(last):.0%} favourite {st.mean(fav):.0%} foregone(>95%) {sure:.0%} | uncontested {st.mean(r[i][6] for i in g):.0%} purity: uncontested {st.mean(r[i][7] for i in g):.0%}, strategist wins {st.mean(pur):.0%}")
