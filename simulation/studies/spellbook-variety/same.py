import sys; sys.path.insert(0,'/tmp/w'); from var import load; from itertools import combinations as C
for f in sys.argv[1:]:
    a=b=n=w2=w2w=0
    for g in load(f):
        for x,y in C(g,2):
            n+=1; a+={s[0] for s in x['sp']}=={s[0] for s in y['sp']}
        for x in g: w2+=x['n']<=2; w2w+=x['win']*(x['n']<=2)
    N=len(load(f)); print(f, f"two players with the same set of kinds {a/n:.0%}; books of 0-2 spells {w2/N/len(g):.0%}, they take {w2w/N:.0%} of wins")
