# What a wild is worth (2027-01-01, base game, rulebook v3.3)
Each game is continued twice from the same moment: N = the seat's new card is an ordinary one, W = that one card is a wild instead. Everything else in the deck is identical. F = the seat chooses freely at Collect (not getting this wild).
One of the usual wilds is left out of the deck so the no-wild player can't pick up the same wild later. An earlier version left it in; it understated late wilds.
Build: g++ -O3 -march=native -std=c++20 wild.cpp -o wild -pthread. Run: ./wild PLAYERS GAMES SEED PLAYER [few] > out; python3 an.py out
s2-s6 in results.txt: cautious player (eng/keep=1). L3all: strongest player (eng/la=4/obj=1/know=1), odd turns only.
"ends": which spell the seat's wilds are in at the end. "had1": the seat already owned a wild.
