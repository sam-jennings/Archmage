#!/usr/bin/env python3
"""Rules that could even out turn order without treating any seat differently (base game, v3.3).

Every seat is the strong player of engine_sim.py. Rules are joined with "+", for example "rotate+whole":
  now      the current rules
  rotate   the start player marker passes left after every round
  snake    the turn order reverses after every round
  lowest   each round is played in order of points in the Spellbook, lowest first (ties: seat order)
  late     the current order until the Drought, then the opposite order from the next round on
  whole    the game ends when a new round would start with fewer Released Reserve cards than players,
           so everyone has the same number of turns
  endN     at the end of a round, if the Source holds N or fewer cards per player, the Drought begins
           (the rest of the Source joins the Released Reserve). N may be a decimal
  finish   when the Source runs dry, the Arcane Reserve is shuffled into a new Source and the round is
           finished; the Drought begins after it (at once if that runs dry too)
  nocastN  nobody casts in the first N rounds
The simulated player does not adapt its play to the rule, except that it knows its Drought turns.
Under "lowest" it counts only the Drought turns it is sure of.
"""
import argparse
import random
import statistics as st
from concurrent.futures import ProcessPoolExecutor

import drought_plan_sim as dp
import engine_sim as e
import strategy_sim as ss


class Fair(e.EngineTable):
    rules = ()
    last_round = False

    def dry(self):
        if "finish" in self.rules and not self.source and not self.drought and not self.last_round and self.reserve:
            self.last_round = True
            self.source, self.reserve = self.reserve, []
            self.rng.shuffle(self.source)
        super().dry()

    def order(self, r, prev):
        n, seats = self.n, list(range(self.n))
        if "lowest" in self.rules and r:
            return sorted(seats, key=lambda i: (self.p[i].score(), i))
        if "rotate" in self.rules:
            return seats[r % n:] + seats[:r % n]
        if "snake" in self.rules:
            return seats[::-1] if r % 2 else seats
        if "late" in self.rules and self.dry_round is not None and r > self.dry_round:
            return seats[::-1]
        return seats

    def learn(self, i, later):
        p = self.p[i]
        book, hand = p.tup(), tuple(p.hand)
        owned = hand + tuple(c for s in book for c in s[2])
        b2, h2 = dp.plan(book, hand, dp.grant(book), later)[2]
        dp.check(b2, h2, owned)
        p.set_book(b2)
        p.hand = list(h2)

    def later(self, i, rest, r):
        """Drought turns seat i can count on after this moment (rest = seats still to play this round)."""
        cards, turns = len(self.rr), 0
        for j in rest:
            if cards:
                cards -= 1
                turns += j == i
        if "lowest" in self.rules:
            return turns + cards // self.n
        while cards:
            r += 1
            if "whole" in self.rules and cards < self.n:
                break
            for j in self.order(r, None):
                if cards:
                    cards -= 1
                    turns += j == i
        return turns

    def play(self):
        end = next((float(x[3:]) for x in self.rules if x.startswith("end")), None)
        quiet = next((int(x[6:]) for x in self.rules if x.startswith("nocast")), 0)
        r, self.dry_round = 0, None
        self.dry_turns, self.start = [0] * self.n, None
        while True:
            if self.drought and (not self.rr or ("whole" in self.rules and len(self.rr) < self.n)):
                break
            order = self.order(r, None)
            for k, i in enumerate(order):
                rest = order[k + 1:]
                if self.drought:
                    if not self.rr:
                        break
                    self.p[i].hand.append(self.rr.pop())
                    self.dry_turns[i] += 1
                    self.learn(i, self.later(i, rest, r))
                    continue
                self.no_casting = r < quiet
                self.turn(i)
                if self.drought:
                    self.dry_round = r
                    self.start = [p.score() for p in self.p]
                    self.learn(i, self.later(i, rest, r))
            if not self.drought and (self.last_round or end is not None and len(self.source) <= end * self.n):
                self.rr = self.array + self.reserve + self.source
                self.pre, self.res_at = list(self.turns), len(self.rr)
                self.array, self.reserve, self.source = [], [], []
                self.rng.shuffle(self.rr)
                self.drought, self.dry_round = True, r
                self.start = [p.score() for p in self.p]
            r += 1
        self.rounds = r
        total = len(self.source + self.rr + self.array + self.reserve) + sum(len(p.owned()) for p in self.p)
        assert total == len(e.b3.deck_for(self.n))
        return self


def one(args):
    n, seed, t, rule = args
    e.set_players(n)
    e.make("eng")
    Fair.rules = tuple(rule.split("+"))
    g = Fair(random.Random(seed * 100003 + t), ["eng"] * n).play()
    return [(p.score(), g.pre[i], g.dry_turns[i], g.casts[i], g.start[i]) for i, p in enumerate(g.p)] + [g.rounds]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--players", default="2,3,4,5,6")
    ap.add_argument("--trials", type=int, default=600)
    ap.add_argument("--seed", type=int, default=20261231)
    ap.add_argument("--rules", default="now")
    a = ap.parse_args()
    with ProcessPoolExecutor(4) as ex:
        for n in map(int, a.players.split(",")):
            N = a.trials if n > 2 else a.trials // 2
            print(f"\n{n} players, {N} games each, seed {a.seed}, even chance {1/n:.0%}")
            for rule in a.rules.split(","):
                gs = list(ex.map(one, [(n, a.seed, t, rule) for t in range(N)], chunksize=5))
                w = [st.mean(ss.share_of_win([x[0] for x in g[:n]], i) for g in gs) for i in range(n)]
                off = sum(abs(x - 1 / n) for x in w) / 2
                m = lambda j: st.mean(g[i][j] for g in gs for i in range(n))
                gap = st.mean((lambda s: s[-1] - s[-2])(sorted(x[0] for x in g[:n])) for g in gs)
                lead = st.mean(st.mean(ss.share_of_win([x[0] for x in g[:n]], i) for i in range(n) if g[i][4] == max(x[4] for x in g[:n])) for g in gs)
                print(f"  {rule:20s} wins {' / '.join(f'{x:.0%}' for x in w)}; misplaced {off:.1%}; first-last {w[0]-w[-1]:+.0%}; score {m(0):.1f}; lead {gap:.1f}; "
                      f"turns {m(1):.1f}+{m(2):.1f}; casts {m(3):.1f}; leader at Drought wins {lead:.0%}", flush=True)


if __name__ == "__main__":
    main()
