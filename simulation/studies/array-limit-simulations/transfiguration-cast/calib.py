import sys; from gate_sim import *
n=int(sys.argv[1]); T=int(sys.argv[2]); field=sys.argv[3]; rule=RULES[sys.argv[4]]; 
with ProcessPoolExecutor(4) as ex:
    for name in sys.argv[5].split(","):
        print(e.line(name, e.lineup(ex,[name]+[field]*(n-1),T,555,None,rule)),flush=True)
