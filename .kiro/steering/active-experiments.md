# Active experiments (pointer)

Informational only — no rules live here (rules are in `meta/process.md`). This file exists so
Kiro and other sessions see, at a glance, what is under experiment or applied-but-under-test.

Last checked: 2027-01-02.

## Current rules: rulebook v3.3 (canon) — the rulebook has nothing under test

The printed rules are unchanged. Rules under trial live only on the online card table, off by
default (next section).

## On trial on the online card table (experiment, not in the rulebook)

Each rule has its own switch in the plain game, hidden behind the "Designer options" button
(or a page opened with `?designer`). **Default for every switch: off, i.e. today's rules.**
The one list is `SWITCHES` in `web-apps/v2/table/game.js`; the switch mechanism is
`meta/decisions/2027-01-01-rule-switches.md`.

| Switch (key) | Changes something at | Decision |
|---|---|---|
| Five-card deal (`five`) | 3–6 players; two players are still dealt 7 | `2027-01-01-test-rules-short-games.md` |
| No wild in the opening Array (`nowild`) | 2–6 | `2027-01-01-test-rules-short-games.md` |
| End check (`endcheck`) | 2–6 | `2027-01-01-test-rules-short-games.md` |
| Echo at three players (`echo3`) | 3 | `2027-01-01-echo-at-three.md` |
| Echo at four players (`echo4`) | 4 | `2027-01-01-echo-at-four.md` |
| Echo without the 2 extra wilds (`fewwilds`) | 3–4, only with Echo | `2027-01-01-echo-at-three.md` |
| New Transfiguration trade (`newtrade`) | 2–6 | `2027-01-01-rule-switches.md` |
| One starting counter (`counter`) | 5–6 | `2027-01-01-rule-switches.md` |

Testers on the normal link can still pick "Test rules" (the first three together) and, at three
and four players, "With Echo". Evidence and open questions: `meta/threads/capacity-economy.md`;
the keep/change/drop choice is a QUEUE P2 `[decide]`. Expansions on the table use working rules
that are not canon (`meta/decisions/2026-12-27-shared-card-table.md`).

## How v3.3 came about

v3.3 (2026-11-16) = v3.2 plus rules-gaps rulings 1A–4A, clarifications only (Unlearn scope,
capacity compared before/after, spell type set by its cards, last Released Reserve card):
`meta/decisions/2026-11-16-rules-gaps-rulings-1-8.md`. v3.2 copies: `_archive/*-v3.2-2026-11-16/`.
Items 9–17 of `_review/RULES_GAPS_BRIEF_2026-11.md` are still open.

Sam approved the v3.1 scoring/economy bundle as designer on 2026-11-13 (no live confirm/kill;
A4 amended so returned cards can be learned the same turn; A6, the EMPOWER Enchantment-conversion
ban, dropped) and added flexible wilds + the 2–4p Enchantment size cap and the Source-emptying
timing. Governing decision: `meta/decisions/2026-11-13-v3-2-designer-approval.md`. The
`vnext-scoring-economy` experiment is **concluded**; its folder stays only for the playtest kit
and the old-vs-new summary. v3.1 copies: `_archive/*-v3.1-2026-11-13/`; v3.0: `_archive/*-v3.0-2026-07-09/`.

## Still open (not in canon, or canon with open tunables)

- **Array Attunement** (`meta/decisions/2026-07-17-array-attunement-tf-gate.md`, proposed) — a
  variant to test, off by default; not on the card table. Whether to try it now is a QUEUE P2 `[decide]`.
- **Echo 5–6p deck** — canon, but two tunables stay open: wild count 4 vs 6, and Conjuration
  viability under suit dilution (QUEUE P1). Sam, 2027-01-01: balance 2–4 players first.
- **Ascension Trials** (F8) — thread active again since 2026-12-27; no package is canon. Test
  list: rulebook text, C1 Coherent Claim, Undivided Power, Undivided Duel (2p)
  (`meta/decisions/2026-12-27-trials-shorter-test-list.md`). Power totals are open, only
  allocations secret (`2026-12-27-trials-open-power.md`, canon). Rulings 5A–8A (2026-11-16): C1 at
  5–6p, Echo domain, Complete Mastery 5–6p, wild power for 4+ Enchantments.
- **Counter redesign** (F1) — QUEUE Deferred.
- The four v3.1 test questions in `meta/experiments/vnext-scoring-economy/dry-run-and-session-template.md`.
