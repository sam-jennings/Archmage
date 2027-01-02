# Project notes kept on Claude

Written on 2027-01-02 as a summary of the notes Claude keeps for this project, for what isn't already in `meta/decisions/`, `playtests/` or `simulation/`. It is a snapshot and not updated. Rules, decisions and the to-do list stay where `meta/process.md` puts them.

## What Sam wants

- **One rule set for 2 to 6 players, as far as possible.** Few differences between counts, every count fun, and no change that hurts another count.
- **Two to four players first**, five and six later.
- Turn order fixes must apply to every seat equally.
- Casting effects should feel logical and send cards to the Arcane Reserve.
- Fewer trips to the rulebook.
- Few quiet turns in a row: parked on 2027-01-01 until playtests raise it again.

The ideas themselves, with what Sam turned down, are in [game-changes-worth-testing.md](game-changes-worth-testing.md).

## Answers from Sam that aren't decisions yet

- **Reshape:** moving a card from one spell into another costs 2 counters, because both spells count (ruled 2027-01-01). Not yet in the rulebook or on the website.
- **Reshape stays.** Without it, rebuilding four spells would cost 8 counters instead of 4.
- **Wilds** in a run keep their declared number. Letting them change freely is overpowered.
- **Enchantment timing:** the big-rebuild simulation gave no strong reason to change the July decision, so Claude advised keeping it.
- **Echo:** Sam doesn't want a setup for four players alone. A split of 2, 3–4 and 5–6 would be acceptable. To playtest, "maybe": cards 1–15 without Echo at two, 1–15 with Echo at three and four, 1–20 with Echo at five and six.
- **Cards to 20 at five and six** is parked, unfinished, on branch `numbers-to-20`. Bring in the newer Echo-at-three work before continuing.

## Rules gaps still open

The rulebook doesn't answer these, and none of the suggested rulings is approved: turn direction, cards left in hand at the end, a full tie, a hand limit, what is open information, and spells made only of wilds. The Last Rites v0.2 also still says the last Released Reserve draw ends the game at once, while rulebook v3.3 lets that player finish the turn.

## Playtesting

- Sam tests expansions with Lauren at two players, and perhaps with a third player. Lauren is good at exploring unfinished ideas and giving strong suggestions, so rough drafts are fine.
- Order: a plain game, then one expansion a game. The Schism is for two players only. At three: The Schools, then The Last Rites. Spell Duels last.
- Sam won't print the pack; the phone version in `playtests/expansion-pack/source/phone/` is the current one. Its "Agree for today" boxes are working rules for the session, not approved changes.
- Lauren asked for a spell cheat sheet, because the names alone weren't memorable.
- Both felt the Schism's Severance made little sense in the Drought. Still open: keep the Drought Rift, or draw 2 each.
- Spell Duels gap: a defender who wins with Imprint loses the coin before using it. The pack keeps it until the end of their next turn.
- The Null Cabal v0.1 can't be played as written: agendas 1 to 3 refer to printed thresholds the draft never gives.
- Rituals & Mastery Seals v0.2: Sam hasn't reviewed it. Its biggest change, that Perfect Transmutations never earn a Seal, was Claude's choice.
- Keep solo games out of score comparisons with games against people. In sessions 10 to 14 the computer players had a learning fault, so don't compare those scores with later ones.

## Website and online table

- The site should be appealing but not distracting, and work on laptop and phone.
- No card pictures as headers on the Learn, Play and Rules boxes.
- A small card shows either its corner symbol or its central art, never both.
- On the online table, Sam turned down undo changes and a slower pace for the computer players. Blank cards, and The Schools with The Last Rites together, weren't chosen.
- Before publishing a table change, open a new table from the start screen, alone and on two devices. An update once broke only that.
