---
title: A switch for each rule on trial, on the online card table
type: decision
date: 2027-01-01
status: experiment
thread: expansions
---

# 2027-01-01 — Rule switches on the online card table, for the designer

Source: Sam, 2027-01-01: "I'm thinking of adding toggles to turn on and off different rule changes I'm testing so I can try out different combinations." Sam said yes to these six.

**The rulebook has not changed.** All six are for the plain game only.

| Switch | Key | Changes something at |
| --- | --- | --- |
| Five-card deal | `five` | 3 to 6 players (two are still dealt seven) |
| No wild in the opening Array | `nowild` | 2 to 6 |
| End check | `endcheck` | 2 to 6 |
| Echo at four players | `echo4` | 4 |
| New Transfiguration trade | `newtrade` | 2 to 6 |
| One starting counter | `counter` | 5 and 6 |

The new trade (called the exchange in Sam’s list of changes): a Transfiguration discards 1 card and takes 1 from the Array; with four or more cards it takes 2, one at a time, and the Array refills in between. A Perfect Transmutation does the same after it draws. This is the version in that list and in the simulations. It has not been simulated at five and six players.

## Who sees what

- The switches show only on a page opened with `?designer` (`table/index.html?designer`). The links the table shares never have it. It is hidden, not locked: anyone who knows the address can use it.
- A choice is saved at the table, so everyone who joins gets those rules. They see the list of rules but can't change them, and the other games and rule choices are hidden.
- "Let players choose" gives the usual page back. Testers on the normal link still have "Test rules" and "With Echo", as before.
- The log of every game, copied or sent, lists all six switches as on, off or without effect at that player count.

## How it is built

- `SWITCHES` in `game.js` is the one list. A `start` move carries `rules: [...]`, with its own version number, so an older open page asks to be reloaded. Games from before (`variant: 'deal5'`, `echo: true`) replay exactly as they did.
- A `rules` move fixes the rules for a table's next deals; `null` lets them go.
- Four rules change how to play, so the computer player is told them: `TOLD` in `computer.js` adds 10, 20, 40 and 80 to the level, and `player.cpp` reads them. The others only change the deal.
- A new switch needs: `SWITCHES`, its effect in `game.js`, its words in `strings.en.js`, and, if it changes how to play, `TOLD`, `player.cpp` and a rebuild. The test that plays every mix then covers it.

## Canon delta

None while this is an experiment.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tools/computer-player/` and their tests
