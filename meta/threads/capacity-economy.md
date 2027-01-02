---
thread: capacity-economy
status: active
updated: 2027-01-02
goal: Make enchantment pursuit viable without collapsing Drought tension
next: **Play the next game in the rules-on-trial order on the online card table — four players, test rules, with Echo and without the 2 extra wilds, this time from the first seat (session 19 was the last seat) — and log it.** The first v3.2/v3.3 games are played: sessions 5 and 6 live with Player 2, sessions 7–19 solo on the card table (7–9 Sam playing every seat, 10–19 against computer players). What they raised is four-player length and the gap between first and last seat, which the rules on trial (`meta/decisions/2027-01-01-rule-switches.md`, experiment) are testing; none is in the rulebook. Open for Sam: which rules on trial to keep, whether four-player length feels short with people, and whether to try Array Attunement now that plain baseline games exist (see "Where this stands").
hypothesis: If the round-trip counter redesign (placing a counter casts a spell; picking one up pays for a learning action — Recall becomes the payment, not a step) is pre-validated in the solo rig alongside partial unlearn, then a single combined fix can be chosen on paper and the next live session spent confirming experience rather than exploring options.
---

# Capacity economy

## Where this stands — 2027-01-02

**The first v3.2/v3.3 games have been played.** Sessions 5 and 6 (2026-12-26/27) were live
two-player games with Player 2 on rulebook v3.3 (session 6 with The Schism). Sessions 7–17 were Sam
alone on the online card table: 7–9 playing every seat, 10–17 against Strong computer players
(four seats, except session 15 at six). Solo games are kept apart from games with people in every log.
The confirm/kill is gone (v3.2 approved 2026-11-13), so this is evidence for normal rule changes.

**Rules on trial (experiment, not in the rulebook).** After sessions 11–13 Sam found the Drought
came too soon from the last seat at four players. The card table now has a switch for each rule
on trial, behind "Designer options" (`meta/decisions/2027-01-01-rule-switches.md`): the test rules
(five-card deal at 3–6 players, no wild in the opening Array, end check —
`2027-01-01-test-rules-short-games.md`), Echo at three and at four players, with or without the
2 extra wilds (`2027-01-01-echo-at-three.md`, `2027-01-01-echo-at-four.md`), the new
Transfiguration trade, and one starting counter at 5–6 players. Default everywhere: today's
rules. These decisions are filed under `thread: expansions`, but the rules are base-game rules.

### Findings so far (most from solo games; one game each unless stated)

- **Length.** Live two-player games took 35–40 minutes. Four-player games against the computer took
  6–11 minutes with 4–5 turns each before the Drought; Sam rated session 10 "Too short" but
  wasn't sure whether the computers' quick replies caused it.
- **Seat.** Simulated Strong players at four win 38% / 25% / 23% / 14% by seat under today's rules;
  the first seat comes last 15% of the time, the last seat 39%. With the test rules: 29% first,
  21% last, and the last seat gets 4.6 turns before the Drought instead of 3.5. At the table the
  last seat won once (session 16, good hand) and the first seat came last once (session 17, poor
  deal). Session 15 (six players): the last seat had two turns before the Drought.
- **Quiet turns.** The five-card deal raises turns with nothing learned from 10% to 16% in
  simulations; always waiting wins 14% against an even 25% (session 14). Sessions 14 and 17
  each had seats reach the Drought with 0 points.
- **Computer fault.** The computer players skipped Learning after casting in sessions 10–14;
  fixed 2027-01-01. Don't compare those scores directly with sessions 15–17.
- **Assisted Collection evidence.** The table now offers a one-shot Strong-player recommendation
  under More during a player's own Collection. Its use is marked in the move log and generated
  write-up, so assisted games can be kept separate from unassisted results.
- **Enchantments.** In the live games both players built Enchantments (session 5: 4 + 3 cards
  each). The Enchantment-first seat in session 9 reached 7 counters but had nothing to cast and
  came last by 6: cards, not counters, were its limit.
- **Drought length follows discards** (sessions 7–9): the Released Reserve sum matched the
  Drought length every time; discards ranged 1–7 against the model's 2.
- **Player 2's objections (Sam disagrees, no change proposed):** capacity changing in the Drought
  when Enchantments change (sessions 5–6).
- **Sam's costly choices** are tracked in `simulation/look-ahead/habits.md`: "card taken" has been
  costly in six separate games and "card bound" in three.

### Watch points from the v3.2 playtest plan, against sessions 5–17

- *Transfiguration still worth playing:* Transfigurations are learned in most games, but are
  rarely cast (0.07 casts each at three players in simulations). The new trade switch raises that
  to 0.85. Not settled.
