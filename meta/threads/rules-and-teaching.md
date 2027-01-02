---
thread: rules-and-teaching
status: active
updated: 2027-01-02
goal: Players can learn, play, and track the game from written materials alone — no verbal patching
next: **Sam answers the open questions in `playtests/plans/stranger-playtest-plan-2026-11.md` (in person or online, venues, how many strangers) so the first stranger session can be scheduled** — Sam has one printed set and has never run a stranger session. The online card table (`web-apps/v2/table/`) now makes the online route possible without a second set. The first v3.2/v3.3 games are already played (sessions 5–17, with Player 2 and solo), so the stranger session no longer has to double as the first v3.2 playtest; its TS1 (blind teach) and TS2 (replay choice) notes still apply. The six-player French teaching test was **never run** (pack still ready in `_review/FR_6P_SESSION_2026-08/`); it stays a P1 for when that group meets. The printed-reference-card redesign stays the standing P1 and now carries the counter-comprehension retest (F1 arms parked, brief 1A); its draft still waits on Sam's four questions.
hypothesis: Counter confusion is a printed-card/board legibility problem, not a mechanic or rule-text problem — a new player (Denise, Session 4) understood the dual-purpose counters from the ONLINE reference with zero explanation and no misplay, whereas Sessions 1 & 3 failed "from card or board." If the redesigned physical card also teaches the loop cleanly, F1 leans text/presentation (Option C) rather than a mechanic redesign.
---

# Rules and teaching

## Sessions 6–17 and the player site — 2026-12-27 to 2027-01-02

- **Session 6 (live, The Schism):** Player 2 doesn't like Unlearn changing a spell's type (taking
  the 6 out of a Void 2-3-4-6 Conjuration leaves a Perfect Transmutation; legal under v3.3). Sam
  disagrees; logged only (QUEUE P2 observe).
- **Session 7 (solo):** Sam's own questions while playing were about learning actions (can Unlearn
  take back single cards — yes, ruling 1A; how to improve a Spellbook on the last turn). The phone
  cheat sheet covers spells only, so learning actions are a gap for the reference card too.
- **Sessions 10–17 (solo against the computer):** no rules confusion recorded. Sam asked for a
  points preview before confirming a learning action; the card table now shows it. Sam also asked
  for the Reserve to stand apart from the Array so players aren't tempted to collect from it
  (table layout changed, no rule change).
- **Player site (decisions of 2026-12-27):** the Play section became the **Table Companion**, a
  quick reference without the hand checker (`2026-12-27-table-companion.md`); a dated **Rule
  changes** page lists every base-rules version from v2.8 to v3.3 (`2026-12-27-rules-change-log.md`);
  `web-apps/v2/index.html` is the one homepage (`2026-12-27-one-homepage.md`).
- Whether Player 2 still needs the cheat sheet wasn't recorded in session 6.

## Session 5 — 2026-12-26 (Sam and Player 2, plain game)

Player 2 couldn't remember the spell types by name and asked for a cheat sheet or card. A phone
version was added to Sam's playtest pack; watch in the next game whether they still have to ask.
The printed-card redesign is unchanged and still waits on Sam. `playtests/2026-12-26-session-05.md`

## Rules-gaps rulings 1A–8A → rulebook v3.3 (2026-11-16)

Sam answered `_review/RULES_GAPS_BRIEF_2026-11.md` items 1–8, all A
(`meta/decisions/2026-11-16-rules-gaps-rulings-1-8.md`, canon). Rulebook **v3.3**
(clarifications only): Unlearn keeps any valid spell (no "ends only" rule), capacity is
compared before/after every learning action (unarrived capacity is never lost), the cards
set a spell's type (only two-wild spells are named), and the last Released Reserve drawer
finishes the turn. Rulebook, glossary, v2 site (`rules.v3.3.js`, explainers no longer flag
items 1, 2, 4), classic references, digital build and the French six-player pack all
updated; v3.2 copies in `_archive/*-v3.2-2026-11-16/`. Session 3's Unlearn-scope questions
are what item 1 answers: watch whether new players still ask. **Items 9–17 (Group 3) still
await Sam** (QUEUE P2). Trials rulings 5A–8A are recorded on the parked `ascension-trials`
thread.

## Where this stands

Every session so far needed verbal patching. Confirmed comprehension failures:

