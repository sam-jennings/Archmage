"""Array limit: Collection may take from the Array only with a T or PT in the Spellbook. See README.md."""
import statistics as st, sys
from concurrent.futures import ProcessPoolExecutor
import engine_sim as e
X = lambda a, b, **k: dict(x3=a, x4=b, **k)
RULES = {"1-1:1-2 at 6": X((1,1),(1,2),step=6), "2-2:1-2": X((2,2),(1,2)), "2-2:2-3": X((2,2),(2,3)), "1-1:1-2": X((1,1),(1,2)), "1-1:2-2": X((1,1),(2,2)), "2-2:3-3": X((2,2),(3,3)),
         "2-1:2-2": X((2,1),(2,2)), "2-1:2-3": X((2,1),(2,3)), "1-1:2-3": X((1,1),(2,3)),
         "2-2:2-3+pt": X((2,2),(2,3),pt=1), "2-2:1-2+pt": X((2,2),(1,2),pt=1), "1-1:1-2+pt": X((1,1),(1,2),pt=1), "2-1:2-3+pt": X((2,1),(2,3),pt=1), "1-1:2-3+pt": X((1,1),(2,3),pt=1), "free": dict(free=1), "free4": dict(free=2), "gate+free": dict(gate="TP", free=1), "now": {}, "gate": dict(gate="TP"), "gateT": dict(gate="T"), "price": dict(gate="TP", price=1),
         "cheap": dict(cheap=1), "gate+cheap": dict(gate="TP", cheap=1), "gateT+cheap": dict(gate="T", cheap=1)}
def S(gs, k, seats=None):
    return [g[i][11].get(k, 0) for g in gs for i in (seats if seats is not None else range(len(g)))]
def mean(x): x=list(x); return st.mean(x) if x else float("nan")
def table(name, gs):
    """Everyone the same player: describe the game."""
    n = len(gs[0]); N = n*len(gs)
    pre = sum(S(gs,"pre"))
    print(f"\n[{name}] {n} players, {len(gs)} games")
    sc=[r[0] for g in gs for r in g]; so=[sorted((r[0] for r in g),reverse=True) for g in gs]
    print(f"  score {mean(sc):.1f}; places "+" / ".join(f"{mean(x[j] for x in so):.1f}" for j in range(n))+f"; rounds pre {mean(g[0][6] for g in gs):.2f}; casts {mean(r[2] for g in gs for r in g):.2f}; cards {mean(r[1] for g in gs for r in g):.1f}")
    print(f"  Collection: Array {sum(S(gs,'array'))/pre:.0%}; wanted Array {sum(S(gs,'wanted'))/pre:.0%}; locked turns {sum(S(gs,'locked'))/pre:.0%} ({sum(S(gs,'locked'))/N:.2f} per player); edge/turn {sum(S(gs,'edge'))/pre:.2f}; paid {sum(S(gs,'paid'))/N:.2f}")
    print(f"  Arcane Reserve: Released Reserve starts at {mean(g[0][11]['rr'] for g in gs):.1f} cards; discarded by T {sum(S(gs,'tossedT'))/len(gs):.2f}, by PT {sum(S(gs,'tossedP'))/len(gs):.2f} per game")
    for k in "TPEC":
        f=S(gs,"first"+k); 
        print(f"  {k}: learned before Drought {mean(x>0 for x in f):.0%} (by turn 2 {mean(0<x<=2 for x in f):.0%}, mean turn {mean(x for x in f if x):.1f}); casts/player {mean(S(gs,'cast'+k)) if k!='E' else 0:.2f}, ever cast {mean(x>0 for x in S(gs,'cast'+k)):.0%}; in book at Drought {mean(any(s[0]==k for s in r[7]) for g in gs for r in g):.0%}, at end {mean(any(s[0]==k for s in r[8]) for g in gs for r in g):.0%}; points {sum(e.ss.pts(*s) for g in gs for r in g for s in r[8] if s[0]==k)/sum(sc):.0%}")
    f=[(min(x for x in (r[11].get('firstT',0),r[11].get('firstP',0)) if x) if r[11].get('firstT',0) or r[11].get('firstP',0) else 99) for g in gs for r in g]
    print("  has had a T or PT by end of own turn: "+", ".join(f"{t}: {mean(x<=t for x in f):.0%}" for t in range(1,8)))
    w=[e.ss.share_of_win([r[0] for r in g],i) for g in gs for i in range(n)]
    print("  win rate by turn the first T/PT is learned: "+", ".join(f"{l}: {mean(a for a,b in zip(w,f) if lo<=b<=hi):.0%} (n {sum(lo<=b<=hi for b in f)})" for l,lo,hi in (("1",1,1),("2",2,2),("3-4",3,4),("later/never",5,99))))
    seat={}
    for g in gs:
        for i,r in enumerate(g): seat.setdefault(r[11]['seat'],[]).append(e.ss.share_of_win([q[0] for q in g],i))
    print("  win rate by turn order: "+" / ".join(f"{mean(seat[i]):.1%}" for i in sorted(seat))+f" (s.e. {st.stdev(seat[0])/len(seat[0])**.5:.1%})", flush=True)
