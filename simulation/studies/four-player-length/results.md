# Longer, fairer four-player games: simulations (2027-01-01, base game v3.3)

Asked because Sam's four-player notes say the Drought comes too soon for the last player, there isn't time to restructure, and going last feels hard.
Simulation only. No rule has changed or been decided.

**Suggested test package:** equal turns + deal 5 cards (bind one, keep 4; today 7, keep 6) + no Wild in the opening Array.
Equal turns = when the Source first runs dry, shuffle the Arcane Reserve into a new Source, finish the round, then the Drought; no Drought round starts without a card for everyone.

- Fairness comes from equal turns. Extra length comes from the smaller deal, which does nothing for fairness alone.
- Replacing an opening Wild narrows first-to-last by about 4-5 points with quick players (s.e. 1); too small to see in the strong runs (s.e. 3).
- Equal turns shortens the Drought (2.9 to 2.0 turns) and cuts turns that take a spell apart (0.88 to 0.51, quick players). One extra counter on each Drought turn brings that to 0.78; it does not change fairness.
- Dealing 5: 94% still learn a spell on turn 1 (today 100%); dealing 4: 76%.
- Echo at four players also lengthens the game, but Echo is planned for the 5-6 player extension only. The full 5-6 player setup (2 starting counters) makes the first seat stronger.
- Shuffling the Reserve back to play on, or a 3-card Array: fewer turns in total. Not worth it.

Rule names: fair = equal turns; handN = cards dealt, including the bound one; nowild; dp1 = +1 counter each Drought turn; last = one extra learning turn for all at the end; recycle = Reserve becomes a new Source once; echo15 = Echo cards only; echo = plus 2 Wilds and 5-card Enchantments; echo2 = also 2 starting counters; arr3 = 3-card Array.
Columns: gap = first minus last seat win rate with its standard error; rebuilds = Drought turns that take a spell apart (not recorded, shown as 0.00, in the older b3_ files).
Not run with the strongest players: two-player games with the package, dealing 5 alone, and equal turns + 5 without the Wild change (quick players only). Quick-player tables are in quick/.
Run: see ../look-ahead-simulations/README.md; the new rule names join with +.

