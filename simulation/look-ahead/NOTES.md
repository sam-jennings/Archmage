# What the game reviews and simulations have shown

Short findings to read before reviewing a game. Add one entry for each game reviewed. Name games by session number, other people as "Player 2" and so on, and never write a table code here: this repository is public. Session notes are in `playtests/`, costly choices in [habits.md](habits.md), full figures in [results.md](results.md).

Nothing here is a rule change. Sam decides on all rules.

## Games reviewed

On the online card table, Sam against Strong computer players. Four players unless the session says otherwise.

| Session | Sam's seat | Result | What decided it |
|---|---|---|---|
| 10 | 1st | Won, 26 v 21, 12, 10 | Mostly best or close to it. Opening with a 3-card Enchantment using the Wild cost about 5 points against a Perfect Transmutation (Aether 7, 8, Wild) |
| 11 | 4th | Last, 12 v 24, 20, 13 | One choice just over 1 point, the rest fine. A Strong player with the same deal averages 12 and won none of 300 |
| 12 | 4th | Last, 10 v 20, 17, 12 | Every choice within 0.5 points. A Strong player with the same deal averages 16 and wins about 7% |
| 13 | 1st | Won, 21 v 18, 11, 8 | 14 of 16 choices fine. Won by drawing Void 15 on the last turn, after passing it up in round 5 |
| 14 (test rules) | 4th | Third, 10 v 19, 16, 8 | Learned nothing in round 5 with one Source card left (3.3 points), and drew from the Source instead of Void cards in rounds 1 to 4 |
| 15 (six players) | 6th | Joint last, 8 v 30, 23, 22, 18, 8 | The seat and the deal. No costly choice, two turns before the Drought. A Strong player with the same deal averages 10 and won none of 300 |
| 16 (test rules) | 4th | Won, 22 v 21, 14, 11 | +16 on the last turn with Radiance 10, Wild, 12, 13, 14. Keeping the Wild out of the Conjuration and an idle round 5 had cost up to 4.5 points each |
| 17 (test rules) | 1st | Last, 10 v 27, 23, 17 | The deal: a Strong player with it averages 13 and wins 8%. Computer 1 built a 9-card Radiance Conjuration from the Array. Three choices cost 1 to 2 points each |
| 18 (test rules, hints used) | 4th | Last, 5 v 20, 14, 9 | The deal and round 1: a Strong player with it averages 14 and wins 1%. A 4-card Transfiguration instead of a Void Conjuration cost 2.5 points. Sam took every card the computer suggested, and none of those was costly |
| 19 (test rules, Echo) | 4th | Second, 18 v 40, 16, 15 | Computer 3 scored 30 on the last turn with both Wilds. Sam's last turn missed 6 points (Radiance 14 left out of a Perfect Transmutation). A Strong player with the deal averages 25 and wins 11% |

- **The computers were weaker than intended in sessions 10 to 14.** A fault kept them from learning on most casting turns. It was fixed on 2027-01-01 (31d3563), so don't compare those scores directly with later games.
- By seat, today's rules, four players: the first seat comes last 15% of the time in simulations, the last seat 39%.
- "Card taken" has been costly in seven separate games (10, 11, 13, 14, 16, 17, 19) and "card bound" in three (10, 13, 17), so both count as habits. "Spell rebuilt or not" is at three (10, 14, 18) and "last turn" at three (10, 18, 19). The simulated player's own binding is its weakest point, so trust "card bound" less.
- Places where Sam's move beat the simulated player's own are in [blind-spots.md](blind-spots.md). Its binding looks weakest (sessions 11, 16 and 19).
- Breaking a 3-card Enchantment to extend a Perfect Transmutation in one turn needs 3 counters: Unlearn 1, lose 1, Empower 1.

## What the simulations say

- Average scores with the finished player in every seat: about 79, 36, 20, 22 and 16 at 2 to 6 players. Cautious players, who never break a spell if it loses points, average 30.5 at 3 players and 71 at 2, closest to real games.
- Going first is worth a lot. Share of wins by seat today: 64/36 at 2 players, 49/31/19 at 3, 38/25/23/14 at 4. With the same number of turns for everyone: 58/42, 40/32/28, 30/26/23/22.
- At 4 players, the first player holding a Wild after the opening discard wins 60%, against 28% without (quick players, 20,000 games).
- The new Transfiguration trade (discard 1, take 1; 4 or more cards take 2) raises Transfiguration casts at 3 players from 0.07 to 0.85 each, and scores from 36 to 38.
- Limiting the Array to players with a Transfiguration or Perfect Transmutation: scores fall to 33 and Transfiguration casts only reach 0.17.
- Always waiting, without learning, wins 14% at 4 players against an even 25%. The test rules raise such turns from 10% to 16%, mostly because of the five-card deal.
- An Enchantment in the first three turns costs about 5 points of win rate at 3 players.
