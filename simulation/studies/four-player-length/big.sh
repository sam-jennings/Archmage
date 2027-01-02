X=eng/la=4/obj=1/know=1; mkdir -p strong
go(){ f=strong/$1-$4.txt; [ -s $f ] || { ./sim $1 $2 $3 $4 $X > $f.tmp 2>/dev/null && mv $f.tmp $f; }; }
for r in fair+hand5+nowild+dp1 fair+hand5+nowild fair+nowild fair+nowild+dp1; do go 4 500 41 $r; done
go 3 300 41 fair+hand5+nowild+dp1; go 2 80 41 fair+hand5+nowild+dp1
go 4 500 41 hand5