- Counter refresh rule — not understandable from card or board even after verbal
  explanation (Sessions 1 and 3). **Reframed by Session 4 (2026-07-06):** new player
  Denise read the dual-purpose counter loop from the **online reference** with zero
  explanation and no misplay, and even questioned whether physical counters are needed.
  The prior failures were "from card or board" — so the likely culprit is **printed
  reference-card / board legibility**, not the rule text or the mechanic. Redesign the
  physical card first, then retest counters from it. (Single data point — don't
  over-generalise, but it's a strong reframe and shifts F1 toward presentation/Option C.)
- **5-card Enchantment scope (Session 4):** the reference/rulebook implies a 5-card
  Enchantment exists at all player counts; Denise asked how to complete one with a wild
  in a 2–4p game. Make the 5-card / Unlimited Capacity tier explicitly 5–6p (Echo) only
  and remove stale 2–4p 5-card examples (F6).
- Enchantment timing ambiguity — effects must be clarified to begin on the player's
  NEXT turn; current text allows counter-system abuse.
- Printed reference cards — too hard to read during play; blocks every session.
  Redesign for legibility (print specs: 62×88mm, see printenbind constraints in
  card-visuals thread). **2026-11-21: draft redesign for Sam** in
  `_review/REFERENCE_CARD_REDESIGN_DRAFT_2026-11.md` (+ A6 HTML mockup); waits on his
  answers to Q1–Q4 before it replaces `board/turn_ref.png` / `board/spell_ref.png`.
- Web score table doesn't cover Perfect Transmutation size 15+ (hit in Session 1).
- Deliberate players lose their place mid-turn — turn-stage tracker or stage summary
  under consideration (P2; the old counter/tracker proposal was dropped 2027-01-02, in git history).

**2026-07-10 — online-reference clarity pass (done).** Reviewing
`archmage-reference.html`, Sam caught a batch of issues; all fixed across both web
references plus the rulebook/glossary. Set-up starting counters now show 1 (2–4p) /
2 (5–6p); **Echo added** to the energies legend (marked 5–6p only), so the 5-card
Enchantment scope now reads correctly (closes the Session-4 / F6 reference gap). The
Normal Turn page was **restructured** — phases stacked 1 → 2 → Recall → 3 with no
unnumbered cards wedged between them. The "Break" / "F3" jargon and the confusing
capacity **ladder** (+1/+3/+5, −1/−3/−5, 5→4=−2) were removed in favour of one
principle: *an Enchantment's capacity equals its current size*. **"dissolve" retired**
from prose repo-wide (decision `2026-07-10-retire-dissolve-terminology.md`), and a
wrong "Enchantments can't be Empowered" line was corrected (Empower **can** grow one).
The **printed cards** (`board/*.png`) still need the same treatment — the remaining P1.

## 2026-08-16 — six-player French session prepped (NOT RUN — Sam, 2026-11-13)

**Update 2026-11-13:** Sam confirmed this session never happened; there is nothing to log.
The pack in `_review/FR_6P_SESSION_2026-08/` is still valid (v3.1 baseline) and the FR P1
stays open. Sam's real blocker is planning any session with strangers while owning only one
printed set — draft plan in `playtests/plans/stranger-playtest-plan-2026-11.md`.

Sam has a board-game afternoon with six people, four of whom speak French only and none of
whom have played. Rather than treat the language gap as an obstacle, the session is set up
as the strictest available test of this thread's goal: **with no shared language, Sam
cannot verbally patch**, so "learn from written materials alone" becomes a hard constraint
instead of a discipline. Session 4's Denise datum (online reference taught the counter loop
with zero explanation) gets an n=4 replication under harder conditions.

Measurement instrument: the bilingual host answers questions only at a graded tier —
1 = point at the line (findability defect), 2 = read the line aloud (wording defect),
3 = explain in own words (**materials failed**). Sam tallies topic × tier while playing.
Three scripted probes: turn shape; **2 counters / cast 2 spells → how many learning
actions** (F1, answer 2); and enchantment-timing (F3).

Config is 6p Echo deck, rules v3.2 — explicitly *not* the first v3.2 playtest, which
stays clean on Tabletopia at 2–4p. Side benefits: first live 5-card Enchantment, first
6-player downtime observation, first new-player observation of the Drought transition.

Materials in `_review/FR_6P_SESSION_2026-08/`. Translation convention worth keeping: every
word **printed on a component** stays English (The Source, The Array, Arcane Reserve,
energy names) with a French gloss on first use — otherwise players hunt the table for a
French word that isn't there.

## Context needed to resume

- Rules source of truth: `rulebook/Archmage Ascension - Complete Rulebook.md` (v3.3, canon).
- Web reference: the v2 site (`web-apps/v2/`, Rules and the Table Companion); the classic
  `web-apps/archmage-reference.html` is kept; printable refs: `board/`.
- When the enchantment rules are next touched, also clean the "3-card enchantment
  grants +1 counter AND +1 action AND +1 slot" double-description (noted in QUEUE
  Deferred).
- Ladder/score-table edits overlap the Echo decision's propagation checklist — do
  them together, not twice.
