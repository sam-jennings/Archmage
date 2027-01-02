#!/usr/bin/env python3
"""A stronger simulated player for the turns before the Drought (rulebook v3.3, 3 players).

The older players (mixed, runs) learn whatever scores most now and give each counter a flat bonus,
so they rarely hold several castable spells. This player instead weighs, every turn:
  - F: the best Spellbook its cards could be rebuilt into (points at the end come from here)
  - score of the Spellbook as it stands
  - card flow: the cards its spells would draw each turn, for as many casts as it has counters,
    over the turns it expects before the Source runs out (worked out from public Spellbooks)
  - a value per extra counter, for casts and learning still to come
It searches all its learning actions for the turn together (Learn, Empower, Unlearn, one-spell
Reshape), so an Enchantment can be followed by several castable spells and spare counters get used.
It draws blind when that beats the Array on average. It plans the Drought with drought_plan_sim.plan.
It doesn't block, and looks one turn ahead only through the card-flow estimate.

Player names: "eng" plus settings, e.g. "eng/ban=E/cw=2". Settings: a (weight of F), v (points per
card drawn), cw (points per counter with 8 turns to go), px (weight of near-runs and pairs),
ban (types never learned before the Drought), eb (extra liking for Enchantments),
ep (points for each step towards an Enchantment: pairs, and cards that fit one already learned),
open=E (learn an Enchantment at the first chance in the first `until` turns, taking an Array card that
completes one) or open=no (learn none in those turns; free afterwards).
"""
import argparse
import random
import statistics as st
from concurrent.futures import ProcessPoolExecutor
from collections import Counter
from functools import lru_cache
from itertools import combinations

import base_3p_sim as b3
import counter_sim as cs
import drought_plan_sim as dp
import strategy_sim as ss
from drought_plan_sim import W, conj, grant, minus, nat
from solo_rival_sim import E_CAPACITY, WILD, Spell, pts

FULL = 1 << 15
P_PTS = [pts("P", n) for n in range(16)]
T_PTS = [pts("T", n) for n in range(16)]
C_PTS = [pts("C", n) for n in range(16)]


def _tables():
    p, t, inrun, prox = [0] * FULL, [0] * FULL, [0] * FULL, [0.0] * FULL
    for m in range(1, FULL):
        r = 0
        hi = m.bit_length()
        while r < hi and m >> (hi - 1 - r) & 1:
            r += 1
        block = ((1 << r) - 1) << (hi - r)
        rest = m ^ block
        p[m], t[m] = p[rest] + P_PTS[r], t[rest] + T_PTS[r]
        inrun[m] = inrun[rest] | (block if r >= 3 else 0)
        prox[m] = bin(m & m >> 1).count("1") + 0.5 * bin(m & m >> 2).count("1")
    return p, t, inrun, prox


PV, TV, INRUN, PROX = _tables()
FILL = {}


def fill(m):
    """Best (value, mask) after one wild joins this energy's runs."""
    if m not in FILL:
        FILL[m] = max((PV[m | 1 << r], m | 1 << r) for r in range(15) if not m >> r & 1) if m != FULL - 1 else (PV[m], m)
    return FILL[m]


def best_from(ms, w, px):
    """Rough best final score from these cards: runs first, giving cards to Enchantments when better."""
    ms = list(ms)
    total = 0.0
    soft = px * sum(PROX[m] for m in ms)
    for _ in range(w):
        g, i = max((fill(m)[0] - PV[m], i) for i, m in enumerate(ms))
        if g > 4:
            ms[i] = fill(ms[i])[1]                       # its value is then counted with the run
        else:
            total += 4                                   # about what it adds to an Enchantment
    for r in range(15):
        b = 1 << r
        own = [i for i in range(4) if ms[i] & b]
        if len(own) == 2:
            soft += px
        if len(own) >= 3:
            loss = sorted((PV[ms[i]] - PV[ms[i] ^ b], i) for i in own)
            opts = [(4 - loss[0][0] - loss[1][0] - loss[2][0], 3)]
            if len(own) == 4:
                opts.append((10 - sum(x[0] for x in loss), 4))
            g, k = max(opts)
            if g > 0:
                total += 4 if k == 3 else 10
                for _, i in loss[:k]:
                    ms[i] ^= b
    left = 0
    for m in ms:
        c = C_PTS[bin(m).count("1")]
        if c > PV[m]:
            total += c
        else:
            total += PV[m]
            left |= m & ~INRUN[m]
    return total + TV[left] + soft


