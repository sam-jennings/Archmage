---
title: Echo at four players, on trial on the online card table
type: decision
date: 2027-01-01
status: experiment
thread: expansions
---

# 2027-01-01 — Echo at four players, as an option on the online card table

Source: Sam, 2027-01-01: "Yes, add echo at four as an option on the card table."

**The rulebook has not changed.** Four players use the deck without Echo; this option lets them try it, with today's rules or the test rules (`2027-01-01-test-rules-short-games.md`).

- The deck adds the 15 Echo cards and 2 more Wilds: 79 cards.
- Each player still starts with **one** counter, not the two of five and six players. In simulations a second counter favours whoever goes first.
- An Enchantment can have up to 5 cards, because there are five energies.

Simulated with the test rules at four players: 6.7 turns before the Drought instead of 5.0, and a score of 32 instead of 20. The computer player on the table gives 6.8 turns.

## How it is built

Since later the same day, each rule has its own switch: see `2027-01-01-rule-switches.md`. Games from before keep the form below.

- `echo: true` in the `start` move, for the plain game at exactly four seats, with its own version number.
- The computer player knows the deck (`describe()` adds 20 to the level).
- The header says "Echo", and the copied log has a line "Echo at four players".
- The Ascension Trials accept these Spellbooks with four players.

## Canon delta

None while this is an experiment.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tools/computer-player/`, `web-apps/v2/trials/app.js` and the tests
