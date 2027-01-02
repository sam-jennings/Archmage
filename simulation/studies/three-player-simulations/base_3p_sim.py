#!/usr/bin/env python3
"""Base game (rulebook v3.3, 62 cards) at 2 to 4 players, to compare with logged playtests.

Reuses the two existing simulated players, unchanged in how they choose:
  mixed  solo_rival_sim.Player: learns whatever scores most now, never takes a spell apart
  runs   rituals_2p_sim.RunBuilder: learns no Transfigurations, unlearns Conjurations to make
         Perfect Transmutations
Neither looks ahead, blocks another player, or plans for the last turn.

Usage: python3 base_3p_sim.py --trials 5000 --seed 20261227
Needs solo_rival_sim.py and rituals_2p_sim.py beside it. Same seed, same output.
"""
import argparse
import random
import statistics as st

import rituals_2p_sim as two
import solo_rival_sim as base
from solo_rival_sim import WILD, Player


class Counted:
    """Counts learning actions without changing any choice."""
    acts = 0
    unlearns = 0

    def best_action(self, drought):
        fn = super().best_action(drought)
        if fn is None:
            return None

        def run():
            self.acts += 1
            fn()
        return run


class Mixed(Counted, Player):
    pass


class Runs(Counted, two.RunBuilder):
    def learn_phase(self, drought):
        before = self.counters
        order = [id(s) for s in self.book]
        a0 = self.acts
        super().learn_phase(drought)
        gone = len(set(order) - {id(s) for s in self.book})   # only an Unlearn removes a spell
        self.unlearns += gone
        self.acts += gone
        assert self.acts - a0 <= before


STYLE = {"mixed": Mixed, "runs": Runs}


def deck_for(n):
    """Rulebook v3.3 set-up: four energies and 2 wilds at 2-4 players, five and 4 wilds at 5-6."""
    energies, wilds = (4, 2) if n <= 4 else (5, 4)
    return [(e, r) for e in range(energies) for r in range(1, 16)] + [(WILD, 0)] * wilds


class Table(two.Duel):
    def __init__(self, rng, styles):
        n = len(styles)
        deck = deck_for(n)
        rng.shuffle(deck)
        self.rng, self.n = rng, n
        self.seals = [None] * n
        self.p = [STYLE[s]("normal", "honest") for s in styles]
        for p in self.p:
            p.hand = [deck.pop() for _ in range(7)]
        self.array = [deck.pop() for _ in range(5)]
        self.source, self.reserve, self.rr = deck, [], []
        self.drought = self.over = False
        self.turns, self.pre, self.res_at = [0] * n, [0] * n, 0
        self.casts, self.cast_slots, self.learn_slots = [0] * n, [0] * n, [0] * n
        self.idle = [[] for _ in range(n)]          # one flag per Drought turn
        self.trace = [[] for _ in range(n)]          # score after each own turn
        for p in self.p:
            w = min(p.hand, key=lambda c: self.val(p, c))
            p.hand.remove(w)
            self.reserve.append(w)

    def turn(self, i):
        if not self.drought:
            self.cast_slots[i] += self.p[i].capacity()
        self.learn_slots[i] += self.p[i].capacity()
        a0 = self.p[i].acts
        was = self.drought
        super().turn(i)
        if was:
            self.idle[i].append(self.p[i].acts == a0)

    def cast(self, p, seal):
        """Same choices as Duel.cast without Seals, plus a count of casts."""
        i, casts = self.p.index(p), p.counters
        for s in sorted(p.book, key=lambda s: (s.kind not in "CP", -s.size)):
            if not casts or self.drought:
                return
            if s.kind == "E":
                continue
            k = 2 if s.size == 3 else 1
            if s.kind in "CP":
                n = 2 if s.size >= 6 else 1
                if len(self.source) < n + (s.kind == "P") or \
                        (s.kind == "P" and len(p.hand) + n < k):
                    continue
                for _ in range(n):
                    self.draw(p)
                casts -= 1
                self.casts[i] += 1
                if s.kind == "C":
                    continue
            else:
                d = self.discards(p, k)
                if d is None or p.card_value(max(self.array, key=p.card_value)) < 3 or \
                        max(self.val(p, c) for c in d) > 1.5:
                    continue
                casts -= 1
                self.casts[i] += 1
            for c in self.discards(p, k):
                p.hand.remove(c)
                self.reserve.append(c)
            self.take(p, max(self.array, key=p.card_value))

    def note(self, i):
        self.trace[i].append(self.p[i].score())

    def play(self):
        i = 0
        while not self.over:
            self.turn(i)
            i = (i + 1) % self.n
        total = len(self.source + self.rr + self.array + self.reserve) + \
            sum(len(p.hand) + sum(s.size for s in p.book) for p in self.p)
        assert total == len(deck_for(self.n)), total
        return self


