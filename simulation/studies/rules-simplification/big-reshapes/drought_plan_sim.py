#!/usr/bin/env python3
"""What planning the Drought is worth, 3 players, base game (rulebook v3.3).

Each game is played to the Drought by the simulated players in base_3p_sim.py. From there the same
hands, Spellbooks and Released Reserve are finished twice: once by those players (greedy), once by a
planner. Nobody casts in the Drought and the draws are fixed, so seats cannot affect each other and
the two endings can be compared seat by seat.

The planner, on each Drought turn after drawing, searches sequences of up to DEPTH learning actions
over all its remaining turns (a beam search), and plays this turn's part of the one with the highest
final score. It then plans again after the next draw. It
  - knows how many turns it has left, but not what it will draw, and doesn't estimate it;
  - uses Learn, Empower, Unlearn (whole or part) and Reshape of one spell at a time;
  - follows the counter rules: Enchantment gains arrive next turn, losses count at once.
Not covered: Reshape of two or more spells together, and choosing cards before the Drought with the
Drought in mind. The search keeps only the best WIDTH positions, so it can miss a better plan.

Usage: python3 drought_plan_sim.py --trials 400 --seed 20261228 --jobs 4
"""
import argparse
import copy
import random
import statistics as st
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from itertools import combinations

from base_3p_sim import Table, pct
from solo_rival_sim import E_CAPACITY, WILD, pts, runs_of

DEPTH, WIDTH = 6, 14
OPT = {}
W = (WILD, 0)
# A spell is (kind, key, cards). Sequences: key = lowest rank, cards in rank order.
# Enchantment: key = rank. Conjuration: key = energy.


def nat(cs):
    return [c for c in cs if c != W]


def seq(lo, cards):
    return ("P" if len({c[0] for c in nat(cards)}) == 1 else "T", lo, tuple(cards))


def conj(cards):
    """A same-energy set; a gapless one is a Perfect Transmutation by rule."""
    n, w = sorted(nat(cards)), len(cards) - len(nat(cards))
    by = {c[1]: c for c in n}
    lo, hi = n[0][1], n[-1][1]
    spare = w - (hi - lo + 1 - len(n))
    if spare >= 0:
        up = min(spare, 15 - hi)
        lo, hi = lo - (spare - up), hi + up
        if lo >= 1:
            return seq(lo, [by.get(r, W) for r in range(lo, hi + 1)])
    return ("C", n[0][0], tuple(n + [W] * w))


def score(book):
    return sum(pts(s[0], len(s[2])) for s in book)


def grant(book):
    return 1 + sum(E_CAPACITY.get(len(s[2]), 0) for s in book if s[0] == "E")


def minus(hand, cards):
    h = list(hand)
    for c in cards:
        h.remove(c)
    return tuple(h)


def plus(hand, cards):
    return tuple(sorted(hand + tuple(cards)))


@lru_cache(200000)
def pick(hand):
    """For each rank, the hand card a mixed run can best spare."""
    n = nat(hand)
    es, count = set(n), defaultdict(int)
    for c in n:
        count[c[1]] += 1
    out = {}
    for c in n:
        near = sum((c[0], c[1] + d) in es for d in (-2, -1, 1, 2))
        if c[1] not in out or near < out[c[1]][0]:
            out[c[1]] = (near, c)
    return {r: c for r, (_, c) in out.items()}


def windows(have, w):
    """Longest runs of 3+ over the ranks in `have`, filling at most w holes."""
    out = set()
    for lo in range(1, 14):
        hi, miss = lo - 1, 0
        while hi < 15 and miss + (hi + 1 not in have) <= w:
            hi += 1
            miss += hi not in have
        if hi - lo >= 2 and hi - lo + 1 > miss:
            out.add((lo, hi))
    return [x for x in out if not any(y != x and y[0] <= x[0] and y[1] >= x[1] for y in out)]


@lru_cache(200000)
def learns(hand):
    out, n, w = set(), nat(hand), len(hand) - len(nat(hand))
    by_e, by_r = defaultdict(dict), defaultdict(list)
    for c in n:
        by_e[c[0]][c[1]] = c
        by_r[c[1]].append(c)
    for use in range(w + 1):
        for have in list(by_e.values()) + [pick(hand)]:
            for lo, hi in windows(have, use):
                cards = [have.get(r, W) for r in range(lo, hi + 1)]
                if cards.count(W) <= use:
                    out.add(seq(lo, cards))
        for r, cs in by_r.items():
            k = min(4, len(cs) + use)
            if k >= 3 and k - use >= 1:
                out.add(("E", r, tuple(cs[:k - use]) + (W,) * use))
        for have in by_e.values():
            if len(have) + use >= 3:
                out.add(conj(tuple(have.values()) + (W,) * use))
    return tuple((s, minus(hand, s[2])) for s in sorted(out))