- *End-game concentration controlled:* no spell longer than 11 cards in 13 games. Last-turn gains
  were +14 and +13 (sessions 7–8, last turn suggested by Claude) and +16 (session 16). None looks
  dominant yet.
- *Low-end scores read sensibly:* 3-card Conjurations scored 0 (session 11); nobody commented.
- *Enchantment uptake above 2 of 5:* met in the two live games; no five-player game with people yet.
- *Trips over v3.2 changes:* Player 2 objected to Unlearn changing a spell's type (session 6);
  Sam asked whether Unlearn can take back single cards (session 7, yes by ruling 1A). No recorded
  trouble with wilds in runs or the Source running dry mid-turn.

### Open questions for Sam

1. Which rules on trial to keep, change or drop — and for Echo at three and four players, with or
   without the 2 extra wilds (the decision leaves that choice to Sam).
2. Does four-player length still feel short in a game with people?
3. Array Attunement (`2026-07-17-array-attunement-tf-gate.md`, proposed) was held until a clean
   baseline was played. Plain baseline games now exist: try it as a variant, or keep holding it?
4. The four test questions at the end of the playtest kit
   (`meta/experiments/vnext-scoring-economy/dry-run-and-session-template.md`) are still open.

## Session 9 — 2026-12-27 (Sam solo, three seats, online card table)

Plain game under v3.3: 32, 27, 33. The Enchantment-first seat had up to 7 counters but cast nothing
and came last, 6 behind the winner. Cards, not counters, were its limit. One solo game.
`playtests/2026-12-27-session-09.md`

## Session 7 — 2026-12-27 (Sam solo, online card table)

Plain game under v3.3, both seats played by Sam: 46 to 101, 10 rounds then a 7-round Drought. The
table worked. First full round counts. Keep the scores apart from games against another person.
`playtests/2026-12-27-session-07.md`

## Session 5 — 2026-12-26 (Sam and Player 2, plain game)

Two-player base game under v3.3, 40 minutes including scoring, 75 to 65. Player 2 questioned
gaining capacity during the Drought, reason unknown. Rounds and Drought length weren't recorded,
so `next` stands. `playtests/2026-12-26-session-05.md`

## v3.3 clarifications - 2026-11-16

Rules-gaps rulings 1A–4A (`meta/decisions/2026-11-16-rules-gaps-rulings-1-8.md`) made the
rulebook **v3.3** without touching scores, ladder, costs or decks. The one that matters here
is **2A**: after any learning action, compare Enchantment capacity before and after; more
arrives next turn, less is lost now behind the gate, and capacity not yet arrived is never
charged (Empower 3→4 then Unlearn back to 3 in one turn costs only the two actions). The
digital build now does this for Empower, Unlearn and Reshape with one shared helper. The first
v3.2 playtest keeps its name and plays v3.3; nothing it measures changed.

## v3.2 canon by designer approval — 2026-11-13

Sam answered `meta/experiments/vnext-scoring-economy/RULE_CHANGES_OLD_VS_NEW.md`: approved A1, A2,
A3, A5, A7, A8, B7, B8 and the Echo deck; **A4 amended** (returned components may be learned again
the same turn); **A6 dropped** (EMPOWER may convert one spell type to another). Written into canon as
rulebook **v3.2** (decision `meta/decisions/2026-11-13-v3-2-designer-approval.md`, status canon);
`2026-07-09-v3-1-scoring-economy-bump.md`, the flexible-wilds, Source-emptying and Echo decisions
are now canon; the vnext experiment is concluded (folder kept for the kit and summary). v3.1 copies
are in `_archive/*-v3.1-2026-11-13/`. Not decided: B9 Array Attunement, the four test questions,
Echo tunables, Ascension Trials, counter redesign, and any explicit size-15 rule. Digital build
brought to v3.2 on 2026-11-13 (the build, `web-apps/archmage-ascension/`, was deleted 2027-01-02;
the online card table replaced it).

## Playtest prep kit — 2026-11-12

Solo dry-run script (8 drills, one per v3.1 rule change, plus a full 2-seat game) and the
session-log template with the confirm/kill criteria copied from RECORD:
`meta/experiments/vnext-scoring-economy/dry-run-and-session-template.md`. Steps still to do:
Tabletopia scene assembly + save (whether it was done is unknown), solo dry-run, recruit. Four
open questions for Sam are listed at the end of that file (no measurable thresholds; 5p vs the
2–4p Tabletopia table; F3 gate cost for a multi-spell RESHAPE; one session enough?).
No rules or experiment status changed.

## Screentop dropped — 2027-01-02

Sam dropped Screentop as a playtest venue: the online card table replaced it. The two
sections below are history. The local-only `card-design/export-screentop/` stays on Sam's
PC, because its `cards/` are the source of the card table's card pictures.

## Board image brought to v3.3 — 2026-11-18

