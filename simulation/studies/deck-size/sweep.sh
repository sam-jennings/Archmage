# sweep.sh PLAYERS GAMES RULE...   (skips finished files)
n=$1; N=$2; shift 2; for r in $*; do f=q/$n-$r.txt; [ -s $f ] || { ./sim $n $N 7 $r ${WHO:-eng} 2>/dev/null > $f.tmp && mv $f.tmp $f; }; done
