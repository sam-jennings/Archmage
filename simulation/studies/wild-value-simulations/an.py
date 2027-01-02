import sys,math,statistics as st
from collections import defaultdict
def go(f,names):
    G=defaultdict(dict);B=[]
    for l in open(f):
        v=l.split()
        if len(v)!=14: continue
        t,me,arm,ph,turn,had,aw,sc=int(v[0]),int(v[1]),v[2],*map(int,v[3:8]);win=float(v[8]);k=list(map(int,v[9:]))
        if arm=='B': B.append((sc,win,turn))
        else: G[t,ph,turn][arm]=(sc,win,k,had,aw)
    print(f, 'games',len(B),'base score %.1f'%st.mean(b[0] for b in B))
    def d(rows,a,b,i): x=[r[a][i]-r[b][i] for r in rows]; return (st.mean(x),st.stdev(x)/len(x)**.5) if len(x)>1 else (0,0)
    R=defaultdict(list)
    for (t,ph,turn),r in G.items(): 
        R[ph,turn].append(r); R[ph,'all'].append(r)
        if ph==2: R[ph,'left%d'%r['N'][4]].append(r)
    for key in sorted(R,key=str):
        rows=R[key]
        if len(rows)<40: continue
        s=d(rows,'W','N',0);w=d(rows,'W','N',1);o=f"{['dealt','turn','drought'][key[0]]:8}{key[1]!s:4} n={len(rows):6} W-N pts {s[0]:+.2f}±{s[1]:.2f} win {100*w[0]:+.1f}±{100*w[1]:.1f} (N {st.mean(r['N'][0] for r in rows):.1f}, {100*st.mean(r['N'][1] for r in rows):.0f}%)"
        if 'F' in rows[0]:
            q=[r for r in rows if not r['F'][4]]; s=d(q,'W','F',0);w=d(q,'W','F',1);o+=f" | W-F {s[0]:+.2f}±{s[1]:.2f} win {100*w[0]:+.1f}±{100*w[1]:.1f}"
        for h in (0,1,2):
            q=[r for r in rows if r['W'][3]==h]
            if len(q)>40: s=d(q,'W','N',0); o+=f" | had{h} {s[0]:+.2f}±{s[1]:.2f}"
        q=[r for r in rows if r['W'][3]==0]; tot=[sum(r['W'][2][i] for r in q) for i in range(5)]; z=sum(tot) or 1
        o+=" | ends C%d T%d P%d E%d hand%d%%"%tuple(round(100*x/z) for x in tot); print(o)
for f in sys.argv[1:]: go(f,0)