@lru_cache(400000)
def edits(s, hand):
    """(new spells replacing s, new hand, counters lost) for one Empower, Unlearn or Reshape."""
    kind, key, cards = s
    out, n, w = [], nat(hand), len(hand) - len(nat(hand))
    size = len(cards)
    # Empower
    if kind == "E":
        add = [c for c in n if c[1] == key][:4 - size] or [W] * min(w, 1)
        if size < 4 and add:
            out.append(((("E", key, cards + (add[0],)),), minus(hand, add[:1]), 0))
    elif kind == "C":
        mine = {c[1]: c for c in n if c[0] == key}
        for use in range(w + 1):
            add = tuple(mine.values()) + (W,) * use
            if add:
                out.append(((conj(cards + add),), minus(hand, add), 0))
            if W not in cards:
                have = {c[1]: c for c in cards}
                full = {**mine, **have}
                for lo, hi in windows(full, use):
                    if lo <= min(have) and hi >= max(have):
                        run = [full.get(r, W) for r in range(lo, hi + 1)]
                        add = list(run)
                        for c in cards:
                            add.remove(c)
                        if add and add.count(W) <= use:
                            out.append(((seq(lo, run),), minus(hand, add), 0))
    else:
        pools = [pick(hand)]
        if kind == "P":
            e = nat(cards)[0][0]
            pools.append({c[1]: c for c in n if c[0] == e})
        for pool in pools:
            for use in range(w + 1):
                for first in (-1, 1):
                    lo, hi, left, run, add = key, key + size - 1, use, list(cards), []
                    for d in (first, -first, first):
                        while True:
                            r = hi + 1 if d > 0 else lo - 1
                            c = pool.get(r)
                            if not 1 <= r <= 15 or c in add or (c is None and not left):
                                break
                            if c is None:
                                c, left = W, left - 1
                            add.append(c)
                            if d > 0:
                                run.append(c)
                                hi = r
                            else:
                                run.insert(0, c)
                                lo = r
                    if add:
                        out.append(((seq(lo, run),), minus(hand, add), 0))
    # Unlearn, whole or part
    out.append(((), plus(hand, cards), E_CAPACITY[size] if kind == "E" else 0))
    if kind == "E" and size == 4:
        for c in set(cards):
            out.append(((("E", key, minus(cards, [c])),), plus(hand, [c]), 2))
    elif kind in "PT":
        for a in range(size - 2):
            for b in range(size - 2 - a):
                if (a or b) and size - a - b >= 3 and nat(cards[a:size - b]):
                    out.append(((seq(key + a, cards[a:size - b]),),
                                plus(hand, cards[:a] + cards[size - b:]), 0))
    elif kind == "C" and size > 3:
        mine = {c[1] for c in n if c[0] == key}
        own = {c[1]: c for c in cards if c != W}
        pulls = {tuple(own[r] for r in run if r in own) for run in runs_of(sorted(mine | set(own)))}
        pulls |= {(c,) for c in cards}
        for p in pulls:
            if p and size - len(p) >= 3 and nat(minus(cards, p)):
                out.append(((conj(minus(cards, p)),), plus(hand, p), 0))
    if OPT.get('noreshape'):
        return tuple(out)
    # Reshape this spell alone
    if kind == "T" and size >= 6 or kind == "T" and len(cards) >= 3:
        for a in range(size - 2):
            for b in range(a + 3, size + 1):
                if a in (1, 2) or size - b in (1, 2) or b - a == size:
                    continue
                if len({c[0] for c in nat(cards[a:b])}) == 1:
                    parts = [(key, cards[:a]), (key + a, cards[a:b]), (key + b, cards[b:])]
                    if all(nat(c) for _, c in parts if c):
                        out.append((tuple(seq(k, c) for k, c in parts if c), hand, 0))
    elif kind == "C" and W not in cards:
        by = {c[1]: c for c in cards}
        runs = [r for r in runs_of(sorted(by)) if len(r) >= 3]
        for m in range(1, 1 << len(runs)):
            use = [r for i, r in enumerate(runs) if m >> i & 1]
            rest = minus(cards, [by[r] for run in use for r in run])
            if len(rest) in (1, 2):
                continue
            out.append((tuple(seq(run[0], [by[r] for r in run]) for run in use)
                        + ((conj(rest),) if rest else ()), hand, 0))
    return tuple(out)