## Strongest players
```
b3_4_now_all                  500 wins 38/25/23/14  gap   24±3 last-seat-bottom  38% before 3.9 (last seat 3.5) drought 2.9 total 6.8 (1st 7.2 last 6.4) score 20.5 margin 8.4 rebuilds 0.00 casts 2.6 leadwins 56%
b3_4_fair_all                 500 wins 30/26/23/22  gap    8±3 last-seat-bottom  28% before 4.2 (last seat 4.1) drought 2.0 total 6.2 (1st 6.2 last 6.2) score 20.5 margin 7.5 rebuilds 0.00 casts 2.9 leadwins 60%
4-fair+hand5+nowild+dp1       500 wins 27/28/23/21  gap    6±3 last-seat-bottom  27% before 5.3 (last seat 5.2) drought 1.9 total 7.2 (1st 7.2 last 7.2) score 21.4 margin 7.5 rebuilds 0.67 casts 3.8 leadwins 58%
4-fair+hand5+nowild           500 wins 27/24/26/24  gap    3±3 last-seat-bottom  28% before 5.3 (last seat 5.2) drought 2.0 total 7.3 (1st 7.3 last 7.3) score 20.9 margin 7.0 rebuilds 0.41 casts 3.7 leadwins 60%
4-fair+nowild+dp1             500 wins 27/24/25/24  gap    3±3 last-seat-bottom  24% before 4.1 (last seat 4.0) drought 1.9 total 6.1 (1st 6.1 last 6.1) score 20.9 margin 7.1 rebuilds 0.69 casts 2.9 leadwins 54%
4-fair+nowild                 500 wins 28/26/24/22  gap    6±3 last-seat-bottom  28% before 4.2 (last seat 4.1) drought 2.0 total 6.2 (1st 6.2 last 6.2) score 20.4 margin 7.6 rebuilds 0.42 casts 2.9 leadwins 61%
b3_3_now_all                  400 wins 49/31/19     gap   30±4 last-seat-bottom  45% before 5.6 (last seat 5.3) drought 3.4 total 9.0 (1st 9.4 last 8.7) score 36.3 margin 13.5 rebuilds 0.00 casts 4.5 leadwins 59%
b3_3_fair_all                 400 wins 40/32/28     gap   12±4 last-seat-bottom  40% before 6.0 (last seat 5.9) drought 2.2 total 8.2 (1st 8.2 last 8.2) score 35.7 margin 11.0 rebuilds 0.00 casts 5.1 leadwins 64%
3-fair+hand5+nowild+dp1       300 wins 39/32/29     gap   10±5 last-seat-bottom  37% before 7.1 (last seat 7.0) drought 2.1 total 9.2 (1st 9.2 last 9.2) score 37.0 margin 12.0 rebuilds 0.94 casts 5.8 leadwins 61%
```
## Quick players, four seats
```
4-arr3                       6000 wins 35/26/22/18  gap   17±1 last-seat-bottom  32% before 4.1 (last seat 3.9) drought 2.2 total 6.3 (1st 6.7 last 6.0) score 17.8 margin 8.6 rebuilds 0.75 casts 3.0 leadwins 67%
4-dp1                        6000 wins 36/28/21/15  gap   21±1 last-seat-bottom  38% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.2) score 21.3 margin 9.3 rebuilds 1.07 casts 2.7 leadwins 64%
4-echo                       6000 wins 38/25/20/17  gap   22±1 last-seat-bottom  34% before 5.5 (last seat 5.1) drought 3.3 total 8.8 (1st 9.2 last 8.5) score 32.3 margin 12.5 rebuilds 1.28 casts 4.6 leadwins 66%
4-echo15                     6000 wins 36/27/20/17  gap   20±1 last-seat-bottom  35% before 5.5 (last seat 5.1) drought 3.0 total 8.5 (1st 8.9 last 8.1) score 26.6 margin 10.4 rebuilds 1.17 casts 4.5 leadwins 63%
4-echo2                      6000 wins 43/27/18/13  gap   30±1 last-seat-bottom  39% before 4.6 (last seat 4.1) drought 4.1 total 8.7 (1st 9.1 last 8.4) score 34.1 margin 13.1 rebuilds 1.50 casts 5.4 leadwins 65%
4-fair+arr3                  6000 wins 27/26/25/22  gap    5±1 last-seat-bottom  28% before 4.4 (last seat 4.2) drought 1.1 total 5.5 (1st 5.5 last 5.5) score 15.8 margin 8.1 rebuilds 0.28 casts 3.3 leadwins 80%
4-fair+dp1+nowild            4000 wins 26/28/24/23  gap    3±1 last-seat-bottom  26% before 4.1 (last seat 4.0) drought 1.8 total 5.8 (1st 5.8 last 5.8) score 20.5 margin 9.0 rebuilds 0.78 casts 3.0 leadwins 69%
4-fair+dp1                   6000 wins 29/26/23/22  gap    6±1 last-seat-bottom  27% before 4.1 (last seat 4.0) drought 1.8 total 5.8 (1st 5.8 last 5.8) score 20.5 margin 9.1 rebuilds 0.78 casts 3.0 leadwins 69%
4-fair+echo                  6000 wins 30/25/23/22  gap    8±1 last-seat-bottom  27% before 5.9 (last seat 5.8) drought 2.0 total 7.9 (1st 7.9 last 7.9) score 30.1 margin 12.4 rebuilds 0.74 casts 5.1 leadwins 75%
4-fair+echo15+nowild         4000 wins 26/26/25/23  gap    3±1 last-seat-bottom  27% before 5.9 (last seat 5.7) drought 1.7 total 7.6 (1st 7.6 last 7.6) score 24.8 margin 10.1 rebuilds 0.62 casts 5.1 leadwins 75%
4-fair+echo15                6000 wins 29/25/25/22  gap    7±1 last-seat-bottom  27% before 5.8 (last seat 5.7) drought 1.8 total 7.6 (1st 7.6 last 7.6) score 24.7 margin 10.2 rebuilds 0.62 casts 5.1 leadwins 76%
4-fair+echo2                 6000 wins 31/25/23/20  gap   10±1 last-seat-bottom  31% before 5.0 (last seat 5.0) drought 2.6 total 7.6 (1st 7.6 last 7.6) score 34.6 margin 12.8 rebuilds 1.01 casts 6.3 leadwins 71%
4-fair+hand4+nowild          4000 wins 26/25/25/24  gap    3±1 last-seat-bottom  26% before 6.1 (last seat 6.0) drought 1.9 total 7.9 (1st 7.9 last 7.9) score 20.0 margin 10.7 rebuilds 0.50 casts 4.1 leadwins 76%
4-fair+hand4                 6000 wins 28/25/24/23  gap    4±1 last-seat-bottom  27% before 6.1 (last seat 6.0) drought 1.9 total 7.9 (1st 7.9 last 7.9) score 20.1 margin 10.8 rebuilds 0.51 casts 4.1 leadwins 77%
4-fair+hand5+nowild+dp1      4000 wins 26/27/24/23  gap    3±1 last-seat-bottom  26% before 5.3 (last seat 5.2) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 21.3 margin 10.0 rebuilds 0.78 casts 3.9 leadwins 69%
4-fair+hand5+nowild+last+dp1   4000 wins 27/27/24/22  gap    5±1 last-seat-bottom  27% before 5.3 (last seat 5.2) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 22.4 margin 10.0 rebuilds 0.98 casts 3.9 leadwins 67%
4-fair+hand5+nowild+last     4000 wins 26/27/24/23  gap    3±1 last-seat-bottom  27% before 5.3 (last seat 5.2) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 21.0 margin 10.0 rebuilds 0.85 casts 3.9 leadwins 70%
4-fair+hand5+nowild+rotate   4000 wins 25/25/25/25  gap    0±1 last-seat-bottom  26% before 5.3 (last seat 5.3) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 18.9 margin 9.7 rebuilds 0.52 casts 3.9 leadwins 74%
4-fair+hand5+nowild          4000 wins 26/26/24/24  gap    2±1 last-seat-bottom  26% before 5.3 (last seat 5.2) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 18.9 margin 9.8 rebuilds 0.51 casts 3.9 leadwins 76%
4-fair+hand5                 6000 wins 28/26/23/23  gap    6±1 last-seat-bottom  27% before 5.3 (last seat 5.2) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 18.9 margin 9.6 rebuilds 0.52 casts 3.9 leadwins 76%
4-fair+hand6                 6000 wins 29/25/24/22  gap    7±1 last-seat-bottom  27% before 4.8 (last seat 4.6) drought 1.5 total 6.3 (1st 6.3 last 6.3) score 18.2 margin 9.2 rebuilds 0.39 casts 3.6 leadwins 76%
4-fair+last+nowild           4000 wins 27/28/24/22  gap    5±1 last-seat-bottom  27% before 4.1 (last seat 4.0) drought 1.8 total 5.8 (1st 5.8 last 5.8) score 20.2 margin 9.0 rebuilds 0.85 casts 3.0 leadwins 70%
4-fair+last                  6000 wins 29/27/23/22  gap    7±1 last-seat-bottom  27% before 4.1 (last seat 4.0) drought 1.8 total 5.8 (1st 5.8 last 5.8) score 20.2 margin 9.1 rebuilds 0.85 casts 3.0 leadwins 70%
4-fair+nowild                6000 wins 26/27/24/24  gap    2±1 last-seat-bottom  25% before 4.1 (last seat 4.0) drought 1.8 total 5.8 (1st 5.8 last 5.8) score 18.1 margin 8.9 rebuilds 0.51 casts 3.0 leadwins 75%
4-fair+recycle+end2          6000 wins 29/26/23/23  gap    6±1 last-seat-bottom  25% before 4.1 (last seat 4.0) drought 1.7 total 5.8 (1st 5.8 last 5.8) score 17.8 margin 8.8 rebuilds 0.49 casts 3.1 leadwins 76%
4-fair+recycle               6000 wins 32/25/22/20  gap   12±1 last-seat-bottom  29% before 4.5 (last seat 4.1) drought 0.9 total 5.4 (1st 5.4 last 5.4) score 17.6 margin 9.0 rebuilds 0.23 casts 3.3 leadwins 79%
4-fair                       6000 wins 28/26/23/23  gap    6±1 last-seat-bottom  26% before 4.1 (last seat 4.0) drought 1.8 total 5.8 (1st 5.8 last 5.8) score 18.1 margin 8.9 rebuilds 0.51 casts 3.0 leadwins 75%
4-hand4                      6000 wins 36/25/21/17  gap   18±1 last-seat-bottom  33% before 5.7 (last seat 5.3) drought 3.1 total 8.8 (1st 9.1 last 8.4) score 21.5 margin 10.7 rebuilds 0.92 casts 3.7 leadwins 66%
4-hand5+nowild               4000 wins 33/28/21/17  gap   16±1 last-seat-bottom  33% before 5.0 (last seat 4.6) drought 2.9 total 7.9 (1st 8.2 last 7.5) score 20.5 margin 9.7 rebuilds 0.91 casts 3.5 leadwins 66%
4-hand5                      6000 wins 37/27/20/16  gap   21±1 last-seat-bottom  35% before 5.0 (last seat 4.6) drought 2.9 total 7.9 (1st 8.3 last 7.5) score 20.5 margin 9.8 rebuilds 0.91 casts 3.5 leadwins 66%
4-hand6                      6000 wins 39/25/20/16  gap   22±1 last-seat-bottom  35% before 4.4 (last seat 4.0) drought 2.7 total 7.1 (1st 7.5 last 6.8) score 19.9 margin 9.4 rebuilds 0.89 casts 3.2 leadwins 65%
4-last                       6000 wins 36/28/21/15  gap   21±1 last-seat-bottom  38% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.2) score 21.1 margin 9.3 rebuilds 1.13 casts 2.7 leadwins 64%
4-now                        6000 wins 36/27/21/16  gap   20±1 last-seat-bottom  36% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.2) score 19.7 margin 9.2 rebuilds 0.88 casts 2.7 leadwins 66%
4-nowild                     6000 wins 32/29/22/17  gap   15±1 last-seat-bottom  35% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.2) score 19.6 margin 9.0 rebuilds 0.88 casts 2.7 leadwins 66%
4-recycle+end2               6000 wins 33/27/21/19  gap   15±1 last-seat-bottom  31% before 4.1 (last seat 4.0) drought 2.0 total 6.1 (1st 6.5 last 5.8) score 19.0 margin 9.1 rebuilds 0.64 casts 3.0 leadwins 72%
4-recycle                    6000 wins 37/27/20/16  gap   21±1 last-seat-bottom  35% before 4.4 (last seat 4.0) drought 1.5 total 5.9 (1st 6.2 last 5.5) score 19.2 margin 9.5 rebuilds 0.48 casts 3.3 leadwins 72%
```

