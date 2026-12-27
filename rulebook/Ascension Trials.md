---
title: Ascension Trials
aliases:
  - The Ascension Trial
  - Ascension Trial Advanced Variant
version: 2.9.1
type: variant-rules
status: working-draft
tags:
  - archmage-ascension
  - ascension-trials
  - advanced-variant
  - scoring
related:
  - "[[Archmage Ascension - Complete Rulebook]]"
  - "[[Scoring System Reference]]"
---

# Ascension Trials

> [!warning] Status note (2026-07-06 — decision F8)
> Ascension Trials is an **active advanced endgame under reconciliation** for the current
> 2–6p / Echo ruleset — not parked. Some older 5–7p language and reward tables may be
> **stale** until the reconciliation pass is complete. Use only the reconciled test notes
> for live Echo playtests. Reconciliation checklist:
> `meta/decisions/2026-07-06-f8-ascension-trials-reconcile.md`.

> [!important] Rulings 2026-11-16 (rules-gaps brief items 5–8; made while the Trials thread is parked)
> - **5–6 players:** play the Trials with candidate package **C1 "Coherent Claim"**
>   (`ascension-trials/design-history/ASCENSION_TRIALS_07_CANDIDATE_SHORTLIST_2026-07-11.md`).
>   This text stays a **2–5 player historical draft** until a package replaces it.
> - **Echo** is a fifth power domain (Power Domains table). **Complete Mastery** is in play at
>   5–6 players, with the Echo deck. **Each Enchantment of 4 or more components** grants +1
>   wild magic power. Decision: `meta/decisions/2026-11-16-rules-gaps-rulings-1-8.md`.

The Ascension Trials are the advanced endgame variant for experienced players. Instead of using only the standard final evaluation, players calculate power across domains and secretly allocate that power to trials.

> [!info] Core files
> - Main game rules: [[Archmage Ascension - Complete Rulebook]]
> - Standard scoring table: [[Scoring System Reference]]

---

## Overview

Your final Spellbook generates magical power across different domains. You secretly allocate this power to trials. The wizard with the highest legal power on each trial wins its Recognition Points. Most Recognition Points wins.

Everyone's power is open: any player may see any other player's power totals at any time. Only the allocations are secret, until all players reveal them together.

### Strategy Primer: Building Toward the Trials

From the first turn, your Spellbook is also quietly shaping your options in the Ascension Trial. Each spell you learn can strengthen a particular kind of power: elemental domains through Conjurations, transformation through Transfigurations, enchantment through Enchantments, and flexible pressure through Perfect Transmutations and some larger Enchantments.

A broad Spellbook gives you more ways to enter different trials and respond to what others might be building. A concentrated Spellbook can make one or two domains much harder to beat, but may leave you with fewer legal or efficient places to apply that strength.

Neither path is automatically better. As you build, keep asking: am I creating many possible trial entries, or am I making a smaller number of entries more commanding? The answer can change as the table reveals its ambitions.

---

## Power Formula

| Spell size | Power multiplier | Examples |
|:----------:|:----------------:|---------|
| 3-4 components | x 1.0 (= spell length) | 3 cards = 3 power, 4 cards = 4 power |
| 5-6 components | x 1.5 (round normally) | 5 cards = 7.5 → 8 power, 6 cards = 9 power |
| 7+ components  | x 2.0 | 7 cards = 14 power |

---

## Power Domains

| Domain | Source |
|--------|--------|
| Void Power | Void Conjuration spell lengths (using formula above) |
| Flux Power | Flux Conjuration spell lengths |
| Radiance Power | Radiance Conjuration spell lengths |
| Aether Power | Aether Conjuration spell lengths |
| Echo Power | Echo Conjuration spell lengths (5–6 player games) |
| Transformation Power | All Transfiguration spell lengths |
| Enchantment Power | All Enchantment spell sizes |

### Perfect Transmutation Bonuses

- Counts as a Conjuration for its energy's domain (+formula power).
- Counts as a Transfiguration for Transformation domain (+formula power).
- Grants +1 wild magic power.

### Enchantment Bonus (4 or more components)

- Each Enchantment of 4 or more components grants +1 wild magic power.

---

## The Six Trials

| Trial | Power Source Requirement | Proves |
|-------|--------------------------|--------|
| Energy Purity | Exactly ONE energy domain | Single-energy mastery |
| Energy Harmony | 2+ different energy domains | Multi-energy balance |
| Transformation | Transformation domain only | Transmutation mastery |
| Enchantment | Enchantment domain only | Internal enhancement mastery |
| Focused Power | Exactly ONE domain (any type) | True specialization |
| Universal Power | 2+ different domains (any mix) | Versatility |

### 7th Trial (5–6 players, with the Echo deck)

| Trial | Power Source Requirement | Proves |
|-------|--------------------------|--------|
| Complete Mastery | ALL three domain types (1+ energy + Transformation + Enchantment) | Comprehensive mastery |

---

## Wild Magic Rules

- Earned by: each Perfect Transmutation (+1), each Enchantment of 4 or more components (+1).
- Can only be added to trials you're **already attempting** (must have 1+ normal power).
- Does NOT count as an extra source (won't make Harmony/Universal legal alone).
- Does NOT violate mono requirements (safe to add to Purity or Focused).
- Can be split across multiple trials or stacked on one.
- Ignored in tiebreaker calculations.

---

## Recognition Points by Player Count

| Trial | 2p | 3p | 4p | 5p | 6p (1st/2nd) |
|-------|:--:|:--:|:--:|:--:|:------------:|
| Energy Purity | 6 | 8 | 8 | 8 | — |
| Energy Harmony | 4 | 5 | 6 | 6 | — |
| Transformation | 7 | 9 | 9 | 9 | — |
| Enchantment | 4 | 5 | 6 | 6 | — |
| Focused Power | 6 | 7 | 7 | 7 | — |
| Universal Power | 3 | 4 | 5 | 5 | — |
| Complete Mastery | — | — | — | 6 | — |
| **Total Pool** | **30** | **38** | **41** | **47** | **62 (45+17)** |

> [!warning] 6-player detail
> The source scoring reference records a total 6p Recognition Point pool, but the per-trial 1st/2nd splits are not specified in this table. By ruling 5A (2026-11-16) a 6-player Trials game uses candidate package C1's reward table instead; this table is not extended.

---

## Tiebreaker Order

1. **Utilization** - power allocated from domains used ÷ total capacity of those domains (higher wins).
2. **Focus** - power allocated to this trial ÷ total power across all domains (higher wins).
3. **Breadth** - Harmony/Universal only; more distinct sources wins.
4. **Shared Recognition** - both players receive full Recognition Points.

---

## Balance Notes

- Perfect Transmutations of 9-10 components were identified as overpowered and rebalanced.
- Easy Conjuration extensions also rebalanced in v2.x iterations.
- Any changes to the scoring table require rebalancing analysis across all player counts.
- The Ascension Trial Recognition Points pool is calibrated per player count to maintain strategic tension.
