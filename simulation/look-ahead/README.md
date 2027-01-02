# Look-ahead simulations (base game, rulebook v3.3)

Simulated players that plan ahead, and the tools that replay a real game from the online card table against them.

**To review a game:** `node review.mjs CODE` if one person played one game at that table, otherwise `node review.mjs CODE GAME [SEAT] [LEVEL]`. It does all the steps below and prints a short summary in plain words: costly choices, choices too close to call, blind spots of the simulated player, how the win chance moved round by round, and luck. `--seats` only lists the seats, `--quick` skips the slow parts, `--deep` plays up to four times as many re-check games. A review takes about 2 minutes for four players on a 4-core computer, and up to about 10 for long two- and three-player games. In long games the re-check is skipped for early choices, where a Strong player would be too slow, and the summary says so. It needs Node 18 or later and a C++ compiler: g++, clang++, or `python -m pip install ziglang==0.17.1`.

**Since 2027-01-01 (second version):** a choice only counts as costly if it still is when a Strong player finishes the game. Before, only the quick player finished it, and the quick player often wastes cards that a good player would use. Choices the quick player thinks are fine are re-checked too when the Strong player would usually do something else. Every cost in the habits table is from this version. The engine also became about 2.5 times as fast that day, with identical results on eight mixes of rules, players and seats.

**Blind spots:** when the Strong player would usually choose something else and the re-check leans towards the move made, up to 1,600 fresh games decide whether that move really is better. The summary says why the simulated player missed it. Keep the ones that hold up in [blind-spots.md](blind-spots.md).

**Table codes stay out of this public repository**, because anyone with one can open the table. `review.mjs` writes to `outputs/game-reviews/`, which git ignores. [habits.md](habits.md) and [NOTES.md](NOTES.md) name games by session number.

`sim.cpp` and `cards.hpp` are close to, but not the same as, the files in `web-apps/v2/tools/computer-player/`, which are built into the table's computer player and don't have the speed-up. A rule change has to go into both.

Build: `clang++ -O3 -march=native -std=c++20 sim.cpp -o sim -pthread`
Run: `./sim PLAYERS GAMES SEED RULES PLAYER[,PLAYER...] | python3 rep.py label`
The list of players rotates round the table; the first is the "studied" one. Missing players repeat the last.

**Rules** (join with +): now, finish, whole, fair (finish+whole: everyone gets equal turns), rotate, snake, lowest,
swap (T and PT: discard 1 take 1, from 4 cards take 2), swapT (T only), full (discard 2 take 2, 4+: take 3),
hand5 (five-card deal), nowild (no wild in the opening Array), echo (Echo deck, 4 Wilds, five-card Enchantments; one starting counter at 4 players), start1 (one starting counter),
gate (Array only with a T or PT in the Spellbook), late (Enchantment changes counted once, at the start of the turn), noreshape.

**Players** start with `eng` (the earlier strong player) and add settings with /:
- la=4 look-ahead: every option is played out 4 times with the unseen cards dealt at random, the worse half dropped, and the number doubled, up to 4 rounds. z=1: the usual choice is kept unless another is better by more than the error.
- obj=1 plays to win (0: for its own points); know=1 remembers cards others took from the Array.
- dla=N look-ahead in the Drought; lb=1 for the bound card; hz=1 stops looking when the Drought begins.
- binds=2 binds the way Sam described (2027-01-02): the card that adds least to spells the rest of the hand can make with at most one more card, counting cards in the Array for more. binds=0 is the older rule of thumb, binds=1 another old try. `review.mjs` and `judge.cpp` use binds=2. `bind-test.cpp` compares two ways of binding on the same deals.
- ban=E, open=E/until=3, open=n/until=3, eb, ep: as in engine_sim.py.

**Finished player:** `eng/la=4/obj=1/know=1` (since 2027-01-02 with `/binds=2`; results.md has the older figures without it, except the section on binding)
**Styles:** cautious `eng/keep=1`; greedy `eng/a=0/v=0/cw=0/nolook=1`; beginner `eng/noise=4/nolook=1`; Enchantment-heavy `eng/eb=6/ep=4/open=E/until=20`

**Limits:** it looks ahead one choice at a time and assumes everyone then plays like a quick version of `eng`. So it can still miss plans that need several unusual choices in a row.

[results.md](results.md) has the results. Its names mean: b2_* one change against look-ahead players; b3_* finished players.

**Comparing a real game's choices** (plain game on the card table, with any of the rule switches, from its six-letter code), step by step:
1. `curl -s https://archmage-trials-default-rtdb.firebaseio.com/rooms/ct-CODE.json -o game.json` (the code in capitals)
2. `node dump.mjs PATH_TO/web-apps/v2/table game.json SEAT > d.txt` (seat 0 is the first to sit down; dump.mjs replays the game with the site's own code)
3. `clang++ -O3 -march=native -std=c++20 judge.cpp -o judge -pthread`, then `./judge 1000 20000 400 45 1600 < d.txt` (about a minute for four players). Put `ME=keep=1` in front to assume the player carries on cautiously. Leave out the last three numbers to skip the re-check and the blind spots.
Each choice is played out against the alternatives from the same random deals, with only what the player could see. First everyone plays on as the quick player, and stops as soon as the answer is clear. Then the choices that matter are played again with a Strong player in the judged seat (the others stay quick). Trust the differences more than the win rates. If the room has had a later game, only the latest is read.

**Seat and cards:** `node deal.mjs PATH_TO/table game.json SEAT > deal`, build seat.cpp like judge.cpp, then `./seat 300 PLAYER OTHERS MODE < deal`. MODE is real (the real deal and Source order), hand (this player's real hand and the real Array, the rest random) or any (everything random, same seat). An Undo is handled by the replay: undone moves are dropped.

**A room with several games:** `node pick.mjs PATH_TO/table room.json GAME game.json` keeps one game (GAME is the number in the copied log's "Table code: X, game 2") and prints each seat's name, place and final score to check against the log. Then run dump.mjs and deal.mjs on game.json. It also lists the rule switches that were on.

**Rules covered by the replay (2027-01-01):** today's rules at 2 to 6 players, and every rule switch on the card table, alone or together:

| Switch on the table | Name in game.js | Name in sim.cpp |
|---|---|---|
| Five-card deal (3 to 6 players) | five | hand5 |
| No wild in the opening Array | nowild | nowild |
| End check | endcheck | whole |
| Echo at three or four players | echo3, echo4 | echo |
| Echo without 2 more wilds | fewwilds | w2 (after echo) |
| New Transfiguration trade | newtrade | swap |
| One starting counter (5 and 6 players) | counter | start1 |

Nothing to set: dump.mjs and deal.mjs pass the game's own rules on, so the commands are the same. Use web-apps/v2/table from 2c1689b (2027-01-01) or later. Both scripts stop with a message if they meet a switch they don't know. Make deal files again if they come from before that date; they now start with the rules. Expansions are not covered.
Checked on finished computer-played games: one for each switch, four with several on and one with today's rules, at 2 to 6 players. Replaying the last learning choice gave the seat's real final score in all 35 seats checked. Today's rules (session 10) and the test rules (session 14) give exactly the same answers as the earlier tools.
To add a switch: computer.js's TOLD and player.cpp, then rulesOf in judge.cpp, NAME in deal.mjs and KNOWN in dump.mjs.
