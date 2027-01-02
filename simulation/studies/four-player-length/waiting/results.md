# Is waiting the best play? (2027-01-01, for session 14)

wait.cpp counts turns after a player's first and before the Drought. judge.cpp and seat.cpp here take the rules from RULES, for example `RULES=hand5+nowild+whole` for the table's test rules (sim.cpp is the four-player-length one). waitb/seatb add `bug=1`: a player that skips Learning with counters it cast with, as the table's computers did.
Run: ./wait 4 200 5 RULES PLAYER[,OTHERS] DECISIONS_PER_GAME. Strong player: eng/la=4/obj=1/know=1; act=1 never leaves a counter idle, wait=1 stops learning once it can cast.

4 players, Strong, 200 games each (error about 0.7): book unchanged 10.4% now, 16.2% test rules; of these, collect plus one small Conjuration only 6.0%, 11.3%.
Quick players, 1,500 games each: 8% now, 16% hand5, 8% nowild, 8% whole, 16% all three. So the deal causes it.
Sampled turns (200): acting clearly better 34% now, 39% test; even 62%, 55%; leaving it better 4%, 6%.
One player v three Strong, 300 games, even share 25%: wait=1 wins 14% test rules, 15% now (error 2); act=1 wins 19% test rules.
One Strong v three with the table fault, 200 games: 34.5% test rules, 27% now (error 3).
Session 14, Strong in Sam's seat, real deal: 19.1 points and 11% v Strong (300 games); 23.8 and 27% v faulty computers (200).
