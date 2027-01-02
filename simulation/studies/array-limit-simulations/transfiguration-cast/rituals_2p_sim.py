#!/usr/bin/env python3
"""
Rituals & Mastery Seals: 2-player desk check, v0.1 against v0.2
================================================================

Two copies of a simple player play the 62-card game (rulebook v3.3). Two styles bracket real play:

  mixed        the greedy player from solo_rival_sim.py: learns whatever scores next, never
               rebuilds. Few Perfect Transmutations, so unlike sessions 5 and 6.
  runs         learns no Transfigurations and takes spells apart (Unlearn, then Learn) when the
               cards make a better Perfect Transmutation. Closer to sessions 5 and 6.

Neither ever aims at a Ritual. The sim answers three narrow questions, and no others:

  1. claims    which Rituals are met without trying, and by which spell type
  2. reach     from what turn a player OWNS the cards (hand + Spellbook) for each v0.2 Ritual
  3. effects   what a Seal's effect is worth if one player has it all game (an upper bound),
               and whether it raises the share of points from Perfect Transmutations

Usage:  python3 simulation/rituals_2p_sim.py --trials 4000 --seed 20261227
Same seed, same output. Standard library only.
"""
from __future__ import annotations

import argparse
import random
import statistics as st
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations

import solo_rival_sim as base_sim
from solo_rival_sim import WILD, Player, pts, runs_of

NO_ENERGY = WILD


# ---- Ritual conditions -------------------------------------------------------------------
def energies(s):
    return {c[0] for c in s.cards if c[0] != NO_ENERGY}


def v1_claims(book):
    """v0.1 as written. Returns {ritual: set of spell kinds that satisfy it}."""
    out = defaultdict(set)
    for s in book:
        if s.kind in "PT" and s.size >= 5:
            out["Unbroken Run"].add(s.kind)
        if len(energies(s)) >= 3:
            out["Spanning Arc"].add(s.kind)
        if s.kind == "E":
            out["Threefold Voice"].add("E")
        if s.size >= 7:
            out["Great Work"].add(s.kind)
    for a, b in combinations(book, 2):
        if a.size == b.size >= 4 and not energies(a) & energies(b):
            out["Twin Pillars"].add("".join(sorted(a.kind + b.kind)))
    if sum(s.kind == "E" for s in book) >= 2:
        out["Inward Turn"].add("E")
    return out


def v2_claims(book):
    out = defaultdict(set)
    kinds = Counter(s.kind for s in book)
    for s in book:
        if s.kind == "T" and s.size >= 5:
            out["Unbroken Run"].add("T")
        if s.kind == "T" and s.size >= 4 and len(energies(s)) >= 3:
            out["Spanning Arc"].add("T")
        if s.kind == "C" and s.size >= 6:
            out["Great Work"].add("C")
    if {s.size for s in book if s.kind == "C"} & {s.size for s in book if s.kind == "T"}:
        out["Twin Pillars"].add("CT")
    if kinds["E"] >= 3:
        out["Inward Turn"].add("E")
    if kinds["C"] and kinds["T"] and kinds["E"]:
        out["Threefold Voice"].add("CTE")
    return out


def two_at_once(book, version):
    """Two Seals held at the same time (v0.2: from different spells, as its rules require)."""
    if version == "v1":
        return len(v1_claims(book)) >= 2
    ways = [(n, sub) for k in (1, 2, 3) for sub in combinations(book, k)
            for n in v2_claims(sub) if all(n not in v2_claims([x for x in sub if x is not y]) for y in sub)]
    return any(a != b and not {id(x) for x in sa} & {id(x) for x in sb}
               for (a, sa), (b, sb) in combinations(ways, 2))


