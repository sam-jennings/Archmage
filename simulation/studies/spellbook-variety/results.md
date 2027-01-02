# Spellbook variety at 2 to 6 players, and what it means for the Trials (2027-01-01)
Simulated players only; they build for the normal score, never for the Trials. Nothing decided.

- Variety follows cards per player: 31 / 20.7 / 15.5 / 15.8 / 13.2 cards at 2-6p give 3.9 / 3.2 / 2.5 / 2.8 / 2.3 spells. Books of 0-2 spells: 8 / 23 / 47 / 35 / 64%.
- 4 players with a fifth energy (echo15, 2 Wilds, 4-card Enchantments): 3.3 spells, like 3 players. Second counter alone (start2): 2.8. Test rules: 2.4. Look-ahead players (-s) match the quick ones (-q).
- Same number of cards, normal score: fewer, larger spells do better at every count. Trials: the edge disappears at 2p, shrinks at 3p, smaller but still there at 4-6p. Undivided Power rewards more kinds most.
- Two spells can still compete in the Trials at 3-4p (about an even share). At 5-6p many books have under a 2% chance whatever they do.

Build: g++ -O3 -march=native -std=c++20 sim.cpp -o sim -pthread (trials.cpp the same). Books: BOOKS=1 ./sim 4 3000 11 now eng > b.txt. Then ./trials b.txt 300 100 60 > t.tsv.
var.py = variety; few.py = few v many, normal score; tr.py = the same for the Trials (edit its paths); same.py = players with the same kinds. check.mjs compares trials.cpp with the companion's own resolver: 7,800 random allocations, no difference.
"fewer v more": split at the average for books with the same number of cards. "no-chance": under 2%. "choice +": gain over a random plan. Package at 2p called Undivided is Undivided Duel.