# Second round: 2 to 6 players (2027-01-01)
Sam is tempted by the five-card deal and no opening Wild, finds equal turns messy, and wants no harm at any player count.
New rule name: whole = the end check: before each Drought round, if there isn't a card for everyone, the game ends. Nothing else about equal turns.
- Five cards + no Wild: fairer and 1 to 1.4 turns longer at every count. At two players the winning margin also grows from 27 to 34 (quick players), so keep dealing seven there.
- The end check gives everyone the same number of turns, with no reshuffle; the rest of the first-seat edge stays.
- A rotating start makes one player wait through two turns of everyone else each round (two turns in a row at two players) and moves the edge to other seats, worst at five players.
- Learning no spell on turn 1 with five cards: 6-7% at 2-4 players, 10% at 5-6 (today under 1%).
## Strongest players (six players: 200 games only; two players not run)
```
3-hand5+nowild+whole          300 wins 41/31/28     gap   13±5 last-seat-bottom  38% before 6.7 (last seat 6.3) drought 3.1 total 9.8 (1st 9.8 last 9.8) score 35.1 margin 12.6 rebuilds 0.96 casts 5.4 leadwins 60%
3-hand5+nowild                300 wins 43/31/26     gap   17±5 last-seat-bottom  40% before 6.8 (last seat 6.4) drought 3.4 total 10.1 (1st 10.5 last 9.8) score 36.2 margin 12.9 rebuilds 1.07 casts 5.3 leadwins 60%
4-hand5+nowild+rotate         500 wins 26/31/23/20  gap    7±3 last-seat-bottom  33% before 5.0 (last seat 4.7) drought 2.9 total 8.0 (1st 8.2 last 8.0) score 20.7 margin 7.5 rebuilds 0.75 casts 3.4 leadwins 55%
4-hand5+nowild+whole          500 wins 27/30/24/18  gap    9±3 last-seat-bottom  32% before 5.0 (last seat 4.6) drought 2.6 total 7.6 (1st 7.6 last 7.6) score 20.2 margin 8.2 rebuilds 0.65 casts 3.4 leadwins 57%
4-hand5+nowild                500 wins 30/30/22/18  gap   12±3 last-seat-bottom  34% before 5.0 (last seat 4.6) drought 2.9 total 7.9 (1st 8.3 last 7.5) score 21.0 margin 7.9 rebuilds 0.72 casts 3.4 leadwins 52%
6-hand5+nowild+whole          200 wins 17/12/27/16/15/12 gap    4±4 last-seat-bottom  22% before 3.9 (last seat 3.5) drought 2.5 total 6.4 (1st 6.4 last 6.4) score 15.8 margin 6.5 rebuilds 0.71 casts 2.9 leadwins 61%
6-hand5+nowild                200 wins 22/20/15/20/12/11 gap   12±4 last-seat-bottom  26% before 3.9 (last seat 3.5) drought 2.9 total 6.8 (1st 7.2 last 6.4) score 16.2 margin 5.8 rebuilds 0.78 casts 2.9 leadwins 62%
```
## Quick players
```
2-hand5+nowild+fair           700 wins 52/48        gap    3±4 last-seat-bottom  52% before 9.9 (last seat 9.9) drought 4.0 total 13.9 (1st 13.9 last 13.9) score 83.1 margin 35.8 rebuilds 1.64 casts 10.0 leadwins 85%
2-hand5+nowild+rotate+whole    700 wins 51/49        gap    1±4 last-seat-bottom  51% before 9.7 (last seat 9.7) drought 5.1 total 14.8 (1st 14.8 last 14.8) score 82.8 margin 32.7 rebuilds 2.18 casts 9.3 leadwins 78%
2-hand5+nowild+rotate         700 wins 50/50        gap   -1±4 last-seat-bottom  50% before 9.7 (last seat 9.7) drought 5.3 total 15.0 (1st 15.0 last 15.0) score 84.4 margin 33.5 rebuilds 2.25 casts 9.3 leadwins 79%
2-hand5+nowild+whole          700 wins 55/45        gap   11±4 last-seat-bottom  55% before 9.7 (last seat 9.4) drought 5.0 total 14.7 (1st 14.7 last 14.7) score 84.0 margin 33.6 rebuilds 2.10 casts 9.3 leadwins 83%
2-hand5+nowild                700 wins 59/41        gap   18±4 last-seat-bottom  59% before 9.7 (last seat 9.4) drought 5.3 total 15.0 (1st 15.2 last 14.7) score 85.7 margin 34.4 rebuilds 2.18 casts 9.3 leadwins 82%
2-hand6+nowild+whole          700 wins 56/44        gap   12±4 last-seat-bottom  56% before 9.0 (last seat 8.8) drought 4.9 total 13.9 (1st 13.9 last 13.9) score 83.0 margin 29.3 rebuilds 2.07 casts 9.0 leadwins 77%
2-hand6+nowild                700 wins 60/40        gap   20±4 last-seat-bottom  60% before 9.0 (last seat 8.8) drought 5.2 total 14.2 (1st 14.4 last 13.9) score 84.7 margin 29.9 rebuilds 2.15 casts 9.0 leadwins 77%
2-now                         700 wins 58/42        gap   17±4 last-seat-bottom  58% before 8.5 (last seat 8.2) drought 5.2 total 13.7 (1st 13.9 last 13.4) score 84.7 margin 27.3 rebuilds 2.17 casts 8.5 leadwins 79%
2-nowild+whole               1000 wins 55/45        gap   11±3 last-seat-bottom  55% before 8.5 (last seat 8.2) drought 4.9 total 13.4 (1st 13.4 last 13.4) score 82.7 margin 28.1 rebuilds 2.11 casts 8.5 leadwins 79%
2-nowild                      300 wins 59/41        gap   17±6 last-seat-bottom  59% before 8.5 (last seat 8.2) drought 5.2 total 13.7 (1st 13.9 last 13.5) score 83.7 margin 26.9 rebuilds 2.12 casts 8.5 leadwins 79%
3-hand5+nowild+fair          3000 wins 35/34/31     gap    4±1 last-seat-bottom  37% before 7.1 (last seat 7.0) drought 2.4 total 9.5 (1st 9.5 last 9.5) score 34.9 margin 15.4 rebuilds 0.85 casts 5.9 leadwins 77%
3-hand5+nowild+rotate+whole   3000 wins 38/34/28     gap   10±1 last-seat-bottom  36% before 6.8 (last seat 6.5) drought 3.3 total 10.1 (1st 10.1 last 10.1) score 35.5 margin 14.8 rebuilds 1.22 casts 5.5 leadwins 71%
3-hand5+nowild+rotate        3000 wins 38/35/27     gap   11±1 last-seat-bottom  39% before 6.8 (last seat 6.5) drought 3.6 total 10.4 (1st 10.4 last 10.3) score 36.8 margin 15.1 rebuilds 1.33 casts 5.5 leadwins 70%
3-hand5+nowild+whole         3000 wins 39/34/27     gap   13±1 last-seat-bottom  40% before 6.8 (last seat 6.4) drought 3.3 total 10.1 (1st 10.1 last 10.1) score 35.7 margin 15.3 rebuilds 1.20 casts 5.5 leadwins 71%
3-hand5+nowild               3000 wins 43/34/23     gap   20±1 last-seat-bottom  44% before 6.8 (last seat 6.4) drought 3.6 total 10.4 (1st 10.7 last 10.1) score 37.0 margin 15.7 rebuilds 1.30 casts 5.5 leadwins 70%
3-hand6+nowild+whole         3000 wins 38/34/28     gap   10±1 last-seat-bottom  38% before 6.2 (last seat 5.9) drought 3.2 total 9.3 (1st 9.3 last 9.3) score 34.8 margin 14.0 rebuilds 1.19 casts 5.1 leadwins 72%
3-hand6+nowild               3000 wins 42/33/24     gap   18±1 last-seat-bottom  42% before 6.2 (last seat 5.9) drought 3.5 total 9.7 (1st 10.0 last 9.3) score 36.1 margin 14.3 rebuilds 1.31 casts 5.1 leadwins 72%
3-now                        3000 wins 46/31/23     gap   22±1 last-seat-bottom  44% before 5.6 (last seat 5.3) drought 3.5 total 9.1 (1st 9.5 last 8.8) score 35.8 margin 14.0 rebuilds 1.32 casts 4.7 leadwins 71%
3-nowild                     1000 wins 44/34/23     gap   21±2 last-seat-bottom  44% before 5.6 (last seat 5.3) drought 3.5 total 9.1 (1st 9.4 last 8.8) score 35.6 margin 13.7 rebuilds 1.33 casts 4.7 leadwins 71%
4-hand5+nowild+fair          6000 wins 25/26/25/24  gap    1±1 last-seat-bottom  27% before 5.3 (last seat 5.2) drought 1.8 total 7.1 (1st 7.1 last 7.1) score 18.9 margin 9.5 rebuilds 0.50 casts 3.9 leadwins 75%
4-hand5+nowild+rotate+whole   6000 wins 26/29/25/20  gap    5±1 last-seat-bottom  29% before 5.0 (last seat 4.7) drought 2.5 total 7.5 (1st 7.5 last 7.5) score 19.3 margin 9.3 rebuilds 0.80 casts 3.5 leadwins 66%
4-hand5+nowild+rotate        6000 wins 28/29/22/22  gap    6±1 last-seat-bottom  27% before 5.0 (last seat 4.7) drought 2.9 total 7.9 (1st 8.1 last 8.0) score 20.3 margin 9.5 rebuilds 0.90 casts 3.5 leadwins 64%
4-hand5+nowild+whole         6000 wins 29/27/24/21  gap    8±1 last-seat-bottom  29% before 5.0 (last seat 4.6) drought 2.5 total 7.5 (1st 7.5 last 7.5) score 19.4 margin 9.2 rebuilds 0.79 casts 3.5 leadwins 67%
4-hand5+nowild               6000 wins 33/28/22/18  gap   15±1 last-seat-bottom  34% before 5.0 (last seat 4.6) drought 2.9 total 7.8 (1st 8.2 last 7.5) score 20.5 margin 9.4 rebuilds 0.90 casts 3.5 leadwins 65%
4-hand5                      4000 wins 35/27/21/17  gap   18±1 last-seat-bottom  36% before 5.0 (last seat 4.6) drought 2.9 total 7.8 (1st 8.2 last 7.5) score 20.5 margin 9.6 rebuilds 0.90 casts 3.5 leadwins 66%
4-hand6+nowild+whole         6000 wins 30/27/22/21  gap    8±1 last-seat-bottom  29% before 4.4 (last seat 4.0) drought 2.4 total 6.8 (1st 6.8 last 6.8) score 18.8 margin 9.0 rebuilds 0.77 casts 3.2 leadwins 65%
4-hand6+nowild               6000 wins 34/27/22/18  gap   16±1 last-seat-bottom  35% before 4.4 (last seat 4.0) drought 2.7 total 7.1 (1st 7.5 last 6.8) score 19.9 margin 9.2 rebuilds 0.90 casts 3.2 leadwins 64%
4-now                        6000 wins 36/27/21/15  gap   20±1 last-seat-bottom  36% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.2) score 19.7 margin 8.9 rebuilds 0.88 casts 2.7 leadwins 66%
4-nowild                     4000 wins 32/28/24/16  gap   16±1 last-seat-bottom  35% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.1) score 19.7 margin 8.8 rebuilds 0.88 casts 2.7 leadwins 66%
4-rotate                     4000 wins 29/21/22/28  gap    1±1 last-seat-bottom  21% before 3.9 (last seat 4.0) drought 2.7 total 6.6 (1st 6.4 last 6.8) score 19.5 margin 8.8 rebuilds 0.88 casts 2.7 leadwins 65%
4-whole                      4000 wins 31/27/23/19  gap   12±1 last-seat-bottom  30% before 3.9 (last seat 3.5) drought 2.3 total 6.2 (1st 6.2 last 6.2) score 18.5 margin 8.7 rebuilds 0.75 casts 2.7 leadwins 68%
5-hand5+nowild+fair          4000 wins 21/23/20/20/17 gap    4±1 last-seat-bottom  23% before 5.1 (last seat 5.0) drought 2.3 total 7.4 (1st 7.4 last 7.4) score 23.8 margin 10.1 rebuilds 0.68 casts 4.8 leadwins 73%
5-hand5+nowild+rotate+whole   4000 wins 24/20/16/12/27 gap   -3±1 last-seat-bottom  16% before 4.7 (last seat 5.0) drought 3.2 total 7.9 (1st 7.9 last 7.9) score 22.6 margin 10.2 rebuilds 0.94 casts 4.1 leadwins 68%
5-hand5+nowild+rotate        4000 wins 24/19/16/13/28 gap   -4±1 last-seat-bottom  15% before 4.7 (last seat 5.0) drought 3.6 total 8.3 (1st 8.3 last 8.5) score 23.3 margin 10.3 rebuilds 1.02 casts 4.1 leadwins 66%
5-hand5+nowild+whole         4000 wins 27/26/20/16/12 gap   15±1 last-seat-bottom  28% before 4.7 (last seat 4.3) drought 3.1 total 7.9 (1st 7.9 last 7.9) score 22.6 margin 9.8 rebuilds 0.91 casts 4.1 leadwins 66%
5-hand5+nowild               4000 wins 29/26/19/15/11 gap   18±1 last-seat-bottom  31% before 4.7 (last seat 4.3) drought 3.5 total 8.3 (1st 8.7 last 7.9) score 23.3 margin 10.1 rebuilds 1.00 casts 4.1 leadwins 65%
5-hand5                      2000 wins 33/24/18/15/9 gap   24±1 last-seat-bottom  31% before 4.7 (last seat 4.2) drought 3.6 total 8.3 (1st 8.7 last 7.9) score 23.3 margin 10.3 rebuilds 1.00 casts 4.1 leadwins 65%
5-hand6+nowild+whole         4000 wins 26/22/19/18/15 gap   11±1 last-seat-bottom  28% before 4.1 (last seat 3.8) drought 3.0 total 7.1 (1st 7.1 last 7.1) score 22.1 margin 8.9 rebuilds 0.95 casts 3.9 leadwins 65%
5-hand6+nowild               4000 wins 28/23/19/17/13 gap   14±1 last-seat-bottom  31% before 4.1 (last seat 3.8) drought 3.4 total 7.5 (1st 7.9 last 7.1) score 22.8 margin 9.1 rebuilds 1.04 casts 3.9 leadwins 64%
5-now                        4000 wins 35/26/18/12/9 gap   26±1 last-seat-bottom  33% before 3.6 (last seat 3.1) drought 3.3 total 6.9 (1st 7.3 last 6.5) score 22.6 margin 9.5 rebuilds 1.04 casts 3.4 leadwins 63%
5-nowild                     2000 wins 29/26/20/13/11 gap   18±1 last-seat-bottom  32% before 3.6 (last seat 3.1) drought 3.3 total 6.9 (1st 7.3 last 6.5) score 22.6 margin 9.2 rebuilds 1.05 casts 3.5 leadwins 62%
5-whole                      2000 wins 32/24/19/13/12 gap   21±1 last-seat-bottom  30% before 3.6 (last seat 3.1) drought 2.9 total 6.5 (1st 6.5 last 6.5) score 21.8 margin 9.1 rebuilds 0.95 casts 3.4 leadwins 65%
6-hand5+nowild+fair          4000 wins 17/18/18/18/16/14 gap    3±1 last-seat-bottom  19% before 4.2 (last seat 4.2) drought 2.0 total 6.2 (1st 6.2 last 6.2) score 17.0 margin 7.7 rebuilds 0.49 casts 3.3 leadwins 74%
6-hand5+nowild+rotate+whole   4000 wins 15/14/11/19/21/20 gap   -4±1 last-seat-bottom  14% before 3.9 (last seat 4.1) drought 2.6 total 6.5 (1st 6.5 last 6.5) score 16.2 margin 7.7 rebuilds 0.65 casts 2.8 leadwins 68%
6-hand5+nowild+rotate        4000 wins 15/16/12/19/20/18 gap   -2±1 last-seat-bottom  16% before 3.9 (last seat 4.1) drought 3.0 total 6.9 (1st 7.0 last 6.6) score 16.8 margin 7.8 rebuilds 0.72 casts 2.8 leadwins 65%
6-hand5+nowild+whole         4000 wins 20/20/18/17/14/10 gap    9±1 last-seat-bottom  24% before 3.9 (last seat 3.5) drought 2.5 total 6.5 (1st 6.5 last 6.5) score 16.1 margin 7.5 rebuilds 0.63 casts 2.8 leadwins 67%
6-hand5+nowild               4000 wins 22/21/18/16/13/9 gap   13±1 last-seat-bottom  27% before 3.9 (last seat 3.5) drought 3.0 total 6.9 (1st 7.3 last 6.5) score 16.7 margin 7.6 rebuilds 0.70 casts 2.8 leadwins 65%
6-hand5                      2500 wins 26/20/17/15/13/9 gap   17±1 last-seat-bottom  28% before 3.9 (last seat 3.5) drought 3.0 total 6.9 (1st 7.3 last 6.5) score 16.8 margin 7.4 rebuilds 0.70 casts 2.8 leadwins 66%
6-hand6+nowild+whole         4000 wins 25/20/15/14/14/11 gap   14±1 last-seat-bottom  22% before 3.3 (last seat 3.0) drought 2.4 total 5.8 (1st 5.8 last 5.8) score 15.7 margin 6.9 rebuilds 0.65 casts 2.5 leadwins 64%
6-hand6+nowild               4000 wins 28/21/15/13/13/10 gap   18±1 last-seat-bottom  25% before 3.3 (last seat 3.0) drought 2.8 total 6.2 (1st 6.6 last 5.8) score 16.3 margin 7.1 rebuilds 0.73 casts 2.5 leadwins 62%
6-now                        4000 wins 27/21/20/15/10/7 gap   20±1 last-seat-bottom  32% before 2.8 (last seat 2.2) drought 2.8 total 5.6 (1st 6.0 last 5.1) score 16.2 margin 7.1 rebuilds 0.72 casts 2.1 leadwins 65%
6-nowild                     2500 wins 22/21/21/16/11/8 gap   14±1 last-seat-bottom  32% before 2.8 (last seat 2.2) drought 2.8 total 5.5 (1st 6.0 last 5.1) score 16.2 margin 7.1 rebuilds 0.73 casts 2.1 leadwins 64%
6-rotate                     2500 wins 16/10/20/19/18/17 gap   -1±1 last-seat-bottom  14% before 2.8 (last seat 2.9) drought 2.8 total 5.6 (1st 6.0 last 5.9) score 16.1 margin 6.9 rebuilds 0.76 casts 2.0 leadwins 64%
6-whole                      2500 wins 25/20/19/16/11/9 gap   17±1 last-seat-bottom  30% before 2.8 (last seat 2.2) drought 2.3 total 5.1 (1st 5.1 last 5.1) score 15.6 margin 7.0 rebuilds 0.63 casts 2.1 leadwins 69%
```
