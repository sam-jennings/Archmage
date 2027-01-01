---
title: Test rules for longer, fairer games with three or more players
type: decision
date: 2027-01-01
status: experiment
thread: expansions
---

# 2027-01-01 — Test rules on the online card table: smaller deal, no opening Wild, end check

Source: Sam, 2027-01-01, after four-player solo games where the Drought came too soon and the last seat felt hard. Sam said yes to adding these three to the card table as a test option.

**The rulebook has not changed.** This is an option beside today's rules, for the plain game only.

1. **Deal five cards at three to six players** (bind one, keep four). Two players are still dealt seven: with five, simulated two-player games ran longer and the winning margin grew from about 27 to 34 points.
2. **No Wild in the opening Array.** Replace it from the Source, then shuffle it back in.
3. **End check.** Before each Drought round, if there isn't a card for everyone, the game ends. Everyone gets the same number of turns.

Simulated with the quick players, first seat against last: 36% / 15% to 29% / 21% at four players. The last seat there gets 4.6 turns before the Drought, up from 3.5.

Not chosen: reshuffling the Reserve to finish the round (full equal turns), which Sam finds messy, and a starting player that rotates each round, which is uneven at five.

## How it is built

Since later the same day, each rule has its own switch: see `2027-01-01-rule-switches.md`. Games from before keep the form below.

- `variant: 'deal5'` in the `start` move, with its own version number, so an older open page asks to be reloaded. Games under today's rules replay exactly as before.
- The computer player knows the end check (`describe()` adds 10 to the level; `player.cpp` then uses the rule `whole`).
- The header says "Test rules", and "Last round" when the end check will stop the game. The copied log names the rules.

## Canon delta

None while this is an experiment.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tools/computer-player/` and their tests
