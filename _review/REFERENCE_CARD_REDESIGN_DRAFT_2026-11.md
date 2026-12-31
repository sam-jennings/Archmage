---
title: Printed reference card redesign — draft for Sam (rulebook v3.3)
type: review
status: draft-for-Sam
updated: 2026-11-21
updated_by: Kiro (Arcane)
---

# Printed reference card redesign — draft (v3.3)

For Sam to review. QUEUE P1 "Redesign the printed reference cards for legibility"
(`meta/QUEUE.md`, thread `rules-and-teaching`). **Nothing here is canon.** The current
cards (`board/turn_ref.png`, `board/spell_ref.png`), the rulebook and every canon file are
unchanged. F14 (`meta/decisions/2026-07-06-f14-export-hold.md`) allows "temporary paper
inserts / player mats / reference cards", so printing this as a test aid needs no F14 change.

Mockup: `_review/reference-card-draft-2026-11.html`. Open it in a browser and print at A6
(4 pages, one per card face), or at A4 with two faces per sheet. Checked in headless Edge:
each face fits on one A6 page and the PDF has 4 pages. To fit A6 at ≥ 9 pt, the mockup
shortens some §4 lines (for example "Re-learnable this turn"). §4 is the content spec, and
both follow the same rules. Known flaw: the energy symbols in `art/energy-symbols-export/`
were drawn for a dark background, so on parchment they print faint (and Echo is close to
invisible). A version of the symbols for light backgrounds is needed before print.

---

## 1. What is wrong with the current cards (evidence)

The current printed reference is two portrait images, `board/turn_ref.png` (1020×1542 px,
"Turn Order & Learning") and `board/spell_ref.png` (1053×1494 px, "Spells Reference").
They have no editable source in the repo. `board/README.md` already says their symbols
are out of date.

### 1a. Legibility: what the playtests say

| Session | What was logged |
|---|---|
| 1 (2026-05-01) | "Reference cards are hard to read — legibility/layout issue". "Counter refresh rule caused confusion despite being on both the reference card and the board". The player "sometimes forgot which stage he was on or whether he'd drawn yet". |
| 2 (2026-05-02) | "Reference card readability (known issue, fix pending …)". Left out of scope on purpose. |
| 3 (2026-05-03) | Counter refresh still under observation. Unlearn scope (all cards or some) was argued mid-game and "not resolved by the current rules". |
| 4 (2026-07-06) | Denise learned the counter loop from the **online reference** "with zero explanation and no misplay". The diagnosis: the earlier failures were "from card or board", so it is "a *presentation* problem localised to the printed card/board, not the mechanic". She also asked "do you need a wild card to make a 5-card Enchantment?" because the materials implied a 5-card tier at 2–4p. |

### 1b. Legibility: what the images show

- **Light text on a near-black background with heavy ornament.** Gold and cream serif text
  sits on navy/black. Corner filigree, star dividers and three large mandalas fill the turn
  card, and on the right the mandalas sit behind the Casting and Learning lines.
- **Small body text.** Body lines are about 30 px tall on a 1542 px card, roughly 2% of the
  card height. The thread records the print spec as **62×88 mm** (Print & Bind card size,
  `meta/threads/rules-and-teaching.md`). At that size a body line is about 1.7 mm, roughly
  **5 pt**, which is about half of a comfortable table-reading size. Even at A6 it would be
  only about 8 pt.
- **The counter loop is spread across three places.** Step 2 says "Place 1 counter on each",
  step 3 says "Retrieve all counters", and a separate "Counter Reminders" box sits at the
  bottom. **Recall is never named as a step**, and nothing shows the counters moving.
  In the online reference that worked, Recall is named and drawn as its own bridge between
  Casting and Learning ("On spells → Recall → In pool").
- **Nothing on the card tells you where you are in the turn.** This was the Session 1
  complaint ("forgot which stage he was on"). The step numbers are decorative circles, not
  a track you can follow.
- **Missing table facts:** starting counters (1 / 2), the score table, the tiebreaker, the
  wild rule, the 2–4p Enchantment size cap, Reshape's per-spell cost, the affordability
  gate, what happens when the Source empties mid-turn, and the end trigger.
- **Colours and symbols don't match the energies.** The example symbols use a teal
  **spiral**, but v3.3 gives Flux a teal "flowing wave" and Void a violet "inward spiral".
  The rulebook names the four colours: Radiance gold, Void violet, Flux teal, Aether crimson.

### 1c. Content that contradicts v3.3 (reprinting as-is is not an option)

