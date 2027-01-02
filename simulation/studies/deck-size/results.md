# Deck size at two to six players (2027-01-01)
Simulation only, nothing decided. Names: vN = four energies 1-N; eN = Echo 1-N; w = Wilds; x = biggest Enchantment; start1 = one starting counter at 5-6p; now = today's rules; hand5+nowild+whole = test rules (nowild+whole at 2p). sim.cpp/cards.hpp reproduce the 15-value simulator game for game (port.py makes them from echo-and-counter's). Spells of 16+ score as 15.
Columns: turns before the Drought, last seat's, Drought turns, total | wins by seat | cards owned, used in spells, spells, share with two or fewer, kinds | score | share of points by kind | spells of 16+.
Run: sh sweep.sh PLAYERS GAMES RULE...; python3 d.py q/*.txt. Strongest players: WHO=eng/la=4/obj=1/know=1.
## Quick players
```
2-now                              N  800 before  8.4 last  8.2 dry 5.2 total 13.7 | 66/34             gap  33±3 | cards 31.0 used 26.0 spells 3.96 ≤2   7% kinds 2.39 | score  84.1 sd 23.1 | pts P57 T14 E2 C27 | 16+ 0.0% casts 8.4 rebuilt 2.19
2-nowild+whole                     N  500 before  8.5 last  8.2 dry 4.9 total 13.3 | 60/40             gap  19±4 | cards 30.7 used 25.5 spells 3.93 ≤2   8% kinds 2.42 | score  82.2 sd 22.9 | pts P57 T14 E2 C27 | 16+ 0.0% casts 8.5 rebuilt 2.10
2-v10                              N  800 before  5.3 last  5.1 dry 5.1 total 10.5 | 65/35             gap  29±3 | cards 21.0 used 17.1 spells 3.43 ≤2  12% kinds 2.00 | score  53.0 sd 15.0 | pts P88 T7 E5 C0 | 16+ 0.0% casts 4.2 rebuilt 1.83
2-v11                              N  800 before  6.0 last  5.7 dry 5.3 total 11.3 | 60/40             gap  19±3 | cards 23.0 used 18.8 spells 3.76 ≤2   8% kinds 2.16 | score  57.8 sd 16.5 | pts P86 T8 E5 C1 | 16+ 0.0% casts 5.1 rebuilt 2.00
2-v12                              N  800 before  6.6 last  6.4 dry 5.4 total 12.0 | 63/37             gap  26±3 | cards 25.0 used 20.4 spells 3.88 ≤2   7% kinds 2.19 | score  63.6 sd 18.1 | pts P85 T9 E4 C3 | 16+ 0.0% casts 5.9 rebuilt 2.10
2-v13                              N  800 before  7.3 last  7.0 dry 5.3 total 12.6 | 64/36             gap  27±3 | cards 27.0 used 22.2 spells 3.96 ≤2   8% kinds 2.27 | score  69.8 sd 19.8 | pts P79 T11 E4 C7 | 16+ 0.0% casts 6.8 rebuilt 2.14
2-v14                              N  800 before  7.9 last  7.6 dry 5.3 total 13.1 | 63/37             gap  26±3 | cards 29.0 used 24.1 spells 4.03 ≤2   7% kinds 2.38 | score  76.7 sd 22.0 | pts P71 T12 E3 C14 | 16+ 0.0% casts 7.6 rebuilt 2.19
2-v16                              N  800 before  9.0 last  8.8 dry 5.1 total 14.1 | 64/36             gap  28±3 | cards 33.0 used 28.0 spells 3.92 ≤2   7% kinds 2.36 | score  93.0 sd 24.6 | pts P42 T11 E2 C45 | 16+ 5.7% casts 9.2 rebuilt 2.08
2-v18                              N  800 before 10.1 last  9.9 dry 5.0 total 15.1 | 61/39             gap  23±3 | cards 37.0 used 32.1 spells 3.79 ≤2   5% kinds 2.01 | score 120.1 sd 32.1 | pts P20 T4 E1 C75 | 16+ 2.2% casts 10.7 rebuilt 1.83
3-e10                              N 1500 before  6.9 last  6.5 dry 4.0 total 10.9 | 45/32/23          gap  22±2 | cards 24.0 used 18.9 spells 3.84 ≤2  15% kinds 2.51 | score  43.3 sd 14.7 | pts P49 T29 E12 C10 | 16+ 0.0% casts 6.4 rebuilt 1.74
3-e15                              N 1500 before  7.4 last  7.1 dry 4.1 total 11.5 | 46/31/24          gap  22±2 | cards 25.7 used 20.5 spells 4.13 ≤2  12% kinds 2.62 | score  47.1 sd 15.5 | pts P45 T31 E13 C11 | 16+ 0.0% casts 7.2 rebuilt 1.88
3-e5                               N 1500 before  6.3 last  5.9 dry 3.8 total 10.1 | 44/31/24          gap  20±2 | cards 22.3 used 17.3 spells 3.60 ≤2  16% kinds 2.42 | score  39.3 sd 14.3 | pts P53 T24 E10 C13 | 16+ 0.0% casts 5.5 rebuilt 1.52
3-hand5+nowild+whole+now           N 1000 before  6.8 last  6.4 dry 3.3 total 10.1 | 39/33/28          gap  11±3 | cards 20.3 used 15.4 spells 3.13 ≤2  26% kinds 2.24 | score  35.6 sd 14.7 | pts P57 T19 E6 C18 | 16+ 0.0% casts 5.4 rebuilt 1.22
3-hand5+nowild+whole+v18           N 1000 before  8.1 last  7.7 dry 3.2 total 11.3 | 41/33/26          gap  14±3 | cards 24.3 used 19.1 spells 3.37 ≤2  19% kinds 2.31 | score  47.1 sd 19.6 | pts P34 T14 E4 C49 | 16+ 1.1% casts 7.0 rebuilt 1.09
3-now                              N 1500 before  5.6 last  5.3 dry 3.5 total  9.1 | 47/29/24          gap  22±2 | cards 20.7 used 15.7 spells 3.24 ≤2  23% kinds 2.27 | score  35.6 sd 13.4 | pts P57 T20 E7 C16 | 16+ 0.0% casts 4.7 rebuilt 1.31
3-v12                              N 1500 before  4.1 last  3.9 dry 3.4 total  7.6 | 47/31/22          gap  26±2 | cards 16.7 used 12.4 spells 2.83 ≤2  33% kinds 2.05 | score  27.7 sd 10.7 | pts P71 T18 E9 C2 | 16+ 0.0% casts 2.9 rebuilt 1.18
3-v13                              N 1500 before  4.7 last  4.3 dry 3.5 total  8.1 | 46/32/22          gap  24±2 | cards 18.0 used 13.5 spells 2.98 ≤2  28% kinds 2.14 | score  30.4 sd 11.8 | pts P69 T18 E8 C4 | 16+ 0.0% casts 3.5 rebuilt 1.24
3-v14                              N 1500 before  5.1 last  4.8 dry 3.5 total  8.7 | 45/32/24          gap  21±2 | cards 19.3 used 14.6 spells 3.12 ≤2  25% kinds 2.20 | score  33.1 sd 12.7 | pts P64 T19 E8 C9 | 16+ 0.0% casts 4.1 rebuilt 1.30
3-v16                              N 1500 before  6.1 last  5.8 dry 3.5 total  9.6 | 45/32/23          gap  22±2 | cards 22.0 used 17.0 spells 3.34 ≤2  21% kinds 2.33 | score  39.1 sd 14.6 | pts P49 T20 E6 C25 | 16+ 1.7% casts 5.2 rebuilt 1.28
3-v17                              N 1500 before  6.5 last  6.2 dry 3.5 total 10.0 | 48/30/22          gap  26±2 | cards 23.3 used 18.2 spells 3.40 ≤2  19% kinds 2.34 | score  43.0 sd 16.0 | pts P43 T17 E5 C36 | 16+ 1.6% casts 5.7 rebuilt 1.23
3-v18                              N 1500 before  6.9 last  6.6 dry 3.5 total 10.4 | 47/31/22          gap  25±2 | cards 24.7 used 19.4 spells 3.47 ≤2  17% kinds 2.34 | score  47.0 sd 17.6 | pts P35 T15 E4 C46 | 16+ 1.5% casts 6.3 rebuilt 1.23
3-v20                              N 1500 before  7.8 last  7.4 dry 3.3 total 11.1 | 45/32/23          gap  23±2 | cards 27.3 used 22.0 spells 3.50 ≤2  15% kinds 2.23 | score  58.4 sd 21.8 | pts P21 T10 E2 C67 | 16+ 1.0% casts 7.2 rebuilt 1.06
4-e10+x5                           N 3000 before  5.0 last  4.6 dry 2.9 total  7.9 | 35/28/22/15       gap  20±1 | cards 18.0 used 13.1 spells 3.02 ≤2  27% kinds 2.20 | score  24.2 sd  9.7 | pts P48 T28 E16 C8 | 16+ 0.0% casts 3.9 rebuilt 1.08
4-e10                              N 3000 before  5.0 last  4.6 dry 2.9 total  7.9 | 35/28/22/15       gap  20±1 | cards 18.0 used 13.1 spells 3.02 ≤2  27% kinds 2.21 | score  24.1 sd  9.7 | pts P49 T29 E15 C8 | 16+ 0.0% casts 3.9 rebuilt 1.09
4-e12                              N 3000 before  5.2 last  4.9 dry 3.0 total  8.1 | 36/26/22/16       gap  20±1 | cards 18.5 used 13.6 spells 3.11 ≤2  25% kinds 2.25 | score  25.0 sd  9.8 | pts P47 T30 E16 C8 | 16+ 0.0% casts 4.2 rebuilt 1.13
4-e15+x5+w4                        N 3000 before  5.5 last  5.1 dry 3.3 total  8.8 | 37/26/21/16       gap  21±1 | cards 19.8 used 14.7 spells 3.20 ≤2  23% kinds 2.28 | score  32.2 sd 12.7 | pts P54 T26 E14 C6 | 16+ 0.0% casts 4.6 rebuilt 1.28
4-e15+x5                           N 3000 before  5.5 last  5.1 dry 3.0 total  8.5 | 37/27/20/16       gap  20±1 | cards 19.2 used 14.3 spells 3.27 ≤2  21% kinds 2.30 | score  26.8 sd 10.6 | pts P45 T29 E18 C8 | 16+ 0.0% casts 4.5 rebuilt 1.16
4-e15                              N 3000 before  5.5 last  5.1 dry 3.0 total  8.5 | 36/27/20/16       gap  20±1 | cards 19.2 used 14.3 spells 3.28 ≤2  21% kinds 2.31 | score  26.6 sd 10.6 | pts P45 T29 E17 C8 | 16+ 0.0% casts 4.5 rebuilt 1.17
4-e5                               N 3000 before  4.4 last  4.0 dry 2.8 total  7.3 | 37/26/20/17       gap  20±1 | cards 16.8 used 11.9 spells 2.81 ≤2  34% kinds 2.13 | score  21.9 sd  9.6 | pts P53 T24 E14 C9 | 16+ 0.0% casts 3.3 rebuilt 0.97
4-e8                               N 3000 before  4.8 last  4.3 dry 2.9 total  7.7 | 35/27/21/17       gap  17±1 | cards 17.5 used 12.6 spells 2.93 ≤2  30% kinds 2.17 | score  23.3 sd  9.6 | pts P50 T26 E15 C9 | 16+ 0.0% casts 3.6 rebuilt 1.04
4-hand5+nowild+whole+e10           N 3000 before  6.2 last  5.9 dry 2.9 total  9.1 | 29/26/23/21       gap   8±1 | cards 17.6 used 12.8 spells 2.91 ≤2  33% kinds 2.16 | score  24.4 sd 11.0 | pts P50 T26 E14 C10 | 16+ 0.0% casts 4.5 rebuilt 1.00
4-hand5+nowild+whole+e15+x5+w4     N 3000 before  6.7 last  6.3 dry 3.2 total  9.9 | 30/27/23/20       gap  11±1 | cards 19.4 used 14.4 spells 3.08 ≤2  28% kinds 2.24 | score  32.3 sd 14.0 | pts P55 T24 E13 C8 | 16+ 0.0% casts 5.2 rebuilt 1.21
4-hand5+nowild+whole+e15           N 3000 before  6.7 last  6.3 dry 3.0 total  9.7 | 31/26/24/19       gap  12±1 | cards 18.9 used 14.0 spells 3.14 ≤2  26% kinds 2.27 | score  26.8 sd 11.7 | pts P46 T27 E15 C11 | 16+ 0.0% casts 5.1 rebuilt 1.11
4-hand5+nowild+whole+e8            N 3000 before  6.0 last  5.6 dry 2.9 total  8.9 | 30/27/23/21       gap   9±1 | cards 17.1 used 12.3 spells 2.83 ≤2  36% kinds 2.12 | score  23.4 sd 10.7 | pts P52 T25 E13 C10 | 16+ 0.0% casts 4.3 rebuilt 0.98
4-hand5+nowild+whole+now           N 3000 before  5.0 last  4.6 dry 2.5 total  7.5 | 30/27/22/20       gap  10±1 | cards 15.1 used 10.5 spells 2.42 ≤2  54% kinds 1.93 | score  19.5 sd  9.6 | pts P57 T20 E9 C14 | 16+ 0.0% casts 3.5 rebuilt 0.79
4-hand5+nowild+whole+v17           N 3000 before  5.8 last  5.3 dry 2.5 total  8.3 | 30/27/23/20       gap  11±1 | cards 17.1 used 12.2 spells 2.64 ≤2  44% kinds 2.05 | score  23.2 sd 11.3 | pts P47 T18 E7 C28 | 16+ 0.1% casts 4.3 rebuilt 0.79
4-hand5+nowild+whole+v18           N 3000 before  6.1 last  5.8 dry 2.5 total  8.6 | 31/26/23/20       gap  12±1 | cards 18.1 used 13.2 spells 2.73 ≤2  40% kinds 2.07 | score  25.2 sd 12.4 | pts P40 T16 E6 C37 | 16+ 0.1% casts 4.8 rebuilt 0.76
4-now                              N 3000 before  3.9 last  3.5 dry 2.7 total  6.6 | 37/27/20/16       gap  21±1 | cards 15.5 used 10.8 spells 2.54 ≤2  47% kinds 1.99 | score  19.7 sd  9.3 | pts P58 T22 E10 C11 | 16+ 0.0% casts 2.7 rebuilt 0.88
4-v13                              N 3000 before  3.0 last  2.8 dry 2.7 total  5.7 | 36/27/21/16       gap  20±1 | cards 13.5 used  9.3 spells 2.27 ≤2  64% kinds 1.85 | score  17.0 sd  7.9 | pts P63 T22 E12 C3 | 16+ 0.0% casts 1.8 rebuilt 0.82
4-v14                              N 3000 before  3.5 last  3.0 dry 2.7 total  6.2 | 39/26/19/16       gap  24±1 | cards 14.5 used 10.0 spells 2.41 ≤2  54% kinds 1.93 | score  18.3 sd  8.6 | pts P61 T22 E11 C6 | 16+ 0.0% casts 2.2 rebuilt 0.86
4-v16                              N 3000 before  4.3 last  4.0 dry 2.7 total  7.0 | 36/26/21/18       gap  18±1 | cards 16.5 used 11.7 spells 2.66 ≤2  41% kinds 2.06 | score  21.3 sd  9.7 | pts P54 T21 E9 C16 | 16+ 0.1% casts 3.1 rebuilt 0.90
4-v17                              N 3000 before  4.7 last  4.2 dry 2.7 total  7.4 | 37/27/21/15       gap  22±1 | cards 17.5 used 12.6 spells 2.76 ≤2  38% kinds 2.11 | score  23.2 sd 10.5 | pts P48 T20 E8 C24 | 16+ 0.1% casts 3.6 rebuilt 0.88
4-v18+w4                           N 3000 before  5.1 last  4.8 dry 3.0 total  8.0 | 37/27/21/16       gap  21±1 | cards 19.0 used 13.8 spells 2.83 ≤2  36% kinds 2.14 | score  30.7 sd 13.5 | pts P52 T16 E6 C26 | 16+ 0.3% casts 4.0 rebuilt 0.98
4-v18                              N 3000 before  5.0 last  4.7 dry 2.7 total  7.7 | 34/27/22/17       gap  18±1 | cards 18.5 used 13.5 spells 2.85 ≤2  35% kinds 2.14 | score  25.2 sd 11.5 | pts P43 T18 E7 C32 | 16+ 0.1% casts 4.0 rebuilt 0.86
4-v19                              N 3000 before  5.4 last  5.0 dry 2.7 total  8.1 | 36/26/21/17       gap  19±1 | cards 19.5 used 14.5 spells 2.92 ≤2  32% kinds 2.14 | score  27.8 sd 12.8 | pts P37 T16 E6 C41 | 16+ 0.1% casts 4.4 rebuilt 0.81
4-v20+w4                           N 3000 before  5.8 last  5.3 dry 2.9 total  8.7 | 36/28/21/15       gap  21±1 | cards 21.0 used 15.7 spells 2.97 ≤2  31% kinds 2.16 | score  36.1 sd 16.1 | pts P39 T13 E4 C43 | 16+ 0.4% casts 4.8 rebuilt 0.90
4-v20                              N 3000 before  5.7 last  5.3 dry 2.7 total  8.4 | 37/27/20/16       gap  20±1 | cards 20.5 used 15.4 spells 3.00 ≤2  29% kinds 2.17 | score  30.4 sd 14.1 | pts P31 T15 E5 C49 | 16+ 0.3% casts 4.7 rebuilt 0.77
4-w4                               N 3000 before  4.0 last  3.6 dry 3.0 total  6.9 | 36/28/23/14       gap  22±1 | cards 16.0 used 11.2 spells 2.50 ≤2  50% kinds 1.97 | score  25.1 sd 11.5 | pts P69 T16 E8 C7 | 16+ 0.0% casts 2.8 rebuilt 0.99
5-e10+x4+w2                        N 2000 before  3.2 last  3.0 dry 3.0 total  6.2 | 32/20/19/16/13    gap  18±1 | cards 14.4 used 10.3 spells 2.62 ≤2  42% kinds 2.03 | score  17.1 sd  7.0 | pts P49 T28 E18 C4 | 16+ 0.0% casts 2.7 rebuilt 0.90
5-e10+x5+w4                        N 2000 before  3.3 last  3.0 dry 3.2 total  6.5 | 35/21/16/14/14    gap  22±1 | cards 14.8 used 10.6 spells 2.58 ≤2  45% kinds 2.02 | score  20.8 sd  9.1 | pts P60 T22 E15 C3 | 16+ 0.0% casts 2.8 rebuilt 0.92
5-e15+x4+w2                        N 2000 before  3.5 last  3.0 dry 3.1 total  6.6 | 35/25/17/12/11    gap  25±1 | cards 15.4 used 11.2 spells 2.84 ≤2  32% kinds 2.13 | score  18.8 sd  7.8 | pts P48 T28 E20 C4 | 16+ 0.0% casts 3.3 rebuilt 1.02
5-e15+x5+w2                        N 2000 before  3.5 last  3.0 dry 3.1 total  6.6 | 35/26/17/12/11    gap  24±1 | cards 15.4 used 11.2 spells 2.82 ≤2  33% kinds 2.12 | score  18.9 sd  7.8 | pts P47 T28 E21 C4 | 16+ 0.0% casts 3.3 rebuilt 1.01
5-hand5+nowild+whole+now           N 2000 before  4.7 last  4.2 dry 3.1 total  7.8 | 27/25/20/15/13    gap  14±1 | cards 15.4 used 11.2 spells 2.68 ≤2  41% kinds 2.07 | score  22.7 sd 10.4 | pts P58 T22 E16 C4 | 16+ 0.0% casts 4.1 rebuilt 0.93
5-hand5+nowild+whole+start1        N 2000 before  5.3 last  5.0 dry 2.5 total  7.8 | 24/21/19/19/17    gap   7±1 | cards 15.4 used 10.7 spells 2.48 ≤2  51% kinds 1.99 | score  20.5 sd 10.2 | pts P53 T24 E16 C7 | 16+ 0.0% casts 3.7 rebuilt 0.83
5-hand5+nowild+whole+v18+e18+start1 N 2000 before  6.5 last  6.1 dry 2.6 total  9.1 | 24/21/21/18/16    gap   8±1 | cards 18.4 used 13.1 spells 2.87 ≤2  35% kinds 2.17 | score  25.3 sd 12.1 | pts P43 T22 E14 C21 | 16+ 0.3% casts 5.0 rebuilt 0.86
5-hand5+nowild+whole+v18+e18       N 2000 before  5.6 last  5.2 dry 3.2 total  8.8 | 30/24/19/14/13    gap  17±1 | cards 18.4 used 13.8 spells 3.12 ≤2  25% kinds 2.29 | score  27.1 sd 12.1 | pts P49 T23 E13 C14 | 16+ 0.3% casts 5.9 rebuilt 1.13
5-noecho                           N 2000 before  2.4 last  2.0 dry 2.7 total  5.1 | 40/23/15/12/10    gap  30±1 | cards 12.4 used  8.5 spells 2.20 ≤2  70% kinds 1.83 | score  13.9 sd  6.8 | pts P56 T25 E14 C5 | 16+ 0.0% casts 1.7 rebuilt 0.70
5-now                              N 2000 before  3.6 last  3.1 dry 3.3 total  6.9 | 36/25/18/13/9     gap  27±1 | cards 15.8 used 11.6 spells 2.80 ≤2  34% kinds 2.13 | score  22.5 sd  9.5 | pts P56 T24 E17 C3 | 16+ 0.0% casts 3.4 rebuilt 1.03
5-start1                           N 2000 before  4.1 last  3.8 dry 2.6 total  6.8 | 31/21/19/16/13    gap  17±1 | cards 15.8 used 10.9 spells 2.58 ≤2  45% kinds 2.02 | score  20.7 sd  9.2 | pts P53 T25 E17 C5 | 16+ 0.0% casts 2.9 rebuilt 0.90
5-v18+e18+start1                   N 2000 before  5.3 last  5.0 dry 2.7 total  8.0 | 30/24/18/16/13    gap  16±1 | cards 18.8 used 13.4 spells 3.00 ≤2  28% kinds 2.24 | score  25.1 sd 11.2 | pts P45 T24 E14 C16 | 16+ 0.2% casts 4.3 rebuilt 0.97
5-v18+e18                          N 2000 before  4.4 last  4.0 dry 3.4 total  7.9 | 35/24/17/13/11    gap  24±1 | cards 18.8 used 14.1 spells 3.26 ≤2  20% kinds 2.35 | score  26.9 sd 11.3 | pts P49 T24 E15 C12 | 16+ 0.2% casts 5.2 rebuilt 1.26
5-v18+noecho                       N 2000 before  3.2 last  3.0 dry 2.9 total  6.1 | 34/21/17/16/13    gap  21±1 | cards 14.8 used 10.6 spells 2.58 ≤2  44% kinds 2.05 | score  16.9 sd  7.8 | pts P50 T23 E11 C16 | 16+ 0.0% casts 3.0 rebuilt 0.91
5-v20+e20                          N 2000 before  5.0 last  4.6 dry 3.5 total  8.4 | 30/24/19/17/10    gap  20±1 | cards 20.8 used 15.9 spells 3.54 ≤2  14% kinds 2.46 | score  30.1 sd 12.3 | pts P42 T23 E13 C21 | 16+ 0.3% casts 6.4 rebuilt 1.37
5-v20+noecho+start1                N 2000 before  4.3 last  4.0 dry 2.3 total  6.6 | 30/24/19/14/14    gap  16±1 | cards 16.4 used 11.4 spells 2.51 ≤2  50% kinds 1.96 | score  18.3 sd  9.4 | pts P38 T19 E7 C36 | 16+ 0.0% casts 3.2 rebuilt 0.65
5-v20+noecho                       N 2000 before  3.7 last  3.1 dry 2.9 total  6.5 | 33/27/20/12/7     gap  25±1 | cards 16.4 used 12.1 spells 2.80 ≤2  35% kinds 2.14 | score  19.6 sd  9.2 | pts P44 T20 E9 C27 | 16+ 0.0% casts 4.0 rebuilt 0.98
6-e10+x4+w2                        N 2000 before  2.4 last  2.0 dry 2.5 total  4.9 | 34/22/14/12/10/8  gap  26±1 | cards 12.0 used  8.0 spells 2.12 ≤2  74% kinds 1.77 | score  12.2 sd  5.8 | pts P45 T32 E20 C3 | 16+ 0.0% casts 1.5 rebuilt 0.58
6-e10+x5+w4                        N 2000 before  2.5 last  2.0 dry 2.7 total  5.1 | 33/23/14/12/9/9   gap  25±1 | cards 12.3 used  8.3 spells 2.12 ≤2  74% kinds 1.78 | score  14.9 sd  7.4 | pts P56 T24 E18 C2 | 16+ 0.0% casts 1.6 rebuilt 0.61
6-e15+x4+w2                        N 2000 before  2.7 last  2.1 dry 2.6 total  5.3 | 28/23/18/14/9/7   gap  21±1 | cards 12.8 used  8.8 spells 2.31 ≤2  62% kinds 1.87 | score  13.4 sd  6.0 | pts P43 T32 E22 C3 | 16+ 0.0% casts 2.0 rebuilt 0.68
6-e15+x5+w2                        N 2000 before  2.7 last  2.1 dry 2.6 total  5.3 | 28/23/19/14/9/7   gap  20±1 | cards 12.8 used  8.8 spells 2.30 ≤2  63% kinds 1.86 | score  13.5 sd  6.1 | pts P42 T32 E23 C3 | 16+ 0.0% casts 2.0 rebuilt 0.67
6-hand5+nowild+whole+now           N 2000 before  3.9 last  3.5 dry 2.6 total  6.5 | 21/21/19/15/13/11 gap  10±1 | cards 12.7 used  8.8 spells 2.22 ≤2  68% kinds 1.85 | score  16.1 sd  7.8 | pts P56 T23 E18 C3 | 16+ 0.0% casts 2.8 rebuilt 0.63
6-hand5+nowild+whole+start1        N 2000 before  4.3 last  3.9 dry 2.1 total  6.4 | 20/18/15/16/17/14 gap   6±1 | cards 12.8 used  8.3 spells 2.04 ≤2  77% kinds 1.75 | score  14.2 sd  7.4 | pts P51 T25 E18 C6 | 16+ 0.0% casts 2.6 rebuilt 0.63
6-hand5+nowild+whole+v18+e18+start1 N 2000 before  5.4 last  5.0 dry 2.2 total  7.5 | 21/20/17/16/14/12 gap   8±1 | cards 15.3 used 10.2 spells 2.39 ≤2  57% kinds 1.94 | score  17.5 sd  9.0 | pts P44 T23 E16 C16 | 16+ 0.0% casts 3.7 rebuilt 0.67
6-hand5+nowild+whole+v18+e18       N 2000 before  4.7 last  4.3 dry 2.7 total  7.4 | 23/22/17/16/12/10 gap  14±1 | cards 15.3 used 10.8 spells 2.61 ≤2  45% kinds 2.07 | score  19.3 sd  9.4 | pts P51 T23 E16 C10 | 16+ 0.0% casts 4.3 rebuilt 0.82
6-noecho                           N 2000 before  1.7 last  1.0 dry 2.1 total  3.8 | 27/21/21/17/9/6   gap  20±1 | cards 10.3 used  6.6 spells 1.77 ≤2  93% kinds 1.58 | score   9.5 sd  5.2 | pts P50 T30 E16 C4 | 16+ 0.0% casts 0.7 rebuilt 0.42
6-now                              N 2000 before  2.8 last  2.2 dry 2.8 total  5.6 | 27/22/19/15/10/7  gap  20±1 | cards 13.2 used  9.0 spells 2.29 ≤2  63% kinds 1.88 | score  16.2 sd  7.5 | pts P53 T25 E20 C2 | 16+ 0.0% casts 2.1 rebuilt 0.71
6-start1                           N 2000 before  3.1 last  2.8 dry 2.3 total  5.4 | 28/18/17/14/11/12 gap  16±1 | cards 13.2 used  8.5 spells 2.13 ≤2  73% kinds 1.79 | score  14.6 sd  7.1 | pts P50 T26 E20 C4 | 16+ 0.0% casts 1.8 rebuilt 0.70
6-v18+e18+start1                   N 2000 before  4.2 last  3.9 dry 2.3 total  6.5 | 26/19/15/14/14/12 gap  14±1 | cards 15.7 used 10.4 spells 2.48 ≤2  51% kinds 1.99 | score  17.3 sd  8.3 | pts P45 T26 E17 C12 | 16+ 0.0% casts 3.0 rebuilt 0.75
6-v18+e18                          N 2000 before  3.6 last  3.0 dry 3.0 total  6.5 | 30/23/19/12/8/8   gap  22±1 | cards 15.7 used 11.1 spells 2.73 ≤2  38% kinds 2.12 | score  19.1 sd  8.7 | pts P49 T25 E17 C8 | 16+ 0.0% casts 3.6 rebuilt 0.96
6-v18+noecho                       N 2000 before  2.4 last  2.0 dry 2.4 total  4.9 | 33/25/15/10/9/9   gap  24±1 | cards 12.3 used  8.2 spells 2.12 ≤2  75% kinds 1.80 | score  11.8 sd  6.2 | pts P49 T27 E14 C11 | 16+ 0.0% casts 1.8 rebuilt 0.63
6-v20+e20                          N 2000 before  4.1 last  3.8 dry 3.0 total  7.1 | 28/19/16/14/13/11 gap  16±1 | cards 17.3 used 12.5 spells 2.98 ≤2  27% kinds 2.24 | score  21.3 sd  9.4 | pts P44 T24 E16 C15 | 16+ 0.1% casts 4.5 rebuilt 1.05
6-v20+noecho+start1                N 2000 before  3.3 last  3.0 dry 2.1 total  5.4 | 30/20/14/12/12/12 gap  18±1 | cards 13.7 used  8.8 spells 2.08 ≤2  75% kinds 1.76 | score  12.3 sd  6.9 | pts P42 T22 E10 C26 | 16+ 0.0% casts 2.1 rebuilt 0.57
6-v20+noecho                       N 2000 before  2.9 last  2.4 dry 2.5 total  5.4 | 26/20/18/16/13/7  gap  18±1 | cards 13.7 used  9.4 spells 2.33 ≤2  61% kinds 1.91 | score  13.5 sd  6.8 | pts P46 T24 E12 C19 | 16+ 0.0% casts 2.5 rebuilt 0.74
```
## Strongest players, 4p, 200 games
```
4-hand5+nowild+whole+e15+x5+w4     N  200 before  6.7 last  6.3 dry 3.1 total  9.8 | 32/24/24/20       gap  12±5 | cards 19.4 used 14.5 spells 3.07 ≤2  29% kinds 2.25 | score  32.5 sd 11.9 | pts P49 T30 E15 C7 | 16+ 0.0% casts 5.2 rebuilt 1.04
4-hand5+nowild+whole+e10           N  200 before  6.2 last  5.8 dry 2.8 total  8.9 | 29/30/20/20       gap   9±5 | cards 17.6 used 12.8 spells 2.93 ≤2  31% kinds 2.16 | score  24.4 sd  9.1 | pts P45 T28 E17 C10 | 16+ 0.0% casts 4.4 rebuilt 0.79
4-hand5+nowild+whole               N  200 before  5.0 last  4.7 dry 2.6 total  7.6 | 27/25/29/20       gap   7±5 | cards 15.1 used 10.7 spells 2.48 ≤2  51% kinds 1.97 | score  20.3 sd  9.0 | pts P56 T21 E9 C14 | 16+ 0.0% casts 3.4 rebuilt 0.66
4-hand5+nowild+whole+v18           N  200 before  6.1 last  5.8 dry 2.5 total  8.6 | 30/30/22/18       gap  11±5 | cards 18.1 used 13.2 spells 2.60 ≤2  47% kinds 2.03 | score  27.0 sd 11.5 | pts P37 T18 E6 C39 | 16+ 0.6% casts 4.6 rebuilt 0.58
4-v18                              N  200 before  5.0 last  4.7 dry 2.8 total  7.8 | 38/28/18/16       gap  22±5 | cards 18.5 used 13.6 spells 2.75 ≤2  40% kinds 2.08 | score  26.8 sd 10.5 | pts P39 T16 E7 C38 | 16+ 0.4% casts 3.8 rebuilt 0.67
4-e15+x5+w4                        N  200 before  5.5 last  5.1 dry 3.4 total  9.0 | 38/24/20/18       gap  19±5 | cards 19.8 used 14.8 spells 3.14 ≤2  26% kinds 2.31 | score  32.6 sd 11.8 | pts P50 T30 E14 C6 | 16+ 0.0% casts 4.5 rebuilt 1.19
```

## Values to 20 at every count, Echo at 5-6, test rules (Sam's question, 2027-01-01; quick players)
```
2-nowild+whole+v20                 N  300 before 11.1 last 10.9 dry 4.5 total 15.6 | 58/42             gap  15±6 | cards 40.7 used 36.0 spells 3.77 ≤2   4% kinds 1.75 | score 150.7 sd 41.6 | pts P9 T2 E0 C89 | 16+ 4.7% casts 12.3 rebuilt 1.59
2-v20                              N  300 before 11.1 last 10.9 dry 4.8 total 15.9 | 62/38             gap  24±6 | cards 41.0 used 36.4 spells 3.74 ≤2   3% kinds 1.70 | score 154.1 sd 41.8 | pts P8 T2 E0 C90 | 16+ 4.3% casts 12.2 rebuilt 1.62
3-hand5+nowild+whole+v20           N  600 before  8.9 last  8.6 dry 3.1 total 12.0 | 42/33/25          gap  17±3 | cards 27.0 used 21.6 spells 3.43 ≤2  16% kinds 2.21 | score  58.1 sd 23.5 | pts P21 T9 E2 C68 | 16+ 1.1% casts 8.0 rebuilt 0.97
4-hand5+nowild+whole+v20           N 1200 before  6.8 last  6.4 dry 2.4 total  9.2 | 32/29/22/17       gap  14±2 | cards 20.1 used 15.0 spells 2.89 ≤2  35% kinds 2.10 | score  30.5 sd 15.2 | pts P29 T13 E4 C54 | 16+ 0.0% casts 5.5 rebuilt 0.68
5-hand5+nowild+whole+v20+e15       N 1000 before  5.9 last  5.4 dry 3.1 total  9.0 | 27/23/21/16/13    gap  14±2 | cards 19.4 used 14.6 spells 3.20 ≤2  23% kinds 2.34 | score  28.3 sd 12.9 | pts P45 T21 E11 C23 | 16+ 0.3% casts 6.4 rebuilt 1.14
5-hand5+nowild+whole+v20+e20       N 1000 before  6.2 last  5.8 dry 3.1 total  9.3 | 28/22/18/18/14    gap  13±2 | cards 20.4 used 15.5 spells 3.37 ≤2  19% kinds 2.40 | score  30.3 sd 13.4 | pts P41 T21 E12 C25 | 16+ 0.3% casts 7.0 rebuilt 1.18
6-hand5+nowild+whole+v20+e15       N 1000 before  5.0 last  4.6 dry 2.7 total  7.7 | 22/19/18/16/14/10 gap  12±2 | cards 16.1 used 11.4 spells 2.68 ≤2  42% kinds 2.10 | score  20.2 sd 10.0 | pts P47 T22 E14 C18 | 16+ 0.0% casts 4.7 rebuilt 0.84
6-hand5+nowild+whole+v20+e20       N 1000 before  5.3 last  4.9 dry 2.7 total  7.9 | 24/19/14/15/14/14 gap  10±2 | cards 16.9 used 12.2 spells 2.84 ≤2  35% kinds 2.18 | score  21.3 sd 10.2 | pts P45 T23 E14 C18 | 16+ 0.1% casts 5.2 rebuilt 0.90
```

## Echo at three players, test rules (bands 2 / 3-4 / 5-6)
```
3-hand5+nowild+whole+e10           N 1000 before  8.2 last  7.9 dry 4.1 total 12.3 | 38/31/30          gap   8±3 | cards 23.7 used 18.6 spells 3.75 ≤2  16% kinds 2.48 | score  43.3 sd 16.8 | pts P50 T28 E11 C11 | 16+ 0.0% casts 6.9 rebuilt 1.69
3-hand5+nowild+whole+e15+x5+w4     N 1000 before  8.7 last  8.3 dry 4.5 total 13.1 | 42/31/27          gap  15±3 | cards 26.0 used 20.8 spells 3.91 ≤2  14% kinds 2.55 | score  55.9 sd 21.1 | pts P54 T26 E10 C9 | 16+ 0.0% casts 8.0 rebuilt 1.96
3-hand5+nowild+whole               N 1000 before  6.8 last  6.4 dry 3.3 total 10.1 | 41/34/25          gap  15±3 | cards 20.3 used 15.5 spells 3.15 ≤2  26% kinds 2.24 | score  35.7 sd 14.9 | pts P57 T18 E6 C18 | 16+ 0.0% casts 5.5 rebuilt 1.20
```

## 1-20 with Echo at 5-6, one starting counter, test rules
```
5-hand5+nowild+whole+v20+e20+start1 N 1000 before  7.2 last  6.8 dry 2.5 total  9.7 | 20/22/21/18/19    gap   1±2 | cards 20.4 used 14.8 spells 3.09 ≤2  28% kinds 2.28 | score  29.2 sd 14.3 | pts P34 T21 E11 C34 | 16+ 0.3% casts 5.9 rebuilt 0.87
6-hand5+nowild+whole+v20+e20+start1 N 1000 before  6.0 last  5.6 dry 2.1 total  8.1 | 20/18/17/16/15/13 gap   6±2 | cards 16.9 used 11.5 spells 2.58 ≤2  47% kinds 2.05 | score  19.6 sd 10.2 | pts P37 T23 E14 C27 | 16+ 0.1% casts 4.4 rebuilt 0.63
```

## One deck for every count, test rules (for comparing setups; 5-6p with start1 are above)
```
2-nowild+whole+e15+x5+w4           N  300 before 10.1 last  9.9 dry 6.9 total 17.0 | 54/46             gap   9±6 | cards 39.2 used 34.1 spells 5.09 ≤2   1% kinds 2.75 | score 124.3 sd 36.4 | pts P67 T16 E5 C13 | 16+ 0.0% casts 13.1 rebuilt 3.42
2-nowild+whole+v20+e20+x5+w4       N  200 before 12.7 last 12.4 dry 6.4 total 19.0 | 54/46             gap   7±7 | cards 51.8 used 46.7 spells 4.97 ≤2   0% kinds 2.18 | score 205.0 sd 78.1 | pts P9 T4 E1 C86 | 16+ 6.5% casts 19.0 rebuilt 2.88
3-hand5+nowild+whole+v20+e20+x5+w4 N  400 before 10.9 last 10.6 dry 4.3 total 15.2 | 42/33/25          gap  17±4 | cards 34.4 used 28.5 spells 4.52 ≤2   5% kinds 2.67 | score  83.2 sd 34.0 | pts P21 T14 E5 C60 | 16+ 3.5% casts 11.8 rebuilt 1.89
4-hand5+nowild+whole+v20+e20+x5+w4 N  800 before  8.8 last  8.4 dry 3.2 total 12.0 | 34/26/20/19       gap  15±3 | cards 25.6 used 19.8 spells 3.76 ≤2  14% kinds 2.53 | score  45.9 sd 20.5 | pts P30 T19 E9 C42 | 16+ 1.7% casts 8.0 rebuilt 1.24
```

## Echo without its 2 extra Wilds at 3-4, test rules
```
3-hand5+nowild+whole+e15+x5        N 1000 before  8.7 last  8.4 dry 4.2 total 12.9 | 39/33/28          gap  12±3 | cards 25.4 used 20.2 spells 4.08 ≤2  11% kinds 2.61 | score  47.0 sd 18.0 | pts P46 T28 E14 C12 | 16+ 0.0% casts 7.8 rebuilt 1.81
4-hand5+nowild+whole+e15+x5        N 1500 before  6.7 last  6.4 dry 3.0 total  9.8 | 29/26/25/20       gap   8±2 | cards 18.9 used 14.0 spells 3.17 ≤2  25% kinds 2.28 | score  26.8 sd 11.7 | pts P46 T27 E17 C10 | 16+ 0.0% casts 5.1 rebuilt 1.08
```

## The playtest plan's full package, with the Transfiguration trade (swap)
```
2-nowild+whole+swap                N  200 before  7.8 last  7.6 dry 7.6 total 15.4 | 53/47             gap   6±7 | cards 30.7 used 26.1 spells 4.08 ≤2   6% kinds 2.26 | score  92.1 sd 26.9 | pts P68 T9 E2 C21 | 16+ 0.0% casts 6.7 rebuilt 2.84
3-hand5+nowild+whole+e15+x5+swap   N  300 before  7.9 last  7.5 dry 5.7 total 13.6 | 44/26/30          gap  14±5 | cards 25.3 used 20.5 spells 4.12 ≤2   8% kinds 2.55 | score  51.1 sd 17.0 | pts P55 T24 E12 C9 | 16+ 0.0% casts 6.4 rebuilt 2.24
4-hand5+nowild+whole+e15+x5+swap   N  600 before  6.1 last  5.8 dry 3.9 total 10.1 | 34/26/21/19       gap  15±3 | cards 18.9 used 14.2 spells 3.21 ≤2  22% kinds 2.27 | score  29.3 sd 11.9 | pts P54 T24 E16 C6 | 16+ 0.0% casts 4.3 rebuilt 1.42
```