def masks(cards):
    ms, w = [0, 0, 0, 0], 0
    for e, r in cards:
        if e == WILD:
            w += 1
        else:
            ms[e] |= 1 << (r - 1)
    return tuple(ms), w


@lru_cache(300000)
def F(ms, w, px):
    return best_from(ms, w, px)


def fval(cards, px):
    return F(*masks(cards), px)


CAST = {}
for _n in range(3, 18):
    big = 2 if _n >= 6 else 1
    CAST["C", _n] = (big, big)                          # (net cards, cards leaving the Source)
    CAST["P", _n] = (big + (0.5 if _n > 3 else -0.5), big + 1)
    CAST["T", _n] = (0.4 if _n > 3 else -0.5, 1)


def flow(book, counters, tc=0.0):
    """(value in cards, Source drain) of one turn's casts."""
    vals = sorted(((CAST[s[0], len(s[2])][0] + tc * (s[0] == "T"), CAST[s[0], len(s[2])][1]) for s in book if s[0] != "E"), reverse=True)[:counters]
    vals = [v for v in vals if v[0] > 0]
    return sum(v[0] for v in vals), sum(v[1] for v in vals)


@lru_cache(200000)
def pre_learns(hand):
    """drought_plan_sim's Learns, plus small Conjurations that leave the energy's other cards free."""
    out = {s: h for s, h in dp.learns(hand)}
    for e in range(4):
        cs_ = [c for c in hand if c[0] == e]
        if 4 <= len(cs_) <= 7:
            for k in combinations(cs_, 3):
                s = conj(k)
                out.setdefault(s, minus(hand, k))
    return tuple(out.items())


RULE = {}                 # gate="TP"/"T": spell types that open the Array in Collection; cheap=1: 3-card T discards 1
                          # price=1: without such a spell, an Array take also costs a discard


def swap(kind, n):
    """(discard, take) of one exchange."""
    if RULE.get("x3") and (kind == "T" or RULE.get("pt")):
        return RULE["x3"] if n < RULE.get("step", 4) else RULE["x4"]
    if kind == "T" and RULE.get("free") and (n > 3 or RULE["free"] == 1):
        return (1, 1) if n == 3 else (0, 1)
    if kind == "T" and RULE.get("cheap"):
        return 1, 1
    return (2 if n == 3 else 1), 1


def set_rule(rule):
    RULE.clear()
    RULE.update(rule)
    CAST["T", 3] = (0.4 if RULE.get("cheap") or RULE.get("free") == 1 else -0.5, 1)
    for n in range(4, 18):                              # free=1: 3-card T discards 1, longer ones nothing; free=2: only the second part
        CAST["T", n] = (1.4 if RULE.get("free") else 0.4, 1)
    # x3=(discard, take), x4=(discard, take): the exchange at 3 cards and at 4 or more. pt=1: PTs use it too.
    for n in range(3, 18):
        big = 2 if n >= RULE.get("cstep", 6) else 1
        CAST["C", n] = (big, big)
        CAST["P", n] = (big + (0.5 if n > 3 else -0.5), big + 1)
        d, t = swap("T", n)
        if RULE.get("x3"):
            CAST["T", n] = (t - d + 0.4 * t, t)
            if RULE.get("pt"):
                CAST["P", n] = (big + t - d + 0.4 * t, big + t)


DEFAULT = dict(tc=0.0, acc=0.0, a=0.6, v=2.0, cw=2.0, px=0.5, eb=0.0, ep=0.0, open="", until=4, ban="", w=8)


