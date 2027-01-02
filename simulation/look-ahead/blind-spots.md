# Where Sam's move beat the simulated player's own

`review.mjs` lists these under "Blind spots of the simulator". A move counts only if it still is better in games that weren't used to find it: by at least 1 point or 3 percentage points of win chance, and by more than twice the error. In these games a Strong player finishes for Sam, so they say where the simulated player chooses badly, not that Sam plays better overall.

Add one row for each that held up. Same kind of choice, same wording in "Kind". When a kind has shown up in three separate games, suggest to Sam that it is worth fixing in the simulator. A fix has to win more simulated games before it is kept.

| Session | Players, place | Round | Kind | Sam's move | The simulator's usual move | Better by | Why it missed it |
|---|---|---|---|---|---|---|---|
| 10 | 4p, 1st | 1 | card taken | took Aether 8 | take Aether 10 | 2.1 points, no more wins | too few games to see it. It plays to win, so not clearly a mistake |
| 11 | 4p, 4th | Bind | card bound | bound Radiance 1 | bind Flux 9 | 0.8 points, 4% win | binds by a rule of thumb, without playing anything out |
| 11 | 4p, 4th | last | last turn | Void 1 with Flux 2 and 3, which left Void 2, 5, 6, 15 for a Conjuration | Void 1 and 2 with Flux 3 | 1 point | never considered it: for a mixed run it picks one card per rank, without looking at what is left over |
| 16 (test rules) | 4p, 4th | Bind | card bound | bound Aether 11 | bind Radiance 8 | 3.5 points, 12% win | binds by a rule of thumb, without playing anything out |
| 19 (test rules, Echo) | 4p, 4th | Bind | card bound | bound Aether 2 | bind Radiance 8 | 5.2 points, 17% win | binds by a rule of thumb, without playing anything out |

After session 16 (7 games): "card bound" is at 2 games (11, 16). Two more candidates, in sessions 14 and 16, faded with fresh games. Sessions 12, 13 and 15 had none.

After session 19 (10 games): "card bound" is at 3 games (11, 16, 19), so it is worth fixing in the simulator.