def owned_can(cards):
    """v0.2 Rituals the owned cards could form, ignoring wilds and action costs."""
    nat = [c for c in cards if c[0] != WILD]
    by_r, by_e = defaultdict(list), defaultdict(list)
    for c in nat:
        by_r[c[1]].append(c[0])
        by_e[c[0]].append(c[1])
    ok = set()

    def mixed(lo, n):
        return all(by_r.get(r) for r in range(lo, lo + n)) and \
            len({e for r in range(lo, lo + n) for e in by_r[r]}) >= 2

    if any(mixed(lo, 5) for lo in range(1, 12)):
        ok.add("Unbroken Run")
    for lo in range(1, 13):
        if mixed(lo, 4):
            sets = {frozenset()}
            for r in range(lo, lo + 4):
                sets = {s | {e} for s in sets for e in by_r[r]}
            if any(len(s) >= 3 for s in sets):
                ok.add("Spanning Arc")
    if any(len(v) >= 6 for v in by_e.values()):
        ok.add("Great Work")
    if sum(len(v) >= 3 for v in by_r.values()) >= 3:
        ok.add("Inward Turn")

    def conj_and_run(pool):
        rk = defaultdict(list)
        for e, r in pool:
            rk[r].append(e)
        for e in range(4):
            have = sum(1 for c in pool if c[0] == e)
            for lo in range(1, 14):
                w = [rk.get(r, []) for r in range(lo, lo + 3)]
                if all(w):
                    used = sum(1 for x in w if set(x) == {e})
                    if used < 3 and have - used >= 3:
                        return True
        return False

    if conj_and_run(nat):
        ok.add("Twin Pillars")
        for r, es in by_r.items():
            if len(es) >= 3 and any(conj_and_run([c for c in nat if not (c[1] == r and c[0] in tri)])
                                    for tri in combinations(es, 3)):
                ok.add("Threefold Voice")
                break
    return ok


# ---- The "runs" style ---------------------------------------------------------------------
REAL_T = base_sim.TABLE["T"]
SHUN_T = {n: -50 for n in REAL_T}


class RunBuilder(Player):
    def card_value(self, card, hand=None):
        hand = self.hand if hand is None else hand
        base_sim.TABLE["T"] = SHUN_T
        v = super().card_value(card, hand)
        base_sim.TABLE["T"] = REAL_T
        if card[0] == WILD:
            return v
        if v == 2.5:                                    # "makes a mixed run": not wanted here
            v = 0.5
        e, r = card
        mine = {c[1] for c in hand if c[0] == e} | \
               {c[1] for s in self.book if s.kind == "C" for c in s.cards if c[0] == e}
        run = next(x for x in runs_of(sorted(mine | {r})) if r in x)
        if len(run) >= 3:
            v = max(v, pts("P", len(run)) - pts("P", len(run) - 1))
        elif {r - 2, r - 1, r + 1, r + 2} & mine:
            v = max(v, 2.0)
        return v

    def pt_value(self, pool):
        """Points if every same-energy run in the pool joined or became a Perfect Transmutation."""
        by = defaultdict(set)
        for c in pool:
            if c[0] != WILD:
                by[c[0]].add(c[1])
        total = 0
        for s in self.book:
            if s.kind == "P":
                lo, hi, free = s.lo, s.hi, by[s.energy]
                while lo - 1 in free:
                    lo -= 1
                while hi + 1 in free:
                    hi += 1
                by[s.energy] = {r for r in free if not lo <= r <= hi}
                total += pts("P", hi - lo + 1)
        return total + sum(pts("P", len(run)) for f in by.values() for run in runs_of(sorted(f)))

    def learn_phase(self, drought):
        left = self.counters
        while left:
            if left >= 2:
                now = self.pt_value(self.hand)
                gain, s = max(((self.pt_value(self.hand + x.cards) - now - x.score(), x.order, x)
                               for x in self.book if x.kind == "C"), default=(0, 0, None))[::2]
                if s and gain >= (4 if drought else 7):
                    self.book.remove(s)
                    self.hand += s.cards
                    left -= 1
            base_sim.TABLE["T"] = SHUN_T
            fn = self.best_action(drought)
            base_sim.TABLE["T"] = REAL_T
            if fn is None:
                return
            fn()
            left -= 1


BREADTH = {"Breadth top 1": 1, "Breadth top 3": 3}
STYLES = {"mixed": lambda: Player("normal", "honest"), "runs": lambda: RunBuilder("normal", "honest")}


