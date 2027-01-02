X=eng/la=4/obj=1/know=1
go(){ f=out/b3_$1_$4_$6.txt; [ -s $f ] || { ./sim5 $1 $2 $3 $4 $5 > $f.tmp 2>/dev/null && mv $f.tmp $f; }; }   # players games seed rules lineup label
for r in now fair+rotate swap; do go 3 400 41 $r $X all; go 4 500 41 $r $X all; go 2 100 41 $r $X all; done
go 3 400 41 fair $X all; go 2 100 41 fair $X all; go 4 500 41 fair $X all
for r in now fair; do go 5 400 41 $r $X all; go 6 400 41 $r $X all; done
for p in ban=E ban=T ban=C ban=P open=E/until=3 open=n/until=3 eb=5/ep=2; do go 3 400 42 now $X/$p,$X ${p//\//_}; done
for p in open=E/until=3 open=n/until=3; do go 2 100 42 now $X/$p,$X ${p//\//_}; done
go 3 400 41 late $X all; go 2 100 41 late $X all; go 4 500 41 late $X all
go 3 400 42 swap $X/ban=T,$X ban=T; go 3 400 41 gate $X all; go 3 400 41 full $X all; go 3 400 41 fair+rotate+swap $X all; go 2 100 41 fair+rotate+swap $X all
