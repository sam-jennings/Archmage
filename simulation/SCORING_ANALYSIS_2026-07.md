---
title: Scoring analysis, July 2026 (the work behind the v3.1 score table)
type: analysis
status: historical
updated: 2027-01-02
thread: capacity-economy
sources: simulation/scoring_rebalance_stats.py, simulation/scoring_ev.py, results/scoring_stats.json, results/scoring_ev*.json
---

# Scoring analysis, July 2026

**This is a historical note.** It collects the July 2026 simulation work that led to the
v3.1 score table (approved by Sam on 2026-11-13, now part of rulebook v3.3). Nothing here
is a rule.

- The current score table is `rulebook/Scoring System Reference.md`.
- How the v3.1 table was derived from the scoring workbook is in
  `meta/experiments/vnext-scoring-economy/score-table-derivation.md`.
- The decision that applied it: `meta/decisions/2026-07-09-v3-1-scoring-economy-bump.md`,
  made canon by `meta/decisions/2026-11-13-v3-2-designer-approval.md`.
- Rig assumptions, which every number below inherits, are in `simulation/ASSUMPTIONS.md`.
  The deck-shape decision that chose the Echo deck is in `simulation/RESULTS.md`.

Ratios between spell families and between Reshape rules are the part to trust. Absolute
probabilities are indicative: reach is a chase ceiling for a greedy agent, not what real
players reach in play.

## Which tables were tested, and which was adopted

| Table | Where it lives | Example: TF7 / PT5 | Result |
|---|---|---|---|
| **v3.0 table** (the printed table in July 2026) | rulebook v3.0 (git history; local copies in `_archive/*-v3.0-2026-07-09/`) | 19 / 14 | Replaced. Priced long Transfigurations far above their difficulty. |
| Enchantment-5 = 26 add-on (Part 1) | this note, Part 1 | 19 / 14 | **Not adopted.** Overridden on 2026-07-03 (decision F4): canon kept Enchantment 12 / 18 at the time. |
| **Candidate** (flat Transfiguration, steep Perfect Transmutation) | `results/candidate_table.json` | 13 / 23 | **Not adopted.** Fixed the inversion but kept the v3.0 Conjuration and Enchantment columns. |
| Combined half-flattened Transfiguration | `results/combined_candidate_tf_half.json` | — | **Not adopted** (superseded before any write-up). |
| **v3.1 table** ("vnext") | `meta/experiments/vnext-scoring-economy/proposed/score-table.json`, now `rulebook/Scoring System Reference.md` | 8 / 18 | **Adopted** as rulebook v3.1 (2026-07-09), canon since 2026-11-13. Tested with the v3.1 Enchantment ladder (+1 / +3 / +5 counters, no Unlimited Capacity). |

The work ran in three steps, one per part below.

1. **Part 1 (2026-07-02):** does the score table need to change for the Echo deck?
2. **Part 2 (2026-07-08):** which spells are over- or under-paid, deck by deck?
3. **Part 3 (2026-07-08/09):** the pricing audit and end-game Reshape test, run on the
   v3.0, candidate and v3.1 tables side by side.

---

## Part 1 — Score table for the Option 1 / Option 2 decks (2026-07-02)

> **Overridden by canon (2026-07-03).** This part concluded Enchantment-4 = 15 and
> Enchantment-5 = 26 (priced by rarity). Canon shipped 12 / 18 instead, and v3.1 later
> set 4 / 10 / 16 and removed Unlimited Capacity. Reason for the override: an
> Enchantment's real payment is the capacity ladder, so pricing Unlimited Capacity at its
> rarity value double-pays the strongest mechanical advantage in the game and brings back
> the rich-get-richer Drought the ladder was meant to fix. The argument was in
> `_review/DESIGN_REVIEW_2026-07-03.md` §4 (removed 2027-01-02, in git history). Decision:
> `meta/decisions/2026-07-06-f4-enchantment-scoring-rationale.md`.

**Question.** The score table was taken as balanced for 3–4 players on the 4E × 1–15 + 2W
deck. How should scores change when spell-completion rates shift under the Option 1 or
Option 2 deck (see `RESULTS.md`)?

