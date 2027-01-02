---
title: Expansion Concepts — Index
type: expansion-index
status: active
updated: 2027-01-02
---

# Expansion Concepts

> **Status (reset 2026-07-16, decision `2026-07-16-expansion-status-reset`; brought up to date 2027-01-02):** The design gate is lifted — paper development may proceed at any time. **Ascension Trials is the only locked-in expansion.** Everything else here is ideas at different stages of development: nothing confirmed, **no settled sequencing**. On 2026-11-13 Sam picked **Schools + Last Rites** as the pair to develop next (readiness review, brief 7); that is a working choice, not a fixed order. Playtest slots still compete with base-game P1s per session.

> **Product model (working direction, 2026-07-02):** base game = 2–4 players, 4 energies × 1–15 + 2 wilds. **Extension** (more players, same game) = Echo 1–15 + 2 wilds, enabling 5–6 players. **Standing rule for all expansions:** must play identically at 2–4p (no Echo) and 5–6p (Echo in) — no expansion may require or name Echo in a core rule.

> **Combination governance (standing rules, salvaged 2026-07-16 from the old expansion thread — see "Salvage from the old expansion thread" at the end of this index):**
> 1. On any rules contact between modules: **complexity modules define possibilities; player-dynamic modules define incentives** — never the reverse.
> 2. **Hard caps scale downward** when a social/dynamic module is active (fewer persistent per-player effects while suspicion or negotiation is live).
> 3. **Hidden information never modifies math** — hidden roles/agendas change timing and interpretation only, never costs or values.
> 4. **Effect-template discipline:** expansion effects vary numbers and trigger windows within a small shared set of templates, so stacked modules compose predictably.
> 5. **Max one modifier per effect instance across all modules** (promoted 2026-07-16 from Foci rule 6 / Rituals' Inner Flame ruling — see `_review/EXPANSION_AUDIT_2026-07.md`): if a School talent, Seal, Focus, or any future persistent effect could all modify the same draw/exchange, the owner picks one; the others do not apply to that instance.

This folder holds design work for optional expansion modules. This index is the one place to see every expansion's stage and source document, the concepts that never got their own folder, and what was kept from the old expansion brainstorm.

---

## Every expansion at a glance

Stage = how far the design has got. "Online table" = playable on the online card table (`web-apps/v2/table/`). Readiness = the "suitable to start now" score out of 10 from `_review/EXPANSION_READINESS_REVIEW_2026-11.md` (2026-11-13). No expansion has been confirmed by live play.

| Expansion | Players | Stage | Live play so far | Online table | Readiness | Where |
|---|---|---|---|---|---:|---|
| **Ascension Trials** | 2–4 / 5–6 (7th Trial at 5–6) | **Locked in.** Rules in the rulebook (v2.9.1, power open since 2026-12-27); scoring candidates shortlisted, reconcile (F8) still proposed | None logged | Trials companion | 5 | `rulebook/Ascension Trials.md`, `ascension-trials/` |
| The Last Rites | 2–4 / 5–6 | v0.2 ruleset (2026-11-13), re-priced for v3.2; 5 open questions (Q7–11) | None | Yes | 9 | `schools-and-last-rites/` |
| The Schools | 2–4 / 5–6 | v0.2 ruleset (2026-11-13); 6 open questions (Q1–6) | Session 8 (2026-12-27, Sam both seats) | Yes | 9 | `schools-and-last-rites/` |
| Solo: The Attuned Rival | 1 | v0.1 ruleset + Stage 1 sim (2026-11-13); proposed changes in its §17 not adopted yet | None | No | 8 | `solo-attuned-rival/` |
| The Living Array | 2–7 in the draft (check against the current decks) | Concept draft (2026-06-04), below; the readiness review suggests treating it as a free base variant or test tool (not decided) | None | No | 8 | this index, below |
| The Schism | 2 | v0.1 ruleset; Drought Rift rule open after the first game | Session 6 (2026-12-27) | Yes | 7 | `the-schism/` |
| Spell Duels | 2–4 / 5–6 | Reconciled ruleset in 5 tiers (2026-07-02) | None | Yes | 6 | `spell-duels/` |
| Rituals & Mastery Seals | 2–4 / 5–6 | v0.2 ruleset (2026-12-27) + 2-player desk check | None | Yes | 6 | `rituals-and-seals/` |
| Foci & Conduits | 2–4 / 5–6 | v0.1 ruleset (2026-07-16) | None | No | 5 | `foci-and-conduits/` |
| The Overtones | 2–4 / 5–6 | Sketch (Direction 1) | None | No | 4 | `future-directions/` |
| The Null Cabal | 3–6 | v0.1 ruleset (2026-07-16) | None | No | 3 | `null-cabal/` |
| Co-op & solo concept ("Direction 4") | 1–6 | Sketch; its working title is a retired term | None | No | 2 | `future-directions/` |
| The Conclave | 3–7 + 2p variant in the draft (check against the current decks) | Concept draft (2026-06-04), below | None | No | 2 | this index, below |

---

## Files in this folder

### `spell-duels/` — Expansion B — Spell Duels (detailed iteration)
- **`spell-duels/Expansion B - Spell Duels (Reconciled & Tiered).md`** — **Current canonical B document (2026-07-02).** Reconciles the three notes files in `spell-duels/source/` into one chassis, rules on all contradictions found between them (incl. renaming the Aether form "Echo" → **Imprint** to free the Echo name for the fifth energy), and lays the expansion out as five cumulative complexity tiers (Sparring → Resonance War) so the right stopping point is found by testing. Read this; the three in `source/` are its source material. Playable on the online card table; not yet played in a logged session.
- **`spell-duels/source/Expansion B - Spell Duels (Deep Dive).md`** — Rebuilds Spell Duels around resonance frequency as the power source (higher card wins the clash). The foundational chassis.
- **`spell-duels/source/Expansion B - Spell Duels Alternative (Resonance Gambits).md`** — Reviewer pass on the Deep Dive. Proposes safer baseline effects (prizes and echoes rather than hard action denial). Now Tier 2 of the reconciled document.
- **`spell-duels/source/Expansion B - Spell Duels (Bold Effect Directions).md`** — Three bolder directions for what winning a clash *actually does* (Elemental Powers, Resonance Marks, Bend the Failing Magic). Now Tiers 3–5 of the reconciled document.
- The first, lighter Spell Duels sketch (June 2026: Drain / Suppress / Siphon, neighbour-only, Ward) was superseded by the Deep Dive and is in git history with the old Player Interaction doc.

### `rituals-and-seals/` — v0.2 ruleset (new 2026-07-16, refreshed 2026-12-27)
- **`rituals-and-seals/Expansion - Rituals & Mastery Seals (v0.2).md`** — earned in-game identity: public Rituals (structural feats) grant persistent Seals (rules lenses, never RP) that live only while the qualifying structure stands. Inner Seals work in the Drought; Outer ones stop. v0.2: Perfect Transmutations never earn a Seal, up to 2 Seals set at the end of each turn, one spell per Seal, every effect re-checked against rulebook v3.3; 2-player desk check in `simulation/rituals_2p_sim.py`. Own module (fit analysis inside: sibling to Schools, not a fold-in). Salvaged and developed from the old thread. Playable on the online card table; next step is a first live 2-player test.

### `foci-and-conduits/` — v0.1 ruleset (new 2026-07-16)
- **`foci-and-conduits/Expansion - Foci & Conduits (v0.1).md`** — the engine-builder module: an exclusive public row of unique **Foci** (spell attachments that upgrade what a host spell does when cast — piece differentiation + draft arc) and Tier-2 **Conduits** (cast A, a smaller linked spell B echoes a diminished effect — the line's first spell-to-spell chaining). Never scores; deepens the Casting phase (Rituals' bookend). Own module (fit analysis inside: closest sibling is Rituals — earned lenses vs contested parts). Written to the 2026-07-16 engine-builder brief.

### `the-schism/` — v0.1 ruleset (new 2026-07-17)
- **`the-schism/Expansion - The Schism (v0.1).md`** — the dedicated **2-player** box (the audit's one unowned axis, opened by decision `2026-07-17-2p-depth-box-the-schism`): the Collection phase becomes a cut-and-choose market — each round a **Rift** of 4 Source cards opens, 1 is **tithed** to the Arcane Reserve (feeds a ~40%-of-rounds Drought), one player **severs** the remaining 3 into two always-unequal shares and the other claims one; taking fewer carries the **Severance** (choice seat + initiative, one token, contested every round). Deliberately an **open-information duel** (Sam's identity call). Tier 2 adds a 16-card Rift deck (size/tithe/constraint/information twists, pre-turn and symmetric only — ruled distinct from the dropped Arcane Weather). Built ON the free base-side Rival's Gambit layer (2p health stays base territory; the box sells depth). **First count-gated module in the line** — the standing 2–4p/5–6p compatibility rule is satisfied vacuously (Echo never enters a 2p deck); revisit the rule's phrasing if a second count-gated box ever appears.
- First live game: `playtests/2026-12-27-session-06.md` (Tier 1, from the phone playtest pack). Tier 1 is also playable on the online card table. Open decision for Sam: keep the Drought Rift as written or draw 2 each (`_review/SCHISM_CHANGES_AFTER_SESSION_6_2026-12.md`). `the-schism/Schism Clock Model.xlsx` is the clock workbook behind the calibration.

### `solo-attuned-rival/` — v0.1 ruleset (new 2026-07-19)
- **`solo-attuned-rival/Solo Mode - The Attuned Rival (v0.1).md`** — the **base-box solo mode** (direction decided 2026-07-19, `meta/decisions/2026-07-19-solo-attuned-rival-direction.md`): a rules-brain automa with zero new cards. The Rival owns one energy suit as its own face-down Stack (default Void); its turn is **Flip** (keep if adjacent-±1 to its sorted row or row <3, else reject into the Array), **Tithe** (bury one Array card to the Reserve by priority: wild → extends-your-largest-spell → highest rank; Tithe term deliberately shared with the Schism per governance rule 4), **Burn** (top of Source to Reserve). Its row is all one energy, so it scores on the real table — max(one Conjuration, maximal runs as PTs) — making game length the difficulty dial; the player's pace strands its Stack at the Drought (the central race). Ravening (Stack done → double burn) + Drought draws keep it present to the end. Second count-gated module (1p; Echo rule vacuous). **Not** the deep solo/co-op box — that stays wholly with the co-op direction. Production form: 12–15-card deck brain, Wingspan difficulty model. Parked alternative: Severance chassis (solo Rift) as a possible Schism 1–2p extension.
- Stage 1 sim (2026-11-13): `simulation/solo_rival_sim.py`, `simulation/SOLO_RIVAL_STAGE1.md`. The Adept Rival is too weak and rushing the Drought is dominant; a combined fix and a lever-based difficulty table are proposed in the doc's §17, waiting on Sam before they become v0.2.

### `null-cabal/` — v0.1 ruleset (new 2026-07-16)
- **`null-cabal/Expansion - The Null Cabal (v0.1).md`** — hidden traitor, 3–6p. One secret Cabalist with a conditional agenda; deduction via the Veils (three anonymous simultaneous contributions, read arithmetically); one fixed vote at Drought start. Owns the trust/interpretation axis. Includes the fully specified 3-player model. Salvaged and developed from the old thread.

### `future-directions/`
- **`future-directions/Expansion Directions - Post-Echo Exploration.md`** — Four candidate directions under the product model, all passing the 2–4p-without-Echo / 5–6p-with-Echo compatibility test: The Overtones (16+ prestige rack), The Schools (asymmetric identities), The Last Rites (the Drought as a third act), and a co-op/solo direction (Direction 4). Parts 2–3 (2026-07-02): pairwise interoperability matrix and the development choice — Schools + Last Rites first. Schools and Last Rites have since been written up in `schools-and-last-rites/`; The Overtones and Direction 4 are still sketches here. Direction 4's working title is a retired term (see the readiness review, §9).

### `schools-and-last-rites/` — v0.2 rulesets (the pair Sam picked 2026-11-13)
- **`schools-and-last-rites/Expansion - The Schools (v0.2).md`** — full rules: 8 suit-agnostic Schools (talent + lean), market draft, iteration log of 9 bugs fixed on paper. v0.2 (2026-11-13) rewrote Menders, Gravewrights and Lucent Order for rulebook v3.2. First run: `playtests/2026-12-27-session-08.md` (solo, both seats; evidence for open questions 3, 4 and 6).
- **`schools-and-last-rites/Expansion - The Last Rites (v0.2).md`** — full rules: 8 once-each Drought Rites, banish costs, re-priced for rulebook v3.2 (2026-11-13) with a Drought-length desk check and a Schools interactions section; iteration logs B1–B9 and R1–R8.
- **`schools-and-last-rites/Playtest Plans - Schools & Last Rites (templates).md`** — two single-variable session plans in the standard format, gated as templates until the Stage-3 counter fix is validated; copy into `playtests/` via aa-playtest-planner when the gate lifts. Still written against v0.1; to be updated after Sam answers Q1–11.
- *(Archived: `_archive/Expansion Directions - Echo and the High Frequencies (superseded 2026-07-02).md` — leaned on Echo as expansion design space, void now that Echo is the 5–6p extension suit.)*

### Ascension Trials (outside this folder)
The only locked-in expansion. Rules: `rulebook/Ascension Trials.md` (v2.9.1; power is open and only allocations are secret, decision `2026-12-27-trials-open-power`; shorter test list, decision `2026-12-27-trials-shorter-test-list`). Model, candidates and design history: `ascension-trials/` (latest: `design-history/ASCENSION_TRIALS_09_PACKAGE_REVIEW_2026-12-27.md`). Scoring reconciliation with the v3.1 table (F8) is still a proposed decision. The online card table opens the Trials companion with a finished game's Spellbooks.

---

## Concepts kept only in this index

These two came from the June 2026 "Player Interaction & Conflict" draft (2026-06-04; the third concept in it, Spell Duels, has its own folder). They are kept here word for word as rules drafts, except that the stage-check warning and the side-by-side table are condensed. **They are stale in places:** written for 2–7 players and rulebook v2.x, with a 7-card Array at 5–7p; the current game is 2–4p base and 5–6p with Echo, and the 5-player deck switch they mention is now the Echo deck. Check them against rulebook v3.3 before building either.

The draft's recommendation: build **the Living Array first, as a test** — one rule, no components, fully reversible — to answer whether added interaction makes the game better or only noisier. Reach for Spell Duels if players ask for more conflict. Hold the Conclave as a possible "big-box" expansion once the game has an audience; it only works at 3+ players. (Written when the project's stage check said not to build interaction modules until the base loop was locked; the gate was lifted on 2026-07-16.)