@lru_cache(200000)
def promise(hand):
    """Rough value of the spells still in hand, best first: guides the search only."""
    vals = []
    left = hand
    while True:
        opts = [(pts(s[0], len(s[2])), s, h) for s, h in learns(left)]
        opts = [o for o in opts if o[0] > 0]
        if not opts:
            return tuple(vals)
        v, _, left = max(opts, key=lambda o: o[0])
        vals.append(v)


def covers(pool, c):
    """Valid spells from the pool that use card c (not every one: mixed runs take the card each rank can best spare)."""
    n, w = nat(pool), len(pool) - len(nat(pool))
    out = set()
    same = [x for x in n if x[1] == c[1] and x != c]
    for use in range(w + 1):
        for k in range(len(same) + 1):
            if 3 <= k + 1 + use <= 4:
                for m in combinations(same, k):
                    out.add(("E", c[1], tuple(sorted((c,) + m)) + (W,) * use))
    suit = {x[1]: x for x in n if x[0] == c[0]}
    for have in (suit, {**pick(pool), c[1]: c}):
        for lo in range(1, c[1] + 1):
            miss = sum(r not in have for r in range(lo, c[1]))
            for hi in range(c[1], 16):
                miss += hi not in have
                if miss > w:
                    break
                if hi - lo >= 2:
                    out.add(seq(lo, [have.get(r, W) for r in range(lo, hi + 1)]))
    for use in range(w + 1):
        if len(suit) + use >= 3:
            out.add(conj(tuple(suit.values()) + (W,) * use))
    for lo, hi in windows(suit, 0):                     # the energy's cards without one of its long runs
        rest = tuple(x for r, x in suit.items() if not lo <= r <= hi)
        if len(rest) >= 3 and c in rest:
            out.add(conj(rest))
    return out


@lru_cache(60000)
def rebuild(pool):
    """Ways to place every card again in valid spells: a beam search, always placing the hardest card next."""
    done, layer = set(), {(pool, ())}
    while layer:
        nxt = {}
        for p, bk in layer:
            n = nat(p)
            if not n:
                continue
            by = defaultdict(int)
            es = set(n)
            for x in n:
                by[x[1]] += 1
            c = min(n, key=lambda x: (by[x[1]] + sum((x[0], x[1] + d) in es for d in (-2, -1, 1, 2)), x))
            for s in covers(p, c):
                left = minus(p, s[2])
                b2 = tuple(sorted(bk + (s,)))
                if not left:
                    done.add(b2)
                elif len(left) >= 3:
                    nxt[left, b2] = score(b2) + rough(left)
        layer = [x for x, _ in sorted(nxt.items(), key=lambda x: (-x[1], x[0]))[:20]]
    best = sorted(done, key=lambda b: (-score(b), b))[:4]
    best += sorted(done, key=lambda b: (-score(b) - 3 * grant(b), b))[:2]
    return tuple(dict.fromkeys(best))


def moves(book, hand, left, rebuild=True):
    for s, h in learns(hand):
        yield book + (s,), h, 0
    for i, s in enumerate(book):
        rest = book[:i] + book[i + 1:]
        for new, h, loss in edits(s, hand):
            if not rebuild and (len(new) != 1 or len(h) >= len(hand)):   # Learn and Empower only
                continue
            if OPT.get('lateloss'):
                loss = 0
            if left >= 1 + loss:
                yield rest + new, h, loss
    if OPT.get('pair') and left >= 2 and not OPT.get('noreshape'):
        yield from big_reshapes(book, hand, left)


@lru_cache(200000)
def rough(pool):
    import engine_sim as e
    return e.fval(pool, 0.0)