Every line `card-design/export-screentop/pipeline/patch-board.mjs` draws was checked
against rulebook v3.3 + Scoring System Reference. Score table, Enchantment capacity/cap
notes, deck/deal/counter set-up lines and tiebreaker were already correct. Fixed: the wild
reminder ("declare energy + value" → wilds never declare an energy; in a sequence a wild
declares only its number, fixed until broken down), the panel tag ("v3.1 — under test" →
"rulebook v3.3"), the missing binding step (1 card from hand to the Arcane Reserve before
the first turn), and the PDF's "The Contest Ends" box ("contest ends immediately" → the
player who draws the last Released Reserve card finishes that turn, ruling 4A). New image:
`card-design/export-screentop/board/board-a3-150dpi-v33.png` (local only — that folder is
gitignored); the v31 file is kept. **The live Screentop table still shows the v3.1 board
until Sam re-uploads the v33 image**; nothing was uploaded. The board's Normal/Drought turn
panels come from the PDF and were not part of this pass (board PDF regeneration stays P2).

## Online playtest route ready — 2026-07-19

The v3.1 confirm/kill no longer depends on getting people around a physical table.
`card-design/export-screentop/` holds a complete Screentop.gg pack: 62 card faces
rendered fresh from the canonical arcana+beacon renderer (2–4p deck per canon),
card back, counter token, spritesheets, and the A3 board raster with its stale
Recognition Points / Set-up panels replaced by v3.1-correct ones (the board PDF
itself was brought to v3.3 on 2026-11-21 by `board/regen_board_v33.py`). `SCREENTOP_BUILD_GUIDE.md` covers table
assembly, v3.1 setup, the confirm/kill criteria, and stranger-recruitment venues.
Decision: `meta/decisions/2026-07-19-screentop-online-playtest.md` (F14 print hold
untouched — this is a screen-only export target).

## v3.1 applied (under-test) — 2026-07-09

The vnext-scoring-economy bundle **shipped as rulebook v3.1** and is held **under-test**.
It was executed end-to-end via the Kiro spec `.kiro/specs/v3-1-scoring-economy/` (finished; removed 2027-01-02, in git history); governing
decision `meta/decisions/2026-07-09-v3-1-scoring-economy-bump.md` (status `experiment`).
**Canon is now v3.1 (under-test), no longer v3.0.** What landed: the rebalanced score table
(Conj15 = PT15 = 100, TF15 = 48, C3 = 0 floor, Enchantment 4/10/16), Unlimited Capacity
removed with a finite +1/+3/+5 ladder, RESHAPE = one counter per spell broken, partial
UNLEARN with proportional capacity loss, the F3 "cannot afford action + loss → blocked" gate,
and the EMPOWER conversion restriction.

The next step then was the live confirm/kill playtest; v3.2's designer approval replaced it.

## The v3.2 playtest plan (history; played as sessions 5–17, see "Where this stands")

**First v3.2 playtest — check how the approved rules feel.** No verdict flips canon; findings feed
normal rule changes (decision + version bump). Watch points, kept from the old confirm criteria:
- **Transfiguration is still worth playing** live (not merely an end-game Reshape target).
- **The end-game concentration ("T15") play is controlled** — no new dominant exploit replaces it.
  The rig says RESHAPE-per-spell is a weak bound at 2p (≈+27, `simulation/SCORING_ANALYSIS_2026-07.md` (Part 3)).
- **Low-end scores read sensibly as integers** (C3 = 0 floor, every other spell ≥ 1).
- **Enchantment pursuit feels good without Unlimited Capacity** — uptake above 2 of 5 (the
  Session 3 low-water mark) and the Drought stays tense.
- New in v3.2: does anyone trip over **wild numbers in runs**, **same-turn re-learning after
  UNLEARN**, **EMPOWER conversions**, or the **Source running dry mid-turn**?

Run at **5 players** where possible for the Echo tunables (wild count 4 vs 6; Conjuration under
suit dilution), contention/blocking at higher counts, and counter comprehension from written rules.

## Biggest risk

The capacity constraint may be load-bearing for the rest of the loop — fixing it could
destabilise conjurations/transfigurations or over-loosen the Drought. A deeper
structural rethink than the tested levers may be needed.

## Context needed to resume

- Rig: `simulation/` (assumptions + results documented alongside), and the simulated
  players in `simulation/look-ahead/` that the card table's computer player uses.
- Analysis history (in git history since 2027-01-02): `_review/FIFTH_SUIT_ANALYSIS.md`,
  `_review/OPUS_TASK_enchantment_system.md`; archived locally `_archive/TWO_VERSION_PROPOSAL.md`.
- Sessions are ~2–3 weeks apart: model first, spend live sessions on experience only.
