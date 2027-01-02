# t.sh PLAYERS GAMES SEED RULES LINEUP
./sim $1 $2 $3 $4 $5 2>/dev/null > /tmp/o.$$; python3 rep.py "$5" < /tmp/o.$$ | sed -E 's/score ([0-9.]+ .*seats.*); studied/all \1; studied/; s/; margin.*at Drought/; at Drought/'; rm /tmp/o.$$