**Method.** `scoring_rebalance_stats.py` wraps the unmodified rig: 10,000 games per
configuration, seed 42, logging each end-of-game Spellbook (Enchantment tiers, Conjuration
sizes). The sim agent does not pursue Transfiguration or Perfect Transmutation, so those
come from a hand-model Monte Carlo (50,000 hands per configuration, hand size drawn from
each configuration's cards-seen distribution, wilds fully flexible). Raw data:
`results/scoring_stats.json`. Anchor = mean of live-deck 3p and 4p. Framing chosen by Sam
on 2026-07-02: one shared printed table for all configurations, Enchantment-5 priced on
full rarity, Option 2 analysed fully and Option 1 sketched.

**Verdict at the time.** Keep the table and add one entry, Enchantment 5 = 26 (not adopted,
see the note above).

| Size | Conjuration | Transfiguration | Perfect Transmutation | Enchantment |
|:---:|:---:|:---:|:---:|:---:|
| 3 | 3 | 5 | 7 | 6 |
| 4 | 4 | 7 | 10 | 15 |
| 5 | 6 | 10 | 14 | **26 (new)** |
| 6+ | *(unchanged)* | *(unchanged)* | *(unchanged)* | — |

**Why the rest of the table survived (Option 2, 5–6p against the 3–4p anchor).** The fifth
energy makes some spells easier per card seen, while 5–6 players each see fewer cards. For
three of the four families these nearly cancel.

| Metric | Anchor (3–4p) | Opt2 5–6p | Ratio |
|---|---:|---:|---:|
| Enchantment T3+ | 83.6% | 82.7% | ×0.99 |
| Enchantment T4+ | 41.1% | 43.2% | ×1.05 |
| Enchantment T5 (Unlimited Capacity) | — | 12.5% | new |
| Cards seen / player | 19.1 | 15.5 | ×0.81 |

- **Enchantments:** tier 3 and tier 4 land within 1–5% of the anchor.
- **Transfiguration:** per-value density barely moves (4/62 = 6.5% → 5/79 = 6.3%); more
  wilds (3.2% → 5.1%) make long runs slightly easier at matched cards seen (×1.04 at size 5
  up to ×1.3 at size 9). Fewer cards seen at 6p pulls the other way.
- **Perfect Transmutation:** suit dilution (each exact card 1/79, not 1/62) is offset by
  double the wild density (×1.2–1.6 easier at matched cards seen); the 6p cards-seen
  penalty pulls it back to about the anchor.
- **Conjuration — the one real casualty, put on the watch-list.** Same-suit piles thin out:

| Player has Conjuration ≥ n | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|
| Opt2 5–6p / anchor | ×0.78 | ×0.48 | ×0.29 | ×0.25 |

  In points this is small: the expected score from a player's biggest Conjuration falls from
  3.2 to 2.2. Conjuration's real payout is the draw engine, which is untouched. If 5–6p
  Conjuration feels pointless in play, the suggested lever was to move Conjuration steps
  from (n−3) to (n−2) per size, leaving sizes 3–4 alone. (The Echo tunables stay open in
  QUEUE.)

**Enchantment 5 pricing method.** T5 attainment 16.7% (5p), 8.3% (6p), mean 12.5%, so 3.45×
rarer than Enchantment 4. Fitting price ∝ P^−β to the anchor gives β ≈ 0.45 for both the
Conjuration and Perfect Transmutation columns: the table pays about the square root of rarity.

| Method | Price |
|---|---:|
| Enchantment column, β = 0.45 | 26.2 |
| Enchantment column, β = 0.50 | 27.9 |
| P = 12.5% placed on the Perfect Transmutation rarity curve | 21.5 |
| P = 12.5% placed on the Conjuration rarity curve | 25.9 |

Median 26, tuning band 24–28. If Enchantment-5 players won through Unlimited Capacity and
the 26 points, the first lever was down toward 21, not the ladder.

**Option 1 sketch (directional only).** No fixed table can rebalance Option 1 at 2–4p: T4+
runs 98% (2p) / 81% (3p) / 55% (4p) against a 41% anchor, T5 75% / 36% / 15%. A price right
at 4p is broken at 2p with the same deck. The rough shape would have been an Enchantment
column about halved (≈ 4 / 9 / 18 at 4p), Conjuration steps raised one notch, and the table
cut at size 12. At 5–6p Option 1 behaves like Option 2. This backs the `RESULTS.md` verdict:
Option 1's problem is the deck, not the prices.

**Reproduce:** `python scoring_rebalance_stats.py --trials 10000 --hand-trials 50000 --seed 42 --json results/scoring_stats.json`

---

## Part 2 — Per-deck over- and under-pricing of the v3.0 table (2026-07-08)

Each deck priced on its own, **with wilds**, before a single table was chosen. The
`tools/scoring models/` workbook leaves wilds out (decks of 60 and 75), so reach was rebuilt
from the rig. Seed 42, 10k game trials and 50k hand trials per player count. Deck A = mean
of 2p/3p/4p, Deck B = mean of 5p/6p.

- **reach** = probability a greedy agent can assemble the spell (chase ceiling).
- **canon** = the v3.0 printed price.
- **fair** = canon ÷ ratio, the price that pays the spell for its difficulty.
- **ratio** = price ÷ difficulty-implied price. Above 1 over-paid, below 1 under-paid.

**Scope by size.** The rig prices sizes 3–10 only; at 11–15 reach ≈ 0, so the implied price
is undefined exactly where the Conj15 = PT15 identity and the concentration exploit sit.
Sizes 11–15 come from analytic difficulty (−ln P) instead. The low end (3–6) of the easy
families is a floor artefact: near-certain spells all collapse to the rig's baseline, and
pure difficulty sends them to about 0. The low end has to be set by design, not by either
model.

### Deck A — 2–4p — 4E × 1–15 + 2W (62 cards)

**Conjuration**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 1.000 | 3 | 10 | 0.31 | floor-artefact (trivial spell) |
| 4 | 1.000 | 4 | 10 | 0.41 | floor-artefact (trivial spell) |
| 5 | 0.990 | 6 | 10 | 0.61 | floor-artefact (trivial spell) |
| 6 | 0.913 | 9 | 10 | 0.89 | ≈ fair |
| 7 | 0.752 | 13 | 11 | 1.20 | ≈ fair |
| 8 | 0.568 | 18 | 13 | 1.44 | over |
| 9 | 0.413 | 24 | 16 | 1.53 | over |
| 10 | 0.295 | 31 | 22 | 1.44 | over |

**Transfiguration**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 0.998 | 5 | 10 | 0.51 | floor-artefact (trivial spell) |
| 4 | 0.977 | 7 | 10 | 0.71 | floor-artefact (trivial spell) |
| 5 | 0.928 | 10 | 10 | 1.00 | ≈ fair |
| 6 | 0.857 | 14 | 10 | 1.35 | over |
| 7 | 0.778 | 19 | 11 | 1.77 | **OVER ++** |
| 8 | 0.690 | 25 | 11 | 2.21 | **OVER ++** |
| 9 | 0.607 | 32 | 12 | 2.65 | **OVER ++** |
| 10 | 0.533 | 40 | 13 | 3.08 | **OVER ++** |

**Perfect Transmutation**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 0.901 | 7 | 10 | 0.69 | under |
| 4 | 0.728 | 10 | 11 | 0.90 | ≈ fair |
| 5 | 0.539 | 14 | 13 | 1.09 | ≈ fair |
| 6 | 0.378 | 19 | 16 | 1.18 | ≈ fair |
| 7 | 0.262 | 25 | 22 | 1.16 | ≈ fair |
| 8 | 0.178 | 32 | 31 | 1.02 | ≈ fair |
| 9 | 0.118 | 40 | 48 | 0.84 | ≈ fair |
| 10 | 0.076 | 49 | 77 | 0.64 | under |

**Enchantment**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 0.888 | 6 | 10 | 0.59 | under |
| 4 | 0.558 | 12 | 13 | 0.94 | ≈ fair |
| 5 | 0.000 | 18 | — | — | unreachable |

### Deck B — 5–6p — 5E × 1–15 + 4W (79 cards, Echo)

**Conjuration**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 1.000 | 3 | 9 | 0.35 | floor-artefact (trivial spell) |
| 4 | 0.983 | 4 | 9 | 0.46 | floor-artefact (trivial spell) |
| 5 | 0.815 | 6 | 9 | 0.66 | under |
| 6 | 0.491 | 9 | 10 | 0.88 | ≈ fair |
| 7 | 0.206 | 13 | 13 | 1.02 | ≈ fair |
| 8 | 0.065 | 18 | 17 | 1.04 | ≈ fair |
| 9 | 0.015 | 24 | 25 | 0.95 | ≈ fair |
| 10 | 0.002 | 31 | 41 | 0.76 | ≈ fair |

**Transfiguration**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 0.987 | 5 | 9 | 0.58 | floor-artefact (trivial spell) |
| 4 | 0.917 | 7 | 9 | 0.80 | ≈ fair |
| 5 | 0.798 | 10 | 9 | 1.10 | ≈ fair |
| 6 | 0.653 | 14 | 10 | 1.47 | over |
| 7 | 0.501 | 19 | 10 | 1.86 | **OVER ++** |
| 8 | 0.363 | 25 | 11 | 2.26 | **OVER ++** |
| 9 | 0.251 | 32 | 12 | 2.64 | **OVER ++** |
| 10 | 0.167 | 40 | 14 | 2.96 | **OVER ++** |

**Perfect Transmutation**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 0.730 | 7 | 9 | 0.75 | ≈ fair |
| 4 | 0.448 | 10 | 10 | 0.96 | ≈ fair |
| 5 | 0.205 | 14 | 13 | 1.10 | ≈ fair |
| 6 | 0.072 | 19 | 16 | 1.15 | ≈ fair |
| 7 | 0.021 | 25 | 23 | 1.11 | ≈ fair |
| 8 | 0.005 | 32 | 33 | 0.98 | ≈ fair |
| 9 | 0.001 | 40 | 48 | 0.84 | ≈ fair |
| 10 | 0.000 | 49 | 66 | 0.74 | under |

**Enchantment**

| size | reach | canon | fair | ratio | signal |
|---:|---:|---:|---:|---:|---|
| 3 | 0.827 | 6 | 9 | 0.67 | under |
| 4 | 0.431 | 12 | 11 | 1.14 | ≈ fair |
| 5 | 0.124 | 18 | 14 | 1.25 | over |

### High end (sizes 11–15), analytic difficulty only

Reach ≈ 0 here in both decks. Difficulty is −ln P from the wild-free workbook; canon is the
v3.0 price. The identity to check: Conj15 should equal PT15.

| size | Deck A Conj / TF / PT (−ln P) | Deck B Conj / TF / PT (−ln P) | v3.0 canon Conj / TF / PT |
|---:|---|---|---|
| 11 | 10.7 / 2.5 / 16.3 | 13.2 / 2.7 / 18.8 | 39 / 49 / 59 |
| 12 | 14.3 / 3.8 / 19.1 | 17.0 / 4.1 / 21.8 | 48 / 59 / 70 |
| 13 | 18.6 / 5.5 / 22.1 | 21.6 / 5.8 / 25.1 | 58 / 70 / 82 |
| 14 | 23.7 / 7.7 / 25.7 | 26.9 / 8.0 / 28.9 | 69 / 82 / 95 |
| 15 | 30.2 / 10.8 / 30.2 | 33.8 / 11.2 / 33.8 | 81 / 95 / 109 |

Analytic shape: TF15 ≈ 11 against Conj15 = PT15 = 30 (Deck A) or 34 (Deck B), so
Transfiguration is the cheapest big spell. The v3.0 table broke the identity (Conj15 = 81,
PT15 = 109) and priced TF15 = 95 where it should be the lowest. (v3.1 sets Conj15 = PT15 =
100 and TF15 = 48.)

### What Part 2 found, across both decks

- **Transfiguration was over-paid in both decks, more so at larger sizes:** ratio 1.8× at
  size 7 to about 3× at size 10, nearly the same in both decks. Echo keeps long any-energy
  runs easy, so Deck B gives no relief. This was the main fix, and one flattened
  Transfiguration column serves both decks.
- **Perfect Transmutation was fair to under-paid at the top** (ratio 0.6–0.7 at size 10).
  Keep its high end steep.
- **Conjuration was about 1.4–1.5× over at sizes 8–10 in Deck A only.** In Deck B those
  sizes are nearly unbuildable (reach 0.002–0.07), so the Conjuration high end can be tuned
  for 2–4p without hurting 5–6p.
- **Enchantment-5 / Unlimited Capacity** exists only in Deck B and priced over (ratio 1.25),
  which supported removing Unlimited Capacity (done in v3.1).
- The "under" readings at sizes 3–6 are the floor artefact, not real underpayment.

**Low-end rounding and the ceiling.** Rounding a scaled curve to integers distorts small
spells most (relative error ≈ 0.5 / value).

1. Pure difficulty gives the low end no price: every size 3–6 Conjuration and
   Transfiguration rounds to 0 at any ceiling from 30 to 100. A value floor (a small
   spell's worth in play, such as Conjuration's draw engine) is needed first.
2. With a floor, the ceiling only sets resolution: at 30–50 low-value spells collide
   (0.6 and 1.4 both round to 1); near 100 they separate. Half-points at the bottom would do
   the same with a lower ceiling. Recommendation at the time: choose the ceiling for
   low-end resolution and do not anchor it to PT15. (v3.1 chose a ceiling of 100.)

**What one shared table would imply.** The deck-specific hot spots do not collide: flatten
Transfiguration above about size 6 (both decks), keep Perfect Transmutation steep (both),
tune the Conjuration high end to Deck A, and handle Unlimited Capacity separately (remove).
The v3.1 table follows this shape.

**Reproduce.** Deck A is `scoring_ev.py` as shipped (2p/3p/4p). Deck B adds 5p/6p on
`DeckConfig(5,15,4)`; `scoring_ev.py analyze --configs all` now covers both decks.

```python
# from simulation/, imports the rig unchanged
import scoring_ev as se
from archmage_deck_sim import DeckConfig, Rules
for players,deck in [(5,DeckConfig(5,15,4)),(6,DeckConfig(5,15,4))]:
    pa = se.part_a_pricing(deck, players, Rules(), 10000, 50000, 42)
```

High-end difficulty comes from
`tools/scoring models/archmage_scoring_m15_utility_model_v4_formula_corrected.xlsx` →
`Final_Fixed_Tables` (−ln P). That workbook leaves wilds out; at sizes 11–15 wilds barely
change a near-zero reach, so it serves as the identity and shape anchor only.

---

## Part 3 — Pricing audit and end-game Reshape test, three tables side by side (2026-07-08/09)

Generated by `simulation/scoring_ev.py`, seed 42, 10,000 game trials and 50,000 hand trials
per player count. It answers two questions raised by Session 4 (2026-07-06):

- **Q1 (pricing):** does the table pay each family in line with how hard each size is to
  reach? Headline: Sam's observation that a 7-card Transfiguration (19 points) out-scored a
  5-card Perfect Transmutation (14 points).
- **Q2 (economy):** how much of the end-game exploit comes from the table, and how much from
  an unbounded Reshape?

**Part A (pricing audit)** turns hand-model reach into a difficulty proxy and prices each
family and size against one pooled rarity curve (price ∝ rarity^β, the convention from
Part 1). "ratio" = price ÷ implied price. An inversion is an easier spell that scores more
than a harder one.

**Part B (end-game Reshape)** rebuilds each player's card pool at game end (exactly, using
the rig's Conjuration value tracking) and compares Reshape rules on the same seeded games:
`no_reshape` (the as-played book), `size_capped_N` (one Reshape, result at most N cards),
`cost_scaled` (4 pool cards per counter of end-game budget), `unbounded` (forge the best
single spell from the whole pool). The v3.1 run adds `reshape_free` (unlimited breaks, the
free-Reshape ceiling) and `reshape_cost` (the v3.1 rule: one counter per spell broken, and
breaking an Enchantment also costs the capacity it granted, per F3).

The three runs:

| Run | Score table | Enchantment ladder | Player counts | Raw results |
|---|---|---|---|---|
| v3.0 table | the printed v3.0 table | as the rig models it, with Unlimited Capacity | 2–4 | `results/scoring_ev.json` |
| candidate | `results/candidate_table.json` | same as the v3.0 run | 2–4 | `results/scoring_ev_candidate.json` |
| v3.1 table | `meta/experiments/vnext-scoring-economy/proposed/score-table.json` | +1 / +3 / +5 counters, no Unlimited Capacity | 2–6 | `results/scoring_ev_vnext.json` |

Reach P below is from the v3.0 run. The v3.1 run uses a different ladder, so its reach
differs by at most 0.006 on any row; its exact values are in the JSON, along with the
implied prices, the full inversion lists and the family mix of every Reshape result.

### Results by player count

#### 2p ÔÇö 4E x 1-15 + 2W (62)

Mean cards seen 32.0. Pooled rarity fit (price ÔêØ rarity^╬▓): v3.0 table ╬▓ = 1.27, candidate ╬▓ = 1.57, v3.1 table ╬▓ = 1.96.

| Family | Size | Reach P | v3.0 table | ratio | candidate | ratio | v3.1 table | ratio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Conjuration | 3 | 1.000 | 3 | 0.27 | 3 | 0.28 | 0 | 0.00 |
| Conjuration | 4 | 1.000 | 4 | 0.36 | 4 | 0.37 | 1 | 0.15 |
| Conjuration | 5 | 1.000 | 6 | 0.54 | 7 | 0.65 | 2 | 0.30 |
| Conjuration | 6 | 1.000 | 9 | 0.82 | 10 | 0.92 | 3 | 0.45 |
| Conjuration | 7 | 0.997 | 13 | 1.17 | 15 | 1.38 | 7 | 1.04 |
| Conjuration | 8 | 0.974 | 18 | 1.58 | 22 | 1.95 | 13 | 1.85 |
| Conjuration | 9 | 0.910 | 24 | 1.93 | 29 | 2.31 | 20 | 2.49 |
| Conjuration | 10 | 0.772 | 31 | 2.02 | 38 | 2.34 | 29 | 2.59 |
| Transfiguration | 3 | 1.000 | 5 | 0.45 | 5 | 0.46 | 3 | 0.45 |
| Transfiguration | 4 | 1.000 | 7 | 0.63 | 7 | 0.65 | 4 | 0.60 |
| Transfiguration | 5 | 0.998 | 10 | 0.90 | 9 | 0.83 | 5 | 0.74 |
| Transfiguration | 6 | 0.992 | 14 | 1.26 | 11 | 1.00 | 7 | 1.03 |
| Transfiguration | 7 | 0.982 | 19 | 1.68 | 13 | 1.16 | 8 | 1.15 |
| Transfiguration | 8 | 0.960 | 25 | 2.15 | 15 | 1.30 | 10 | 1.38 |
| Transfiguration | 9 | 0.932 | 32 | 2.65 | 17 | 1.40 | 13 | 1.71 |
| Transfiguration | 10 | 0.902 | 40 | 3.18 | 19 | 1.49 | 16 | 1.97 |
| Perfect Transmutation | 3 | 0.997 | 7 | 0.63 | 7 | 0.64 | 5 | 0.74 |
| Perfect Transmutation | 4 | 0.964 | 10 | 0.86 | 15 | 1.31 | 11 | 1.53 |
| Perfect Transmutation | 5 | 0.890 | 14 | 1.10 | 23 | 1.77 | 18 | 2.14 |
| Perfect Transmutation | 6 | 0.778 | 19 | 1.25 | 30 | 1.87 | 24 | 2.21 |
| Perfect Transmutation | 7 | 0.636 | 25 | 1.28 | 38 | 1.73 | 31 | 1.91 |
| Perfect Transmutation | 8 | 0.479 | 32 | 1.14 | 46 | 1.34 | 39 | 1.39 |
| Perfect Transmutation | 9 | 0.336 | 40 | 0.91 | 54 | 0.90 | 47 | 0.86 |
| Perfect Transmutation | 10 | 0.222 | 49 | 0.66 | 61 | 0.53 | 56 | 0.46 |
| Enchantment | 3 | 0.992 | 6 | 0.54 | 6 | 0.55 | 4 | 0.59 |
| Enchantment | 4 | 0.858 | 12 | 0.90 | 12 | 0.87 | 10 | 1.10 |
| Enchantment | 5 | 0.000 | 18 | ÔÇö | 18 | ÔÇö | 16 | ÔÇö |

Reach P(TF7) = 0.982, P(PT5) = 0.890. v3.0 table: TF7 19 vs PT5 14 (**inversion**), 40 cross-family inversions; candidate: TF7 13 vs PT5 23 (ordered), 27 cross-family inversions; v3.1 table: TF7 8 vs PT5 18 (ordered), 16 cross-family inversions.

Largest inversions (easier spell scoring more than a harder one):

- v3.0 table: Transfiguration 10 (40) over Enchantment 4 (12), +28; Transfiguration 10 (40) over Perfect Transmutation 5 (14), +26; Transfiguration 10 (40) over Perfect Transmutation 6 (19), +21
- candidate: Conjuration 9 (29) over Enchantment 4 (12), +17; Perfect Transmutation 5 (23) over Enchantment 4 (12), +11; Conjuration 8 (22) over Enchantment 4 (12), +10
- v3.1 table: Conjuration 9 (20) over Enchantment 4 (10), +10; Perfect Transmutation 5 (18) over Enchantment 4 (10), +8; Transfiguration 10 (16) over Enchantment 4 (10), +6

End-game Reshape, marginal points over the as-played book (share of reshaped spells that land on a Transfiguration). Counters held at game end: v3.0 table 5.5 counters, candidate 5.5 counters, v3.1 table 7.0 counters, 6.0 spells.

| Reshape rule | v3.0 table | candidate | v3.1 table |
|---|---:|---:|---:|
| `no_reshape` | mean 37.2 | mean 37.4 | mean 21.8 |
| `size_capped_6` | +0.1 (0.01) | +0.8 (0.00) | +3.5 (0.00) |
| `size_capped_8` | +0.8 (0.11) | +3.9 (0.00) | +9.2 (0.00) |
| `size_capped_10` | +5.7 (0.47) | +7.5 (0.00) | +14.4 (0.02) |
| `cost_scaled` | +35.3 (0.82) | +11.2 (0.01) | +22.7 (0.36) |
| `unbounded` | +40.1 (0.85) | +11.7 (0.01) | +23.8 (0.40) |
| `reshape_free` | ÔÇö | ÔÇö | +27.7 (0.47) |
| `reshape_cost` | ÔÇö | ÔÇö | +21.0 (0.32) |

#### 3p ÔÇö 4E x 1-15 + 2W (62)

Mean cards seen 21.7. Pooled rarity fit (price ÔêØ rarity^╬▓): v3.0 table ╬▓ = 0.41, candidate ╬▓ = 0.50, v3.1 table ╬▓ = 0.62.

| Family | Size | Reach P | v3.0 table | ratio | candidate | ratio | v3.1 table | ratio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Conjuration | 3 | 1.000 | 3 | 0.31 | 3 | 0.32 | 0 | 0.00 |
| Conjuration | 4 | 1.000 | 4 | 0.41 | 4 | 0.43 | 1 | 0.18 |
| Conjuration | 5 | 1.000 | 6 | 0.61 | 7 | 0.75 | 2 | 0.36 |
| Conjuration | 6 | 0.977 | 9 | 0.91 | 10 | 1.05 | 3 | 0.53 |
| Conjuration | 7 | 0.853 | 13 | 1.24 | 15 | 1.48 | 7 | 1.14 |
| Conjuration | 8 | 0.585 | 18 | 1.48 | 22 | 1.79 | 13 | 1.67 |
| Conjuration | 9 | 0.295 | 24 | 1.49 | 29 | 1.67 | 20 | 1.69 |
| Conjuration | 10 | 0.109 | 31 | 1.27 | 38 | 1.33 | 29 | 1.32 |
| Transfiguration | 3 | 1.000 | 5 | 0.51 | 5 | 0.53 | 3 | 0.54 |
| Transfiguration | 4 | 0.991 | 7 | 0.71 | 7 | 0.74 | 4 | 0.71 |
| Transfiguration | 5 | 0.959 | 10 | 1.01 | 9 | 0.94 | 5 | 0.87 |
| Transfiguration | 6 | 0.900 | 14 | 1.37 | 11 | 1.11 | 7 | 1.18 |
| Transfiguration | 7 | 0.823 | 19 | 1.79 | 13 | 1.26 | 8 | 1.27 |
| Transfiguration | 8 | 0.719 | 25 | 2.23 | 15 | 1.35 | 10 | 1.46 |
| Transfiguration | 9 | 0.615 | 32 | 2.68 | 17 | 1.42 | 13 | 1.73 |
| Transfiguration | 10 | 0.516 | 40 | 3.12 | 19 | 1.45 | 16 | 1.91 |
| Perfect Transmutation | 3 | 0.934 | 7 | 0.70 | 7 | 0.72 | 5 | 0.86 |
| Perfect Transmutation | 4 | 0.739 | 10 | 0.90 | 15 | 1.37 | 11 | 1.64 |
| Perfect Transmutation | 5 | 0.505 | 14 | 1.08 | 23 | 1.74 | 18 | 2.12 |
| Perfect Transmutation | 6 | 0.281 | 19 | 1.15 | 30 | 1.69 | 24 | 1.96 |
| Perfect Transmutation | 7 | 0.131 | 25 | 1.11 | 38 | 1.46 | 31 | 1.58 |
| Perfect Transmutation | 8 | 0.053 | 32 | 0.98 | 46 | 1.11 | 39 | 1.13 |
| Perfect Transmutation | 9 | 0.020 | 40 | 0.82 | 54 | 0.80 | 47 | 0.75 |
| Perfect Transmutation | 10 | 0.006 | 49 | 0.63 | 61 | 0.51 | 56 | 0.44 |
| Enchantment | 3 | 0.910 | 6 | 0.59 | 6 | 0.61 | 4 | 0.68 |
| Enchantment | 4 | 0.533 | 12 | 0.95 | 12 | 0.93 | 10 | 1.22 |
| Enchantment | 5 | 0.000 | 18 | ÔÇö | 18 | ÔÇö | 16 | ÔÇö |

Reach P(TF7) = 0.823, P(PT5) = 0.505. v3.0 table: TF7 19 vs PT5 14 (**inversion**), 37 cross-family inversions; candidate: TF7 13 vs PT5 23 (ordered), 17 cross-family inversions; v3.1 table: TF7 8 vs PT5 18 (ordered), 8 cross-family inversions.

Largest inversions (easier spell scoring more than a harder one):

- v3.0 table: Transfiguration 10 (40) over Perfect Transmutation 5 (14), +26; Transfiguration 10 (40) over Perfect Transmutation 6 (19), +21; Transfiguration 9 (32) over Enchantment 4 (12), +20
- candidate: Conjuration 8 (22) over Enchantment 4 (12), +10; Transfiguration 9 (17) over Enchantment 4 (12), +5; Conjuration 6 (10) over Enchantment 3 (6), +4
- v3.1 table: Conjuration 8 (13) over Enchantment 4 (10), +3; Transfiguration 9 (13) over Enchantment 4 (10), +3; Perfect Transmutation 7 (31) over Conjuration 10 (29), +2

End-game Reshape, marginal points over the as-played book (share of reshaped spells that land on a Transfiguration). Counters held at game end: v3.0 table 3.1 counters, candidate 3.1 counters, v3.1 table 3.7 counters, 3.5 spells.

| Reshape rule | v3.0 table | candidate | v3.1 table |
|---|---:|---:|---:|
| `no_reshape` | mean 19.4 | mean 19.5 | mean 10.1 |
| `size_capped_6` | +0.8 (0.16) | +3.0 (0.04) | +5.5 (0.11) |
| `size_capped_8` | +4.3 (0.54) | +4.9 (0.04) | +7.2 (0.09) |
| `size_capped_10` | +10.6 (0.68) | +6.0 (0.09) | +8.5 (0.18) |
| `cost_scaled` | +12.9 (0.62) | +5.2 (0.06) | +9.6 (0.25) |
| `unbounded` | +20.9 (0.68) | +6.5 (0.13) | +12.0 (0.36) |
| `reshape_free` | ÔÇö | ÔÇö | +13.8 (0.45) |
| `reshape_cost` | ÔÇö | ÔÇö | +9.0 (0.38) |

#### 4p ÔÇö 4E x 1-15 + 2W (62)

Mean cards seen 16.5. Pooled rarity fit (price ÔêØ rarity^╬▓): v3.0 table ╬▓ = 0.27, candidate ╬▓ = 0.32, v3.1 table ╬▓ = 0.39.

| Family | Size | Reach P | v3.0 table | ratio | candidate | ratio | v3.1 table | ratio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Conjuration | 3 | 1.000 | 3 | 0.35 | 3 | 0.37 | 0 | 0.00 |
| Conjuration | 4 | 1.000 | 4 | 0.46 | 4 | 0.49 | 1 | 0.21 |
| Conjuration | 5 | 0.970 | 6 | 0.68 | 7 | 0.85 | 2 | 0.42 |
| Conjuration | 6 | 0.761 | 9 | 0.96 | 10 | 1.12 | 3 | 0.57 |
| Conjuration | 7 | 0.404 | 13 | 1.18 | 15 | 1.37 | 7 | 1.04 |
| Conjuration | 8 | 0.144 | 18 | 1.24 | 22 | 1.44 | 13 | 1.29 |
| Conjuration | 9 | 0.036 | 24 | 1.14 | 29 | 1.22 | 20 | 1.16 |
| Conjuration | 10 | 0.007 | 31 | 0.96 | 38 | 0.95 | 29 | 0.89 |
| Transfiguration | 3 | 0.993 | 5 | 0.57 | 5 | 0.61 | 3 | 0.64 |
| Transfiguration | 4 | 0.939 | 7 | 0.79 | 7 | 0.84 | 4 | 0.83 |
| Transfiguration | 5 | 0.826 | 10 | 1.09 | 9 | 1.03 | 5 | 0.99 |
| Transfiguration | 6 | 0.682 | 14 | 1.45 | 11 | 1.19 | 7 | 1.28 |
| Transfiguration | 7 | 0.533 | 19 | 1.85 | 13 | 1.30 | 8 | 1.33 |
| Transfiguration | 8 | 0.385 | 25 | 2.23 | 15 | 1.35 | 10 | 1.46 |
| Transfiguration | 9 | 0.267 | 32 | 2.59 | 17 | 1.36 | 13 | 1.65 |
| Transfiguration | 10 | 0.177 | 40 | 2.91 | 19 | 1.33 | 16 | 1.73 |
| Perfect Transmutation | 3 | 0.772 | 7 | 0.75 | 7 | 0.79 | 5 | 0.96 |
| Perfect Transmutation | 4 | 0.480 | 10 | 0.95 | 15 | 1.45 | 11 | 1.75 |
| Perfect Transmutation | 5 | 0.218 | 14 | 1.07 | 23 | 1.72 | 18 | 2.11 |
| Perfect Transmutation | 6 | 0.075 | 19 | 1.10 | 30 | 1.60 | 24 | 1.86 |
| Perfect Transmutation | 7 | 0.022 | 25 | 1.04 | 38 | 1.36 | 31 | 1.47 |
| Perfect Transmutation | 8 | 0.005 | 32 | 0.92 | 46 | 1.05 | 39 | 1.07 |
| Perfect Transmutation | 9 | 0.001 | 40 | 0.79 | 54 | 0.78 | 47 | 0.74 |
| Perfect Transmutation | 10 | 0.000 | 49 | 0.66 | 61 | 0.55 | 56 | 0.50 |
| Enchantment | 3 | 0.759 | 6 | 0.64 | 6 | 0.67 | 4 | 0.76 |
| Enchantment | 4 | 0.292 | 12 | 1.00 | 12 | 0.99 | 10 | 1.31 |
| Enchantment | 5 | 0.000 | 18 | ÔÇö | 18 | ÔÇö | 16 | ÔÇö |

Reach P(TF7) = 0.533, P(PT5) = 0.218. v3.0 table: TF7 19 vs PT5 14 (**inversion**), 32 cross-family inversions; candidate: TF7 13 vs PT5 23 (ordered), 13 cross-family inversions; v3.1 table: TF7 8 vs PT5 18 (ordered), 15 cross-family inversions.

Largest inversions (easier spell scoring more than a harder one):

- v3.0 table: Transfiguration 10 (40) over Conjuration 8 (18), +22; Transfiguration 10 (40) over Perfect Transmutation 6 (19), +21; Transfiguration 9 (32) over Perfect Transmutation 5 (14), +18
- candidate: Conjuration 6 (10) over Enchantment 3 (6), +4; Perfect Transmutation 5 (23) over Transfiguration 10 (19), +4; Conjuration 7 (15) over Enchantment 4 (12), +3
- v3.1 table: Perfect Transmutation 5 (18) over Conjuration 8 (13), +5; Perfect Transmutation 4 (11) over Conjuration 7 (7), +4; Perfect Transmutation 6 (24) over Conjuration 9 (20), +4

End-game Reshape, marginal points over the as-played book (share of reshaped spells that land on a Transfiguration). Counters held at game end: v3.0 table 2.2 counters, candidate 2.2 counters, v3.1 table 2.5 counters, 2.3 spells.

| Reshape rule | v3.0 table | candidate | v3.1 table |
|---|---:|---:|---:|
| `no_reshape` | mean 12.1 | mean 12.2 | mean 5.9 |
| `size_capped_6` | +2.1 (0.40) | +3.4 (0.15) | +4.6 (0.27) |
| `size_capped_8` | +5.4 (0.57) | +4.3 (0.18) | +5.2 (0.24) |
| `size_capped_10` | +7.7 (0.57) | +4.7 (0.22) | +5.7 (0.30) |
| `cost_scaled` | +5.0 (0.50) | +3.5 (0.19) | +4.9 (0.23) |
| `unbounded` | +9.1 (0.57) | +4.8 (0.22) | +6.2 (0.33) |
| `reshape_free` | ÔÇö | ÔÇö | +7.3 (0.43) |
| `reshape_cost` | ÔÇö | ÔÇö | +5.4 (0.44) |

#### 5p ÔÇö 5E x 1-15 + 4W (79)

Mean cards seen 16.8. Pooled rarity fit (price ÔêØ rarity^╬▓): v3.1 table ╬▓ = 0.38.

| Family | Size | Reach P | v3.1 table | ratio |
|---|---:|---:|---:|---:|
| Conjuration | 3 | 1.000 | 0 | 0.00 |
| Conjuration | 4 | 0.996 | 1 | 0.20 |
| Conjuration | 5 | 0.899 | 2 | 0.38 |
| Conjuration | 6 | 0.618 | 3 | 0.50 |
| Conjuration | 7 | 0.297 | 7 | 0.88 |
| Conjuration | 8 | 0.102 | 13 | 1.08 |
| Conjuration | 9 | 0.024 | 20 | 0.96 |
| Conjuration | 10 | 0.005 | 29 | 0.74 |
| Transfiguration | 3 | 0.995 | 3 | 0.60 |
| Transfiguration | 4 | 0.950 | 4 | 0.78 |
| Transfiguration | 5 | 0.860 | 5 | 0.94 |
| Transfiguration | 6 | 0.741 | 7 | 1.25 |
| Transfiguration | 7 | 0.605 | 8 | 1.32 |
| Transfiguration | 8 | 0.469 | 10 | 1.49 |
| Transfiguration | 9 | 0.347 | 13 | 1.73 |
| Transfiguration | 10 | 0.245 | 16 | 1.86 |
| Perfect Transmutation | 3 | 0.784 | 5 | 0.91 |
| Perfect Transmutation | 4 | 0.525 | 11 | 1.71 |
| Perfect Transmutation | 5 | 0.265 | 18 | 2.16 |
| Perfect Transmutation | 6 | 0.106 | 24 | 2.03 |
| Perfect Transmutation | 7 | 0.032 | 31 | 1.66 |
| Perfect Transmutation | 8 | 0.008 | 39 | 1.25 |
| Perfect Transmutation | 9 | 0.002 | 47 | 0.79 |
| Perfect Transmutation | 10 | 0.000 | 56 | 0.53 |
| Enchantment | 3 | 0.884 | 4 | 0.76 |
| Enchantment | 4 | 0.515 | 10 | 1.55 |
| Enchantment | 5 | 0.166 | 16 | 1.60 |

Reach P(TF7) = 0.605, P(PT5) = 0.265. v3.1 table: TF7 8 vs PT5 18 (ordered), 24 cross-family inversions.

Largest inversions (easier spell scoring more than a harder one):

- v3.1 table: Perfect Transmutation 6 (24) over Conjuration 8 (13), +11; Perfect Transmutation 7 (31) over Conjuration 9 (20), +11; Perfect Transmutation 8 (39) over Conjuration 10 (29), +10

End-game Reshape, marginal points over the as-played book (share of reshaped spells that land on a Transfiguration). Counters held at game end: v3.1 table 3.5 counters, 2.3 spells.

| Reshape rule | v3.1 table |
|---|---:|
| `no_reshape` | mean 8.9 |
| `size_capped_6` | +3.4 (0.19) |
| `size_capped_8` | +3.9 (0.19) |
| `size_capped_10` | +4.4 (0.25) |
| `cost_scaled` | +4.2 (0.24) |
| `unbounded` | +5.2 (0.31) |
| `reshape_free` | +6.3 (0.45) |
| `reshape_cost` | +4.5 (0.46) |

#### 6p ÔÇö 5E x 1-15 + 4W (79)

Mean cards seen 14.2. Pooled rarity fit (price ÔêØ rarity^╬▓): v3.1 table ╬▓ = 0.30.

| Family | Size | Reach P | v3.1 table | ratio |
|---|---:|---:|---:|---:|
| Conjuration | 3 | 1.000 | 0 | 0.00 |
| Conjuration | 4 | 0.970 | 1 | 0.21 |
| Conjuration | 5 | 0.730 | 2 | 0.39 |
| Conjuration | 6 | 0.356 | 3 | 0.48 |
| Conjuration | 7 | 0.115 | 7 | 0.80 |
| Conjuration | 8 | 0.025 | 13 | 0.94 |
| Conjuration | 9 | 0.004 | 20 | 0.85 |
| Conjuration | 10 | 0.000 | 29 | 0.62 |
| Transfiguration | 3 | 0.979 | 3 | 0.65 |
| Transfiguration | 4 | 0.884 | 4 | 0.83 |
| Transfiguration | 5 | 0.739 | 5 | 0.99 |
| Transfiguration | 6 | 0.571 | 7 | 1.28 |
| Transfiguration | 7 | 0.402 | 8 | 1.32 |
| Transfiguration | 8 | 0.265 | 10 | 1.46 |
| Transfiguration | 9 | 0.162 | 13 | 1.64 |
| Transfiguration | 10 | 0.091 | 16 | 1.70 |
| Perfect Transmutation | 3 | 0.675 | 5 | 0.96 |
| Perfect Transmutation | 4 | 0.369 | 11 | 1.77 |
| Perfect Transmutation | 5 | 0.142 | 18 | 2.18 |
| Perfect Transmutation | 6 | 0.041 | 24 | 2.01 |
| Perfect Transmutation | 7 | 0.009 | 31 | 1.68 |
| Perfect Transmutation | 8 | 0.002 | 39 | 1.31 |
| Perfect Transmutation | 9 | 0.000 | 47 | 0.84 |
| Perfect Transmutation | 10 | 0.000 | 56 | 0.60 |
| Enchantment | 3 | 0.769 | 4 | 0.80 |
| Enchantment | 4 | 0.342 | 10 | 1.57 |
| Enchantment | 5 | 0.082 | 16 | 1.65 |

Reach P(TF7) = 0.402, P(PT5) = 0.142. v3.1 table: TF7 8 vs PT5 18 (ordered), 30 cross-family inversions.

Largest inversions (easier spell scoring more than a harder one):

- v3.1 table: Perfect Transmutation 5 (18) over Conjuration 7 (7), +11; Perfect Transmutation 6 (24) over Conjuration 8 (13), +11; Perfect Transmutation 7 (31) over Conjuration 9 (20), +11

End-game Reshape, marginal points over the as-played book (share of reshaped spells that land on a Transfiguration). Counters held at game end: v3.1 table 2.7 counters, 1.7 spells.

| Reshape rule | v3.1 table |
|---|---:|
| `no_reshape` | mean 6.2 |
| `size_capped_6` | +3.3 (0.29) |
| `size_capped_8` | +3.6 (0.29) |
| `size_capped_10` | +3.8 (0.32) |
| `cost_scaled` | +3.3 (0.27) |
| `unbounded` | +3.9 (0.33) |
| `reshape_free` | +4.5 (0.40) |
| `reshape_cost` | +3.5 (0.43) |

### What Part 3 found

**Under the v3.0 table (Q1 and Q2 together).**

- The pricing inversion was real: a 7-card Transfiguration was easier to reach than a
  5-card Perfect Transmutation at every count, yet scored 5 more. Transfiguration's ratio
  climbed with size while Perfect Transmutation's stayed near 1.
- The exploit reproduced: at 2p an unbounded Reshape added **+40.1** points over the
  as-played book and landed on a Transfiguration in **85%** of games.
- A size cap worked: cap 6 → +0.1, cap 8 → +0.8, cap 10 → +5.7 at 2p, removing 80% or more
  of the spike without touching the table.
- Cost-scaling by counters (4 cards per counter) did not: it only trimmed the spike to
  +35.3, because players held 5.5 counters at game end.
- Recommendation at the time: bound the end-game Reshape (size cap), and optionally
  re-price Transfiguration for the separate inversion. The project went the other way:
  v3.1 fixed the table and charged Reshape per spell broken. Why the fix moved to the score
  table was argued in `_review/RESHAPE_BOUNDING_OPTIONS_2026-07.md` (removed 2027-01-02, in
  git history).

**Under the candidate table.** The TF7-vs-PT5 inversion was gone (13 vs 23) and the 2p
unbounded Reshape fell to +11.7, landing on a Transfiguration in 1% of games. The
remaining inversions moved to Conjuration 8–9 and Enchantment 4. Not adopted.

**Under the v3.1 table (the adopted one).**

1. **The Transfiguration over-pricing (the "T15" problem) is fixed by the table.** No
   TF-vs-PT inversion at any count (TF7 = 8 < PT5 = 18). With economy, agent and seed held
   fixed and only the table changed (TF15 95 → 48), the 2p end-game Reshape drops from
   +47.4 to +26.7 and lands on a Transfiguration 44% of the time instead of 89% (control run
   recorded in `meta/experiments/vnext-scoring-economy/RECORD.md`; at 3–6p the
   Transfiguration share falls from about 60–78% to 38–45%). No single family replaces
   Transfiguration as the over-rewarded target.
2. **One counter per spell broken is a weak bound under the +1/+3/+5 ladder.** 2p players
   end with 7.0 counters and 6.0 spells and could afford to break the whole book in 72% of
   games. A free Reshape adds +27.7 (Transfiguration 47%); with the per-spell cost and the
   F3 Enchantment break cost it is **+21.0** (32%). Follow-ups in `RECORD.md` (2026-07-09)
   show the 7 counters come from the greedy agent over-farming Enchantments; at a realistic
   2–3 counters the rule removes about half the swing, and the irreducible core at 2p is
   about +12.6.
3. **The absolute marginals are inflated ceilings.** Small Conjurations score about 0 on
   this table (sizes 3–6 = 0 / 1 / 2 / 3), so the greedy agent banks a near-worthless book
   that Reshape then consolidates. The robust signals are the Part A fix and the collapse of
   the Transfiguration share, not the absolute points.
4. **Enchantment at 5–6p prices slightly over** (Enchantment 4 and 5 ratios about 1.3–1.6).
   Enchantment 4 / 10 / 16 was marked provisional and shipped as is.

**Model limits (all three runs).** Greedy, identical agents that ignore opponents and never
contest the Array (a 2p exploit may be partly held down by blocking at higher counts,
Session 4 R2). Reach is a chase ceiling. The Reshape evaluator forges the single best spell
from the pool instead of splitting it into several spells. Conjuration card values are
captured exactly, so the pool rebuild is exact for hand, Enchantment and Conjuration cards.

**Reproduce (from `simulation/`).** The Markdown report the script writes is a raw run
report; put it under `results/` and summarise anything worth keeping in this note.

```
python scoring_ev.py analyze --trials 10000 --hand-trials 50000 --seed 42 --json results/scoring_ev.json --md results/scoring_ev.md
python scoring_ev.py analyze --trials 10000 --hand-trials 50000 --seed 42 --score-table results/candidate_table.json --json results/scoring_ev_candidate.json --md results/scoring_ev_candidate.md
python scoring_ev.py analyze --trials 10000 --hand-trials 50000 --seed 42 --score-table ../meta/experiments/vnext-scoring-economy/proposed/score-table.json --tier3-counters 1 --tier4-counters 3 --tier5-counters 5 --no-uc --configs all --json results/scoring_ev_vnext.json --md results/scoring_ev_vnext.md
```

Since rulebook v3.1 the script's built-in "canon" table is the v3.1 table, so rerunning the
first line no longer reproduces the v3.0 run; pass the v3.0 values as a `--score-table` file
to do that.
