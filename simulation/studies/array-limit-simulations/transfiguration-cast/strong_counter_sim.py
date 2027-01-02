"""Blocking and copying again with the strong player: the studied seat never learns Enchantments or
Transfigurations before the Drought ("eng/ban=ET"); order = studied, next player, last player."""
import statistics as st
from concurrent.futures import ProcessPoolExecutor
import engine_sim as e
TOP = "eng/ban=ET"
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as ex:
        for name, o, b in (("nothing special", ["eng", "eng"], None), ("next blocks", ["eng", "eng"], {1: 1.0}), ("last blocks", ["eng", "eng"], {2: 1.0}),
                           ("both block", ["eng", "eng"], {1: 1.0, 2: 1.0}), ("last copies", ["eng", TOP], None), ("both copy", [TOP, TOP], None)):
            gs = e.lineup(ex, [TOP] + o, 900, 4343, b)
            w = [e.wins(gs, i) for i in range(3)]
            print(f"{name:16s} win {' / '.join(f'{st.mean(x):.1%}' for x in w)} (s.e. {st.stdev(w[0])/30:.1%}); score {' / '.join(f'{st.mean(g[i][0] for g in gs):.1f}' for i in range(3))}", flush=True)
