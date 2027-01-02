n=$1; N=$2; shift 2; mkdir -p t; for r in $*; do [ -s t/$n-$r.txt ] || ./sim $n $N 21 $r eng 2>/dev/null > t/$n-$r.txt; done; python3 tab.py $(for r in $*; do echo t/$n-$r.txt; done)