```
             spells  cards used/owned | 0-1   2    3    4    5+ | types 1    2    3    4 | avg types | each kind held P C T E
2-now-q      3.90  25.8/31.0 |   0%   8%  33%  30%  28% |       8%  53%  33%   6% | 2.38 |  89%  65%  57%  27% | score 84 turns 13.6
3-now-q      3.24  15.8/20.7 |   3%  20%  38%  29%  10% |      13%  50%  32%   4% | 2.27 |  79%  44%  71%  34% | score 36 turns 9.1
4-now-q      2.54  10.8/15.5 |   8%  39%  44%   9%   0% |      22%  57%  20%   1% | 2.00 |  68%  36%  67%  29% | score 20 turns 6.6
5-now-q      2.79  11.6/15.8 |   5%  30%  48%  16%   1% |      15%  60%  24%   1% | 2.11 |  69%  20%  77%  45% | score 23 turns 6.9
6-now-q      2.29   9.1/13.2 |  10%  54%  34%   3%   0% |      24%  64%  12%   0% | 1.88 |  59%  17%  72%  40% | score 16 turns 5.5
2-test-q     3.88  25.5/30.7 |   0%   9%  32%  31%  28% |       8%  52%  34%   6% | 2.38 |  88%  65%  57%  27% | score 83 turns 13.4
3-test-q     3.11  15.4/20.3 |   4%  24%  39%  26%   8% |      15%  52%  31%   3% | 2.22 |  77%  46%  69%  31% | score 36 turns 10.1
4-test-q     2.43  10.6/15.1 |  10%  44%  39%   6%   0% |      25%  57%  17%   1% | 1.94 |  66%  38%  64%  26% | score 20 turns 7.5
5-test-q     2.68  11.3/15.4 |   6%  36%  44%  13%   1% |      17%  60%  22%   1% | 2.07 |  69%  21%  75%  42% | score 23 turns 7.9
6-test-q     2.20   8.8/12.7 |  13%  56%  29%   2%   0% |      28%  62%  10%   0% | 1.83 |  61%  18%  69%  36% | score 16 turns 6.5
4-dp1-a      2.73  11.3/15.5 |   5%  31%  50%  13%   0% |      16%  59%  23%   1% | 2.09 |  74%  30%  72%  33% | score 21 turns 6.6
4-echo+hand5-a 3.16  14.8/19.8 |   4%  22%  37%  28%   9% |      13%  51%  33%   3% | 2.26 |  75%  26%  80%  46% | score 33 turns 10.4
4-echo15-a   3.28  14.3/19.2 |   3%  17%  37%  34%   9% |      12%  48%  36%   4% | 2.32 |  67%  32%  83%  50% | score 27 turns 8.5
4-start2-a   2.79  11.5/15.5 |   4%  30%  50%  16%   1% |      15%  59%  24%   1% | 2.12 |  75%  31%  72%  33% | score 21 turns 6.7
4-swap-a     2.58  11.0/15.5 |   6%  39%  46%   9%   0% |      22%  60%  18%   1% | 1.98 |  75%  24%  69%  30% | score 22 turns 7.0
4-wild4-a    2.50  11.2/16.0 |   9%  41%  42%   8%   0% |      23%  57%  19%   1% | 1.98 |  78%  30%  63%  27% | score 25 turns 6.9
4-echo-q     3.21  14.8/19.8 |   4%  19%  37%  31%   8% |      12%  49%  36%   3% | 2.29 |  74%  27%  81%  48% | score 32 turns 8.8
4-echo2-q    3.42  15.4/19.8 |   3%  15%  34%  35%  13% |       9%  50%  37%   4% | 2.36 |  78%  25%  83%  50% | score 34 turns 8.7
6-noecho+start1-a 1.65   6.3/10.3 |  39%  58%   4%   0%   0% |      52%  47%   1%   0% | 1.49 |  46%  23%  56%  23% | score 9 turns 3.9
6-noecho+start2-a 1.77   6.6/10.3 |  30%  63%   7%   0%   0% |      45%  53%   2%   0% | 1.58 |  48%  22%  61%  26% | score 10 turns 3.8
6-start1-a   2.13   8.6/13.2 |  16%  57%  26%   1%   0% |      30%  60%  10%   0% | 1.79 |  54%  23%  68%  34% | score 15 turns 5.4
4-test-echo15 3.14  14.0/18.9 |   4%  22%  37%  28%   8% |      14%  50%  33%   3% | 2.25 |  66%  32%  80%  47% | score 27 turns 9.7
2-now-s      3.89  26.0/31.0 |   0%   7%  33%  38%  22% |       7%  53%  32%   8% | 2.41 |  88%  72%  54%  27% | score 77 turns 12.8
3-now-s      3.15  16.0/20.7 |   3%  23%  39%  26%   9% |      11%  53%  32%   4% | 2.29 |  75%  47%  72%  34% | score 36 turns 9.1
4-now-s      2.55  10.8/15.5 |   8%  39%  44%   9%   0% |      21%  59%  19%   1% | 2.00 |  66%  30%  69%  34% | score 20 turns 6.8
6p-s         2.33   9.2/13.2 |   9%  53%  34%   4%   0% |      24%  64%  12%   0% | 1.89 |  59%  15%  75%  40% | score 16 turns 5.6
2-now-q | fewer v more spells: score 89.8 v 77.8, wins 57% v 41% | fewer v more kinds: score 90.2 v 75.9, wins 56% v 42%
   2 spells:   8% of books, cards 22.2, score 84.0, wins 43%, biggest 13.7
   3 spells:  33% of books, cards 25.0, score 86.6, wins 50%, biggest 12.5
   4 spells:  30% of books, cards 26.4, score 86.1, wins 52%, biggest 11.4
   5 spells:  19% of books, cards 27.0, score 82.2, wins 49%, biggest 9.9
   6 spells:   7% of books, cards 27.8, score 77.1, wins 51%, biggest 8.7
3-now-q | fewer v more spells: score 40.8 v 31.3, wins 44% v 24% | fewer v more kinds: score 39.3 v 31.0, wins 41% v 23%
   1 spells:   3% of books, cards 13.2, score 40.5, wins 46%, biggest 13.2
   2 spells:  20% of books, cards 14.6, score 40.4, wins 43%, biggest 10.1
   3 spells:  38% of books, cards 15.4, score 36.5, wins 34%, biggest 7.6
   4 spells:  29% of books, cards 16.5, score 32.8, wins 27%, biggest 5.9
   5 spells:   9% of books, cards 18.0, score 30.6, wins 23%, biggest 4.8
   6 spells:   1% of books, cards 20.6, score 32.7, wins 35%, biggest 4.5
4-now-q | fewer v more spells: score 23.9 v 16.8, wins 40% v 15% | fewer v more kinds: score 22.1 v 17.4, wins 33% v 17%
   1 spells:   8% of books, cards 8.6, score 23.2, wins 38%, biggest 8.6
   2 spells:  39% of books, cards 9.9, score 20.9, wins 29%, biggest 6.2
   3 spells:  44% of books, cards 11.5, score 18.5, wins 21%, biggest 4.8
   4 spells:   9% of books, cards 13.6, score 17.9, wins 17%, biggest 4.1
5-now-q | fewer v more spells: score 27.7 v 19.0, wins 37% v 9% | fewer v more kinds: score 24.3 v 20.0, wins 25% v 12%
   1 spells:   5% of books, cards 10.2, score 26.9, wins 33%, biggest 10.2
   2 spells:  30% of books, cards 9.9, score 23.4, wins 23%, biggest 6.2
   3 spells:  48% of books, cards 11.8, score 22.1, wins 18%, biggest 5.0
   4 spells:  16% of books, cards 14.1, score 21.9, wins 16%, biggest 4.4
   5 spells:   1% of books, cards 16.4, score 22.9, wins 16%, biggest 4.1
6-now-q | fewer v more spells: score 20.7 v 14.1, wins 36% v 8% | fewer v more kinds: score 17.6 v 14.8, wins 23% v 11%
   1 spells:  10% of books, cards 6.6, score 16.3, wins 18%, biggest 6.6
   2 spells:  54% of books, cards 8.3, score 16.3, wins 18%, biggest 4.9
   3 spells:  34% of books, cards 10.7, score 16.1, wins 14%, biggest 4.3
   4 spells:   3% of books, cards 13.0, score 16.5, wins 12%, biggest 3.8
== 2-big: even share 50%
 Rulebook   favourite 79%, near-certain 24%, normal winner wins 71% | fewer v more spells: Trials 50% v 50%, normal 58% v 42% | kinds: Trials 49% v 51%, normal 55% v 43%
    by spells | 2: n247 win 34% (normal 42%) no-chance 17% choice +23% plans 2.6 entered 2.6 | 3: n1006 win 48% (normal 51%) no-chance 9% choice +31% plans 3.1 entered 3.3 | 4: n908 win 51% (normal 51%) no-chance 6% choice +32% plans 3.3 entered 3.6 | 5: n836 win 56% (normal 50%) no-chance 5% choice +34% plans 3.7 entered 4.0
    by kinds | 1: n236 win 38% (normal 46%) no-chance 18% choice +24% plans 2.9 entered 3.1 | 2: n1601 win 49% (normal 52%) no-chance 8% choice +31% plans 3.2 entered 3.4 | 3: n978 win 55% (normal 48%) no-chance 5% choice +34% plans 3.4 entered 3.7 | 4: n185 win 53% (normal 48%) no-chance 10% choice +31% plans 3.7 entered 4.0
 C1         favourite 86%, near-certain 45%, normal winner wins 75% | fewer v more spells: Trials 49% v 51%, normal 58% v 42% | kinds: Trials 48% v 52%, normal 55% v 43%
    by spells | 2: n247 win 35% (normal 42%) no-chance 31% choice +21% plans 2.0 entered 2.3 | 3: n1006 win 45% (normal 51%) no-chance 23% choice +26% plans 2.2 entered 2.7 | 4: n908 win 51% (normal 51%) no-chance 16% choice +29% plans 2.2 entered 2.9 | 5: n836 win 60% (normal 50%) no-chance 7% choice +34% plans 2.7 entered 3.3
    by kinds | 1: n236 win 38% (normal 46%) no-chance 31% choice +23% plans 1.9 entered 2.4 | 2: n1601 win 47% (normal 52%) no-chance 20% choice +27% plans 2.2 entered 2.8 | 3: n978 win 56% (normal 48%) no-chance 10% choice +32% plans 2.6 entered 3.1 | 4: n185 win 59% (normal 48%) no-chance 5% choice +33% plans 2.9 entered 3.6
 Undivided  favourite 74%, near-certain 17%, normal winner wins 67% | fewer v more spells: Trials 50% v 50%, normal 58% v 42% | kinds: Trials 49% v 53%, normal 55% v 43%
    by spells | 2: n247 win 37% (normal 42%) no-chance 11% choice +26% plans 2.6 entered 2.1 | 3: n1006 win 46% (normal 51%) no-chance 8% choice +29% plans 2.9 entered 2.6 | 4: n908 win 52% (normal 51%) no-chance 4% choice +32% plans 3.1 entered 2.8 | 5: n836 win 57% (normal 50%) no-chance 3% choice +34% plans 3.6 entered 3.2
    by kinds | 1: n236 win 35% (normal 46%) no-chance 18% choice +23% plans 2.6 entered 2.3 | 2: n1601 win 48% (normal 52%) no-chance 6% choice +30% plans 3.0 entered 2.6 | 3: n978 win 55% (normal 48%) no-chance 3% choice +33% plans 3.4 entered 3.1 | 4: n185 win 63% (normal 48%) no-chance 1% choice +37% plans 3.8 entered 3.6
== 3-now-q: even share 33%
 Rulebook   favourite 71%, near-certain 19%, normal winner wins 59% | fewer v more spells: Trials 35% v 32%, normal 41% v 28% | kinds: Trials 34% v 31%, normal 37% v 26%
    by spells | 2: n186 win 32% (normal 39%) no-chance 12% choice +24% plans 3.0 entered 2.5 | 3: n341 win 35% (normal 34%) no-chance 13% choice +25% plans 3.6 entered 2.9 | 4: n279 win 36% (normal 30%) no-chance 15% choice +24% plans 3.9 entered 3.1 | 5: n72 win 25% (normal 24%) no-chance 26% choice +18% plans 4.0 entered 3.1
    by kinds | 1: n111 win 32% (normal 43%) no-chance 14% choice +23% plans 2.7 entered 2.4 | 2: n460 win 33% (normal 34%) no-chance 13% choice +24% plans 3.6 entered 2.8 | 3: n300 win 33% (normal 29%) no-chance 18% choice +23% plans 3.7 entered 3.1 | 4: n29 win 44% (normal 36%) no-chance 14% choice +28% plans 4.4 entered 3.6
 C1         favourite 76%, near-certain 23%, normal winner wins 61% | fewer v more spells: Trials 34% v 33%, normal 41% v 28% | kinds: Trials 33% v 33%, normal 37% v 26%
    by spells | 2: n186 win 30% (normal 39%) no-chance 23% choice +20% plans 2.6 entered 2.2 | 3: n341 win 34% (normal 34%) no-chance 21% choice +22% plans 3.0 entered 2.5 | 4: n279 win 39% (normal 30%) no-chance 15% choice +26% plans 3.1 entered 2.7 | 5: n72 win 27% (normal 24%) no-chance 15% choice +19% plans 3.6 entered 2.8
    by kinds | 1: n111 win 28% (normal 43%) no-chance 35% choice +18% plans 2.2 entered 2.0 | 2: n460 win 32% (normal 34%) no-chance 18% choice +22% plans 2.9 entered 2.5 | 3: n300 win 36% (normal 29%) no-chance 17% choice +24% plans 3.2 entered 2.8 | 4: n29 win 45% (normal 36%) no-chance 17% choice +28% plans 3.7 entered 3.3
 Undivided  favourite 67%, near-certain 12%, normal winner wins 50% | fewer v more spells: Trials 36% v 31%, normal 41% v 28% | kinds: Trials 33% v 34%, normal 37% v 26%
    by spells | 2: n186 win 32% (normal 39%) no-chance 13% choice +25% plans 2.5 entered 2.0 | 3: n341 win 32% (normal 34%) no-chance 12% choice +23% plans 3.2 entered 2.4 | 4: n279 win 37% (normal 30%) no-chance 10% choice +26% plans 3.4 entered 2.6 | 5: n72 win 33% (normal 24%) no-chance 8% choice +24% plans 3.8 entered 2.9
    by kinds | 1: n111 win 22% (normal 43%) no-chance 21% choice +17% plans 2.2 entered 1.9 | 2: n460 win 32% (normal 34%) no-chance 13% choice +23% plans 3.0 entered 2.3 | 3: n300 win 37% (normal 29%) no-chance 8% choice +26% plans 3.6 entered 2.7 | 4: n29 win 54% (normal 36%) no-chance 0% choice +38% plans 4.0 entered 3.2
== 4-big: even share 25%
 Rulebook   favourite 69%, near-certain 18%, normal winner wins 60% | fewer v more spells: Trials 33% v 19%, normal 37% v 15% | kinds: Trials 28% v 20%, normal 31% v 16%
    by spells | 1: n282 win 25% (normal 36%) no-chance 25% choice +20% plans 1.8 entered 1.8 | 2: n1424 win 27% (normal 29%) no-chance 26% choice +20% plans 2.9 entered 2.3 | 3: n1577 win 24% (normal 22%) no-chance 26% choice +17% plans 3.4 entered 2.5 | 4: n312 win 23% (normal 15%) no-chance 18% choice +17% plans 3.7 entered 2.8
    by kinds | 1: n768 win 27% (normal 31%) no-chance 29% choice +20% plans 2.3 entered 2.0 | 2: n2088 win 25% (normal 25%) no-chance 26% choice +18% plans 3.2 entered 2.4 | 3: n715 win 24% (normal 19%) no-chance 22% choice +17% plans 3.8 entered 2.8 | 4: n29 win 26% (normal 14%) no-chance 7% choice +20% plans 3.9 entered 3.4
 C1         favourite 74%, near-certain 25%, normal winner wins 62% | fewer v more spells: Trials 32% v 19%, normal 37% v 15% | kinds: Trials 28% v 21%, normal 31% v 16%
    by spells | 1: n282 win 20% (normal 36%) no-chance 41% choice +16% plans 1.8 entered 1.6 | 2: n1424 win 26% (normal 29%) no-chance 33% choice +19% plans 2.6 entered 2.0 | 3: n1577 win 25% (normal 22%) no-chance 32% choice +18% plans 3.0 entered 2.2 | 4: n312 win 24% (normal 15%) no-chance 29% choice +18% plans 3.1 entered 2.5
    by kinds | 1: n768 win 24% (normal 31%) no-chance 40% choice +18% plans 2.1 entered 1.7 | 2: n2088 win 25% (normal 25%) no-chance 32% choice +19% plans 2.8 entered 2.1 | 3: n715 win 26% (normal 19%) no-chance 26% choice +19% plans 3.2 entered 2.5 | 4: n29 win 32% (normal 14%) no-chance 10% choice +24% plans 3.4 entered 2.9
 Undivided  favourite 66%, near-certain 16%, normal winner wins 43% | fewer v more spells: Trials 31% v 21%, normal 37% v 15% | kinds: Trials 26% v 25%, normal 31% v 16%
    by spells | 1: n282 win 17% (normal 36%) no-chance 36% choice +15% plans 1.7 entered 1.4 | 2: n1424 win 24% (normal 29%) no-chance 24% choice +20% plans 2.5 entered 1.9 | 3: n1577 win 27% (normal 22%) no-chance 22% choice +21% plans 3.0 entered 2.1 | 4: n312 win 30% (normal 15%) no-chance 16% choice +24% plans 3.1 entered 2.4
    by kinds | 1: n768 win 20% (normal 31%) no-chance 33% choice +17% plans 2.1 entered 1.6 | 2: n2088 win 25% (normal 25%) no-chance 23% choice +20% plans 2.7 entered 2.0 | 3: n715 win 31% (normal 19%) no-chance 14% choice +24% plans 3.3 entered 2.4 | 4: n29 win 46% (normal 14%) no-chance 3% choice +35% plans 3.8 entered 2.9
== 5-now-q: even share 20%
 C1         favourite 70%, near-certain 17%, normal winner wins 55% | fewer v more spells: Trials 27% v 17%, normal 38% v 11% | kinds: Trials 19% v 22%, normal 24% v 12%
    by spells | 1: n63 win 8% (normal 29%) no-chance 65% choice +6% plans 1.7 entered 1.2 | 2: n451 win 19% (normal 25%) no-chance 45% choice +16% plans 2.4 entered 1.8 | 3: n726 win 21% (normal 19%) no-chance 41% choice +17% plans 2.7 entered 2.0 | 4: n247 win 22% (normal 12%) no-chance 28% choice +19% plans 3.0 entered 2.3
    by kinds | 1: n210 win 17% (normal 25%) no-chance 54% choice +13% plans 1.9 entered 1.5 | 2: n907 win 18% (normal 21%) no-chance 46% choice +15% plans 2.6 entered 1.9 | 3: n368 win 28% (normal 16%) no-chance 21% choice +24% plans 3.2 entered 2.4
 Undivided  favourite 64%, near-certain 10%, normal winner wins 38% | fewer v more spells: Trials 25% v 18%, normal 38% v 11% | kinds: Trials 19% v 24%, normal 24% v 12%
    by spells | 1: n63 win 9% (normal 29%) no-chance 54% choice +9% plans 1.5 entered 1.3 | 2: n451 win 16% (normal 25%) no-chance 34% choice +15% plans 2.4 entered 1.8 | 3: n726 win 20% (normal 19%) no-chance 30% choice +18% plans 2.8 entered 2.0 | 4: n247 win 29% (normal 12%) no-chance 19% choice +25% plans 2.9 entered 2.2
    by kinds | 1: n210 win 14% (normal 25%) no-chance 44% choice +13% plans 1.9 entered 1.5 | 2: n907 win 17% (normal 21%) no-chance 34% choice +15% plans 2.6 entered 1.9 | 3: n368 win 31% (normal 16%) no-chance 14% choice +27% plans 3.1 entered 2.2
== 6-now-q: even share 17%
 C1         favourite 74%, near-certain 24%, normal winner wins 61% | fewer v more spells: Trials 25% v 11%, normal 33% v 7% | kinds: Trials 20% v 15%, normal 25% v 9%
    by spells | 1: n183 win 9% (normal 15%) no-chance 72% choice +9% plans 1.6 entered 1.2 | 2: n965 win 17% (normal 19%) no-chance 58% choice +15% plans 2.0 entered 1.6 | 3: n607 win 17% (normal 13%) no-chance 45% choice +15% plans 2.4 entered 2.0 | 4: n45 win 32% (normal 16%) no-chance 33% choice +28% plans 2.6 entered 2.4
    by kinds | 1: n428 win 14% (normal 19%) no-chance 68% choice +12% plans 1.6 entered 1.2 | 2: n1163 win 16% (normal 17%) no-chance 54% choice +14% plans 2.1 entered 1.8 | 3: n203 win 22% (normal 11%) no-chance 27% choice +20% plans 2.9 entered 2.5
 Undivided  favourite 65%, near-certain 16%, normal winner wins 36% | fewer v more spells: Trials 20% v 14%, normal 33% v 7% | kinds: Trials 16% v 20%, normal 25% v 9%
    by spells | 1: n183 win 7% (normal 15%) no-chance 71% choice +7% plans 1.4 entered 1.0 | 2: n965 win 15% (normal 19%) no-chance 48% choice +14% plans 2.0 entered 1.6 | 3: n607 win 21% (normal 13%) no-chance 36% choice +19% plans 2.4 entered 1.9 | 4: n45 win 35% (normal 16%) no-chance 9% choice +32% plans 2.6 entered 2.4
    by kinds | 1: n428 win 10% (normal 19%) no-chance 65% choice +9% plans 1.5 entered 1.2 | 2: n1163 win 16% (normal 17%) no-chance 44% choice +15% plans 2.2 entered 1.7 | 3: n203 win 32% (normal 11%) no-chance 15% choice +29% plans 2.9 entered 2.4
== 4-test-q: even share 25%
 Rulebook   favourite 69%, near-certain 18%, normal winner wins 60% | fewer v more spells: Trials 32% v 18%, normal 36% v 14% | kinds: Trials 31% v 23%, normal 33% v 20%
    by spells | 1: n119 win 25% (normal 30%) no-chance 29% choice +20% plans 1.7 entered 1.8 | 2: n523 win 25% (normal 28%) no-chance 28% choice +19% plans 2.8 entered 2.3 | 3: n470 win 25% (normal 21%) no-chance 29% choice +18% plans 3.2 entered 2.5 | 4: n88 win 25% (normal 22%) no-chance 18% choice +18% plans 3.7 entered 2.7
    by kinds | 1: n290 win 26% (normal 28%) no-chance 30% choice +20% plans 2.2 entered 1.9 | 2: n682 win 23% (normal 25%) no-chance 29% choice +17% plans 2.9 entered 2.3 | 3: n219 win 28% (normal 21%) no-chance 19% choice +20% plans 3.7 entered 2.8
 C1         favourite 74%, near-certain 29%, normal winner wins 64% | fewer v more spells: Trials 31% v 19%, normal 36% v 14% | kinds: Trials 31% v 23%, normal 33% v 20%
    by spells | 1: n119 win 20% (normal 30%) no-chance 44% choice +15% plans 1.8 entered 1.5 | 2: n523 win 25% (normal 28%) no-chance 34% choice +19% plans 2.6 entered 2.0 | 3: n470 win 25% (normal 21%) no-chance 34% choice +18% plans 3.0 entered 2.2 | 4: n88 win 30% (normal 22%) no-chance 28% choice +22% plans 3.1 entered 2.4
    by kinds | 1: n290 win 24% (normal 28%) no-chance 39% choice +18% plans 2.1 entered 1.7 | 2: n682 win 24% (normal 25%) no-chance 36% choice +18% plans 2.7 entered 2.1 | 3: n219 win 29% (normal 21%) no-chance 25% choice +21% plans 3.3 entered 2.5
 Undivided  favourite 68%, near-certain 18%, normal winner wins 46% | fewer v more spells: Trials 30% v 20%, normal 36% v 14% | kinds: Trials 27% v 25%, normal 33% v 20%
    by spells | 1: n119 win 17% (normal 30%) no-chance 30% choice +15% plans 1.7 entered 1.5 | 2: n523 win 24% (normal 28%) no-chance 29% choice +19% plans 2.5 entered 1.8 | 3: n470 win 27% (normal 21%) no-chance 20% choice +21% plans 2.9 entered 2.1 | 4: n88 win 34% (normal 22%) no-chance 22% choice +27% plans 3.1 entered 2.4
    by kinds | 1: n290 win 20% (normal 28%) no-chance 34% choice +17% plans 2.0 entered 1.6 | 2: n682 win 24% (normal 25%) no-chance 26% choice +19% plans 2.7 entered 2.0 | 3: n219 win 34% (normal 21%) no-chance 14% choice +26% plans 3.2 entered 2.4
== 4-echo2-q: even share 25%
 Rulebook   favourite 68%, near-certain 13%, normal winner wins 57% | fewer v more spells: Trials 30% v 21%, normal 40% v 13% | kinds: Trials 26% v 25%, normal 30% v 18%
    by spells | 1: n33 win 6% (normal 36%) no-chance 42% choice +6% plans 1.5 entered 1.5 | 2: n191 win 26% (normal 41%) no-chance 22% choice +19% plans 2.9 entered 2.3 | 3: n407 win 26% (normal 25%) no-chance 24% choice +19% plans 3.7 entered 2.7 | 4: n416 win 26% (normal 21%) no-chance 25% choice +19% plans 3.7 entered 2.9 | 5: n153 win 20% (normal 12%) no-chance 24% choice +15% plans 4.1 entered 3.0
    by kinds | 1: n122 win 22% (normal 35%) no-chance 30% choice +16% plans 2.5 entered 2.0 | 2: n586 win 24% (normal 25%) no-chance 26% choice +17% plans 3.3 entered 2.5 | 3: n436 win 28% (normal 23%) no-chance 22% choice +20% plans 4.1 entered 3.0 | 4: n56 win 25% (normal 15%) no-chance 9% choice +18% plans 5.0 entered 3.5
 C1         favourite 74%, near-certain 20%, normal winner wins 58% | fewer v more spells: Trials 31% v 21%, normal 40% v 13% | kinds: Trials 24% v 26%, normal 30% v 18%
    by spells | 1: n33 win 2% (normal 36%) no-chance 79% choice +2% plans 1.5 entered 0.9 | 2: n191 win 23% (normal 41%) no-chance 32% choice +18% plans 2.7 entered 2.0 | 3: n407 win 27% (normal 25%) no-chance 29% choice +20% plans 3.2 entered 2.4 | 4: n416 win 26% (normal 21%) no-chance 28% choice +19% plans 3.6 entered 2.7 | 5: n153 win 23% (normal 12%) no-chance 25% choice +17% plans 3.8 entered 2.7
    by kinds | 1: n122 win 21% (normal 35%) no-chance 46% choice +15% plans 2.3 entered 1.7 | 2: n586 win 22% (normal 25%) no-chance 33% choice +17% plans 3.1 entered 2.3 | 3: n436 win 29% (normal 23%) no-chance 26% choice +21% plans 3.6 entered 2.7 | 4: n56 win 30% (normal 15%) no-chance 9% choice +21% plans 4.4 entered 3.2
 Undivided  favourite 64%, near-certain 10%, normal winner wins 49% | fewer v more spells: Trials 30% v 21%, normal 40% v 13% | kinds: Trials 24% v 26%, normal 30% v 18%
    by spells | 1: n33 win 11% (normal 36%) no-chance 52% choice +10% plans 1.3 entered 1.5 | 2: n191 win 25% (normal 41%) no-chance 17% choice +22% plans 2.5 entered 2.0 | 3: n407 win 24% (normal 25%) no-chance 18% choice +20% plans 3.3 entered 2.3 | 4: n416 win 26% (normal 21%) no-chance 20% choice +20% plans 3.7 entered 2.5 | 5: n153 win 27% (normal 12%) no-chance 17% choice +21% plans 3.8 entered 2.7
    by kinds | 1: n122 win 17% (normal 35%) no-chance 34% choice +15% plans 2.1 entered 1.7 | 2: n586 win 23% (normal 25%) no-chance 21% choice +19% plans 3.1 entered 2.2 | 3: n436 win 29% (normal 23%) no-chance 14% choice +23% plans 3.8 entered 2.6 | 4: n56 win 34% (normal 15%) no-chance 7% choice +25% plans 4.5 entered 2.9
== 4-now-s: even share 25%
 Rulebook   favourite 68%, near-certain 15%, normal winner wins 56% | fewer v more spells: Trials 34% v 19%, normal 37% v 16% | kinds: Trials 29% v 19%, normal 30% v 15%
    by spells | 1: n94 win 26% (normal 40%) no-chance 30% choice +22% plans 1.6 entered 1.8 | 2: n469 win 27% (normal 28%) no-chance 21% choice +21% plans 3.1 entered 2.3 | 3: n525 win 23% (normal 21%) no-chance 25% choice +17% plans 3.4 entered 2.5 | 4: n110 win 24% (normal 19%) no-chance 28% choice +17% plans 3.5 entered 2.8
    by kinds | 1: n256 win 28% (normal 35%) no-chance 30% choice +21% plans 2.5 entered 2.0 | 2: n705 win 25% (normal 24%) no-chance 23% choice +19% plans 3.1 entered 2.4 | 3: n227 win 22% (normal 19%) no-chance 21% choice +16% plans 3.8 entered 2.8
 C1         favourite 73%, near-certain 24%, normal winner wins 59% | fewer v more spells: Trials 31% v 20%, normal 37% v 16% | kinds: Trials 28% v 21%, normal 30% v 15%
    by spells | 1: n94 win 17% (normal 40%) no-chance 40% choice +13% plans 1.7 entered 1.5 | 2: n469 win 26% (normal 28%) no-chance 31% choice +20% plans 2.6 entered 2.1 | 3: n525 win 25% (normal 21%) no-chance 33% choice +18% plans 3.0 entered 2.2 | 4: n110 win 27% (normal 19%) no-chance 21% choice +20% plans 3.2 entered 2.6
    by kinds | 1: n256 win 25% (normal 35%) no-chance 36% choice +18% plans 2.3 entered 1.8 | 2: n705 win 25% (normal 24%) no-chance 33% choice +19% plans 2.7 entered 2.1 | 3: n227 win 26% (normal 19%) no-chance 26% choice +19% plans 3.3 entered 2.5
 Undivided  favourite 65%, near-certain 16%, normal winner wins 41% | fewer v more spells: Trials 30% v 21%, normal 37% v 16% | kinds: Trials 25% v 23%, normal 30% v 15%
    by spells | 1: n94 win 18% (normal 40%) no-chance 29% choice +16% plans 1.6 entered 1.5 | 2: n469 win 23% (normal 28%) no-chance 26% choice +19% plans 2.4 entered 1.9 | 3: n525 win 27% (normal 21%) no-chance 23% choice +21% plans 2.9 entered 2.1 | 4: n110 win 32% (normal 19%) no-chance 12% choice +25% plans 3.2 entered 2.4
    by kinds | 1: n256 win 20% (normal 35%) no-chance 29% choice +17% plans 2.0 entered 1.7 | 2: n705 win 25% (normal 24%) no-chance 24% choice +21% plans 2.6 entered 2.0 | 3: n227 win 29% (normal 19%) no-chance 16% choice +23% plans 3.3 entered 2.4
```