def big_reshapes(book, hand, left):
    """Reshape two or more spells together: the most promising sets, one counter per spell broken."""
    top = min(left, len(book), OPT.get('most', 9))
    cand = []
    for k in range(2, top + 1):
        for ix in combinations(range(len(book)), k):
            old = [book[i] for i in ix]
            pool = tuple(sorted(c for s in old for c in s[2]))
            gain = rough(pool) - score(old)
            if k == 2 or gain > 0:
                cand.append((gain, ix, pool))
    cand.sort(key=lambda x: (-x[0], len(x[2])))
    for _, ix, pool in cand[:OPT.get('sets', 12)]:
        old = tuple(book[i] for i in ix)
        rest = tuple(s for i, s in enumerate(book) if i not in ix)
        for new in rebuild(pool):
            loss = 0 if OPT.get('lateloss') else max(0, grant(old) - grant(new))
            if left >= len(ix) + loss and sorted(new) != sorted(old):
                yield rest + new, hand, len(ix) - 1 + loss


def plan(book, hand, left, turns, first_wait=False, rebuild=True):
    """Best (final score, position at the end of this turn). turns = own turns left after this one."""
    hand = tuple(sorted(hand))
    book = tuple(sorted(book))
    best = (score(book), 0, (book, hand))
    # node: book, hand, counters left, turns left, position when this turn ended (None = still in it)
    layer = [(book, hand, left, turns, None)]
    if first_wait:
        layer = [(book, hand, grant(book), turns - 1, (book, hand))]
    seen = set()
    for depth in range(1, DEPTH + 1):
        nxt = {}
        for bk, hd, lf, tn, end in layer:
            starts = [(lf, tn, end)] if lf else []
            if tn and (not lf or lf < grant(bk)):
                starts.append((grant(bk), tn - 1, end or (bk, hd)))
            for l0, t0, e0 in starts:
                for b2, h2, loss in moves(bk, hd, l0, rebuild):
                    b2 = tuple(sorted(b2))
                    k = (b2, h2, l0 - 1 - loss, t0)
                    if k in seen:
                        continue
                    seen.add(k)
                    sc = score(b2)
                    if sc > best[0]:
                        best = (sc, depth, e0 or (b2, h2))
                    acts = l0 - 1 - loss + t0 * grant(b2)
                    if acts:
                        nxt[k] = (sc + 0.9 * sum(promise(h2)[:acts]), (b2, h2, l0 - 1 - loss, t0, e0))
        layer = [x[1] for x in sorted(nxt.values(), key=lambda x: -x[0])[:WIDTH]]
        if not layer:
            break
    return best


def to_tuple(s):
    if s.kind in "PT":
        by = {c[1]: c for c in s.cards if c[0] != WILD}
        return seq(s.lo, [by.get(r, W) for r in range(s.lo, s.hi + 1)])
    if s.kind == "E":
        return ("E", s.rank, tuple(s.cards))
    return ("C", s.energy, tuple(s.cards))


def check(book, hand, owned):
    assert sorted(hand + tuple(c for s in book for c in s[2])) == sorted(owned)
    for kind, key, cs in book:
        n = nat(cs)
        assert len(cs) >= 3 and n
        if kind == "E":
            assert len(cs) <= 4 and {c[1] for c in n} == {key}
        elif kind == "C":
            assert {c[0] for c in n} == {key}
        else:
            assert 1 <= key and key + len(cs) <= 16
            assert all(c == W or c[1] == key + i for i, c in enumerate(cs))
            assert (kind == "P") == (len({c[0] for c in n}) == 1)


def finish(book, hand, draws, mid_turn, patient=False, rebuild=True):
    """Play a seat's Drought: optional learning in the turn that began it, then one turn per draw."""
    trace, idle = [], 0
    turns = ([None] if mid_turn else []) + list(draws)
    for t, c in enumerate(turns):
        if c is not None:
            hand = hand + (c,)
        later = len(turns) - 1 - t
        cap = grant(book)
        val, _, end = plan(book, hand, cap, later, rebuild=rebuild)
        if patient and later and plan(book, hand, cap, later, True)[0] >= val:
            end = (book, hand)
        idle += c is not None and end[0] == tuple(sorted(book))
        owned = hand + tuple(x for s in book for x in s[2])
        book, hand = end
        check(book, hand, owned)
        trace.append(score(book))
    pt = sum(pts("P", len(s[2])) for s in book if s[0] == "P")
    return score(book), pt, idle, len(draws)


