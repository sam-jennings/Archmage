"""Few large or many small spells, at similar numbers of cards in the Spellbook."""
import sys, statistics as st
from collections import defaultdict
sys.path.insert(0,'/tmp/w'); from var import load
import glob
for f in sys.argv[1:]:
    G=load(f); R=[x for g in G for x in g if x['n']]; N=len(R)
    # within-stratum (cards used) comparison: fewer v more spells than that stratum's median
    S=defaultdict(list)
    for x in R: S[x['in']].append(x)
    def strat(key):
        d=[];w=[];a=[];b=[]
        for c,xs in S.items():
            m=st.mean(key(x) for x in xs); lo=[x for x in xs if key(x)<m-.0]; hi=[x for x in xs if key(x)>m]
            if len(lo)<15 or len(hi)<15: continue
            k=len(xs); w.append(k); a.append((st.mean(x['score'] for x in lo),st.mean(x['win'] for x in lo))); b.append((st.mean(x['score'] for x in hi),st.mean(x['win'] for x in hi)))
        t=sum(w); q=lambda v,i: sum(z[i]*k for z,k in zip(v,w))/t
        return f"score {q(a,0):.1f} v {q(b,0):.1f}, wins {q(a,1):.0%} v {q(b,1):.0%}"
    print(f[2:-4],"| fewer v more spells:",strat(lambda x:x['n']),"| fewer v more kinds:",strat(lambda x:x['ty']))
    for n in range(1,7):
        xs=[x for x in R if x['n']==n]
        if len(xs)>60: print(f"   {n} spells: {len(xs)/N:4.0%} of books, cards {st.mean(x['in'] for x in xs):.1f}, score {st.mean(x['score'] for x in xs):.1f}, wins {st.mean(x['win'] for x in xs):.0%}, biggest {st.mean(max(s[1] for s in x['sp']) for x in xs):.1f}")
