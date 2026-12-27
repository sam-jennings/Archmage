import sys,glob,collections as C,statistics as S
f=sys.argv[1:] or glob.glob('r?.tsv');D=C.defaultdict(list)
for q in f:
  for l in open(q):
    p=l.rstrip().split('\t');D[p[0]].append(p)
T=['Pur','Har','TM','EM','Foc','Uni','Arc']
def m(x):return sum(x)/len(x)
print('pkg n decided |V| fav% tie RPmar plans uncon cheap | favourite=std winner, V vs std-sign, morepower wins')
for k,r in D.items():
  v=[float(x[10]) for x in r];st=[int(x[5])-int(x[6]) for x in r];tp=[int(x[7])-int(x[8]) for x in r]
  s=m([(a if b>0 else -a) for a,b in zip(v,st) if b]);
  print(f"{k:14}{len(r):4} det{m([int(x[12]) for x in r]):.2f} nearlock(>95%){m([abs(a)>.9 for a in v]):.2f} |V|{m([abs(a) for a in v]):.2f} tie{m([float(x[11]) for x in r]):.3f} plans{S.median([float(x[14]) for x in r]):.0f} unc{m([float(x[15]) for x in r]):.2f} cheap{m([float(x[16]) for x in r]):.3f} stdwinner_wins{(1+s)/2:.2f} power_wins{(1+m([(a if b>0 else -a) for a,b in zip(v,tp) if b]))/2:.2f}", ' '.join(T[i]+'%.2f/%.2f'%(m([float(x[j].split(':')[1]) for x in r]),m([float(x[j].split(':')[2]) for x in r])) for j in range(17,len(r[0])) for i in [int(r[0][j].split(':')[0])]))
print('REAL pairs (same session): V to first player, 3 energy draws')
for k,r in D.items():
  print(f"{k:14}",' '.join(f"{x[1]}/{x[2]}:{(1+float(x[10]))/2:.2f}" for x in sorted(r,key=lambda x:(x[1],x[3])) if x[4]=='1'))
