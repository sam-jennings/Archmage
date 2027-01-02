// Session 9, round 4, Player 3's learning action, rebuilt from the log. Unknown: other hands, 3 Array cards, the Source, the bound cards.
#define NOMAIN
#include "sim.cpp"
int cd(char e, int r) { return e == 'W' ? WILD : string("RVFA").find(e) * 15 + r - 1; }
Sp sp(const char* kind, int lo, int n, std::initializer_list<int> cs, int w) { u16 m[5] = {}; for (int c : cs) m[c / 15] |= 1 << c % 15; if (*kind == 'E') { int es = 0; for (int e = 0; e < 5; e++) es |= (m[e] != 0) << e; return enchOf(lo - 1, es, w); } if (*kind == 'C') { int e = 0; while (!m[e]) e++; return conjOf(e, m[e], w); } return seqOf(lo - 1, lo + n - 2, m); }
int main(int, char** a) { setPlayers(3); tables(); setRules("now"); FAST = parseCfg("blind=3/depth=3/width=4/big=0/w=3"); int N = atoi(a[1]); Cfg me = parseCfg("eng");
    struct O { const char* name; Book b; Hand h; }; vector<O> os; Sp t4 = sp("T", 8, 4, {cd('A', 8), cd('A', 9), cd('R', 10), cd('F', 11)}, 0), p6 = sp("P", 1, 6, {cd('F', 1), cd('F', 2), cd('F', 4), cd('F', 5), cd('F', 6)}, 1);
    Hand h{}; for (int c : {cd('A', 1), cd('V', 1), cd('F', 8), cd('R', 7)}) h.add(c);
    auto opt = [&](const char* n, std::initializer_list<Sp> b, std::initializer_list<int> add, std::initializer_list<int> del) { O o; o.name = n; for (auto& s : b) o.b.push(s); o.h = h; for (int c : add) o.h.add(c); for (int c : del) o.h.del(c); os.push_back(o); };
    opt("as played: take back Flux 1 and the Wild (leaves a Conjuration)", {t4, sp("C", 0, 0, {cd('F', 2), cd('F', 4), cd('F', 5), cd('F', 6)}, 0)}, {cd('F', 1), WILD}, {});
    opt("take back Flux 1 only (leaves a 5-card Perfect Transmutation)", {t4, sp("P", 2, 5, {cd('F', 2), cd('F', 4), cd('F', 5), cd('F', 6)}, 1)}, {cd('F', 1)}, {});
    opt("add Radiance 7 to the Transfiguration", {p6, sp("T", 7, 5, {cd('R', 7), cd('A', 8), cd('A', 9), cd('R', 10), cd('F', 11)}, 0)}, {}, {cd('R', 7)});
    opt("do nothing", {p6, t4}, {}, {});
    vector<vector<double>> v(os.size()), win(os.size()); Rng r{4242};
    for (int t = 0; t < N; t++) { Game g; g.n = 3; for (int i = 0; i < 3; i++) g.p[i].h = g.p[i].seen = Hand{}; Hand used{}; g.rng.s = g.pol.s = 1;
        auto& A = g.p[1]; auto& B = g.p[2]; auto& D = g.p[0];     // turn order: Player 2 (D), Player 3 (A), Player 1 (B)
        D.b.push(sp("E", 3, 3, {cd('R', 3), cd('V', 3), cd('F', 3)}, 0)); D.b.push(sp("E", 13, 3, {cd('V', 13), cd('F', 13), cd('A', 13)}, 0)); D.h.add(WILD); D.seen.add(WILD);
        B.b.push(sp("P", 11, 4, {cd('R', 11), cd('R', 12), cd('R', 13), cd('R', 14)}, 0)); B.b.push(sp("P", 5, 3, {cd('A', 5), cd('A', 6), cd('A', 7)}, 0)); B.h.add(cd('R', 15)); B.seen.add(cd('R', 15));
        A.h = h; A.b.push(p6); A.b.push(t4); for (int c : {cd('R', 5), cd('V', 11), cd('V', 6), cd('F', 14)}) g.res[g.nr++] = c; g.arr[g.na++] = cd('R', 1); g.arr[g.na++] = cd('F', 10);
        for (int i = 0; i < 3; i++) used = plus(used, Sp{}), used = [&] { Hand o = g.p[i].owned(); for (int e = 0; e < 5; e++) used.m[e] |= o.m[e]; return used; }(); for (int i = 0; i < g.nr; i++) used.add(g.res[i]); for (int i = 0; i < g.na; i++) used.add(g.arr[i]);
        u8 pool[80]; int n = 0; for (int x = 0; x < 60; x++) if (!used.has(x)) pool[n++] = x; r.shuffle(pool, n); for (int i = 0; i < 3; i++) { D.h.add(pool[--n]); g.res[g.nr++] = pool[--n]; g.arr[g.na++] = pool[--n]; } for (int i = 0; i < 2; i++) B.h.add(pool[--n]); memcpy(g.src, pool, n); g.ns = n;
        if (!t) printf("Source %d cards (log says 16)\n", n);
        g.round = 3; g.pos = 1; g.order(0, g.ord); g.cur = 1; g.phase = LEARN; for (auto& s : g.p) s.turns = 4; A.counters = 1; g.rng.s = r.next(); g.pol.s = r.next();
        for (size_t i = 0; i < os.size(); i++) { Game x = g; Opt o; o.b = os[i].b; o.h = os[i].h; apply(x, o); while (!x.over) apply(x, policy(x, FAST, x.cur)); int s[3]; for (int j = 0; j < 3; j++) s[j] = score(x.p[j].b); v[i].push_back(s[1]); int top = std::max({s[0], s[1], s[2]}); win[i].push_back(s[1] == top); } }
    for (size_t i = 0; i < os.size(); i++) { double m = 0, w = 0, d = 0, q = 0; for (int t = 0; t < N; t++) { m += v[i][t]; w += win[i][t]; double x = v[i][t] - v[0][t]; d += x; q += x * x; } m /= N; w /= N; d /= N; printf("%-66s score %.1f (%+.1f, s.e. %.1f), wins %.0f%%\n", os[i].name, m, d, sqrt((q / N - d * d) / N), 100 * w); } }
