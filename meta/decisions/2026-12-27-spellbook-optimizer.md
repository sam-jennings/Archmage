---
title: Spellbook Optimizer on current scoring, with a counter limit
type: decision
date: 2026-12-27
status: canon
---

# 2026-12-27: Spellbook Optimizer on current scoring, with a counter limit

**Asked by Sam:** "Spellbook optimiser can be updated to current scoring and include a counter limit."

## What it does now
- Reads scores, deck limits and capacity from the site's rules data (v3.3), so it follows rules changes.
- Takes the hand, the Spellbook, the player count and the counters free to spend.
- Plans a last turn with Learn, Empower, Reshape and Unlearn. An action that shrinks an
  Enchantment also takes the capacity it loses, at once.
- Equal points are ranked by most spells, then by fewest counters used.

## Readings chosen (not rule changes)
- "Counter limit" means the counters free for learning actions this turn.
- A spell needs at least one card that is not a wild, because the rules don't settle wilds alone.
- Expansion points, such as a School's Lean, are not counted.
- The search stops after 4 seconds and says so when it could not try everything.

## Propagation
- [x] `web-apps/spellbook-optimizer.html` (same address) and `web-apps/v2/studio/optimizer*.js`
- [x] `web-apps/v2/tests/optimizer.test.mjs`: compared with every legal turn in the card table's rules
- [x] Studio text in `web-apps/v2/data/library.js`: old-score warning removed
- [x] Replaces "Kept, with its warning" in `2026-12-27-archive-old-links.md`
- Rulebook, `canon.yml` and Scoring System Reference: no change
