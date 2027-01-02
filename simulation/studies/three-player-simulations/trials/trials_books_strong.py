#!/usr/bin/env python3
"""As trials_books.py, but with the stronger players in engine_sim.py. The studied seat rotates.
Usage: python3 trials_books_strong.py eng 1000 [seed] > books.txt"""
import sys
from concurrent.futures import ProcessPoolExecutor
import engine_sim as e
import strategy_sim as ss
import drought_plan_sim as dp

def one(a):
    name, seed, t = a
    styles = ["eng"] * 3
    styles[t % 3] = name
    for s in styles: e.make(s)
    dp.Snap, old = e.EngineTable, dp.Snap
    try: g, draws = ss.setup(styles, seed, t)
    finally: dp.Snap = old
    out = []
    for i in range(3):
        book, _ = ss.planned(g, draws, i)
        sp = []
        for s in book:
            es = {c[0] for c in dp.nat(s[2])}
            assert s[0] not in "PC" or len(es) == 1
            sp.append(f"{s[0]}{len(s[2])}:{es.pop() if s[0] in 'PC' else '-'}")
        out.append(f"{dp.score(book)}|{','.join(sp)}")
    return f"{name}\t{t % 3}\t" + "\t".join(out)

if __name__ == "__main__":
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 20261601
    with ProcessPoolExecutor(4) as ex:
        for l in ex.map(one, [(sys.argv[1], seed, t) for t in range(int(sys.argv[2]))], chunksize=5): print(l, flush=True)
