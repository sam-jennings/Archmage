L=eng/la=4
for r in now fair+rotate swap fair+rotate+swap fair; do
 for x in "3 400" "4 600" "2 60"; do set -- $x; f=out/b1_$1_$r.txt; [ -s $f ] || { ./sim1 $1 $2 11 $r $L > $f.tmp 2>/dev/null && mv $f.tmp $f; }; done; done