class Snap(Table):
    """Records every seat as the Drought begins; the greedy players then carry on."""
    snap = None

    def take_snap(self, i):
        self.first = i
        self.snap = [(tuple(sorted(to_tuple(s) for s in p.book)), tuple(p.hand), p.score(), p.counters) for p in self.p]
        self.pile = list(self.rr)

    def turn(self, i):
        self.now = i
        super().turn(i)

    def cast(self, p, seal):
        super().cast(p, seal)


def game(args):
    styles, seed, t = args
    g = Snap(random.Random(seed * 100003 + t), styles)
    # The Drought starts inside a turn, before its Learning Phase: catch that moment.
    for p in g.p:
        learn = p.learn_phase

        def hooked(drought, p=p, learn=learn):
            if drought and g.snap is None:
                g.take_snap(g.now)
            learn(drought)
        p.learn_phase = hooked
    g.play()
    n = len(styles)
    draws = [[] for _ in range(n)]
    i = g.first
    for c in reversed(g.pile):
        i = (i + 1) % n
        draws[i].append(c)
    rows = []
    for i, (book, hand, sc, _) in enumerate(g.snap):
        mid = i == g.first
        a = finish(book, hand, draws[i], mid)
        b = finish(book, hand, draws[i], mid, patient=True)
        c = finish(book, hand, draws[i], mid, rebuild=False)
        pt = sum(s.score() for s in g.p[i].book if s.kind == "P")
        rows.append((sc, g.p[i].score(), a[0], b[0], c[0], pt, a[1], a[2], a[3]))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--trials", type=int, default=400)
    ap.add_argument("--seed", type=int, default=20261228)
    ap.add_argument("--jobs", type=int, default=4)
    a = ap.parse_args()
    with ProcessPoolExecutor(a.jobs) as ex:
        for name, styles in (("all mixed", ["mixed"] * 3), ("all runs", ["runs"] * 3),
                             ("runs + mixed + mixed", ["runs", "mixed", "mixed"])):
            gs = list(ex.map(game, [(styles, a.seed, t) for t in range(a.trials)], chunksize=5))
            seats = [r for g in gs for r in g]
            print(f"\n3 players, {name} ({len(gs)} games); score at the Drought {st.mean(r[0] for r in seats):.1f}")
            for k, label in ((1, "greedy"), (2, "planner, acts at once"), (3, "planner, waits if it can"),
                             (4, "planner, Learn and Empower only")):
                xs = [r[k] for r in seats]
                win = [max(r[k] for r in g) for g in gs]
                gap = [max(r[k] for r in g) - min(r[k] for r in g) for g in gs]
                avg = [st.mean(r[k] for r in g) for g in gs]
                d = [r[k] - r[1] for r in seats]
                line = (f"  {label}: mean {st.mean(xs):.1f}, middle half {pct(xs,.25)}-{pct(xs,.75)}, "
                        f"gained in Drought {st.mean(r[k]-r[0] for r in seats):.1f}, winner {st.mean(win):.1f}, "
                        f"median gap {pct(gap,.5)}, average seat at or below 31 in {sum(3*x<=92.5 for x in avg)/len(avg):.0%}")
                places = list(zip(*(sorted((r[k] for r in g), reverse=True) for g in gs)))
                line += "\n      first / second / third place: " + " / ".join(f"{st.mean(x):.1f}" for x in places)
                if k > 1:
                    share = lambda f: st.mean(st.mean(f(g, i) for i in range(3)) for g in gs)

                    def win_share(g, i):
                        me, rest = g[i][k], [g[j][1] for j in range(3) if j != i]
                        top = max(rest)
                        return 0 if me < top else 1 / (1 + rest.count(top)) if me == top else 1
                    line += (f"\n      against greedy: {st.mean(d):+.1f} per seat (s.e. {st.stdev(d)/len(d)**.5:.2f}), "
                             f"better {sum(x>0 for x in d)/len(d):.0%}, same {sum(x==0 for x in d)/len(d):.0%}, worse {sum(x<0 for x in d)/len(d):.0%}; "
                             f"lone planner wins {share(win_share):.0%}")
                print(line, flush=True)
            tot = lambda k: sum(r[k] for r in seats)
            print(f"  points from PT: greedy {tot(5)/tot(1):.0%}, planner {tot(6)/tot(2):.0%}; "
                  f"planner's Drought turns with no change {tot(7)/tot(8):.0%}", flush=True)


if __name__ == "__main__":
    main()
