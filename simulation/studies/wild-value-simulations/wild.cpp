// What a wild is worth. Same game, same deal, continued three ways from the start of one seat's turn:
// N: its new card is an ordinary one, W: that card is swapped with a wild still in the pile, F: free choice at Collect (no wild on top).
// Usage: wild PLAYERS GAMES SEED PLAYER
#define NOMAIN
#include "sim.cpp"
Game fin(Game g, const Cfg& c) { while (!g.over) apply(g, (g.drought ? c.dla : c.la) ? look(g, c, g.cur) : policy(g, c, g.cur)); check(g); return g; }
template <class A> int findW(A* a, int n) { for (int i = 0; i < n; i++) if (a[i] == WILD) return i; return -1; }
template <class A> int ordinary(A* a, int n, Rng& r) { int k = 0; for (int i = 0; i < n; i++) k += a[i] != WILD; if (!k) return -1; k = r.below(k); for (int i = 0; i < n; i++) if (a[i] != WILD && !k--) return i; return -1; }
int main(int c_, char** v) { int n = atoi(v[1]), N = atoi(v[2]); u64 seed = atoll(v[3]); setPlayers(n); NWILD--; bool few = c_ > 5; tables(); setRules("now"); Cfg c = parseCfg(v[4]);
    FAST = parseCfg("blind=3/depth=3/width=4/big=0/w=3"); LIGHT = FAST; LIGHT.depth = 2; LIGHT.width = 2; TEMP = n == 2 ? 16 : n == 3 ? 8 : 6;
    std::atomic<int> next{0}; std::mutex mu; vector<std::thread> th; vector<Cfg> cs(n, c);
    for (int j = 0; j < 4; j++) th.emplace_back([&] { for (int t; (t = next++) < N;) { string out; int me = t % n; Rng r{mix(seed * 999983 + t)};
        auto line = [&](const char* arm, int ph, int turn, int had, int aw, const Game& g) { int mine = score(g.p[me].b), hi = -1, ties = 0, k[4] = {}; for (int i = 0; i < n; i++) { int s = score(g.p[i].b); if (s > hi) hi = s, ties = 1; else if (s == hi) ties++; }
            const Book& b = g.p[me].b; for (int i = 0; i < b.n; i++) k[b.s[i].k] += b.s[i].w; char q[200]; snprintf(q, 200, "%d %d %s %d %d %d %d %d %.3f %d %d %d %d %d\n", t, me, arm, ph, turn, had, aw, mine, mine == hi ? 1.0 / ties : 0, k[0], k[1], k[2], k[3], g.p[me].h.w); out += q; };
        auto start = [&](Game g) { bind(g, cs); g.order(0, g.ord); g.cur = g.ord[0]; begin(g); return g; };
        Game g; deal(g, n, seed * 1000000 + t);
        // One wild is left out of the deck (NWILD is lowered), so the two games differ only in this one card.
        { Game a = g; Hand& h = a.p[me].h; int cards[8], k = 0; for (int x = 0; x < NE * 15; x++) if (h.has(x)) cards[k++] = x; if (k) { int x = cards[r.below(k)], had = h.w;
          line("N", 0, 0, had, 0, fin(start(a), c)); h.del(x); h.add(WILD); line("W", 0, 0, had, 0, fin(start(a), c)); } }
        g = start(g); int seen = -1;
        while (!g.over) { int id = g.p[me].turns * 100 + g.p[me].dry;
            if (g.cur == me && id != seen && (!few || (g.drought ? g.p[me].dry % 2 : g.p[me].turns % 2))) { seen = id; Game a = g; Hand& h = a.p[me].h; int had = a.p[me].owned().w, aw = findW(a.arr, a.na) >= 0;
                if (!g.drought) { u8& top = a.src[a.ns - 1]; int tn = a.p[me].turns; if (top == WILD) { int i = ordinary(a.src, a.ns - 1, r); if (i >= 0) std::swap(a.src[i], top); }
                    if (top != WILD) { if (!few) line("F", 1, tn, had, aw, fin(a, c)); Opt blind; Game x = a; apply(x, blind); line("N", 1, tn, had, aw, fin(x, c)); top = WILD; apply(a, blind); line("W", 1, tn, had, aw, fin(a, c)); } }
                else { int x = a.rr[a.nrr], L = a.later(me); had -= x == WILD; if (x == WILD) { int i = ordinary(a.rr, a.nrr, r); if (i >= 0) { x = a.rr[i]; a.rr[i] = WILD; h.del(WILD); h.add(x); } }
                    if (x != WILD) { line("N", 2, a.p[me].dry, had, L, fin(a, c)); h.del(x); h.add(WILD); line("W", 2, a.p[me].dry, had, L, fin(a, c)); } } }
            apply(g, (g.drought ? c.dla : c.la) ? look(g, c, g.cur) : policy(g, c, g.cur)); }
        check(g); line("B", 9, g.p[me].turns * 100 + g.p[me].dry, 0, 0, g);
        std::lock_guard<std::mutex> l(mu); fputs(out.c_str(), stdout); fflush(stdout); } }); for (auto& x : th) x.join(); }