class Engine(b3.Mixed):
    def __init__(self, *_):
        super().__init__("normal", "honest")

    def tup(self):
        return tuple(sorted(dp.to_tuple(s) for s in self.book))

    def value(self, book, turns):
        cap = grant(book)
        f = flow(book, cap, self.tc)[0]
        return ((1 - self.a) * dp.score(book) + self.v * f * turns + self.cw * (cap - 1) * (turns + 1) / 8
                + self.eb * sum(s[0] == "E" for s in book)
                + (self.acc * turns if RULE.get("gate") and any(s[0] in RULE["gate"] for s in book) else 0))

    opened = None                        # (turn, size) of a forced opening Enchantment
    turn_no = 0

    def opening(self):
        return self.open if self.turn_no <= self.until and not any(s.kind == "E" for s in self.book) else ""

    def options(self, book, hand, left):
        for s, h in pre_learns(hand):
            if s[0] not in self.ban and not (s[0] == "E" and self.open == "no" and self.turn_no <= self.until):
                yield tuple(sorted(book + (s,))), h, 0
        for i, s in enumerate(book):
            rest = book[:i] + book[i + 1:]
            for new, h, loss in dp.edits(s, hand):
                if dp.OPT.get('lateloss'):
                    loss = 0
                if left >= 1 + loss and not any(x[0] in self.ban for x in new):
                    yield tuple(sorted(rest + new)), h, loss
        if left >= 2 and dp.OPT.get('pair') and not dp.OPT.get('noreshape'):
            for b2, h, extra in dp.big_reshapes(book, hand, left):
                if not any(x[0] in self.ban for x in b2):
                    yield tuple(sorted(b2)), h, extra

    def think(self, book, hand, left, turns, width):
        """Best (value, book, hand) after up to `left` learning actions this turn."""
        best = (self.value(book, turns), book, hand)
        layer, seen = [(book, hand, left)], set()
        while layer:
            nxt = []
            for bk, hd, lf in layer:
                for b2, h2, loss in self.options(bk, hd, lf):
                    k = (b2, h2)
                    if k in seen:
                        continue
                    seen.add(k)
                    v = self.value(b2, turns)
                    if v > best[0] + 1e-9:
                        best = (v, b2, h2)
                    if lf - 1 - loss > 0:
                        nxt.append((v, b2, h2, lf - 1 - loss))
            nxt.sort(key=lambda x: -x[0])
            layer = [x[1:] for x in nxt[:width]]
        return best

    def learn_phase(self, drought):
        if drought:
            return                       # the planner takes over from the recorded position
        book = self.tup()
        hand = tuple(sorted(self.hand))
        owned, left = hand + tuple(c for s in book for c in s[2]), self.counters
        before = book
        if self.opening() == "E":
            es = [(len(s[2]), -s[2].count(W), s, h) for s, h in dp.learns(hand) if s[0] == "E"]
            if es:
                size, _, s, hand = max(es)
                book, left = tuple(sorted(book + (s,))), left - 1
                self.opened = (self.turn_no, size)
        had = {s[0] for s in before}
        _, b2, h2 = self.think(book, hand, left, self.table.turns_left(1), self.w)
        dp.check(b2, h2, owned)
        self.acts += b2 != before
        self.set_book(b2)
        self.hand = list(h2)
        st_ = self.table.stats[self.table.p.index(self)]
        for k in {s[0] for s in b2} - had:
            st_["first" + k] = st_["first" + k] or self.turn_no

    def set_book(self, book):
        self.book = []
        for kind, key, cards in book:
            sp = Spell(kind, cards, 0)
            if kind == "E":
                sp.rank = key
            elif kind == "C":
                sp.energy = key
            else:
                sp.lo, sp.hi, sp.energy = key, key + len(cards) - 1, nat(cards)[0][0]
            self.book.append(sp)

    def owned(self):
        return self.hand + [c for s in self.book for c in s.cards]

    # ---- choices about single cards ----
    def gain(self, extra, quick=True):
        """Value of adding this card, counting one learning action with it."""
        own = tuple(self.owned()) + (extra,)
        v = self.a * fval(own, self.px)
        if self.ep:
            pool = self.hand + [extra] + [c for s in self.book if s.kind == "E" for c in s.cards]
            n = [0] * 16
            for c in pool:
                n[c[1]] += c[0] != WILD
            v += self.ep * sum((0, 0, 1, 2.2, 3.5)[x] for x in n)
        if quick:
            return v
        hand = tuple(sorted(self.hand + [extra]))
        return v + self.think(self.tup(), hand, 1, self.table.turns_left(1), 1)[0]

    def worst(self, k):
        out = []
        for _ in range(k):
            own = self.owned()
            opts = [c for c in dict.fromkeys(self.hand)]
            c = max(opts, key=lambda c: (fval(minus(tuple(own), [c]), self.px), c[0] != WILD))
            out.append(c)
            self.hand.remove(c)
        self.hand += out
        return out

    def take_turn(self, i, g):
        self.counters = self.capacity()
        g.turns[i] += 1
        self.turn_no = g.turns[i]
        g.cast_slots[i] += self.counters
        seen = set(self.hand) | set(g.array) | {c for p in g.p for s in p.book for c in s.cards}
        blind = [c for c in dp_deck if c not in seen]
        pool = random.Random(len(g.source) * 101 + i).sample(blind, min(8, len(blind)))
        avg = st.fmean(self.gain(c, False) for c in pool)
        val = {c: self.gain(c, False) + g.deny(self, c) for c in g.array}
        if self.opening() == "E":
            for c in val:
                if c[0] != WILD and sum(x[1] == c[1] or x[0] == WILD for x in self.hand) >= 2:
                    val[c] += 50
        best = max(val, key=val.get)
        gate = RULE.get("gate")
        opened = not gate or any(s.kind in gate for s in self.book)
        st_ = g.stats[i]
        st_["pre"] += 1
        st_["locked"] += not opened
        st_["edge"] += max(0.0, val[best] - avg)
        st_["wanted"] += val[best] >= avg
        if opened:
            if st_["open_turn"] == 0:
                st_["open_turn"] = self.turn_no
        elif RULE.get("price") and self.hand:
            own = tuple(self.owned())
            net = {}
            for c in val:
                full = own + (c,)
                low = max(self.hand, key=lambda x: (fval(minus(full, [x]), self.px), x[0] != WILD))
                net[c] = (val[c] - self.a * (fval(full, self.px) - fval(minus(full, [low]), self.px)) - 0.5 * self.v, low)
            best = max(net, key=lambda c: net[c][0])
            if net[best][0] >= avg:
                low = net[best][1]
                self.hand.remove(low)
                g.reserve.append(low)
                st_["paid"] += 1
                val[best] = avg                         # take it below
                opened = True
            else:
                opened = False
        if opened and val[best] >= avg:
            st_["array"] += 1
            g.take(self, best)
        else:
            g.draw(self)
        casts = self.counters
        order = sorted((s for s in self.book if s.kind != "E"), key=lambda s: -CAST[s.kind, s.size][0] - self.tc * (s.kind == "T"))
        for s in order:
            if not casts or g.drought:
                break
            k, t = swap(s.kind, s.size)
            n = 0 if s.kind == "T" else 2 if s.size >= RULE.get("cstep", 6) else 1
            if len(g.source) < n + (t if s.kind != "C" else 0) or (s.kind != "C" and len(self.hand) + n < k):
                continue
            if s.kind == "T":
                now = fval(tuple(self.owned()), self.px)
                d = self.worst(k)
                rest = minus(tuple(self.owned()), d)
                pool = list(g.array)
                for _ in range(t):                       # later refills unknown, so judged from what shows
                    c = max(pool, key=lambda c: fval(rest + (c,), self.px))
                    rest += (c,)
                    pool.remove(c)
                if fval(rest, self.px) <= now + 0.3:
                    continue
            for _ in range(n):
                g.draw(self)
            casts -= 1
            g.casts[i] += 1
            st_["cast" + s.kind] += 1
            if s.kind != "C":
                for c in self.worst(k):
                    self.hand.remove(c)
                    g.reserve.append(c)
                st_["tossed" + s.kind] += k
                for _ in range(t):
                    g.take(self, max(g.array, key=lambda c: self.gain(c) + g.deny(self, c)))
        self.learn_phase(g.drought)


