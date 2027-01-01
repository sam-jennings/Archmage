// Compares each of one player's choices in a real game with the alternatives, by playing every one out from the same random deals of the unseen cards.
// judge N1 N2 N3 SECONDS N4 < decisions.txt (from dump.mjs). SECONDS is the most time step 3 may take (step 4 gets three times that) for one choice, so that long games still finish. Three steps for each choice:
//   1. N1 games per option, everyone playing on as the quick player, to find the best four.
//   2. Fresh games for those and the choice made, up to N2, stopping as soon as it is clear whether the choice was costly.
//   3. If step 2 says costly, or the Strong player would usually choose something else: up to N3 fresh games in which the judged player
//      plays on as the Strong player. That verdict is the one to report, because the quick player wastes cards a good player would use.
//   4. If the Strong player would usually choose something else and step 3 leans towards the choice made: up to N4 games it hasn't seen before, to find out
//      whether the simulated player has a blind spot there. Only these fresh games count, because step 3 picked the candidate.
// Lines that start with @ hold the same results for review.mjs.
#define NOMAIN
#include <chrono>
#include <iostream>
#include "sim.cpp"
static u64 tie(const Opt& o) { return o.b.hash() + o.h.hash() * 3; }
static const int* in; static int get() { return *in++; }
enum { BINDP = 9 };
static string cn(int x) { return x == WILD ? "Wild" : string(1, "RVFAE"[x / 15]) + std::to_string(x % 15 + 1); }
static string hs(const u16* m, int w) { string s; for (int i = 0; i < NE * 15; i++) if (m[i / 15] >> i % 15 & 1) s += (s.empty() ? "" : " ") + cn(i); while (w--) s += " Wild"; return s; }
static string bs(const Book& b) { string s; for (int i = 0; i < b.n; i++) s += (i ? " + " : "") + string(1, "CTPE"[b.s[i].k]) + std::to_string(b.s[i].n) + "(" + hs(b.s[i].m, b.s[i].w) + ")"; return s.empty() ? "nothing" : s; }
static Sp spell() { Sp x; memset(&x, 0, sizeof x); x.k = get(); x.key = get(); x.n = get(); for (int j = x.n; j--;) { int y = get(); if (y == WILD) x.w++; else x.m[y / 15] |= 1 << y % 15; } return x; }
static Hand hand() { Hand h{}; for (int k = get(); k--;) h.add(get()); return h; }
static int me, phase;
static Game read(const vector<int>& v) { in = v.data(); get(); get(); get(); Game g; int n = g.n = get(); phase = get(); me = g.pos = g.cur = get(); g.round = get(); g.order(g.round, g.ord); g.drought = get(); int counters = get(); g.casts = get(); g.used = get(); g.kd = get(); g.kt = get(); g.phase = phase == BINDP ? COLLECT : phase; g.ns = get(); g.nrr = get(); Hand seen{}; int hid[6];
    for (int k = g.na = get(), i = 0; i < k; i++) seen.add(g.arr[i] = get()); for (int k = g.nr = get(), i = 0; i < k; i++) seen.add(g.res[i] = get());
    for (int i = 0; i < n; i++) { Seat& s = g.p[i]; s.h = hand(); s.seen = i == me ? Hand{} : s.h; seen = plus(seen, s.h.size() ? [&] { Sp t; memset(&t, 0, sizeof t); for (int e = 0; e < 5; e++) t.m[e] = s.h.m[e]; t.w = s.h.w; return t; }() : Sp{}); hid[i] = get(); for (int k = get(); k--;) { Sp x = spell(); seen = plus(seen, x); s.b.push(x); } s.turns = g.round + 1; s.counters = grant(s.b); }
    g.p[me].counters = counters; u8 pool[80]; int np = 0; for (int x = 0; x < NE * 15; x++) if (!seen.has(x)) pool[np++] = x; for (int i = seen.w; i < NWILD; i++) pool[np++] = WILD;
    int need = g.ns + g.nrr; for (int i = 0; i < n; i++) need += hid[i]; if (need != np) { printf("cards don't add up: %d unseen, %d places\n", np, need); exit(1); }
    for (int i = 0; i < n; i++) while (hid[i]--) g.p[i].h.add(pool[--np]); for (int i = 0; i < g.ns; i++) g.src[i] = pool[--np]; for (int i = 0; i < g.nrr; i++) g.rr[i] = pool[--np]; return g; }