| Current card says | v3.3 canon says | Source |
|---|---|---|
| "4-card Enchantment: unlimited capacity" / "4 components — Unlimited capacity (infinite counters)" | 4-card = "+3 counters (scores 10)". Unlimited Capacity was removed in v3.1, and the term is retired. | Rulebook §Enchantment. `meta/canon.yml` `enchantment_ladder`, `retired_terms` |
| Enchantment "3–4 components of the same value" | "3-5 components of the same value … max 4 components at 2-4 players, max 5 at 5-6 players" | Rulebook §Enchantment |
| "UNLEARN — Return one spell to your hand." | "Return one or more components from a single spell to your hand. What stays must still be a valid spell … If what would stay is not a valid spell, the whole spell returns to your hand." | Rulebook §UNLEARN (ruling 1A) |
| "RESHAPE — Reorganise cards across spells" (no cost) | "Costs one counter per spell broken down — breaking N spells costs N counters" | Rulebook §RESHAPE |
| "Breaking an Enchantment reduces capacity." | "An Enchantment's capacity always equals its current size … Any such loss applies immediately." Gains arrive "from the start of your next turn". | Rulebook §Building Your Capacity, §Enchantment Effect Timing |
| "LEARN — Place a new valid spell …" (no timing) | "Added Enchantment capacity becomes available from the start of your next turn, not this turn" | Rulebook §LEARN |
| (no Source-empties rule) | "If The Source runs dry during your turn, finish the current effect, then the Drought begins: you cast nothing more this turn and go straight to Learning" | Rulebook §Casting restrictions |

---

## 2. Design goals

1. **Readable at arm's length on the table.** Someone sitting at the board can read it
   without picking it up (type rules in §5).
