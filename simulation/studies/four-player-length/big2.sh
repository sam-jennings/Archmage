X=eng/la=4/obj=1/know=1
go(){ f=strong/$1-$4.txt; [ -s $f ] || { ./sim $1 $2 $3 $4 $X > $f.tmp 2>/dev/null && mv $f.tmp $f; }; }
B=hand5+nowild
for r in $B $B+whole $B+rotate; do go 4 500 41 $r; done
for r in $B $B+whole; do go 3 300 41 $r; go 6 200 41 $r; done
