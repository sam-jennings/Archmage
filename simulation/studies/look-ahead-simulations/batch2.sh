i=0; for p in obj=1 obj=1/know=1 hz=1 lb=1; do f=out/b2_3_${p//\//_}.txt; [ -s $f ] || { ./sim3 3 500 21 now eng/la=4/$p,eng/la=4 > $f.tmp 2>/dev/null && mv $f.tmp $f; }; done
for p in obj=1 hz=1; do f=out/b2_2_${p//\//_}.txt; [ -s $f ] || { ./sim3 2 120 21 now eng/la=4/$p,eng/la=4 > $f.tmp 2>/dev/null && mv $f.tmp $f; }; done
