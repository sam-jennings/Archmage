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
| Echo at three players (added later the same day) | `echo3` | 3 |
| Echo at four players | `echo4` | 4 |
| Echo without 2 more wilds (added later the same day) | `fewwilds` | 3 and 4, with Echo |
| New Transfiguration trade | `newtrade` | 2 to 6 |
| One starting counter | `counter` | 5 and 6 |

The new trade (called the exchange in Sam’s list of changes): a Transfiguration discards 1 card and takes 1 from the Array; with four or more cards it takes 2, one at a time, and the Array refills in between. A Perfect Transmutation does the same after it draws. This is the version in that list and in the simulations. It has not been simulated at five and six players.

## Who sees what

- The switches are hidden until someone presses the small "Designer options" button (Sam, 2027-01-01: make them publicly available, only after clicking a button). It sits at the bottom of the card table's first page, the wait-for-players page and the deal form, and is not shown once a table's rules are fixed. Pressing it turns the switches on for that page only: it adds `?designer` to that page's address, so a reload keeps them. Nothing is saved, and other players at the table don't get them.
- A page opened with `?designer` (`table/index.html?designer`) has them on from the start, as before. The links the table shares never have it. It is hidden, not locked: anyone can turn it on. A designer who comes back on the shared link to a table whose rules are fixed opens it with `?designer` to change them.
- A choice is saved at the table, so everyone who joins gets those rules. They see the list of rules but can't change them, and the other games and rule choices are hidden.
- "Let players choose" gives the usual page back. Testers on the normal link still have "Test rules" and "With Echo", as before.
- The log of every game, copied or sent, lists every switch as on, off or without effect at that player count.

## How it is built

- `SWITCHES` in `game.js` is the one list. A `start` move carries `rules: [...]`, with its own version number, so an older open page asks to be reloaded. Games from before (`variant: 'deal5'`, `echo: true`) replay exactly as they did.
- A `rules` move fixes the rules for a table's next deals; `null` lets them go.
- Four rules change how to play, so the computer player is told them: `TOLD` in `computer.js` adds 10, 20, 40 and 80 to the level, and `player.cpp` reads them. The others only change the deal.
- `fewwilds` has `needs`: alone it does nothing, so a deal leaves it out. Echo at three and the smaller deck have their own version number. See `2027-01-01-echo-at-three.md`.
- A new switch needs: `SWITCHES`, its effect in `game.js`, its words in `strings.en.js`, and, if it changes how to play, `TOLD`, `player.cpp` and a rebuild. The test that plays every mix then covers it.

## Canon delta

None while this is an experiment.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tools/computer-player/` and their tests
- [x] 2027-01-01: "Designer options" button in `web-apps/v2/table/app.js`, `strings.en.js`, `table.css`; test in `web-apps/v2/tests/table.test.mjs`. No offline-copy bump: `sw.js` leaves `table/` out.
