#!/usr/bin/env python3
"""Openness, respect for the normal score, and which Spellbooks each package favours.
Usage: python3 trials_open.py books.txt out*.tsv"""
import sys, statistics as st
from collections import defaultdict
B=[l.rstrip("\n").split("\t") for l in open(sys.argv[1])]
sc=[[int(c.split("|")[0]) for c in b[2:]] for b in B]
bk=[[[(s[0],int(s[1:s.index(":")]),s[-1]) for s in c.split("|")[1].split(",") if s] for c in b[2:]] for b in B]
base=[[1/s.count(max(s)) if x==max(s) else 0 for x in s] for s in sc]
R=defaultdict(dict)
for f in sys.argv[2:]:
    for l in open(f):
        a=l.split("\t")
        if len(a)==13: R[a[1]][int(a[0])]=[float(x) for x in a[2:]]
def ci(x): return 1.96*st.stdev(x)/len(x)**.5
def M(k):
    r=R[k]; g=sorted(r)
    return g,{"fav":[max(r[i][:3]) for i in g],"sure":[max(r[i][:3])>.95 for i in g],
      "best":[sum(r[i][q]*base[i][q] for q in range(3)) for i in g],
      "last":[sum(r[i][q] for q in range(3) if sc[i][q]==min(sc[i]))/sc[i].count(min(sc[i])) for i in g],
      "casualbest":[sum(r[i][3+q]*base[i][q] for q in range(3)) for i in g],
      "corr":[1 if sc[i][max(range(3),key=lambda q:r[i][q])]==max(sc[i]) else 0 for i in g],
      "unc":[r[i][6] for i in g],"punc":[r[i][7] for i in g]}
A={k:M(k) for k in R}
for k,(g,m) in A.items(): print(f"{k:12s} n={len(g)} "+" ".join(f"{a} {st.mean(v):.1%}±{ci(v):.1%}" for a,v in m.items()))
print("paired differences")
for a,b in [("current-8","C1-8"),("current-8","Undivided-8"),("C1-8","Undivided-8"),("Undivided-8","Undivided-6"),("Undivided-6","Undivided-4"),("C1-8","C1-6"),("current-8","current-6")]:
    if a in A and b in A: print(f"  {a} -> {b}: "+" ".join(f"{q} {100*st.mean(d):+.1f}±{100*ci(d):.1f}" for q in ("fav","sure","best","last") for d in [[y-x for x,y in zip(A[a][1][q],A[b][1][q])]]))
def feats(b):
    one=defaultdict(int)
    for t,n,e in b:
        if t in "PC": one[e]+=2*n-3
    L=lambda T:max([n for t,n,e in b if t in T],default=0)
    yield "longest PT 6+" if L("P")>=6 else "longest PT 0-5"
    if L("C")>=7: yield "Conjuration 7+"
    if L("T")>=7: yield "Transfiguration 7+"
    n=sum(t=="P" for t,_,_ in b)
    yield f"PTs {min(n,3)}{'+' if n>2 else ''}"
    yield "Ench "+str(min(2,sum(t=="E" for t,_,_ in b)))
    yield "spells "+("0-3" if len(b)<4 else "4" if len(b)==4 else "5+")
F=defaultdict(list)
for i in sorted(R["current-8"]):
    for q in range(3):
        for f in feats(bk[i][q]): F[f].append((i,q))
print("feature: seats, normal win rate, then Trials win rate by package")
print(" "*22+" ".join(f"{k:>12s}" for k in R))
for f,s in sorted(F.items()): print(f"{f:18s}{len(s):5d} {st.mean(base[i][q] for i,q in s):4.0%} "+" ".join(f"{st.mean(R[k][i][q] for i,q in s):12.0%}" for k in R))
