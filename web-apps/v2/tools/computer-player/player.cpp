// The card table's computer player: one decision at a time, for the page to play as ordinary moves.
// The page describes what this seat can see as a list of numbers (see ../../table/computer.js, which
// writes it) and gets back a choice. Cards it can't see are dealt at random here, so it can't peek.
#define NOMAIN
#include "cards.hpp"
#include <atomic>
#include <map>
#include <sstream>
#define thread_local static // one thread in a web page
#include "sim.cpp"

static int IO[4096];
extern "C" __attribute__((export_name("io"))) int* io() { return IO; }

static const char* LEVELS[] = {"eng/noise=4/nolook=1", "eng/keep=1", "eng/la=4/obj=1/know=1"};
enum { BIND = 9 };
static int* in; static int* out;
static int get() { return *in++; }
static void putCards(const u32* m, int w) { int n = w; for (int e = 0; e < 5; e++) n += pc(m[e]); *out++ = n; for (int e = 0; e < 5; e++) for (unsigned x = m[e]; x; x &= x - 1) *out++ = e * RK + __builtin_ctz(x); while (w--) *out++ = WILD; }
static void putState(const Book& b, const Hand& h) { *out++ = b.n; for (int i = 0; i < b.n; i++) { *out++ = b.s[i].k; *out++ = b.s[i].key; putCards(b.s[i].m, b.s[i].w); } putCards(h.m, h.w); }

// Returns how many numbers it wrote, or 0 if the description doesn't add up.
extern "C" __attribute__((export_name("decide"))) int decide() {
    in = IO; static int ready = 0;
    int level = get(); int trial = level / 10; level %= 10; bool endCheck = trial & 1, echo = trial & (2 | 32), exchange = trial & 4, oneCounter = trial & 8, high = trial & 16; u64 seed = (u64)(unsigned)get() << 32; seed |= (unsigned)get(); int n = get(); setPlayers(n); if (echo) NE = EMAX = 5, NWILD = 4;   // Echo at three or four players, still with one starting counter
    if (oneCounter) START = 1;
    setRules(string(endCheck ? "whole" : "now") + (exchange ? "+swap" : "") + (high ? "+v20+e20" : ""));   // whole: a Drought round begins only with a card for everyone; swap: T and PT discard 1 and take 1, or 2 from four cards; v20 and e20: every energy goes up to 20
    if (ready != MV) tables(), ready = MV;
    static int was = 0; if (int now = n + 10 * echo + 100 * high; was != now) { was = now; std::fill(PC.begin(), PC.end(), Prom()); }   // what a hand is worth depends on the number of players and the deck
    FAST = parseCfg("blind=3/depth=3/width=4/big=0/w=3"); LIGHT = FAST; LIGHT.depth = LIGHT.width = 2; TEMP = n == 2 ? 16 : n == 3 ? 8 : 6;
    Cfg c = parseCfg(LEVELS[level]); static Game g; g = Game(); g.n = n; g.rng.s = mix(seed); g.pol.s = mix(seed ^ 0x5bd1e995);
    int phase = get(); int me = g.pos = g.cur = get(); g.round = get(); g.order(g.round, g.ord); g.drought = get(); int counters = get(); g.casts = get(); g.used = get(); g.kd = get(); g.kt = get(); g.phase = phase == BIND ? COLLECT : phase;
    g.ns = get(); g.nrr = get(); int hidden[6]; Hand seen{}; auto see = [&](int x) { seen.add(x); return x; };
    for (int k = g.na = get(), i = 0; i < k; i++) g.arr[i] = see(get());
    for (int k = g.nr = get(), i = 0; i < k; i++) g.res[i] = see(get());
    for (int i = 0; i < n; i++) { Seat& s = g.p[i]; s.h = Hand{}; s.seen = Hand{}; for (int k = get(); k--;) { int x = see(get()); s.h.add(x); if (i != me) s.seen.add(x); } hidden[i] = get();
        for (int k = get(); k--;) { Sp x; memset(&x, 0, sizeof x); x.k = get(); x.key = get(); x.n = get(); for (int j = x.n; j--;) { int y = see(get()); if (y == WILD) x.w++; else x.m[y / RK] |= 1u << y % RK; } s.b.push(x); } s.turns = g.round + 1; s.counters = grant(s.b); }
    u8 pool[128]; int np = 0; for (int x = 0; x < NE * RK; x++) if (real(x) && !seen.has(x)) pool[np++] = x; for (int i = seen.w; i < NWILD; i++) pool[np++] = WILD;
    int need = g.ns + g.nrr; for (int i = 0; i < n; i++) need += hidden[i]; if (need > np) return 0;
    g.rng.shuffle(pool, np); for (int i = 0; i < n; i++) while (hidden[i]--) g.p[i].h.add(pool[--np]); for (int i = 0; i < g.ns; i++) g.src[i] = pool[--np]; for (int i = 0; i < g.nrr; i++) g.rr[i] = pool[--np];
    Seat& s = g.p[me]; s.counters = counters; out = IO;
    if (phase == BIND) { double bv = 1e9; int bc = 0; for (int x = 0; x <= WILD; x++) if (s.h.has(x)) { Hand o = s.h; o.del(x); double v = oldValue(o, x); if (v < bv) bv = v, bc = x; } *out++ = bc; return out - IO; }
    Opt o = look(g, c, me);
    if (phase != LEARN) { for (int i = 0; i < 3; i++) *out++ = o.c[i]; return out - IO; }
    // The choice is where to end up; find the steps that lead there.
    u64 root = tkey(s.b, s.h), goal = tkey(o.b, o.h); *out++ = 0; if (goal == root || !counters) return out - IO;
    TRACE.clear(); tracing = true;
    if (g.drought) plan(s.b, s.h, s.counters, c.nolook ? 0 : g.later(me), c.depth, c.width, c.big, nullptr, c.keep);
    else { View w = view(g); vector<Opt> all; for (int big = 0; big < 2; big++) think(c, s, s.b, s.h, s.counters, w, c.w, big && c.big && s.counters >= 2, &all); }
    tracing = false; vector<Trace> path; for (u64 k = goal; k != root;) { auto it = TRACE.find(k); if (it == TRACE.end() || path.size() > 20) return 1; path.push_back(it->second); k = it->second.from; }
    IO[0] = path.size(); for (int i = path.size(); i--;) putState(path[i].b, path[i].h); return out - IO; }