# Cards in the final Spellbook (second question, 2027-01-01)
cards.py. "same spells" and "same cards" hold the other constant (linear fit). Trials: relative to the other players in the same game. -s = look-ahead players, same pattern.
```
== 2-now-q n=4000: cards 25.8 (sd 3.6), left in hand 5.2 | corr cards-score 0.51, cards-spells 0.39, spells-score -0.11, biggest-score 0.34
   one more card: score +3.27, spells +0.12 | same spells: one more card +4.17, one more spell at same cards -7.24 | R2 cards 0.26, cards+spells 0.36
   most cards at table wins 73%, fewest 27%, biggest spell 64% (even 50%)
   Trials Rulebook   n=1500: most cards wins 64%, fewest 36%, biggest spell 54% | corr relative cards-win 0.49 (normal 0.54) | +1 card +5.2% (normal +8.6%); same spells +4.9% (normal +10.0%), +1 spell same cards +2.5% (normal -15.2%)
   Trials C1         n=1500: most cards wins 66%, fewest 34%, biggest spell 56% | corr relative cards-win 0.49 (normal 0.54) | +1 card +6.1% (normal +8.6%); same spells +5.5% (normal +10.0%), +1 spell same cards +6.3% (normal -15.2%)
   Trials Undivided  n=1500: most cards wins 67%, fewest 33%, biggest spell 57% | corr relative cards-win 0.69 (normal 0.54) | +1 card +6.3% (normal +8.6%); same spells +6.1% (normal +10.0%), +1 spell same cards +2.4% (normal -15.2%)
   12-23 cards (25%): score 69.1, per card 3.27, spells 3.29, cards per spell 6.4, wins 20%
   24-25 cards (21%): score 79.1, per card 3.23, spells 3.79, cards per spell 6.5, wins 39%
   26-27 cards (22%): score 86.6, per card 3.27, spells 3.95, cards per spell 6.7, wins 52%
   28-29 cards (18%): score 93.8, per card 3.30, spells 4.23, cards per spell 6.7, wins 70%
   30-39 cards (15%): score 102.1, per card 3.27, spells 4.54, cards per spell 6.9, wins 88%
== 3-now-q n=9000: cards 15.8 (sd 2.6), left in hand 4.9 | corr cards-score 0.35, cards-spells 0.43, spells-score -0.23, biggest-score 0.46
   one more card: score +1.76, spells +0.16 | same spells: one more card +2.77, one more spell at same cards -6.20 | R2 cards 0.12, cards+spells 0.29
   most cards at table wins 50%, fewest 20%, biggest spell 55% (even 33%)
   Trials Rulebook   n=900: most cards wins 43%, fewest 25%, biggest spell 41% | corr relative cards-win 0.27 (normal 0.26) | +1 card +3.7% (normal +5.4%); same spells +4.3% (normal +8.6%), +1 spell same cards -3.8% (normal -21.1%)
   Trials C1         n=900: most cards wins 47%, fewest 22%, biggest spell 40% | corr relative cards-win 0.34 (normal 0.26) | +1 card +5.2% (normal +5.4%); same spells +5.4% (normal +8.6%), +1 spell same cards -1.6% (normal -21.1%)
   Trials Undivided  n=900: most cards wins 54%, fewest 18%, biggest spell 47% | corr relative cards-win 0.60 (normal 0.26) | +1 card +7.6% (normal +5.4%); same spells +8.7% (normal +8.6%), +1 spell same cards -7.3% (normal -21.1%)
   5-14 cards (31%): score 30.6, per card 2.40, spells 2.75, cards per spell 4.6, wins 20%
   15-15 cards (15%): score 34.9, per card 2.33, spells 3.03, cards per spell 4.9, wins 31%
   16-17 cards (28%): score 36.1, per card 2.19, spells 3.46, cards per spell 4.8, wins 32%
   18-18 cards (12%): score 40.3, per card 2.24, spells 3.50, cards per spell 5.1, wins 45%
   19-25 cards (14%): score 43.6, per card 2.20, spells 3.86, cards per spell 5.1, wins 56%
== 4-now-q n=12000: cards 10.8 (sd 2.3), left in hand 4.7 | corr cards-score 0.29, cards-spells 0.55, spells-score -0.17, biggest-score 0.44
   one more card: score +1.15, spells +0.19 | same spells: one more card +2.19, one more spell at same cards -5.55 | R2 cards 0.08, cards+spells 0.23
   most cards at table wins 37%, fewest 16%, biggest spell 47% (even 25%)
   Trials Rulebook   n=900: most cards wins 37%, fewest 16%, biggest spell 41% | corr relative cards-win 0.29 (normal 0.21) | +1 card +4.2% (normal +4.5%); same spells +6.7% (normal +9.1%), +1 spell same cards -13.1% (normal -25.1%)
   Trials C1         n=900: most cards wins 39%, fewest 14%, biggest spell 40% | corr relative cards-win 0.32 (normal 0.21) | +1 card +5.1% (normal +4.5%); same spells +7.2% (normal +9.1%), +1 spell same cards -11.4% (normal -25.1%)
   Trials Undivided  n=900: most cards wins 49%, fewest 9%, biggest spell 42% | corr relative cards-win 0.57 (normal 0.21) | +1 card +7.9% (normal +4.5%); same spells +10.1% (normal +9.1%), +1 spell same cards -12.1% (normal -25.1%)
   3-9 cards (27%): score 17.1, per card 2.14, spells 1.96, cards per spell 4.1, wins 17%
   10-10 cards (17%): score 17.8, per card 1.78, spells 2.49, cards per spell 4.0, wins 18%
   11-11 cards (18%): score 19.3, per card 1.76, spells 2.61, cards per spell 4.2, wins 23%
   12-13 cards (27%): score 21.7, per card 1.74, spells 2.83, cards per spell 4.4, wins 32%
   14-19 cards (11%): score 24.7, per card 1.70, spells 3.16, cards per spell 4.6, wins 41%
== 5-now-q n=15000: cards 11.6 (sd 2.4), left in hand 4.2 | corr cards-score 0.42, cards-spells 0.58, spells-score -0.09, biggest-score 0.50
   one more card: score +1.73, spells +0.20 | same spells: one more card +2.95, one more spell at same cards -6.24 | R2 cards 0.18, cards+spells 0.36
   most cards at table wins 39%, fewest 7%, biggest spell 48% (even 20%)
   Trials C1         n=300: most cards wins 36%, fewest 8%, biggest spell 34% | corr relative cards-win 0.38 (normal 0.27) | +1 card +4.9% (normal +4.7%); same spells +6.5% (normal +9.9%), +1 spell same cards -8.0% (normal -25.7%)
   Trials Undivided  n=300: most cards wins 43%, fewest 8%, biggest spell 30% | corr relative cards-win 0.51 (normal 0.27) | +1 card +5.8% (normal +4.7%); same spells +7.0% (normal +9.9%), +1 spell same cards -6.0% (normal -25.7%)
   3-10 cards (33%): score 18.1, per card 2.04, spells 2.27, cards per spell 3.9, wins 9%
   11-11 cards (16%): score 21.5, per card 1.95, spells 2.69, cards per spell 4.1, wins 14%
   12-12 cards (16%): score 23.5, per card 1.96, spells 2.84, cards per spell 4.2, wins 21%
   13-14 cards (24%): score 25.3, per card 1.89, spells 3.18, cards per spell 4.2, wins 27%
   15-20 cards (11%): score 30.7, per card 1.96, spells 3.53, cards per spell 4.4, wins 45%
== 6-now-q n=18000: cards 9.1 (sd 2.1), left in hand 4.1 | corr cards-score 0.39, cards-spells 0.68, spells-score -0.01, biggest-score 0.45
   one more card: score +1.38, spells +0.22 | same spells: one more card +2.60, one more spell at same cards -5.67 | R2 cards 0.15, cards+spells 0.29
   most cards at table wins 31%, fewest 6%, biggest spell 41% (even 17%)
   Trials C1         n=300: most cards wins 33%, fewest 6%, biggest spell 30% | corr relative cards-win 0.34 (normal 0.25) | +1 card +4.9% (normal +4.6%); same spells +7.1% (normal +9.1%), +1 spell same cards -10.4% (normal -21.4%)
   Trials Undivided  n=300: most cards wins 43%, fewest 3%, biggest spell 27% | corr relative cards-win 0.52 (normal 0.25) | +1 card +6.7% (normal +4.6%); same spells +8.4% (normal +9.1%), +1 spell same cards -8.3% (normal -21.4%)
   3-7 cards (25%): score 11.9, per card 1.89, spells 1.73, cards per spell 3.6, wins 5%
   8-9 cards (32%): score 16.2, per card 1.89, spells 2.12, cards per spell 4.0, wins 16%
   10-10 cards (17%): score 17.0, per card 1.70, spells 2.57, cards per spell 3.9, wins 17%
   11-11 cards (13%): score 19.0, per card 1.73, spells 2.71, cards per spell 4.1, wins 25%
   12-17 cards (13%): score 21.1, per card 1.68, spells 2.99, cards per spell 4.2, wins 32%
== 4-now-s n=1200: cards 10.8 (sd 2.2), left in hand 4.7 | corr cards-score 0.31, cards-spells 0.50, spells-score -0.16, biggest-score 0.41
   one more card: score +1.15, spells +0.17 | same spells: one more card +1.92, one more spell at same cards -4.43 | R2 cards 0.09, cards+spells 0.22
   most cards at table wins 37%, fewest 13%, biggest spell 42% (even 25%)
   Trials Rulebook   n=300: most cards wins 35%, fewest 16%, biggest spell 37% | corr relative cards-win 0.27 (normal 0.23) | +1 card +4.0% (normal +4.9%); same spells +5.9% (normal +8.8%), +1 spell same cards -11.5% (normal -22.7%)
   Trials C1         n=300: most cards wins 39%, fewest 14%, biggest spell 34% | corr relative cards-win 0.32 (normal 0.23) | +1 card +5.1% (normal +4.9%); same spells +6.2% (normal +8.8%), +1 spell same cards -6.4% (normal -22.7%)
   Trials Undivided  n=300: most cards wins 49%, fewest 8%, biggest spell 41% | corr relative cards-win 0.60 (normal 0.23) | +1 card +8.3% (normal +4.9%); same spells +9.8% (normal +8.8%), +1 spell same cards -8.7% (normal -22.7%)
   4-9 cards (26%): score 17.3, per card 2.15, spells 2.03, cards per spell 4.0, wins 16%
   10-10 cards (18%): score 18.3, per card 1.83, spells 2.49, cards per spell 4.0, wins 18%
   11-11 cards (17%): score 19.7, per card 1.79, spells 2.57, cards per spell 4.3, wins 24%
   12-13 cards (28%): score 21.4, per card 1.73, spells 2.82, cards per spell 4.4, wins 32%
   14-18 cards (11%): score 25.1, per card 1.73, spells 3.12, cards per spell 4.7, wins 40%
```
