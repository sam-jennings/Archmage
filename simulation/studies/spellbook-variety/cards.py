"""Cards in the final Spellbook against score, wins and spells; Trials too. Usage: cards.py NAME:TRIALSNAME ..."""
import sys, statistics as st
sys.path.insert(0,'/tmp/w'); from var import load
import numpy as np
def ols(y,*xs):
    X=np.column_stack([np.ones(len(y)),*xs]).astype(float); b,*_=np.linalg.lstsq(X,np.array(y,float),rcond=None); return b[1:]
c=lambda a,b: np.corrcoef(a,b)[0,1]
for a in sys.argv[1:]:
    nm,tn=a.split(':'); G=load(f'b/{nm}.txt'); n=len(G[0]); R=[x for g in G for x in g]
    for x in R: x['big']=max([s[1] for s in x['sp']],default=0); x['left']=x['cards']-x['in']
    I=[x['in'] for x in R]; S=[x['score'] for x in R]; K=[x['n'] for x in R]; B=[x['big'] for x in R]
    rel=[x['in']-st.mean(y['in'] for y in g) for g in G for x in g]; W=[x['win'] for x in R]
    print(f"== {nm} n={len(R)}: cards {st.mean(I):.1f} (sd {st.pstdev(I):.1f}), left in hand {st.mean(x['left'] for x in R):.1f} | corr cards-score {c(I,S):.2f}, cards-spells {c(I,K):.2f}, spells-score {c(K,S):.2f}, biggest-score {c(B,S):.2f}")
    print(f"   one more card: score {ols(S,I)[0]:+.2f}, spells {ols(K,I)[0]:+.2f} | same spells: one more card {ols(S,I,K)[0]:+.2f}, one more spell at same cards {ols(S,I,K)[1]:+.2f} | R2 cards {c(I,S)**2:.2f}, cards+spells {1-np.var(np.array(S)-np.column_stack([np.ones(len(S)),I,K])@np.linalg.lstsq(np.column_stack([np.ones(len(S)),I,K]),np.array(S,float),rcond=None)[0])/np.var(S):.2f}")
    most=[sum(x['win'] for x in g if x['in']==max(y['in'] for y in g))/sum(x['in']==max(y['in'] for y in g) for x in g) for g in G]; least=[sum(x['win'] for x in g if x['in']==min(y['in'] for y in g))/sum(x['in']==min(y['in'] for y in g) for x in g) for g in G]
    bigw=[sum(x['win'] for x in g if x['big']==max(y['big'] for y in g))/sum(x['big']==max(y['big'] for y in g) for x in g) for g in G]
    print(f"   most cards at table wins {st.mean(most):.0%}, fewest {st.mean(least):.0%}, biggest spell {st.mean(bigw):.0%} (even {1/n:.0%})")
    T={}
    for l in open(f't/{tn}.tsv'):
        g,k,p,w,*_=l.split('\t'); T.setdefault(k,{})[int(g),int(p)]=float(w)
    for k,d in T.items():
        gs=sorted({g for g,_ in d}); mo=[];le=[];bi=[];no=[]
        for g in gs:
            xs=G[g]; f=lambda key,fn:(lambda m:st.mean(d[g,p] for p,x in enumerate(xs) if x[key]==m))(fn(x[key] for x in xs))
            mo.append(f('in',max));le.append(f('in',min));bi.append(f('big',max))
        kk=list(d); X=[G[g][p]['in']-st.mean(y['in'] for y in G[g]) for g,p in kk]; Y=[d[q] for q in kk]; N=[G[g][p]['n']-st.mean(y['n'] for y in G[g]) for g,p in kk]
        nx=[G[g][p]['win'] for g,p in kk]
        z=ols(Y,X,N); zn=ols(nx,X,N)
        print(f"   Trials {k:10s} n={len(gs)}: most cards wins {st.mean(mo):.0%}, fewest {st.mean(le):.0%}, biggest spell {st.mean(bi):.0%} | corr relative cards-win {c(X,Y):.2f} (normal {c(X,nx):.2f}) | +1 card {ols(Y,X)[0]:+.1%} (normal {ols(nx,X)[0]:+.1%}); same spells {z[0]:+.1%} (normal {zn[0]:+.1%}), +1 spell same cards {z[1]:+.1%} (normal {zn[1]:+.1%})")
    q=np.quantile(I,[0,.2,.4,.6,.8,1]); 
    for lo,hi in zip(q[:-1],q[1:]):
        xs=[x for x in R if (lo<=x['in']<=hi if lo==q[0] else lo<x['in']<=hi)]
        if len(xs)>40: print(f"   {min(x['in'] for x in xs)}-{max(x['in'] for x in xs)} cards ({len(xs)/len(R):.0%}): score {st.mean(x['score'] for x in xs):.1f}, per card {st.mean(x['score'] for x in xs)/st.mean(x['in'] for x in xs):.2f}, spells {st.mean(x['n'] for x in xs):.2f}, cards per spell {st.mean(x['in'] for x in xs)/max(.01,st.mean(x['n'] for x in xs)):.1f}, wins {st.mean(x['win'] for x in xs):.0%}")