dp_deck = [(e, r) for e in range(4) for r in range(1, 16)]


def make(name):
    if name in b3.STYLE:
        return
    if not name.startswith("eng"):
        return cs.add_blocker(name)
    cfg = dict(DEFAULT)
    for part in name.split("/")[1:]:
        k, v = part.split("=")
        cfg[k] = v if k in ("ban", "open") else int(v) if k in ("w", "until") else float(v)
    b3.STYLE[name] = type("Eng", (Engine,), dict(cfg))


class EngineTable(dp.Snap):
    def __init__(self, rng, styles):
        super().__init__(rng, styles)
        self.stats = [Counter() for _ in self.p]
        for p in self.p:
            p.table = self

    block = None                                        # (blocking seat -> weight), top seat

    def deny(self, p, c):
        if not self.block:
            return 0.0
        weights, top = self.block
        q, t = self.p.index(p), self.p[top]
        if not weights.get(q):
            return 0.0
        known = [x for s in t.book for x in s.cards] + [x for x in t.seen if x in t.hand]
        return weights[q] * 0.6 * (fval(tuple(known) + (c,), 0.5) - fval(tuple(known), 0.5))

    def turns_left(self, skip):
        """More turns each player can expect before the Source runs out, from public Spellbooks."""
        drain = 0
        for p in self.p:
            bk = [(s.kind, 0, s.cards) for s in p.book]
            drain += 1 + flow(bk, grant(bk))[1]
        return max(0.0, len(self.source) / drain - 0.5)

    def turn(self, i):
        p = self.p[i]
        self.now = i
        if self.drought or not isinstance(p, Engine):
            return super().turn(i)
        p.take_turn(i, self)
        self.over = self.drought and not self.rr
        self.note(i)