| | **The Living Array** | **Spell Duels** (own folder) | **The Conclave** |
|---|---|---|---|
| Interaction | Indirect (compete & deny) | Direct (tempo attacks) | Political (deals, votes, bluff) |
| Complexity added | Very low | Medium | High |
| New components | None (maybe a start-player token) | Ref cards + a few tokens | Agendas, Influence, Pacts, Edicts, dividers |
| Deviation from base | Minimal (1 changed rule) | Moderate (new Casting option) | Largest (three subsystems) |
| Feel-bad risk | Negligible | Managed (no destruction, wardable, neighbour-only) | Low per action, but politics can bruise |
| Downtime | Reduces it (others' turns matter) | Slight increase (one reaction) | Highest (table-talk), bounded by design |
| Kingmaking risk | None | Low (small effects, local reach) | Highest, defended by hidden agendas + secret votes |
| Biggest residual risk | Transfiguration contention | 2p snowball | Soft two-player collusion |
| Teaches in | ~1 minute | ~5 minutes | ~15 minutes |

### The Living Array

*Indirect / competitive · ~zero new components · minimal deviation · concept draft 2026-06-04*

**The fantasy:** As the Source weakens, the Academy can no longer instantly crystallise a replacement every time a wizard takes from the Array. The shared market now *thins out* over each cycle. The components everyone can see become a contested, dwindling pool — you race rivals for what you need, and a card you leave on the table may be gone before your next turn.

This is the lightest possible way to convert the Array from a vending machine (take one, an identical slot refills instantly, nobody is denied anything) into a genuine shared market that rewards reading the table.

#### The core change (one rule)

> In the **Collection phase**, when you *take* a component from the Array, **do not replace it immediately.** The Array refills back to full **from the Source at the start of each round** (when the start player begins their turn).

Everything else about the game is untouched.

#### First version and the problems it surfaced

**v1 (naive):** "The Array never auto-refills; it only refills to full at round start." Clean idea, but stress-testing broke three things:

1. **Transfiguration/Perfect Transmutation could brick.** Those spells *must* claim from the Array to be cast (and the rules already say if you can't complete the exchange, you can't cast). If earlier players had emptied the Array during Collection, a Transfiguration player could lose their whole Casting phase through no fault of their own — a feel-bad, and a balance hit to two of the four spell paths.
2. **The Source clock drifted.** Batching all refills to round-start changes how fast the Source depletes, which moves the Drought timing — a big side effect for a "light" module.
3. **High player counts starved.** With 7 players and a 5-card Array, the market is empty almost immediately every round; late-in-order players never get a Collection pick.

#### The fixes (v2)

- **Separate the two ways the Array empties.** Only **Collection-phase *takes*** deplete the market without replacing. **Spell-casting claims** (Transfiguration / Perfect Transmutation) still replace the claimed card immediately, exactly as in the base game — thematically, a *formal channelled transmutation* still makes the Academy crystallise a replacement, whereas simply grabbing a crystallised component does not. This single distinction fixes **both** the brick risk *and* the Source-clock drift: casting behaves identically to today, so the Drought arrives on the same schedule; only the Collection race is new.
- **Scale the Array with the deck split you already use.** The base game already switches decks at 5 players. Piggyback on it: **5-card Array for 2–4 players, 7-card Array for 5–7 players.** Scarcity stays proportional instead of brutal at high counts.
- **Empty-Array safety valve.** If the Array is ever completely empty when a player begins their Collection phase, that player refills it to full from the Source before choosing. Nobody is ever fully locked out; you can only be denied *specific* cards that were taken before you this round.

#### Final ruleset (A)

1. **Setup:** Array size is 5 (2–4p) or 7 (5–7p).
2. **Collection — take:** taking an Array component leaves a gap; it is **not** refilled until round start.
3. **Collection — draw:** drawing blind from the Source is unchanged and is always available.
4. **Casting — Transfiguration / Perfect Transmutation:** claim from the Array and **replace immediately from the Source**, as in the base rules.
5. **Round start:** the start player refills the Array to full from the Source, then takes their turn.
6. **Safety:** an empty Array at the start of any player's Collection phase is refilled to full before they act.
7. **Drought:** the Array dissolves into the Released Reserve as normal — this module simply ends, with no special handling.

#### How it plays / what interaction it creates

Other players' turns now matter to you: you watch the Array thin out and re-plan, which is the cheapest possible cure for multiplayer-solitaire downtime. You can **deny** a rival by taking the card you can see they're building toward — but it's clean, first-come denial, never an attack on their work, so there's no feel-bad and nobody gets singled out. Turn order gains real meaning (early order = first pick of a fresh market; late order = scraps but full information), which is a fair, self-correcting tension.

#### Scaling 2–7

- **2p:** mild — the market thins by ~2 cards/round, so this mostly sharpens the existing Source race. Fine; 2p tension lives elsewhere.
- **3–5p:** the sweet spot — visible, frequent contests over specific cards.
- **6–7p:** the 7-card Array keeps it competitive without starving; the safety valve protects the last players in order.

#### Components

None required. Optionally a **start-player token** if you don't already use one (needed to mark "round start" cleanly).

#### Residual risks → playtest first

- **Transfiguration contention.** Even with self-replacing casting claims, Collection-phase denial subtly pressures sequence-builders (they rely on specific values). Watch whether Transfiguration/Perfect Transmutation uptake drops; if so, the dial is "Array refills to full at the start of every *turn*" (weaker scarcity, safer for sequence paths).
- **Turn-order fairness.** Confirm that going last isn't strictly punishing across a whole game. If it is, rotate the start player each round (standard) or let the last player in a round draw 2 and keep 1 as compensation.

### The Conclave

*Political / negotiation · largest component footprint · biggest deviation · concept draft 2026-06-04*

**The fantasy:** With magic failing, the Academy convenes the surviving wizards into a Conclave. Power is no longer just built — it is *brokered*. You strike binding pacts, trade attuned energy and favours, and bend the failing infrastructure itself through coalition votes. Alliances form, hold, and shatter.

This is the ambitious "big-box" module. Negotiation games are the hardest to get right: kingmaking, charisma-quarterbacking, analysis paralysis, runaway alliances, and the fact that real politics simply **doesn't exist at 2 players** are all waiting to sink it. The design below is built specifically around disarming those.

#### First version and the problems it surfaced

**v1 (naive):** free table-talk deals, an open round-by-round vote on global rules, and a reputation track that rewards trustworthiness. Stress-testing found five serious faults:

1. **2-player politics is degenerate** — no coalition space, so every "vote" is just the higher resource winning and every "deal" is a straight trade. Politics needs 3+.
2. **Open, sequential voting invites quarterbacking** — the most analytical or loudest player solves the vote for everyone, and AP balloons as people deliberate.
3. **Unenforced deals** collapse into "but you *promised*" arguments, or become meaningless — neither is fun.
4. **A reputation track is fiddly and itself causes kingmaking** — players socially punish/reward, and a trailing player swings the game by who they "trust."
5. **Alliances can crown a winner** — two players quietly cooperate to hand one the game.

#### The fixes (v2)

- **Scope honestly to 3–7 players**, and ship a deliberately *reduced* 2-player variant (below) rather than pretending the full system works head-to-head.
- **Make the Conclave a simultaneous, secret Influence allocation** — exactly the DNA of your *Ascension Trials* endgame, which already works and which your players know. Everyone allocates hidden, then reveals at once. This kills quarterbacking (no one can command a hidden vote) and AP (it's bounded, not a negotiation spiral), and it opens up bluffing and coalition-reading.
- **Make Pacts game-enforced and scope-limited.** A Pact covers components now and at most one simple, checkable action next turn — nothing vague, nothing game-long. A token marks it; the game enforces it; there is nothing to argue about.
- **Delete the reputation track.** Replace it with a single, concrete, bounded break-cost. No morality economy.
- **Hide final standings with secret Agendas** so the table cannot cleanly identify the leader to crown or gang — the core structural defence against kingmaking in a political game.

#### Final ruleset (C) — the three subsystems

**1. Pacts (the deal layer).** On your turn you may propose **one** Pact to another player: an exchange of components now and/or one simple action on their next turn ("give me a Flux next turn"; "draw from the Source, not the Array"). If accepted, place a shared **Pact token**. When fulfilled, **both players gain 1 Influence** — cooperation pays. Breaking a Pact costs the breaker **2 Influence (or, if they have none, 2 components to the Arcane Reserve)**, resolved immediately. That's the entire enforcement — concrete and argument-free.

**2. Influence (the political currency).** Earned mainly by completing Pacts. Spent at the Conclave. It is the bridge between *cooperating now* and *power later*, which is what gives deals weight.

**3. The Conclave (the coalition layer).** Shuffle **2–3 Conclave divider cards** into the lower half of the Source. When one surfaces, pause. A small row of face-up **Edict** cards is on offer — each a temporary global rule until the next Conclave (e.g. *Conjurations draw +1*, *Transfigurations need no hand discard*, *Collection draws 2*, *the Array refills fully each turn*). Players **simultaneously and secretly allocate Influence** to one Edict, then reveal together. The Edict with the most Influence is enacted; spent Influence is gone (the sink). Ties enact neither.

**4. Hidden Agendas (the anti-kingmaker spine).** At setup each player draws one secret **Agenda** (e.g. *score the most from Transfigurations*, *hold 2+ Enchantments at the end*, *complete the most Pacts*), worth bonus Recognition Points at evaluation. Because final standing is partly concealed, nobody can be confidently identified as "the leader to stop."

#### The 2-player reduction — "Cold Pact"

No Conclave (coalitions need a third party). Keep **Pacts**, and replace the vote with a single shared **Influence tug-of-war track**: completing pacts and out-trading your rival pulls a marker toward your end; reaching your end once unlocks a **one-time personal boon** (e.g. a free extra Collection draw for the rest of the game). It preserves the *negotiate-or-not* tension of the full game in the only form that works head-to-head.

#### How it plays / what interaction it creates

The whole table is now a marketplace of leverage: who needs what, whose pact is worth honouring, which Edict your bloc wants, and whether the quiet allocation you're about to reveal matches what you whispered. It's the deepest interaction of the three — and the most table-talk — which is exactly why it's gated behind simultaneous reveals and bounded, enforced deals.

#### Scaling 3–7 (and 2 via Cold Pact)

- **2p:** Cold Pact only (above).
- **3–4p:** politics is real but readable — the cleanest experience.
- **5–7p:** the richest coalition play; Conclaves become genuine blocs. Main thing to watch is table-talk time (see risks).

#### Drought handling

Conclaves fire on Source thresholds, so they naturally stop once the Source is gone — the last Edict is the final one. In the Drought, Pacts can still resolve simple component trades during the Learning phase, but with casting and Conclaves gone, the political pressure winds down on its own into the base game's quiet endgame.

#### Components

The most of the three: a deck of **Agenda** cards, **Influence** tokens, **Pact** tokens, a row of **Edict** cards, and **Conclave divider** cards (plus the 2p tug-of-war track). This is a true expansion box, not a rules tweak.

#### Residual risks → playtest first

- **Soft collusion / repeated two-player alliances** is the headline risk no political game fully removes. Hidden Agendas + secret votes blunt it; if a pair still snowballs, add an Edict that specifically rewards the *trailing* half of the table, or cap Pacts at one *per pair* per Conclave period.
- **Table-talk downtime.** Bound proposals to the proposer's turn and keep Conclaves to a strict allocate-and-reveal with no open debate if turns drag.
- **Agenda balance.** Secret objectives must be roughly equal in achievability or they distort the whole game; this needs its own tuning pass.
- *(Index note:)* the readiness review records a standing ruling that if the Null Cabal exists, it replaces the Conclave's Agenda deck (`_review/EXPANSION_READINESS_REVIEW_2026-11.md` §11).

---

## Salvage from the old expansion thread (Dec 2025)

The old thread was a ChatGPT brainstorm from 2025-12-30, written against rulebook **v2.7** for 2–7 players. It was reviewed on 2026-07-16; this section keeps that review's findings. The thread itself was deleted on 2027-01-02 (it is in git history as `expansion/old-expansion-thread.md`). **Nothing numeric or terminological in it is current:** it predates Echo (its "Aether mini-suit" is now a base energy, and the fifth-suit idea became the Echo extension), used the retired 1–20 deck, assumed 2–7 players and v2.7 rules, treated Ascension Trials as a sketch, and was never checked against the 2–4p / 5–6p compatibility rule. Its repeated claims of elegance had no table contact behind them.

### What was kept

- **Combination governance rules 1–4** (top of this index). They generalise to any future combination better than the Post-Echo doc's pairwise matrix.
- **The social-deduction axis** — the one concept with no owner in the line (trust and interpretation). Its strongest parts: the traitor as a system-nudger with plausibly deniable frictions (Misbind, Obscure, Withhold), never destruction; the 3-player model (no accusations until a fixed trigger, conditional agendas such as "highest loyal score ≤ Y", exactly one costly accusation); and the point that a traitor needs ambient noise to hide in. **Built as `null-cabal/`** (2026-07-16).
- **Rituals & Mastery Seals**, including the internal/external split (persists into the Drought vs. stops with the Source). **Built as `rituals-and-seals/`** (2026-07-16, now Inner/Outer Seals).
- **Base-game micro-tweaks that serve the co-op direction:** a formal "Round" definition (wanted by co-op deadlines, any event cadence and Duels Tier 4), Source-depth / threshold markers (co-op deadlines are expressed in Source depth), and one internal/external keyword for effects that persist into the Drought. Still open: check whether the rulebook defines a Round and Source-depth markers when the co-op direction is developed.
- **Parts inventory, not yet used:** Dissonance's coherence defence (tight-band spells resist strikes, wide-band spells are exposed; a candidate for Duels Tier 3); two-sided event cards (a constraint plus a compensating boon) if an event deck is ever built; World Stability as a semi-co-op overlay, possibly a mode of the co-op direction for competitive tables.

### What was dropped, and why

- **Arcane Weather / Turbulence as a standalone direction.** Round-by-round global rule changes conflict with the design spine (skill lives in sequencing, not randomness). The Schism's Rift deck was ruled distinct from it.
- **The offensive spells as written (Disjunction, Dissonance, Unravelling).** All three touch built Spellbooks, which breaks the Spell Duels spine (never destroy built spells; attacks are tempo). Spell Duels is the surviving version; only the coherence defence is kept.
- **The two-box product structure** (Arcane Codex / Fractured Conclave). The throughline-ownership model is finer-grained; the complexity-vs-dynamics insight survives as governance rule 1.
- **Punitive accusation costs** (wrong accusation skips your Collection or gives the traitor a free sabotage). It punishes the module's core verb; if the Cabal's accusation needs a cost, make it information or tempo.

### Concept by concept

| Old thread concept | Current owner | Disposition |
|---|---|---|
| Extra suit "Aether" | **Echo extension** | Closed — realized |
| Offensive spells / Fracture | **Spell Duels** | Superseded; coherence defence noted for Duels Tier 3 |
| Resonance Schools (value bands) | Partly **Duels Tier 3** (bands), partly **Overtones** (value meaning) | Superseded as a module |
| Rituals & Mastery Seals | **Rituals & Mastery Seals** | Built (v0.2) |
| Ascension Trials integration | **Ascension Trials** | Superseded |
| World Stability (semi-co-op) | Co-op direction (Direction 4) | Possible competitive-table mode |
| Arcane Weather / Turbulence | — | Dropped |
| Cabal of the Null (traitor) | **The Null Cabal** | Built (v0.1) |
| Two-set box structure | Throughline model (Post-Echo doc) | Dropped as structure; kept as governance rule |
| Cross-set integration rules | This index | Done: governance rules 1–4 |
| Base-game micro-tweaks | — | Open: check when the co-op direction is developed |
