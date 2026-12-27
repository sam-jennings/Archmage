---
title: Remote playtests — a shared card table on the v2 site
type: decision
date: 2026-12-27
status: canon
thread: expansions
---

# 2026-12-27 — Remote playtests: build a shared card table

Source: Sam, 2026-12-27, choosing "Build a shared card table" (Lauren suggested a digital
version so they can playtest remotely).

## Decision

- Build a two-player card table as a page on the v2 site: `web-apps/v2/table/`.
- **It helps, it does not police.** It deals, hides hands, names spells, counts capacity and
  scores. When a move breaks a rule it says so and lets the players go ahead. Reason: these
  sessions test unfinished expansions, and an engine that enforces rules would need
  reprogramming for each one.
- Not chosen: the existing Screentop table (everything tracked by hand) and an online mode for
  `web-apps/archmage-ascension/` (every expansion rule programmed first). Both are left as they are.
- Order: plain game, then The Schism (with a switch: keep the Rift in the Drought, or draw 2
  each), then The Schools and The Last Rites, then a third seat, then Spell Duels + blank cards.
- Sam waited to publish until The Schism was in, then asked for an easier table and the next two
  expansions (2026-12-27). All three are built, one per game.

## How it works

- Rules numbers come from `web-apps/v2/data/current.js`. `table/game.js` replays a list of moves;
  `table/net.js` keeps that list in the Trials companion's Firebase database under `rooms/ct-<code>`.
- Raise `TABLE_VERSION` in `game.js` whenever the same moves would give a different table.
- Hidden hands rely on trust: the page hides them, but the room's data can be read by anyone
  technical who has the code. Fine for family, not for strangers.

## Working rules the table uses (not canon, not changes to the drafts)

From the phone playtest pack's "agree for today" boxes, plus what the table had to settle:

- **The Schism:** 5 cards in the Array. When a Rift takes the last cards, both players finish a
  Learning phase. In the draw-2 version, draws start the round after the Drought begins, the
  Severance holder keeps playing first, and whoever draws the last card ends the game.
- **The Last Rites:** whoever draws the last card may still perform a Rite that turn (the v0.2
  draft predates rulebook v3.3 here), except Long Dusk.

## Canon delta

None. No rule, term or version changes.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tests/table.test.mjs`, the 8 missing card pictures in
  `web-apps/v2/assets/art/table/`
- [x] The Schism, The Schools and The Last Rites on the table
- [x] `web-apps/v2/tools/check-rules-data.mjs`, `web-apps/v2/sw.js`: the table is online-only