def valid(s):
    nat = [c for c in s.cards if c[0] != WILD]
    if s.kind == "E":
        return 3 <= s.size <= 4 and len({c[1] for c in nat}) <= 1
    if s.kind == "T" and len({c[0] for c in nat}) == 1:
        return False                                 # would really be a Perfect Transmutation
    if s.kind == "C":
        return s.size >= 3 and len({c[0] for c in nat}) <= 1
    ok = s.size >= 3 and s.hi - s.lo + 1 == s.size and \
        len({c[1] for c in nat}) == len(nat) and all(s.lo <= c[1] <= s.hi for c in nat) and 1 <= s.lo and s.hi <= 15
    return ok and (s.kind == "T" or len({c[0] for c in nat}) == 1)


def pct(xs, q):
    return sorted(xs)[int(q * (len(xs) - 1))]


def run(styles, trials, seed):
    games = []
    for t in range(trials):
        g = Table(random.Random(seed * 100003 + t), styles).play()
        assert all(valid(s) for p in g.p for s in p.book)
        games.append(g)
    return games


def report(name, games):
    seats = [(g, i) for g in games for i in range(g.n)]
    sc = [g.p[i].score() for g, i in seats]
    win = [max(p.score() for p in g.p) for g in games]
    gap = [max(p.score() for p in g.p) - min(p.score() for p in g.p) for g in games]
    kind = {k: sum(s.score() for g, i in seats for s in g.p[i].book if s.kind == k) / max(1, sum(sc)) for k in "PETC"}
    m = lambda f: st.mean(f(g, i) for g, i in seats)
    print(f"\n{name} ({len(games)} games)")
    print(f"  score per player: mean {st.mean(sc):.1f}, middle half {pct(sc,.25)}-{pct(sc,.75)}, 5%-95% {pct(sc,.05)}-{pct(sc,.95)}")
    print(f"  winner: mean {st.mean(win):.1f}, 5%-95% {pct(win,.05)}-{pct(win,.95)}; first-to-last gap median {pct(gap,.5)}; gap<=6 in {sum(x<=6 for x in gap)/len(gap):.0%}")
    if games[0].n == 3:
        tot = [sum(p.score() for p in g.p) for g in games]
        print(f"  average seat at or below 31 in {sum(x<=92 for x in tot)/len(tot):.0%}; share of seats below 27 / 32 / 33: {sum(x<27 for x in sc)/len(sc):.0%} / {sum(x<32 for x in sc)/len(sc):.0%} / {sum(x<33 for x in sc)/len(sc):.0%}; table total: mean {st.mean(tot):.0f}; at or below 92 in {sum(x<=92 for x in tot)/len(tot):.0%}; winner <=33 in {sum(x<=33 for x in win)/len(win):.0%}")
    print("  points from: " + ", ".join(f"{n} {kind[k]:.0%}" for k, n in (("P","PT"),("E","Ench"),("T","Transf"),("C","Conj"))))
    print(f"  rounds before Drought {st.mean(max(g.pre) for g in games):.1f}, turns in Drought per player {m(lambda g,i: g.turns[i]-g.pre[i]):.1f}")
    print(f"  casts per player {m(lambda g,i: g.casts[i]):.1f}; casting counters unused {1-sum(g.casts[i] for g,i in seats)/sum(g.cast_slots[i] for g,i in seats):.0%}; learning counters unused {1-sum(g.p[i].acts for g,i in seats)/sum(g.learn_slots[i] for g,i in seats):.0%}")
    print(f"  cards in book {m(lambda g,i: sum(s.size for s in g.p[i].book)):.1f}, in hand {m(lambda g,i: len(g.p[i].hand)):.1f}")
    print(f"  score at the Drought {m(lambda g,i: g.trace[i][g.pre[i]-1]):.1f}, gained in it {m(lambda g,i: g.trace[i][-1]-g.trace[i][g.pre[i]-1]):.1f}")
    idle = [g.idle[i] for g, i in seats]
    print(f"  Drought turns with no learning action {sum(map(sum, idle))/sum(map(len, idle)):.0%}; nobody learns in the first two Drought rounds in {sum(all(all(x[:2]) for x in g.idle) for g in games)/len(games):.0%}")
    seat = [st.mean(g.p[i].score() for g in games) for i in range(games[0].n)]
    print("  mean by turn order: " + ", ".join(f"{x:.1f}" for x in seat))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--trials", type=int, default=5000)
    ap.add_argument("--seed", type=int, default=20261227)
    a = ap.parse_args()
    for name, styles in (("3 players, all mixed", ["mixed"] * 3), ("3 players, all runs", ["runs"] * 3),
                         ("3 players, runs + mixed + mixed", ["runs", "mixed", "mixed"]),
                         ("2 players, all mixed", ["mixed"] * 2), ("2 players, all runs", ["runs"] * 2)):
        report(name, run(styles, a.trials, a.seed))
