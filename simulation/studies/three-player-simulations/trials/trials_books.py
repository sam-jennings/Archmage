#!/usr/bin/env python3
"""Export complete three-player Spellbooks (types, sizes, energies) for trials_solver.cpp.

One line per game: strategy, strategist's seat, then per seat "normal score|spells", a spell being
type letter + size + energy (0-3, or - for Enchantments and Transfigurations).
Same players and deals as strategy_sim.py: one strategist against two all-round players,
seat rotating, everyone planning the Drought.

Usage: python3 trials_books.py "runs E-" 1000 > books.txt
"""
import sys
from concurrent.futures import ProcessPoolExecutor
import strategy_sim as ss
import drought_plan_sim as dp

def one(a):
    name, seed, t = a
    styles = ["mixed"] * 3
    styles[t % 3] = name
    for s in styles:
        ss.add_style(s)
    g, draws = ss.setup(styles, seed, t)
    out = []
    for i in range(3):
        book, _ = ss.planned(g, draws, i)
        sp = []
        for s in book:
            es = {c[0] for c in dp.nat(s[2])}
            assert s[0] not in "PC" or len(es) == 1
            sp.append(f"{s[0]}{len(s[2])}:{es.pop() if s[0] in 'PC' else '-'}")
        out.append(f"{ss.val(ss.shape(book))}|{','.join(sp)}")
    return f"{name}\t{t % 3}\t" + "\t".join(out)

if __name__ == "__main__":
    name, n = sys.argv[1], int(sys.argv[2])
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 20261401
    with ProcessPoolExecutor(4) as ex:
        for l in ex.map(one, [(name, seed, t) for t in range(n)], chunksize=10):
            print(l)
