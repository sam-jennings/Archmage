n=$1; N=$2; shift 2; mkdir -p q; for r in $*; do ./sim $n $N 7 $r eng 2>/dev/null > q/$n-$r.txt; done; python3 tab.py $(for r in $*; do echo q/$n-$r.txt; done)