# ---- Two-player game ---------------------------------------------------------------------
class Duel:
    def __init__(self, rng, seals=(None, None), style="mixed"):
        deck = [(e, r) for e in range(4) for r in range(1, 16)] + [(WILD, 0)] * 2
        rng.shuffle(deck)
        self.rng, self.seals = rng, seals
        self.p = [STYLES[style]() for _ in range(2)]
        for p in self.p:
            p.hand = [deck.pop() for _ in range(7)]
        self.array = [deck.pop() for _ in range(5)]
        self.source, self.reserve, self.rr = deck, [], []
        self.drought = self.over = False
        self.turns = [0, 0]
        self.pre = [0, 0]
        self.res_at = 0
        self.first = [{"v1": {}, "v2": {}, "own": {}} for _ in range(2)]
        self.held = [{"v1": Counter(), "v2": Counter()} for _ in range(2)]
        self.why = Counter()
        for p in self.p:
            w = min(p.hand, key=lambda c: self.val(p, c))
            p.hand.remove(w)
            self.reserve.append(w)

    @staticmethod
    def val(p, c):
        h = list(p.hand)
        h.remove(c)
        return p.card_value(c, h)

    def dry(self):
        if not self.source and not self.drought:
            self.drought = True
            self.pre = list(self.turns)
            self.rr = self.array + self.reserve
            self.res_at = len(self.rr)
            self.array, self.reserve = [], []
            self.rng.shuffle(self.rr)

    def draw(self, p):
        p.hand.append(self.source.pop())
        self.dry()

    def take(self, p, c, refill=True):
        self.array.remove(c)
        p.hand.append(c)
        if refill and self.source:
            self.array.append(self.source.pop())
            self.dry()

    def discards(self, p, k):
        order = sorted(p.hand, key=lambda c: (c[0] == WILD, self.val(p, c)))   # a wild goes last
        return order[:k] if len(order) >= k else None

    def peek(self, p, pile):
        """Inner Flame (either version): look at the top card, may bury it, then draw."""
        if len(pile) > 1 and p.card_value(pile[-1]) < 2:
            pile.insert(0, pile.pop())

    def turn(self, i):
        p, seal = self.p[i], self.seals[i]
        p.counters = p.capacity()
        self.turns[i] += 1
        if self.drought:
            if seal == "Inner Flame":
                self.peek(p, self.rr)
            p.hand.append(self.rr.pop())
            p.learn_phase(True)
            self.over = not self.rr
            return self.note(i)
        if seal == "Continuity v0.1":
            d = self.discards(p, 1)
            if d and len(p.hand) > 3:
                p.hand.remove(d[0])
                self.source.insert(0, d[0])
        best = max(self.array, key=p.card_value)
        if p.card_value(best) >= 3:
            self.take(p, best)
        else:
            if seal == "Inner Flame":
                self.peek(p, self.source)
            self.draw(p)
        if seal == "Continuity v0.2" and not self.drought:
            d = self.discards(p, 1)
            if d and self.val(p, d[0]) < 2:
                p.hand.remove(d[0])
                self.source.insert(0, d[0])
                self.draw(p)
        if not self.drought:
            self.cast(p, seal)
        p.learn_phase(self.drought)
        self.over = self.drought and not self.rr
        self.note(i)

    def cast(self, p, seal):
        casts = p.counters
        for s in sorted(p.book, key=lambda s: (s.kind not in "CP", -s.size)):
            if not casts or self.drought:
                return
            if s.kind == "E":
                continue
            k = 2 if s.size == 3 else 1
            if s.kind in "CP":
                n = 2 if s.size >= 6 else 1
                if len(self.source) < n + (s.kind == "P"):
                    continue
                if s.kind == "P" and len(p.hand) + n < k:
                    continue
                for j in range(n):
                    b = max(self.array, key=p.card_value)
                    if seal == "Symmetry" and s.kind == "C" and j == 0 and p.card_value(b) >= 3:
                        self.take(p, b)
                    else:
                        self.draw(p)
                casts -= 1
                if s.kind == "C":
                    continue
            else:
                top = self.reserve[-BREADTH[seal]:] if seal in BREADTH else []
                b = max(self.array + top, key=p.card_value)
                d = self.discards(p, k)
                if d is None or p.card_value(b) < 3 or max(self.val(p, c) for c in d) > 1.5:
                    continue
                casts -= 1
                if b in top:
                    self.reserve.remove(b)
                    p.hand.append(b)
                    for c in d:
                        p.hand.remove(c)
                        self.reserve.append(c)
                    x = max(self.array, key=lambda c: self.p[1 - self.p.index(p)].card_value(c))
                    self.array.remove(x)
                    self.reserve.append(x)
                    self.array.append(self.source.pop())
                    self.dry()
                    continue
            d = self.discards(p, k)
            for c in d:
                p.hand.remove(c)
                self.reserve.append(c)
            self.take(p, max(self.array, key=p.card_value))

    def note(self, i):
        p, t = self.p[i], self.turns[i]
        for v, fn in (("v1", v1_claims), ("v2", v2_claims)):
            for name, kinds in fn(p.book).items():
                self.first[i][v].setdefault(name, t)
                self.held[i][v][name] += 1
                if v == "v1" and self.first[i][v][name] == t:
                    self.why[name, "/".join(sorted(kinds))] += 1
            if "two" not in self.first[i] or v not in self.first[i]["two"]:
                if two_at_once(p.book, v):
                    self.first[i].setdefault("two", {})[v] = t
        if not self.drought:
            for name in owned_can(p.hand + [c for s in p.book for c in s.cards]):
                self.first[i]["own"].setdefault(name, t)

    def play(self):
        i = 0
        while not self.over:
            self.turn(i)
            i ^= 1
        n = len(self.source) + len(self.rr) + len(self.array) + len(self.reserve) + \
            sum(len(p.hand) + sum(s.size for s in p.book) for p in self.p)
        assert n == 62, n
        return self