2. **The counter loop is the hero of the turn card.** One picture shows counters going on
   spells, Recall bringing them back, and the same counters paying for Learning. This
   copies the online reference that worked in Session 4 (that page's "Recall — the bridge
   into Learning" block).
3. **The turn can be followed step by step.** Big numbered steps in a vertical track, so a
   player who loses their place can find it again (Session 1).
4. **Every number a player needs at the table, and nothing else.** No flavour text and no
   decorative examples. Lore stays in the rulebook.
5. **Word-for-word v3.3.** Every rule line is quoted or tightly abridged from the rulebook
   or the Scoring System Reference, with no new wording for any rule. The card matches the
   online reference's content target (QUEUE, 2026-07-10): starting counters 1 / 2, Echo
   marked 5–6p only, capacity framed by size rather than a +/− ladder, and no "dissolve".
6. **Prints well at home.** A light background, black text, and colour used only as an
   accent with the energy's name and symbol beside it. That suits a home inkjet or laser
   and colour-blind players.

---

## 3. Format

**Two A6 cards per player (105 × 148 mm), printed on both sides = four faces.** A6 is close
to the current portrait ratio, fits beside a Spellbook, and comes four-up on A4.

| Card | Front | Back |
|---|---|---|
| **A — Your Turn** | A1 Normal turn + counter loop | A2 Learning actions + capacity + Drought + end |
| **B — Spells & Scoring** | B1 Four spell types + effects + wilds | B2 Score table + Enchantment sizes + tiebreak |

(Alternative formats are open question Q1.)

---

## 4. Content per face (all v3.3, source in brackets)

### A1 — Your Turn (normal play)

**Start:** 1 counter (2–4 players) · 2 counters (5–6 players). [Rulebook §Setup step 6]

**1 · COLLECT**: Draw 1 from the Source **or** take 1 from the Array (refill it from the
Source). [§Collection Phase]

**2 · CAST**: Cast up to one spell per counter. Place 1 counter on a spell, resolve it at
once, then choose the next.
- Each spell once per turn. Enchantments are never cast; they always work.
- If you can't resolve a spell's effect in full, you can't cast it.
- If the Source runs dry: finish the current effect, cast nothing more, and go to Learning.
  **The Drought has begun.**
[§Casting Phase, Casting restrictions]

**↻ RECALL**: Pick up every counter from your cast spells and put them back in your pool.
[§Learning Phase, Recall]
*Picture:* three counter tokens on spell cards → arrow → the same three in the pool →
arrow → "Learning". Caption: **"Counters are your capacity, not a spent resource. You
always get all of them back."** [§How Capacity Works, §The Recall Step]

**3 · LEARN**: Each learning action costs 1 counter (Reshape: 1 per spell broken down).
See the back. [§Learning Phase]

### A2 — Learning, capacity, Drought, end

**Learning actions** [§LEARN / EMPOWER / RESHAPE / UNLEARN]

| Action | Cost | What it does |
|---|---|---|
| **Learn** | 1 | Put a new valid spell from your hand into your Spellbook. A sequence declares its wilds' numbers now. |
| **Empower** | 1 | Add cards from your hand to one spell: extend it, grow an Enchantment to the next size, or convert it to another type. Wilds keep their number. |
| **Reshape** | 1 per spell broken down | Break down spells and rebuild them from the same cards. Every card must end in a valid spell. Rebuilt sequences re-declare wilds. |
| **Unlearn** | 1 | Return one or more cards from **one** spell to your hand. What stays must be a valid spell (any type), or the whole spell returns. Returned cards can be learned again this turn. |

**Capacity** [§Building Your Capacity, §Enchantment Effect Timing]
- Each Enchantment gives capacity **by its current size**: 3 cards **+1**, 4 cards **+3**,
  5 cards **+5** (5–6 players only).
- **Gain → from your next turn.** **Loss → now.**
- To shrink or break an Enchantment you must pay the action's cost **and** the lost
  capacity from counters you still have available.

**The Drought** [§The Drought, §Modified turns]
- The instant the Source runs dry: shuffle the Array and the Arcane Reserve together into
  the **Released Reserve**. The Array is gone.
- **Drought turn:** 1 · Draw 1 from the Released Reserve → 2 · Learn (normal). **No
  Casting.**

**The end** [§End of The Drought, §Standard Evaluation]
- Whoever draws the **last** Released Reserve card finishes that turn, Learning included.
  Then the contest ends.
- Score every spell (card B). Highest total wins.

### B1 — The four spell types

A spell's type is set by its cards, not chosen. The most specific type wins: a same-energy
sequence is always a Perfect Transmutation. [§Spell Types]

| Spell | Needs | When cast |
|---|---|---|
| **Conjuration** | 3+ cards, **same energy** | Draw from the Source: 3–5 cards **+1**, 6+ cards **+2**. Only if the Source can cover the full draw. |
| **Transfiguration** | 3+ cards **in sequence**, any energies. No wrapping (14-15-1 ✗). | Exchange with the Array: 3 cards **discard 2, take 1**; 4+ cards **discard 1, take 1**. Discards go to the Arcane Reserve; refill the Array from the Source. |
| **Enchantment** | 3+ cards, **same value**. Max **4** at 2–4p, **5** at 5–6p. | **Never cast; always active.** Gives capacity (card A back). |
| **Perfect Transmutation** | 3+ cards in sequence, **same energy** | **Both:** the Conjuration draw, then the Transfiguration exchange. Only if the Source can cover the whole spell. |

**Wilds** [§Components]: A wild is whatever the spell needs and never declares an energy.
- **In a sequence:** declare its number when you learn the spell. It stays fixed until the
  spell is broken down and rebuilt.
- **In a Conjuration or Enchantment:** it declares nothing and just takes the spell's
  energy or value.

**Energies** [§Components]: Radiance (gold), Void (violet), Flux (teal), Aether (crimson),
with symbols from `card-design/art/arcana.js` via `art/energy-symbols-export/`.
**Echo: 5–6 players only.** [`meta/canon.yml` `energy_fifth`]

No largest spell size is printed: `max_spell_size` (15) is set by the deck's ranks 1–15 and
isn't stated in the rulebook body. Open question Q4 asks whether to print it.

### B2 — Recognition Points

The full table, copied unchanged from `rulebook/Scoring System Reference.md` (v3.3):

| Size | Conj. | Transf. | Perfect T. | Ench. |
|:--:|:--:|:--:|:--:|:--:|
| 3 | 0 | 3 | 5 | 4 |
| 4 | 1 | 4 | 11 | 10 |
| 5 | 2 | 5 | 18 | 16 ¹ |
| 6 | 3 | 7 | 24 | — |
| 7 | 7 | 8 | 31 | — |
| 8 | 13 | 10 | 39 | — |
| 9 | 20 | 13 | 47 | — |
| 10 | 29 | 16 | 56 | — |
| 11 | 38 | 20 | 65 | — |
| 12 | 50 | 25 | 74 | — |
| 13 | 63 | 31 | 85 | — |
| 14 | 79 | 38 | 97 | — |
| 15 | 100 | 48 | 100 | — |

¹ 5–6 players only.

**Enchantment sizes** (one strip under the table, so score and capacity are read together):
3 cards **+1 counter / 4 pts** · 4 cards **+3 / 10** · 5 cards **+5 / 16** (5–6p).
[Scoring System Reference, Enchantment note]

**Tiebreakers:** most spells, then most cards in your largest single spell. [Scoring System
Reference]

---

## 5. Layout and type rules

Assumes A6, printed at 100%.

| Rule | Value |
|---|---|
| Body text | **≥ 10 pt** (minimum 9 pt in table cells), sans-serif or a sturdy humanist face. No condensed or script fonts. |
| Step and section headings | ≥ 13 pt bold. Turn step numbers ≥ 20 pt, in a left-hand track. |
| Score table numerals | ≥ 10 pt, tabular figures. Bold or shade every other row. |
| Contrast | Black or near-black (#1a1420) on white or pale parchment (#fbf7ee), ≥ 7:1. Never type on art, gradients or texture. |
| Colour | Accent only: spell-type tabs and energy chips, always with a name or symbol beside them. The card must still work in greyscale. |
| Ornament | One thin rule border at most. No mandalas, filigree or watermark behind text. |
| Margins | ≥ 5 mm safe area. Keep text clear of rounded corners. |
| Density | One rule per line. About 120 words per face at most (tables excluded). Nothing smaller than 9 pt to squeeze in more text. If it doesn't fit, it goes in the rulebook. |
| Wording | Rulebook terms only (`meta/canon.yml`): Source, Array, Arcane Reserve, Released Reserve, Drought, Spellbook, counter, capacity, Recall. Never "Unlimited Capacity", "dissolve" or "Convergence". |
| Title | Working title "Archmage Ascension" (`game_title_working`). The "Arcane Drought" change waits for the title-propagation pass. |
| Editable source | HTML/CSS (this mockup) rather than a flat image, so the next rules change is a text edit and the check can scan it once it moves to `board/`. |

---

## 6. Open questions for Sam

**Q1. Format: two A6 cards printed on both sides, per player, in place of the current 62×88 mm spec?**
Alternatives: keep 62×88 mm (it fits the Print & Bind pipeline, but this much content can't
fit at ≥ 9 pt, so content would have to be cut or split over 3–4 cards), or one A5 card
printed on both sides (one object per player).
*Recommendation: two A6 cards per player, home-printed as a test aid (allowed under F14).*
At least 10 pt fits on A6, the turn card can lie next to the Spellbook while the scoring
card stays aside, and four faces print on one A4 sheet. The card-size question for a
Print & Bind order can wait until F14 is lifted.

**Q2. Show Recall as its own step, or as a bridge between Casting and Learning?**
The rulebook's Quick Reference numbers it as a step: "1. Collection … 2. Casting …
3. **Recall** … 4. Learning". The body text and the online reference treat it as a
"transition step" / "bridge" inside three phases, and the board shows three steps.
*Recommendation: keep three numbered phases and draw Recall as a large, visually separate
bridge row with the counter picture (as in the mockup).* That matches the board and the
online reference Denise learned from, and it still gives Recall its own row, which the old
card never did. If the retest still fails on counters, numbering it "3 · Recall" is a
one-line change.

**Q3. Print on a light background, or keep the dark Arcana look?**
*Recommendation: light (black on pale parchment) for the printed card.* Contrast is the
most likely cause of the "hard to read" note, and light also prints cleanly at home. The
dark theme can stay on screen, and the A3 board keeps its own look.

**Q4. Print the full 3–15 score table, and should the card add "max 15 cards per spell"?**
*Recommendation: full table yes; the max-15 line no, for now.* The full table is the aid
for end-game Reshape decisions. In Session 4 you were surprised that turning a 5-card PT
into a 7-card Transfiguration scored +5 under the old table. Under v3.3 the same move loses
10 points (PT 5 = 18, Transfiguration 7 = 8), and only a printed table makes that visible
at the table. The
15-card limit is in `meta/canon.yml` (`max_spell_size`, decision F6) but not in the
rulebook body, so it shouldn't appear on a card before the rulebook says it. You may want
to make that a rulebook item.

---

## 7. What happens next (once you answer)

1. You answer Q1–Q4. The answers become a decision file if they change anything beyond
   this card (e.g. Q2 if the board should match).
2. Kiro builds the chosen version and moves it to `board/` as the editable source. The old
   PNGs go to `_archive/`, and `board/README.md` and the manifest are updated.
3. Print one set and run the **counter-comprehension retest** from the QUEUE item: a new
   player learns the counter loop from the printed card and board alone, with no online
   reference and no help. If it still fails, reopen the two Deferred F1 arms.

**Not verified:** that the current cards were actually printed at the 62×88 mm thread spec
(the PNGs carry no size; the pt estimates in §1b assume it); whether the A3 board's own reference
panel has the same legibility problems (outside this draft, though its content was brought
to v3.3 on 2026-11-21); and how the mockup actually prints (checked only in a browser, not
on paper).
