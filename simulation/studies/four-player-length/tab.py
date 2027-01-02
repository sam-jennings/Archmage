import sys,statistics as st
from rep import load
def row(f,lab):
    G=load(open(f)); n=len(G[0]); N=len(G); m=lambda k,i=None: st.mean(r[k] for g in G for r in g if i is None or r['seat']==i)
    for g in G:
        lo=min(r['score'] for r in g); c=sum(r['score']==lo for r in g)
        for r in g: r['bot']=(r['score']==lo)/c
    w=[m('win',i)*100 for i in range(n)]; L=n-1
    mar=st.mean((lambda s:s[-1]-s[-2])(sorted(r['score'] for r in g)) for g in G)
    lead=st.mean(sum(r['win'] for r in g if r['atdry']==max(q['atdry'] for q in g))/sum(r['atdry']==max(q['atdry'] for q in g) for r in g) for g in G)*100
    diff=[g[0]['win']-g[L]['win'] for g in G]; se=st.stdev(diff)/N**.5*100
    print(f"{lab:26s} {N:6d} wins {'/'.join(f'{x:.0f}' for x in w):12s} gap {w[0]-w[L]:4.0f}±{se:.0f} last-seat-bottom {m('bot',L)*100:3.0f}% before {m('turns'):.1f} (last seat {m('turns',L):.1f}) drought {m('dry'):.1f} total {m('turns')+m('dry'):.1f} (1st {m('turns',0)+m('dry',0):.1f} last {m('turns',L)+m('dry',L):.1f}) score {m('score'):.1f} margin {mar:.1f} rebuilds {m('broke'):.2f} casts {m('casts'):.1f} leadwins {lead:.0f}%",flush=True)
if __name__=='__main__':
    for a in sys.argv[1:]: row(a,a.split('/')[-1][:-4])
