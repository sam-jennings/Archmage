---
title: Remote playtests — a shared card table on the v2 site
type: decision
date: 2026-12-27
status: canon
thread: expansions
---

# 2026-12-27 — Remote playtests: build a shared card table

Source: Sam, 2026-12-27, choosing "Build a shared card table" (Player 2 suggested a digital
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
  expansions (2026-12-27). All three were published that day.
- Then, at Sam's request the same day: a third seat (every game but The Schism), Spell Duels, and
  Rituals & Mastery Seals. Blank cards are not built.
- Also at Sam's request: one person can play every seat on one device, to test alone. It uses the
  same rooms and moves; one device simply holds seats `id`, `id~2` and `id~3`.

## How it works

- Rules numbers come from `web-apps/v2/data/current.js`. `table/game.js` replays a list of moves;
  `table/net.js` keeps that list in the Trials companion's Firebase database under `rooms/ct-<code>`.
- Raise the number in `VERSIONS` in `game.js` whenever the same moves would give a different table.
  Rooms already dealt keep the number they started with, so a change there ends games in progress.
- Hidden hands rely on trust: the page hides them, but the room's data can be read by anyone
  technical who has the code. Fine for family, not for strangers.

## Working rules the table uses (not canon, not changes to the drafts)

From the phone playtest pack's "agree for today" boxes, plus what the table had to settle:

- **The Schism:** 5 cards in the Array. When a Rift takes the last cards, both players finish a
  Learning phase. In the draw-2 version, draws start the round after the Drought begins, the
  Severance holder keeps playing first, and whoever draws the last card ends the game.
- **The Last Rites:** whoever draws the last card may still perform a Rite that turn (the v0.2
  draft predates rulebook v3.3 here), except Long Dusk.

- **Spell Duels:** Tier 2, with the phone pack's two agreed points. An Imprint on your own spell
  lasts until your next turn ends. With two players, both cards in an answered duel go to the Reserve.
- **Rituals & Mastery Seals:** v0.2, not yet reviewed by Sam. "All but one of the energies" is read
  as at least 3. A Seal moves to other spells if the Spellbook still meets its Ritual after a
  learning action. The playtest log lists when each Seal was set, lost and used.

## Canon delta

None. No rule, term or version changes.

## Propagation

- [x] `web-apps/v2/table/`, `web-apps/v2/tests/table.test.mjs`, the 8 missing card pictures in
  `web-apps/v2/assets/art/table/`
- [x] The Schism, The Schools and The Last Rites on the table
- [x] Third seat, Spell Duels, Rituals & Mastery Seals (published 2026-12-27)
- [x] `web-apps/v2/tools/check-rules-data.mjs`, `web-apps/v2/sw.js`: the table is online-only

## On to the Ascension Trials (2026-12-27)

Sam asked for a direct link after playing a solo game. The scores screen has "Go on to the
Ascension Trials", which opens the companion (`web-apps/v2/trials/`) with every player and
Spellbook already entered (`trials/from-table.js`). One device playing every seat gets
pass-and-play; separate devices each press the button and meet in one room, with the first
seat as host. Cards go by their printed numbers. The rules package is still the host's
choice: no default is set, and this does not unpark the Trials playtests. The button is
offered after every kind of game, though no expansion has been tested with the Trials.

## A fuller playtest log (2026-12-27)

Sam asked for more detail in the playtest notes, to evaluate games more thoroughly. The scores
screen and the copied log now add: score after every round, when the Drought began, lead
changes, how often each player used Learn, Empower, Reshape and Unlearn, spells cast by type,
cards drawn by spells, Source against Array, counters over time, points in the last turn, cards
left in hand, and how often a School's power was used. `history()` in `table/game.js` reads all of it back
from the moves, so games already played have it too and no version number changed. After a
game there are up to six optional questions (fun, hard choices, length, what the expansion did,
best moment, anything confusing); other players' answers stay hidden until you give yours.

## Four more things in the log (2026-12-27)

Sam asked for all four suggestions after the three-seat solo game: the cards in each final
spell, a turn-by-turn record, unused counters and hand size for each turn, and Ascension Trials
results. The first three are read back from the moves, so finished games have them too. The
Trials companion, when opened from a finished table, asks for an optional guess at the winner
before power is placed and whether the result felt fair afterwards, then sends both back with
the result (a `trials` move, which the table accepts only for the game it came from, with
unchanged Spellbooks). "Same Spellbooks, another package" replays the Trials so that packages can
be compared on one game; each play gets its own entry.

## Trials results played from a link (2026-12-27)

Sam finished the Trials from a link with the Spellbooks filled in, which has no card table to report to, so nothing reached the log. Now the table's own button picks up a finished Trials saved in the same browser when it was played with exactly the same Spellbooks (any order), keeps the guess and the fairness answer, and adds it to the log. A result page opened from such a link says so, instead of "moved on to another game". Only the last play is kept in the browser, so an earlier package played from a link can't be recovered.

## Power allocations in the log (2026-12-27)

Sam asked whether the log includes how power was allocated. It now has a line per trial with what each player put in and a line per player with what they left unspent. The Trials page sends a result it already sent once more, so a result already in a log is filled in when the finished Trials are opened again from the table's button.

## Four, five and six seats (2026-12-27)

Sam asked for up to six players. Set-up follows rulebook v3.3 for each count: at 5 and 6 the deck adds Echo and two more Wilds (79 cards), Capacity starts at 2 counters, and Enchantments go to five cards. The Schools market is players + 2, only neighbours can be challenged in Spell Duels, and the Spanning Arc needs four energies at 5 and 6. The Schism stays two-player. Games of four or more carry their own version number, so an older open page asks to be reloaded; games of two and three replay exactly as before. The current rulebook text of the Ascension Trials covers 2 to 5, so at six the companion says so and the other packages have to be used. On a phone, three or more opponents fold to one line each.

## Kept games, the hand on a phone, and dropped connections (2026-12-31)

Sam asked for the first three of four suggested improvements.

- **Earlier games are kept.** Dealing again used to leave no way back to the last game's scores, notes and log. They were always in the room's moves, so `pastGames()` replays them: games finished before this change have them too. A note, an answer or a Trials result now names its game (`g`), so it can still be added after the next deal.
- **On a phone, the hand sits just above the buttons,** showing the tops of the cards (number and energy). The shared cards and your own Spellbook come first, and the other players' Spellbooks follow. Wide screens are unchanged.
- **Connection.** Each device writes "still here" to `p/<player>` in the room every 15 seconds. After 40 seconds without one (100 if the page was in the background), the others are told that the player has lost connection or left. A move that takes more than half a second shows "Sending…", and one that fails can be tried again.

## Playing against the computer (2027-01-01)

Sam asked for a computer opponent to test alone with while planning remote sessions. The opening screen now offers one to five computer players for the plain game, at three levels chosen before each deal: Gentle (makes mistakes), Steady (the simulations' cautious player, the closest to Sam's own scores) and Strong (looks ahead and plays to win).

- **It is the simulated player, not a new one.** `web-apps/v2/tools/computer-player/` holds the C++ of the look-ahead simulations; `build.sh` compiles it to `table/computer.wasm`. `table/computer.js` tells it what its seat can see and turns its answer into ordinary moves, so nothing about replaying a room changed and no version number moved.
- **It doesn't peek.** It is given its own hand, what lies open, how many cards the others hold, and which of those everyone saw them pick up. A test checks that swapping hidden cards changes nothing it is told.
- **Who moves it:** the device that opened the table, so that page must stay open. Seats are `id!2`, `id!3`, marked `bot` in the `sit` move; the level is in the `start` move.
- **Undo** goes back to the person's last move and takes the computer's moves since with it.
- **The log** names the computer's seats and level. The table's code still replays every decision.
- **Two or more wilds:** the table keeps a changed Conjuration a Conjuration, while the simulations let it turn into a Perfect Transmutation. The copy used here follows the table.
- Base game only: the computer doesn't know any expansion.

## Your place, and the points before you confirm (2027-01-01)

From Sam's first game against the computer (session 10). One person playing against the computer can choose their place in the order of play, or leave it random; the choice only sets `first` in the `start` move. Before a learning action is confirmed, the table shows what it does to the score ("Your score: +6, from 20 to 26"), for Learn, Empower, Unlearn and Reshape. It is worked out by making the move on a copy of the table, so it can't disagree with the result.

The copied log also gives the table's code and which game at that table it was, at Sam's request, so a game can be replayed without asking for the code. **Leave the code out of session notes in this repository:** it is public, and anyone with a code can open that table.

## The Reserve stands apart from the Array (2027-01-01)

Sam, after a solo game: "Separate the reserve from the array so players aren't tempted to collect from there". This changes the table's layout, not a rule.

- The frame, which turns gold when it's time to collect, now holds only the Source and the Array.
- The Reserve stands outside it on the right, smaller and dimmed. It still shows its top card and count, and still can't be tapped.

## The computer learns after it casts (2027-01-01)

Found in the log of session 14, and fixed at Sam's choice. After casting, the computer was told that the counters on its cast spells were still spent, so with one counter it never used Learning on a turn when it cast: 46 such turns in sessions 10 to 14. It is now told about all its counters, as Recall gives them back. This held at every level, so those five games were against weaker computer players than intended. The simulations were not affected.

## Computer players in games with several people (2027-01-01)

Sam, 2027-01-01: "Can you include the option to add computer players to online games with multiple real players?"

- Anyone seated can add or send away computer players before a deal, on the opening screen or under Play again. They play the plain game only, up to six seats in all.
- **Any device can move for the computer.** The first person whose page is open does it; each next device waits 2.5 seconds longer, so the game goes on when someone leaves. Two devices can't both move, because only one move can have each number.
- A computer's hand is never shown. As with people's hands, this relies on nobody reading the saved room.
- A computer that is sent away keeps its name in the last game's scores (`leave`, then gone at the next deal). People can't be sent away.
- **Undo** goes back to the last move a person made in one go (`undo` carries `to`), so that no device moves for the computer in between.
- Games with the computer have their own version number, so an older open page asks to be reloaded.

## Send to the designer (2027-01-01)

Sam asked whether testers' notes could come in automatically instead of by copy and paste. The scores screen has a "Send to the designer" button.

- **Only on a tap.** The page says what goes (names, moves, notes, answers, the table's code and a random number for the browser) and shows the exact log first. It asks once per game if someone presses Play again or a link in the site menu without sending. One person testing every seat isn't asked.
- **The inbox is public but locked.** It is `rooms/playtest-inbox` in the same database, so no access setting had to change. Each log is encrypted in the page (`table/inbox.js`), and only the private key opens it. That key must never be put in this repository. Someone technical could delete logs waiting in the inbox or add junk, but not read them.
- Sending the same game again from the same browser replaces the earlier version, so a note or a Trials result added later can be sent too.
- **Testers' logs stay out of this repository.** It is public; keep names, notes and table codes in the private project.

## 2027-01-02: easier to follow

Sam chose these after a review of the table:

- **Since your last turn.** Every other turn since yours is listed at the top, open until your first move, and new or changed spells are marked (`sinceTurn` in `game.js`).
- **The Drought.** A warning when it could start before your next turn (`droughtNear`), a notice when it starts, then the turns left (`turnsLeft`). The Schism gets only the notice, because it plays the Drought in its own way.
- **Hints.** Off by default and remembered on each device. When on, Array cards that fit the picked cards are marked. The playtest log doesn't record whether hints were on.
- **Points.** A tab at the right edge pulls out what each spell type scores at each size. Everyone's scores are already on the table, so Sam didn't want them there too.
- **The site's menu** is hidden during a game (More has the rulebook and the theme). For 12 hours after a table was open on a device, the other pages show "Back to your table". The table is still not linked for anyone else.

## Strong Collection recommendation (2027-01-02)

Sam asked for a stronger, deliberately secondary Collection hint. During a player's own Collection
in the plain game, **More** offers a quiet **Ask the computer** action. It is one-shot, off until tapped,
and absent while waiting, in the Drought, in expansion games, after Collection, or when no Array card
can legally be taken. It asks the existing Strong computer player to compare the visible Array with an
unseen Source card. A recommended card gets a short fact about its immediate fit with that player's
own cards; the existing opt-in fit markers do not change.

The Strong player still receives only what that seat may know. The recommendation dialog is local, so
its explanation cannot expose a hand to the other players. The public move log records that help was
requested and the public card recommended (or that the Source was preferred). Copied logs and generated
playtest write-ups flag assisted games, so their evidence can be kept separate.

### Propagation

- [x] `web-apps/v2/table/computer.js`, `app.js`, `game.js`, `strings.en.js`, `table.css`
- [x] `web-apps/v2/tests/computer.test.mjs`, `tools/game-write-up/note.mjs` and its tests
