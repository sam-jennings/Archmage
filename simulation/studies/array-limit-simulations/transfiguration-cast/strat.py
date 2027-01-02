import sys; from gate_sim import *
n=int(sys.argv[1]); T=int(sys.argv[2])
with ProcessPoolExecutor(4) as ex:
    for r in sys.argv[3].split(","):
        print("RULE",r,n,"players")
        for x in ("ban=T","ban=TP","ban=P","ban=E","ban=C","open=E/until=20"):
            gs=e.lineup(ex,["eng/acc=0.5/"+x]+["eng/acc=0.5"]*(n-1),T,4242,None,RULES[r]); print(e.line(x,gs),"locked %.0f%%"%(100*sum(S(gs,"locked",[0]))/sum(S(gs,"pre",[0]))),flush=True)