static Cfg OWN;   // how the player being judged is assumed to play on (ME=keep=1 for the cautious player)
struct R1 { double s, w; };
static Cfg STRONG;
static R1 once(const Game& d, const Opt& o, bool strong) { Game x = d; if (phase == BINDP) { x.p[me].h.del(o.c[0]); x.res[x.nr++] = o.c[0]; for (int j = 0; j < x.n; j++) if (j != me) { Hand& h = x.p[j].h; int b = 0; double bv = 1e9; for (int y = 0; y <= WILD; y++) if (h.has(y)) { Hand z = h; z.del(y); double v = oldValue(z, y); if (v < bv) bv = v, b = y; } h.del(b); x.res[x.nr++] = b; } x.pos = 0; x.cur = x.ord[0]; begin(x); } else apply(x, o);
    while (!x.over) apply(x, strong && x.cur == me && !x.drought ? look(x, STRONG, me) : policy(x, x.cur != me ? FAST : strong ? STRONG : OWN, x.cur)); int top = 0, ties = 0, m = score(x.p[me].b); for (int i = 0; i < x.n; i++) top = std::max(top, score(x.p[i].b)); for (int i = 0; i < x.n; i++) ties += score(x.p[i].b) == top; return {double(m), m == top ? 1.0 / ties : 0}; }
// The rules this game was played with, from the first number of dump.mjs's line (the same numbers as computer.js's TOLD and player.cpp). The five-card deal and the Array without a wild only change the deal, which the line already holds.
static string rulesOf(int t) { return string(t & 1 ? "whole" : "now") + (t & (2 | 16) ? t & 32 ? "+echo+w2" : "+echo" : "") + (t & 4 ? "+swap" : "") + (t & 8 ? "+start1" : ""); }
static const int THREADS = std::max(1u, std::thread::hardware_concurrency());
using Clock = std::chrono::steady_clock; static Clock::time_point in_seconds(double x) { return Clock::now() + std::chrono::milliseconds(long(x * 1000)); }
// Plays games number `from` to `to` for every option and adds them to r. The games depend only on the seed and their number, so every option meets the same deals. When `end` passes, it finishes the games it is playing and stops. Returns how many games r now holds.
static int play(const Game& g, const vector<Opt>& v, int from, int to, u64 seed, bool strong, Clock::time_point end, vector<vector<R1>>& r) { r.resize(v.size()); for (auto& x : r) x.resize(to); std::atomic<int> nx{from}, cut{to}; vector<std::thread> th;
    for (int j = 0; j < THREADS; j++) th.emplace_back([&] { for (int t; (t = nx++) < to;) { if (t >= from + 2 * THREADS && Clock::now() > end) { int low = cut; while (t < low && !cut.compare_exchange_weak(low, t)); break; } Rng q{mix(seed * 1000003 + t)}; Game d = g; redeal(d, me, 1, q); for (size_t i = 0; i < v.size(); i++) r[i][t] = once(d, v[i], strong); } }); for (auto& t : th) t.join(); for (auto& x : r) x.resize(cut); return cut; }
// An option against the choice made: points and percentage points of win chance, each with its error.
struct Diff { double s, w, ds, es, dw, ew; };
static Diff diff(const vector<R1>& a, const vector<R1>& b) { double s = 0, w = 0, ds = 0, dw = 0, qs = 0, qw = 0; int n = a.size(); for (int t = 0; t < n; t++) { s += a[t].s; w += a[t].w; double x = a[t].s - b[t].s, y = a[t].w - b[t].w; ds += x; dw += y; qs += x * x; qw += y * y; } ds /= n; dw /= n;
    return {s / n, 100 * w / n, ds, sqrt(std::max(0., qs / n - ds * ds) / n), 100 * dw, 100 * sqrt(std::max(0., qw / n - dw * dw) / n)}; }
static const double POINTS = 1, CHANCE = 3;   // what makes a choice costly: a better option by this many points, or percentage points of win chance, and by more than twice the error
static bool costly(const Diff& d) { return (d.ds >= POINTS && d.ds > 2 * d.es) || (d.dw >= CHANCE && d.dw > 2 * d.ew); }
// Clear enough to stop: costly by 3 errors, or below both limits by k errors.
static bool settled(const Diff& d, double k) { return (d.ds >= POINTS && d.ds > 3 * d.es) || (d.dw >= CHANCE && d.dw > 3 * d.ew) || (d.ds + k * d.es < POINTS && d.dw + k * d.ew < CHANCE); }
static const int ENOUGH = 100;   // fewer games than this with the Strong player say nothing
// Plays in batches until every option is settled, or `most` games or the time is up. Returns nothing if the Strong player is too slow to reach ENOUGH games, as in the early rounds of long games.
static vector<Diff> compare(const Game& g, const vector<Opt>& v, int mine, int batch, int most, double k, u64 seed, bool strong, double seconds, int& played) { const auto end = in_seconds(seconds); vector<vector<R1>> r; vector<Diff> d; played = 0; static int slow = 1000;   // the Source when a game was last too slow: try again once a fifth of it is gone
    if (strong) { if (slow < 1000 && g.ns > slow * 0.8) return d; const auto start = Clock::now(); played = play(g, v, 0, std::min(most, 2 * THREADS), seed, strong, end, r); if (std::chrono::duration<double>(Clock::now() - start).count() / played * std::min(most, ENOUGH) > seconds) { slow = g.ns; return d; } }   // too slow to reach an answer
    while (played < most) { int to = std::min(most, played + batch); played = play(g, v, played, to, seed, strong, end, r); d.clear(); bool ok = true; for (auto& x : r) d.push_back(diff(x, r[mine])), ok &= settled(d.back(), k); if (played < to || Clock::now() > end || (ok && played >= 2 * batch)) break; } return d; }
