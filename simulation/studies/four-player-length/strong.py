import tab,rep,glob,sys
def load(f):  # older files have one column fewer
    import tempfile; L=[l.split() for l in f]; k=len(rep.K); return rep_load([' '.join(x+['0']*(k-len(x))) for x in L])
rep_load=rep.load; tab.load=load
for f in sys.argv[1:]: tab.row(f,f.split('/')[-1][:-4])
