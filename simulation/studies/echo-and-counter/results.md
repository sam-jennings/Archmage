# Echo and the second starting counter, tested apart (2027-01-01, quick players)
Simulation only, nothing decided. start1/start2 = starting counters; noecho = 4 energies, 2 Wilds, 4-card Enchantments; echo = Echo + 2 Wilds + 5-card Enchantments. 5-6p 'now' = echo+start2.
Finding: Echo is needed at 5-6p. The second counter widens the first-seat edge at 3, 4 and 5p and brings the Drought sooner.
```
3-echo                       2000 wins 48/30/22     gap   26±2 last-seat-bottom  45% before 7.4 (last seat 7.0) drought 4.6 total 11.9 (1st 12.3 last 11.6) score 56.3 margin 20.1 rebuilds 2.00 casts 7.3 leadwins 73%
3-now                        2000 wins 46/31/24     gap   22±2 last-seat-bottom  44% before 5.6 (last seat 5.3) drought 3.5 total 9.1 (1st 9.5 last 8.8) score 35.8 margin 14.0 rebuilds 1.31 casts 4.7 leadwins 69%
3-start2                     2000 wins 55/28/17     gap   38±2 last-seat-bottom  52% before 4.6 (last seat 4.2) drought 4.3 total 8.9 (1st 9.3 last 8.6) score 38.0 margin 15.1 rebuilds 1.67 casts 5.7 leadwins 68%
4-echo                       3000 wins 37/26/21/16  gap   21±1 last-seat-bottom  35% before 5.5 (last seat 5.1) drought 3.3 total 8.8 (1st 9.2 last 8.5) score 32.2 margin 12.7 rebuilds 1.28 casts 4.6 leadwins 67%
4-echo2                      3000 wins 43/27/18/13  gap   30±1 last-seat-bottom  39% before 4.6 (last seat 4.1) drought 4.1 total 8.7 (1st 9.1 last 8.3) score 34.0 margin 13.3 rebuilds 1.51 casts 5.4 leadwins 66%
4-hand5+nowild+whole+echo    3000 wins 30/27/23/20  gap   11±1 last-seat-bottom  29% before 6.7 (last seat 6.3) drought 3.2 total 9.9 (1st 9.9 last 9.9) score 32.3 margin 13.7 rebuilds 1.21 casts 5.2 leadwins 69%
4-hand5+nowild+whole         3000 wins 30/27/22/20  gap   10±1 last-seat-bottom  28% before 5.0 (last seat 4.6) drought 2.5 total 7.5 (1st 7.5 last 7.5) score 19.5 margin 9.6 rebuilds 0.79 casts 3.5 leadwins 68%
4-now                        3000 wins 37/27/20/16  gap   21±1 last-seat-bottom  36% before 3.9 (last seat 3.5) drought 2.7 total 6.6 (1st 7.0 last 6.2) score 19.7 margin 9.2 rebuilds 0.88 casts 2.7 leadwins 66%
4-start2                     3000 wins 44/23/17/16  gap   28±1 last-seat-bottom  36% before 3.3 (last seat 3.0) drought 3.4 total 6.7 (1st 7.1 last 6.3) score 21.5 margin 9.7 rebuilds 1.10 casts 3.2 leadwins 64%
5-hand5+nowild+whole+start1   3000 wins 24/21/19/19/17 gap    6±1 last-seat-bottom  22% before 5.3 (last seat 5.0) drought 2.5 total 7.8 (1st 7.8 last 7.8) score 20.5 margin 9.9 rebuilds 0.83 casts 3.7 leadwins 65%
5-hand5+nowild+whole         3000 wins 27/25/19/15/13 gap   15±1 last-seat-bottom  28% before 4.7 (last seat 4.3) drought 3.1 total 7.8 (1st 7.8 last 7.8) score 22.7 margin 9.8 rebuilds 0.92 casts 4.1 leadwins 66%
5-noecho+start1              3000 wins 29/24/20/15/11 gap   18±1 last-seat-bottom  33% before 2.6 (last seat 2.0) drought 2.4 total 5.0 (1st 5.3 last 4.7) score 12.7 margin 6.7 rebuilds 0.67 casts 1.4 leadwins 62%
5-noecho                     3000 wins 40/23/14/12/11 gap   29±1 last-seat-bottom  30% before 2.4 (last seat 2.0) drought 2.7 total 5.1 (1st 5.5 last 4.7) score 13.9 margin 7.1 rebuilds 0.70 casts 1.6 leadwins 63%
5-now                        3000 wins 37/25/18/11/9 gap   28±1 last-seat-bottom  33% before 3.6 (last seat 3.0) drought 3.3 total 6.9 (1st 7.3 last 6.5) score 22.6 margin 9.2 rebuilds 1.04 casts 3.4 leadwins 64%
5-start1                     3000 wins 31/21/19/15/13 gap   18±1 last-seat-bottom  29% before 4.1 (last seat 3.8) drought 2.6 total 6.8 (1st 7.2 last 6.3) score 20.8 margin 9.1 rebuilds 0.90 casts 2.9 leadwins 66%
6-hand5+nowild+whole+start1   3000 wins 20/18/15/16/17/14 gap    6±1 last-seat-bottom  18% before 4.3 (last seat 3.9) drought 2.1 total 6.4 (1st 6.4 last 6.4) score 14.3 margin 7.2 rebuilds 0.63 casts 2.6 leadwins 63%
6-hand5+nowild+whole         3000 wins 22/19/18/16/13/11 gap   10±1 last-seat-bottom  26% before 3.9 (last seat 3.5) drought 2.6 total 6.5 (1st 6.5 last 6.5) score 16.1 margin 7.5 rebuilds 0.63 casts 2.8 leadwins 67%
6-noecho+start1              3000 wins 22/20/19/18/12/9 gap   13±1 last-seat-bottom  28% before 1.8 (last seat 1.1) drought 2.2 total 3.9 (1st 4.2 last 3.5) score 8.9 margin 5.1 rebuilds 0.38 casts 0.6 leadwins 62%
6-now                        3000 wins 27/22/19/15/10/7 gap   20±1 last-seat-bottom  32% before 2.8 (last seat 2.2) drought 2.8 total 5.5 (1st 6.0 last 5.1) score 16.2 margin 7.1 rebuilds 0.72 casts 2.1 leadwins 65%
6-start1                     3000 wins 28/18/17/14/12/12 gap   16±1 last-seat-bottom  22% before 3.1 (last seat 2.8) drought 2.3 total 5.4 (1st 5.9 last 5.0) score 14.6 margin 6.9 rebuilds 0.71 casts 1.8 leadwins 64%
```
