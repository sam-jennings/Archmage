"""One line per file: python3 d.py q/*.txt"""
import sys,statistics as st
from collections import defaultdict
K="t seat who score turns dry casts slots cC cT cP atdry cap en cards pC pT pP pE lp nsp capend rr opened arr locked firstT broke used big kinds".split()
def row(f):
    g=defaultdict(list)
    for l in open(f):
        v=l.split()
        if len(v)==len(K): r=dict(zip(K,map(int,v))); g[r['t']].append(r)
    G=list(g.values()); n=len(G[0]); N=len(G)
    for rs in G:
        top=max(r['score'] for r in rs); c=sum(r['score']==top for r in rs)
        for r in rs: r['win']=(r['score']==top)/c
    R=[r for x in G for r in x]; m=lambda k,s=None: st.mean(r[k] for r in R if s is None or r['seat']==s)
    w=[100*m('win',i) for i in range(n)]; d=[[r['win'] for r in sorted(x,key=lambda r:r['seat'])] for x in G]; se=100*st.stdev(a[0]-a[-1] for a in d)/N**.5
    print(f"{f.split('/')[-1][:-4]:34s} N{N:5d} before {m('turns'):4.1f} last {m('turns',n-1):4.1f} dry {m('dry'):3.1f} total {m('turns')+m('dry'):4.1f} | {'/'.join(f'{x:.0f}' for x in w):17s} gap {w[0]-w[-1]:3.0f}±{se:.0f} | cards {m('cards'):4.1f} used {m('used'):4.1f} spells {m('nsp'):.2f} ≤2 {100*st.mean(r['nsp']<=2 for r in R):3.0f}% kinds {m('kinds'):.2f} | score {m('score'):5.1f} sd {st.pstdev([r['score'] for r in R]):4.1f} | pts P{100*sum(r['pP'] for r in R)/max(1,sum(r['score'] for r in R)):.0f} T{100*sum(r['pT'] for r in R)/sum(r['score'] for r in R):.0f} E{100*sum(r['pE'] for r in R)/sum(r['score'] for r in R):.0f} C{100*sum(r['pC'] for r in R)/sum(r['score'] for r in R):.0f} | 16+ {100*st.mean(r['big']>15 for r in R):.1f}% casts {m('casts'):.1f} rebuilt {m('broke'):.2f}")
for f in sys.argv[1:]: row(f)
