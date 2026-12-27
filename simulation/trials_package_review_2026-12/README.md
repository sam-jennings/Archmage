# Trials package review, December 2026

Solvers behind `ascension-trials/design-history/ASCENSION_TRIALS_09_PACKAGE_REVIEW_2026-12-27.md`.
"C4+once" in the code is Undivided Power; "New-w8" is Undivided Duel.

    g++ -O3 -o two two_player.cpp && ./two 0 1 700 7 > r0.tsv && python3 summarise.py r0.tsv
    g++ -O3 -o wild two_player_wild_tuning.cpp && ./wild 0 1 400 4 > u0.tsv
    g++ -O3 -o many three_four_player.cpp && ./many 0 1 200 100 3   # or: 200 80 4

Arguments: part, number of parts (to split over cores), starting plans, rounds, players.
