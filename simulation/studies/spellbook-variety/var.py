#!/usr/bin/env python3
"""Variety of final Spellbooks. Usage: var.py file...   (lines from BOOKS=1 ./sim)"""
import sys, statistics as st
from collections import Counter
def load(f):
    G=[]
    for l in open(f):
        r=[]
        for c in l.rstrip("\n").split("\t")[1:]:
            a=c.split("|"); sp=[(s[0],int(s[1:s.index(":")]),s[-1]) for s in a[3].split(",") if s]
            r.append(dict(score=int(a[0]),cards=int(a[1]),turns=int(a[2]),sp=sp))
        m=max(x['score'] for x in r); k=sum(x['score']==m for x in r)
        for x in r: x['win']=(x['score']==m)/k; x['n']=len(x['sp']); x['ty']=len({s[0] for s in x['sp']}); x['in']=sum(s[1] for s in x['sp']); x['dom']=len({s[2] if s[0] in 'PC' else s[0] for s in x['sp']}|({'T'} if any(s[0]=='P' for s in x['sp']) else set())); x['np']=len(r)
        G.append(r)
    return G
if __name__=="__main__":
    print(f"{'':12s} spells  cards used/owned | 0-1   2    3    4    5+ | types 1    2    3    4 | avg types | each kind held P C T E | all-same-kind-set in game")
    for f in sys.argv[1:]:
        R=[x for g in load(f) for x in g]; N=len(R); h=Counter(min(5,max(1,x['n'])) for x in R); t=Counter(x['ty'] for x in R)
        print(f"{f[2:-4]:12s} {st.mean(x['n'] for x in R):.2f}  {st.mean(x['in'] for x in R):4.1f}/{st.mean(x['cards'] for x in R):4.1f} | "+" ".join(f"{h[i]/N:4.0%}" for i in range(1,6))+" |     "+" ".join(f"{t[i]/N:4.0%}" for i in range(1,5))+f" | {st.mean(x['ty'] for x in R):.2f} | "+" ".join(f"{sum(any(s[0]==k for s in x['sp']) for x in R)/N:4.0%}" for k in "PCTE")+f" | score {st.mean(x['score'] for x in R):.0f} turns {st.mean(x['turns'] for x in R):.1f}")