static string name(const Opt& o) { if (phase == LEARN) return bs(o.b) + " | hand " + hs(o.h.m, o.h.w); if (phase == CAST) return o.c[0] < 0 ? "don't cast" : "cast spell " + std::to_string(o.c[0] + 1); if (phase == DISCARD) return "discard " + cn(o.c[0]) + (o.c[1] >= 0 ? " " + cn(o.c[1]) : ""); if (phase == BINDP) return "bind " + cn(o.c[0]); return o.c[0] < 0 ? "draw from the Source" : "take " + cn(o.c[0]); }
static void row(const Diff& d, bool you, const string& what) { printf("%s %5.1f pts %5.1f%% win | vs yours %+.1f (%.1f) pts, %+.1f (%.1f) win | %s\n", you ? "YOU" : "   ", d.s, d.w, d.ds, d.es, d.dw, d.ew, what.c_str()); }
static void data(const char* step, const Diff& d, bool you, const string& what) { printf("@%s|%d|%.2f|%.2f|%.2f|%.2f|%.2f|%.2f|%d|%s\n", step, you, d.s, d.w, d.ds, d.es, d.dw, d.ew, costly(d), what.c_str()); }
static int find(const vector<Opt>& v, const Opt& o) { for (size_t i = 0; i < v.size(); i++) if (phase == LEARN ? tie(v[i]) == tie(o) : v[i].c[0] == o.c[0] && v[i].c[1] == o.c[1]) return i; return -1; }
int main(int argc, char** a) { int N1 = atoi(a[1]), N2 = atoi(a[2]), N3 = argc > 3 ? atoi(a[3]) : 0; const double LIMIT = argc > 4 ? atof(a[4]) : 45; const int N4 = argc > 5 ? atoi(a[5]) : 0; string line; bool ready = false;
    while (getline(std::cin, line)) { vector<string> f; { std::stringstream ss(line); string x; while (getline(ss, x, '|')) f.push_back(x); } auto nums = [](const string& s) { vector<int> v; std::stringstream q(s); int x; while (q >> x) v.push_back(x); return v; }; vector<int> v = nums(f[2]), c = nums(f[3]);
        if (!ready) { const string quick = "blind=3/depth=3/width=4/big=0/w=3"; setPlayers(v[3]); tables(); setRules(rulesOf(v[0] / 10)); FAST = parseCfg(quick); LIGHT = FAST; TEMP = v[3] == 2 ? 16 : v[3] == 3 ? 8 : 6; OWN = parseCfg(quick + (getenv("ME") ? string("/") + getenv("ME") : "")); STRONG = parseCfg(string("eng/la=4/obj=1/know=1") + (getenv("ME") ? string("/") + getenv("ME") : "")); ready = true; }
        Game g = read(v); Cfg cfg = parseCfg("eng/la=4/obj=1/know=1"); cfg.top = 14; vector<Opt> os; if (phase == BINDP) { for (int x = 0; x <= WILD; x++) if (g.p[me].h.has(x)) { Opt o; o.c[0] = x; os.push_back(o); } } else os = choices(g, cfg, me);
        Opt mine; if (phase == LEARN) { in = c.data(); for (int k = get(); k--;) mine.b.push(spell()); mine.h = hand(); } else for (size_t i = 0; i < c.size(); i++) mine.c[i] = c[i];
        // The order of two discarded cards doesn't matter.
        if (phase == DISCARD && mine.c[1] >= 0) { Opt other = mine; std::swap(other.c[0], other.c[1]); if (find(os, mine) < 0 && find(os, other) >= 0) mine = other; }
        int k = find(os, mine); if (k < 0) { k = os.size(); os.push_back(mine); }
        printf("\n## %s, %s   (score now %d)\n   hand %s; spells %s; array", f[0].c_str(), f[1].c_str(), score(g.p[me].b), hs(g.p[me].h.m, g.p[me].h.w).c_str(), bs(g.p[me].b).c_str()); for (int i = 0; i < g.na; i++) printf(" %s", cn(g.arr[i]).c_str()); printf("; source %d\n", g.ns);
        printf("@choice|%s|%s|%d|%s|%s\n", f[0].c_str(), f[1].c_str(), score(g.p[me].b), hs(g.p[me].h.m, g.p[me].h.w).c_str(), bs(g.p[me].b).c_str());
        // 1 and 2: the quick player
        vector<vector<R1>> r; play(g, os, 0, N1, 1, false, in_seconds(3), r); vector<std::pair<double, int>> q; for (size_t i = 0; i < os.size(); i++) { double w = 0; for (auto& x : r[i]) w += x.w + x.s * 0.01; q.push_back({-w, i}); } std::sort(q.begin(), q.end());
        vector<Opt> fin; for (size_t i = 0; i < q.size() && i < 4; i++) fin.push_back(os[q[i].second]); int ki = find(fin, os[k]); if (ki < 0) { ki = fin.size(); fin.push_back(os[k]); }
        int played; vector<Diff> d = compare(g, fin, ki, std::max(1, N2 / 8), N2, 3, 2, false, 5, played); bool flagged = false; int best = ki; double most = 0; for (size_t i = 0; i < fin.size(); i++) { row(d[i], int(i) == ki, name(fin[i])); data("quick", d[i], int(i) == ki, name(fin[i])); if (costly(d[i])) { flagged = true; double x = d[i].ds / POINTS + d[i].dw / CHANCE; if (x > most) most = x, best = i; } }
        // 3: the Strong player
        Opt usual = mine; int votes = 0; if (phase != BINDP && os.size() > 1) { std::map<string, std::pair<int, Opt>> m; const int L = 12; vector<Opt> got(L); std::atomic<int> nx{0}; vector<std::thread> th; for (int j = 0; j < THREADS; j++) th.emplace_back([&] { for (int t; (t = nx++) < L;) { Game x = g; x.pol.s = mix(t + 99); x.p[me].seen = Hand{}; got[t] = look(x, STRONG, me); } }); for (auto& t : th) t.join();
            for (auto& o : got) { auto& e = m[name(o)]; e.first++; e.second = o; } for (auto& [what, e] : m) { printf("    computer picks %2d/%d: %s\n", e.first, L, what.c_str()); if (e.first > votes) votes = e.first, usual = e.second; } printf("@usual|%d|%d|%s\n", votes, L, name(usual).c_str()); const auto own = m.find(name(mine)); if (own != m.end() && own->second.first * 3 > L) usual = mine; }   // it makes this choice itself often enough
        if (phase == BINDP) { double low = 1e9; for (auto& o : os) { Hand h = g.p[me].h; h.del(o.c[0]); double x = oldValue(h, o.c[0]); if (x < low) low = x, usual = o; } votes = 1; printf("    computer binds %s\n@usual|1|1|%s\n", cn(usual.c[0]).c_str(), name(usual).c_str()); }
        vector<Opt> chk{mine}; if (flagged && best != ki) chk.push_back(fin[best]); if (find(chk, usual) < 0) chk.push_back(usual);
        if (N3 && chk.size() > 1 ) { vector<Diff> e = compare(g, chk, 0, std::max(1, N3 / 8), N3, 1.5, 3, true, LIMIT, played); if (e.empty()) printf("  the game is too long from here to check with a Strong player\n@unchecked|%d\n", flagged); else { printf("  checked with a Strong player in this seat, %d games:\n", played); for (size_t i = 0; i < chk.size(); i++) { row(e[i], !i, name(chk[i])); data("strong", e[i], !i, name(chk[i])); }
                const int u = find(chk, usual); const Diff& x = e[u]; const bool leans = (x.ds <= -0.5 && -x.ds > x.es && x.dw < 2) || (x.dw <= -2 && -x.dw > x.ew && x.ds < 0.5);
                if (N4 && u > 0 && leans) { Cfg own = STRONG; Game y = g; const bool thought = phase == BINDP || find(choices(y, own, me), mine) >= 0; const int qu = find(fin, usual); const bool quick = qu < 0 || d[qu].ds / POINTS + d[qu].dw / CHANCE < 0;
                    vector<Diff> z = compare(g, {usual, mine}, 0, std::max(1, N4 / 8), N4, 1.5, 4, true, 3 * LIMIT, played); if (!z.empty()) { printf("  possible blind spot, %d fresh games, yours against the computer's choice: %+.1f (%.1f) pts, %+.1f (%.1f) win%s\n", played, z[1].ds, z[1].es, z[1].dw, z[1].ew, costly(z[1]) ? " HOLDS UP" : ""); printf("@blind|%d|%d\n", thought, quick); data("fresh", z[1], true, name(usual)); } } } }
        fflush(stdout); } }
