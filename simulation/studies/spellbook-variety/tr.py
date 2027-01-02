"""Trials results by number of spells. tr.py name..."""
import sys, statistics as st
from collections import defaultdict
sys.path.insert(0,'/tmp/w'); from var import load
for nm in sys.argv[1:]:
    G=load(f'/tmp/w/b/{nm}.txt'); D=defaultdict(list)
    for l in open(f'/tmp/w/t/{nm}.tsv'):
        g,k,p,w,q,pl,en=l.split('\t'); g=int(g);p=int(p); D[k].append((g,p,float(w),float(q),float(pl),float(en)))
    n=len(G[0]); print(f"== {nm}: even share {1/n:.0%}")
    for k,r in D.items():
        by=defaultdict(list)
        for x in r: by[x[0]].append(x[2])
        N=len(by); fav=[max(v) for v in by.values()]
        best=st.mean(sum(x*G[g][p]['win'] for p,x in enumerate(v)) for g,v in by.items())
        # fewer v more spells and kinds at the same cards, all from Trials games
        R=[(G[g][p],w,q,pl,en) for g,p,w,q,pl,en in r if G[g][p]['n']]
        S=defaultdict(list)
        for x in R: S[x[0]['in']//2].append(x)
        def strat(key):
            a=b=c=d=t=0
            for xs in S.values():
                m=st.mean(key(x[0]) for x in xs); lo=[x for x in xs if key(x[0])<=m]; hi=[x for x in xs if key(x[0])>m]
                if len(lo)<8 or len(hi)<8: continue
                z=len(xs); t+=z; a+=z*st.mean(x[1] for x in lo); b+=z*st.mean(x[1] for x in hi); c+=z*st.mean(x[0]['win'] for x in lo); d+=z*st.mean(x[0]['win'] for x in hi)
            return f"Trials {a/t:.0%} v {b/t:.0%}, normal {c/t:.0%} v {d/t:.0%}"
        print(f" {k:10s} favourite {st.mean(fav):.0%}, near-certain {st.mean(x>.95 for x in fav):.0%}, normal winner wins {best:.0%} | fewer v more spells: {strat(lambda x:x['n'])} | kinds: {strat(lambda x:x['ty'])}")
        for lab,key in (('spells',lambda x:min(5,max(1,x['n']))),('kinds',lambda x:x['ty'])):
            out=[]
            for s in range(1,6):
                xs=[x for x in R if key(x[0])==s]
                if len(xs)>=25: out.append(f"{s}: n{len(xs)} win {st.mean(x[1] for x in xs):.0%} (normal {st.mean(x[0]['win'] for x in xs):.0%}) no-chance {st.mean(x[1]<.02 for x in xs):.0%} choice +{st.mean(x[1]-x[2] for x in xs):.0%} plans {st.mean(x[3] for x in xs):.1f} entered {st.mean(x[4] for x in xs):.1f}")
            print("    by",lab,"| "+" | ".join(out))
