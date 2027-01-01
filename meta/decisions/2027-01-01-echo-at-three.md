---
title: Echo at three players, and Echo without 2 more wilds, on trial on the online card table
type: decision
date: 2027-01-01
status: experiment
thread: expansions
---

# 2027-01-01 — Echo at three and four players, with or without 2 more wilds

Source: Sam, 2027-01-01: "I wouldn't mind splitting it into 2 player, 3-4 player, and 5-6 player but having 4-player with it's own set-up doesn't feel right", then "I think we should focus on balancing 2-4 players first then worry about 5-6."

**The rulebook has not changed.** Three players can now try Echo as four already could (`2027-01-01-echo-at-four.md`), so that three and four share one setup: 15 Echo cards, one starting counter, Enchantments of up to 5 cards.

Both counts have two versions to compare. Which one to keep is Sam's choice:

| Deck | Cards | Wilds |
| --- | --- | --- |
| With Echo | 77 | the usual 2 |
| With Echo and 2 more wilds (the version four players had) | 79 | 4 |

Simulated with the test rules, 300 games each, players as careful as the table's "Steady" computer. Turns before the Drought are per player.

| Players, wilds | Turns before the Drought | Score | Points from Perfect Transmutations |
| --- | --- | --- | --- |
| 3, 2 wilds | 8.9 | 39 | 41% |
| 3, 4 wilds | 8.8 | 45 | 51% |
| 4, 2 wilds | 6.7 | 23 | 35% |
| 4, 4 wilds | 6.8 | 27 | 45% |

The computer player on the table gives about the same: 8.5 turns and 41 points at three, 6.5 and 24 at four (2 wilds, 40 games each).

## How it is built

- Two switches, `echo3` and `fewwilds`; see `2027-01-01-rule-switches.md`. The usual page offers the three decks under "Which deck?" at three and four players.
- The computer player is told both (`TOLD` in `computer.js`).
- The Ascension Trials accept Echo Spellbooks from three players.

Values 1–20 at five and six players are set aside, unfinished, on the branch `numbers-to-20`.

## Canon delta

None while this is an experiment.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tools/computer-player/`, `web-apps/v2/trials/app.js`, the tests, and the replay tools in `simulation/look-ahead/`
