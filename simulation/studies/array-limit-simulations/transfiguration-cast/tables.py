import sys; from gate_sim import *
n=int(sys.argv[1]); T=int(sys.argv[2])
with ProcessPoolExecutor(4) as ex:
    for r in sys.argv[3].split(","):
        table(r, e.lineup(ex,["eng/acc=0.5"]*n,T,2027,None,RULES[r]))