NAMES = ["Unbroken Run", "Spanning Arc", "Twin Pillars", "Inward Turn", "Threefold Voice", "Great Work"]


def job(args):
    """One batch of games, reduced to plain numbers so batches can run in parallel."""
    style, seals, seed, lo, hi = args
    out = []
    for t in range(lo, hi):
        g = Duel(random.Random(seed * 100003 + t), seals, style).play()
        out.append(dict(score=[p.score() for p in g.p],
                        pt=[sum(s.score() for s in p.book if s.kind == "P") for p in g.p],
                        pre=sum(g.pre) / 2, rr=g.res_at, first=g.first, why=g.why))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--trials", type=int, default=1500)
    ap.add_argument("--seed", type=int, default=20261227)
    ap.add_argument("--jobs", type=int, default=4)
    a = ap.parse_args()
    seals = ("Inner Flame", "Continuity v0.1", "Continuity v0.2", "Breadth top 1",
             "Breadth top 3", "Symmetry")
    setups = [(None, None)] + [x for s in seals for x in ((s, None), (None, s))]
    step = max(1, a.trials // a.jobs)
    keys = [(style, su, a.seed, lo, min(lo + step, a.trials))
            for style in STYLES for su in setups for lo in range(0, a.trials, step)]
    res = defaultdict(list)
    with ProcessPoolExecutor(a.jobs) as ex:
        for k, r in zip(keys, ex.map(job, keys)):
            res[k[0], k[1]] += r
    print(f"trials {a.trials} per setup, seed {a.seed}")
    for style in STYLES:
        base = res[style, (None, None)]
        both = [(g, i) for g in base for i in (0, 1)]
        N = len(both)
        score = [g["score"][i] for g, i in both]
        print(f"\n===== style: {style} =====")
        print(f"plain game: mean score {st.mean(score):.1f}, PT share "
              f"{100*sum(g['pt'][i] for g, i in both)/sum(score):.0f}%, turns each before Drought "
              f"{st.mean(g['pre'] for g in base):.1f}, Released Reserve {st.mean(g['rr'] for g in base):.1f}")
        why = sum((g["why"] for g in base), Counter())
        for v, title in (("v1", "CLAIMS v0.1, without trying"), ("v2", "CLAIMS v0.2, without trying"),
                         ("own", "REACH v0.2: owns the cards before the Drought")):
            print(f" {title} (share of players; median first turn)")
            for n in NAMES:
                f = [g["first"][i][v][n] for g, i in both if n in g["first"][i][v]]
                w = ""
                if v == "v1" and f:
                    c = Counter({k: x for (m, k), x in why.items() if m == n})
                    w = "  first met by " + ", ".join(f"{k} {100*x/sum(c.values()):.0f}%"
                                                      for k, x in c.most_common(3))
                print(f"  {n:16s} {100*len(f)/N:4.0f}%  turn {st.median(f) if f else '-'}{w}")
            if v != "own":
                f = [g["first"][i]["two"][v] for g, i in both if v in g["first"][i].get("two", {})]
                print(f"  two at once      {100*len(f)/N:4.0f}%  turn {st.median(f) if f else '-'}")
        print(" EFFECTS: one player has the Seal all game, the other none (lead, 95% interval)")
        for s in seals:
            rows = [(g, 0) for g in res[style, (s, None)]] + [(g, 1) for g in res[style, (None, s)]]
            lead = [g["score"][i] - g["score"][1 - i] for g, i in rows]
            ci = 1.96 * st.stdev(lead) / len(lead) ** 0.5
            share = 100 * sum(g["pt"][i] for g, i in rows) / sum(g["score"][i] for g, i in rows)
            print(f"  {s:16s} lead {st.mean(lead):+5.1f} +-{ci:.1f}  PT share {share:.0f}%  turns before "
                  f"Drought {st.mean(g['pre'] for g, _ in rows):.1f}  Released Reserve "
                  f"{st.mean(g['rr'] for g, _ in rows):.1f}")


if __name__ == "__main__":
    main()
