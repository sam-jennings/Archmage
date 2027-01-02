import sys, simplify_sim as s, turn_order_sim as to
from concurrent.futures import ProcessPoolExecutor
orig = to.Fair.learn
def f(a):
    flag = []
    def learn(self, i, later):
        if not getattr(self, "m", 0) and self.dry_turns == [0]*self.n and not flag: flag.append(1)
        return orig(self, i, later)
    # learn() is called with no Drought turns taken only when the Drought began inside a turn
    to.Fair.learn = learn
    s.one(a); return len(flag)
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as ex:
        for n, N in ((3, 300), (4, 300), (2, 80)):
            for c in ("fair", "fair+swap+late+noreshape"):
                r = list(ex.map(f, [(n, 5, t, c) for t in range(N)], chunksize=5)); print(n, c, sum(r)/N, flush=True)
