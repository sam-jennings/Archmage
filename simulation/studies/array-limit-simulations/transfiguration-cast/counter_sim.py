#!/usr/bin/env python3
"""Can the other players counter the top strategy? 3 players, base game (rulebook v3.3).

The top strategy ("runs E-" in strategy_sim.py): Perfect Transmutations and Conjurations only, no
Enchantments before the Drought. Everyone plans the Drought freely.

A blocker adds WEIGHT x (what a card is worth to the top player) whenever it chooses from the Array,
in Collection and when casting. It uses only public information: the top player's Spellbook and
the cards it saw them take from the Array that they still hold. It assumes it knows what they are
building. Otherwise it plays its own style. Blocking is only possible before the Drought.

Line-ups are written "next,last": what the player straight after the top player does, then the
player straight before them. "block1:mixed" is an all-round player blocking with weight 1.

Usage: python3 counter_sim.py --trials 600 --lineups "mixed,mixed;mixed,block1:mixed"
"""
import argparse
import statistics as st
from concurrent.futures import ProcessPoolExecutor

import base_3p_sim as b3
import drought_plan_sim as dp
import strategy_sim as ss

TOP = "runs E-"


def add_blocker(name):
    if name in b3.STYLE:
        return
    if not name.startswith("block"):
        return ss.add_style(name)
    head, style = name.split(":")
    weight = float(head[5:])
    ss.add_style(style)

    class Blocker(b3.STYLE[style]):
        target = None

        def card_value(self, card, hand=None):
            own = super().card_value(card, hand)
            if hand is not None or self.target is None:      # a hand is passed when choosing discards
                return own
            return own + weight * self.target.card_value(card, [c for c in self.target.seen if c in self.target.hand])
    b3.STYLE[name] = Blocker


_init, _take = dp.Snap.__init__, dp.Snap.take


def init(self, rng, styles):
    _init(self, rng, styles)
    for p in self.p:
        p.seen = []
    for p in self.p:
        if hasattr(p, "target"):
            p.target = self.p[styles.index(TOP)]


def take(self, p, c, refill=True):
    p.seen.append(c)
    _take(self, p, c, refill)


dp.Snap.__init__, dp.Snap.take = init, take


def one(args):
    order, seed, t = args
    for s in order:
        add_blocker(s)
    k = t % 3                                       # rotate who goes first
    styles = order[-k:] + order[:-k] if k else order
    g, draws = ss.setup(styles, seed, t)
    rows = []
    for i in range(3):
        book, hand = ss.planned(g, draws, i)
        rows.append((ss.val(ss.shape(book)), len(hand) + sum(len(s[2]) for s in book)))
    return rows[k:] + rows[:k]                      # back to top, next, last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--trials", type=int, default=600)
    ap.add_argument("--seed", type=int, default=20261301)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--lineups", default="mixed,mixed")
    a = ap.parse_args()
    print(f"{a.trials} games each, seed {a.seed}. For the top player / the player after / the player before: win rate; mean score; cards owned")
    with ProcessPoolExecutor(a.jobs) as ex:
        for lu in a.lineups.split(";"):
            order = [TOP] + lu.split(",")
            gs = list(ex.map(one, [(order, a.seed, t) for t in range(a.trials)], chunksize=10))
            win = [[ss.share_of_win([r[0] for r in g], i) for g in gs] for i in range(3)]
            f = lambda xs, spec: " / ".join(format(x, spec) for x in xs)
            print(f"{lu:32s} {f([st.mean(w) for w in win], '.0%')} (s.e. {st.stdev(win[0])/len(gs)**.5:.1%}); "
                  f"{f([st.mean(g[i][0] for g in gs) for i in range(3)], '.1f')}; "
                  f"{f([st.mean(g[i][1] for g in gs) for i in range(3)], '.1f')}", flush=True)


if __name__ == "__main__":
    main()