def play(args):
    """order = styles from the studied seat round the table; returns rows in that order."""
    order, seed, t, block, rule = args
    set_rule(rule)
    for s in order:
        make(s)
    if t % 25 == 0:                                     # keep memory down
        for f in (F, pre_learns, dp.pick, dp.learns, dp.edits, dp.promise):
            f.cache_clear()
    n = len(order)
    k = t % n
    styles = order[-k:] + order[:-k] if k else order
    old, dp.Snap = dp.Snap, EngineTable
    if block:
        EngineTable.block = ({(j + k) % n: w for j, w in block.items()}, k)
    try:
        g, draws = ss.setup(styles, seed, t)
    finally:
        dp.Snap, EngineTable.block = old, None
    rows = []
    for i in range(n):
        book, hand = ss.planned(g, draws, i)
        start = g.snap[i][0]
        rows.append((dp.score(book), len(hand) + sum(len(s[2]) for s in book), g.casts[i], g.cast_slots[i],
                     grant(start), dp.score(start), max(g.pre), ss.shape(start), ss.shape(book),
                     sum(s[0] == "E" for s in start), getattr(g.p[i], "opened", None),
                     dict(g.stats[i], rr=g.res_at, late=sum(s[0] == "T" for s in book), n=n, seat=i)))
    return rows[k:] + rows[:k]


def lineup(ex, order, trials, seed, block=None, rule={}):
    return list(ex.map(play, [(order, seed, t, block, rule) for t in range(trials)], chunksize=5))


def wins(gs, i):
    return [ss.share_of_win([r[0] for r in g], i) for g in gs]


def line(name, gs):
    w = wins(gs, 0)
    m = lambda j: st.mean(g[0][j] for g in gs)
    unused = 1 - sum(g[0][2] for g in gs) / sum(g[0][3] for g in gs)
    return (f"{name:28s} win {st.mean(w):.1%} (s.e. {st.stdev(w)/len(w)**.5:.1%}); score {m(0):.1f} v {st.mean(g[i][0] for g in gs for i in range(1, len(g))):.1f}; "
            f"cards {m(1):.1f}; casts {m(2):.1f}, unused {unused:.0%}; at Drought: counters {m(4):.1f}, Ench {m(9):.2f}, score {m(5):.1f}; rounds {m(6):.1f}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--trials", type=int, default=300)
    ap.add_argument("--seed", type=int, default=20261400)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--field", default="eng", help="what the two opponents play")
    ap.add_argument("--only", default="eng", help="comma-separated players for the studied seat")
    ap.add_argument("--players", type=int, default=3)
    a = ap.parse_args()
    print(f"{a.players} players, opponents '{a.field}'; {a.trials} games each, seed {a.seed}")
    with ProcessPoolExecutor(a.jobs) as ex:
        for name in a.only.split(","):
            print(line(name, lineup(ex, [name] + [a.field] * (a.players - 1), a.trials, a.seed)), flush=True)


if __name__ == "__main__":
    main()
