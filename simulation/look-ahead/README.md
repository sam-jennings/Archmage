# Look-ahead simulations (base game, rulebook v3.3)

Simulated players that plan ahead, and the tools that replay a real game from the online card table against them.

**To review a game:** `node review.mjs CODE GAME` lists the seats, then `node review.mjs CODE GAME SEAT LEVEL` judges that seat's choices and plays the same seat and cards with a strong player. It does all the steps below. It needs Node 18 or later and a C++ compiler: g++, clang++, or `python -m pip install ziglang==0.17.1`.

**Table codes stay out of this public repository**, because anyone with one can open the table. `review.mjs` writes to `outputs/game-reviews/`, which git ignores. [habits.md](habits.md) and [NOTES.md](NOTES.md) name games by session number.

`sim.cpp` and `cards.hpp` are close to, but not the same as, the files in `web-apps/v2/tools/computer-player/`, which are built into the table's computer player. A rule change has to go into both.

Build: `g++ -O3 -march=native -std=c++20 sim.cpp -o sim -pthread`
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
- ban=E, open=E/until=3, open=n/until=3, eb, ep: as in engine_sim.py.

**Finished player:** `eng/la=4/obj=1/know=1`
**Styles:** cautious `eng/keep=1`; greedy `eng/a=0/v=0/cw=0/nolook=1`; beginner `eng/noise=4/nolook=1`; Enchantment-heavy `eng/eb=6/ep=4/open=E/until=20`

**Limits:** it looks ahead one choice at a time and assumes everyone then plays like a quick version of `eng`. So it can still miss plans that need several unusual choices in a row.

[results.md](results.md) has the results. Its names mean: b2_* one change against look-ahead players; b3_* finished players.

**Comparing a real game's choices** (plain game on the card table, with any of the rule switches, from its six-letter code), step by step:
1. `curl -s https://archmage-trials-default-rtdb.firebaseio.com/rooms/ct-CODE.json -o game.json` (the code in capitals)
2. `node dump.mjs PATH_TO/web-apps/v2/table game.json SEAT > d.txt` (seat 0 is the first to sit down; dump.mjs replays the game with the site's own code)
3. `g++ -O3 -march=native -std=c++20 judge.cpp -o judge -pthread`, then `./judge 2000 20000 < d.txt` (about 2 minutes). Put `ME=keep=1` in front to assume the player carries on cautiously.
Each choice is played out against the alternatives from the same random deals, with only what the player could see. Everyone then plays on as the quick player, so trust the differences more than the win rates. If the room has had a later game, only the latest is read.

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
Two-player games are long, about 6 seconds a choice even with few games played out: split d.txt into parts.
To add a switch: computer.js's TOLD and player.cpp, then rulesOf in judge.cpp, NAME in deal.mjs and KNOWN in dump.mjs.
