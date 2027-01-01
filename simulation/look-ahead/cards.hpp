// Cards, spells and every learning action, as bit masks. Base game, rulebook v3.3, 2 to 6 players.
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <string>
#include <unordered_set>
#include <vector>
typedef uint16_t u16; typedef uint8_t u8; typedef uint64_t u64;
enum { C, T, P, E };                                   // spell kinds
const int MAXE = 5, WILD = 75, NB = 14;
inline int pc(unsigned x) { return __builtin_popcount(x); }

struct Rng { u64 s;
    u64 next() { u64 z = (s += 0x9e3779b97f4a7c15ull); z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9ull; z = (z ^ (z >> 27)) * 0x94d049bb133111ebull; return z ^ (z >> 31); }
    int below(int n) { return (int)((next() >> 32) * (u64)n >> 32); }
    double u() { return (next() >> 11) * 0x1.0p-53; }
    template <class A> void shuffle(A* a, int n) { for (int i = n - 1; i > 0; i--) std::swap(a[i], a[below(i + 1)]); } };
inline u64 mix(u64 a) { a ^= a >> 32; a *= 0xd6e8feb86659fd93ull; a ^= a >> 32; a *= 0xd6e8feb86659fd93ull; return a ^ (a >> 32); }

struct Hand { u16 m[5]; u16 w;                          // naturals by energy; wilds
    void add(int c) { if (c == WILD) w++; else m[c / 15] |= 1 << c % 15; }
    void del(int c) { if (c == WILD) w--; else m[c / 15] &= ~(1 << c % 15); }
    bool has(int c) const { return c == WILD ? w : m[c / 15] >> c % 15 & 1; }
    int size() const { return pc(m[0]) + pc(m[1]) + pc(m[2]) + pc(m[3]) + pc(m[4]) + w; }
    u64 hash() const { u64 a = 0; memcpy(&a, m, 8); return mix(a * 31 + ((u64)m[4] << 8 | w) * 0x9e3779b97f4a7c15ull + 77); }
    bool operator==(const Hand& o) const { return !memcmp(this, &o, sizeof *this); } };
struct Sp { u16 m[5]; u8 k, key, n, w;                  // key: lowest rank-1 (runs), rank-1 (E), energy (C)
    u64 hash() const { u64 a = 0, b = 0; memcpy(&a, m, 8); memcpy(&b, (const char*)this + 8, 6); return mix(mix(a) + b * 0x9e3779b97f4a7c15ull + 5); }
    bool operator==(const Sp& o) const { return !memcmp(this, &o, sizeof *this); } };
struct Book { Sp s[NB]; int n = 0;
    void erase(int i) { s[i] = s[--n]; }
    void push(const Sp& x) { if (n >= NB) { fprintf(stderr, "book full\n"); abort(); } s[n++] = x; }
    u64 hash() const { u64 h = 0; for (int i = 0; i < n; i++) h += s[i].hash(); return h; } };

inline const int PTS[4][16] = {
    {0,0,0,0,1,2,3,7,13,20,29,38,50,63,79,100}, {0,0,0,3,4,5,7,8,10,13,16,20,25,31,38,48},
    {0,0,0,5,11,18,24,31,39,47,56,65,74,85,97,100}, {0,0,0,4,10,16,16,16,16,16,16,16,16,16,16,16}};
inline const int CAP[6] = {0, 0, 0, 1, 3, 5};
inline int NE = 4, EMAX = 4, START = 1, NWILD = 2;      // set by the number of players
inline void setPlayers(int n) { bool b = n > 4; NE = b ? 5 : 4; EMAX = b ? 5 : 4; START = b ? 2 : 1; NWILD = b ? 4 : 2; }
inline int pts(int k, int n) { return n < 3 ? 0 : PTS[k][std::min(n, 15)]; }
inline int pts(const Sp& s) { return pts(s.k, s.n); }
inline int score(const Book& b) { int t = 0; for (int i = 0; i < b.n; i++) t += pts(b.s[i]); return t; }
inline int grant(const Book& b) { int t = START; for (int i = 0; i < b.n; i++) if (b.s[i].k == E) t += CAP[b.s[i].n]; return t; }
inline Hand plus(Hand h, const Sp& s) { for (int e = 0; e < 5; e++) h.m[e] |= s.m[e]; h.w += s.w; return h; }
inline Hand minus(Hand h, const Sp& s) { for (int e = 0; e < 5; e++) h.m[e] &= ~s.m[e]; h.w -= s.w; return h; }
inline Hand asHand(const Sp& s) { Hand h{}; return plus(h, s); }
inline int natural(const Sp& s) { return s.n - s.w; }

// A run from lo to hi using the cards in `m`; missing ranks are wilds.
inline Sp seqOf(int lo, int hi, const u16* m) { Sp s{}; u16 span = ((1 << (hi - lo + 1)) - 1) << lo, got = 0; int es = 0;
    for (int e = 0; e < 5; e++) { s.m[e] = m[e] & span; got |= s.m[e]; es += s.m[e] != 0; }
    s.k = es == 1 ? P : T; s.key = lo; s.n = hi - lo + 1; s.w = s.n - pc(got); return s; }
// Same-energy cards; a gapless set is a Perfect Transmutation by rule.
inline Sp conjOf(int e, u16 mk, int w) { int lo = __builtin_ctz(mk), hi = 31 - __builtin_clz(mk), spare = w - (hi - lo + 1 - pc(mk));
    if (spare >= 0) { int up = std::min(spare, 14 - hi), l2 = lo - (spare - up), h2 = hi + up;
        if (l2 >= 0) { u16 m[5] = {}; m[e] = mk; return seqOf(l2, h2, m); } }
    Sp s{}; s.k = C; s.key = e; s.m[e] = mk; s.w = w; s.n = pc(mk) + w; return s; }
inline Sp enchOf(int r, unsigned es, int w) { Sp s{}; s.k = E; s.key = r; s.w = w; s.n = pc(es) + w; for (int e = 0; e < 5; e++) if (es >> e & 1) s.m[e] = 1 << r; return s; }

// For each rank, the hand card a mixed run can best spare.
inline void pick(const Hand& h, u16* out) { memset(out, 0, 10); unsigned got = 0, b0 = 0, b1 = 0, b2 = 0;      // all 15 ranks at once: b2 b1 b0 is the lowest count so far
    for (int e = 0; e < NE; e++) { unsigned m = h.m[e]; if (!m) continue; unsigned p = m >> 1, q = m >> 2, r = m << 1, s = m << 2;      // the neighbours one and two ranks away
        unsigned x = p ^ q, y = r ^ s, c1 = p & q, c2 = r & s, n0 = x ^ y, c3 = x & y, n1 = c1 ^ c2 ^ c3, n2 = (c1 & c2) | (c1 & c3) | (c2 & c3);
        unsigned less = m & (~got | (~n2 & b2) | (~(n2 ^ b2) & ((~n1 & b1) | (~(n1 ^ b1) & ~n0 & b0))));
        got |= m; b0 = (b0 & ~less) | (n0 & less); b1 = (b1 & ~less) | (n1 & less); b2 = (b2 & ~less) | (n2 & less); for (int f = 0; f < e; f++) out[f] &= ~less; out[e] = less; } }
// Ranks held in at least `k` energies (k = 1, 2 or 3).
inline unsigned shared(const u16* m, int k) { unsigned a = 0, b = 0, c = 0; for (int e = 0; e < NE; e++) { c |= b & m[e]; b |= a & m[e]; a |= m[e]; } return k <= 1 ? a : k == 2 ? b : c; }
// Longest runs of 3+ over `have`, filling at most w holes.
template <class Fn> inline void scan(unsigned have, int w, Fn f) { int top = -1;
    for (int lo = 0; lo < 13; lo++) { int hi = lo - 1, miss = 0;
        while (hi < 14 && miss + !(have >> (hi + 1) & 1) <= w) { hi++; miss += !(have >> hi & 1); }
        if (hi - lo >= 2 && hi - lo + 1 > miss && hi > top) { top = hi; f(lo, hi); } } }
inline unsigned RUNAT[5][32769]; inline std::vector<u8> RUNS;      // the same, worked out beforehand for up to 4 wilds: lo * 16 + hi
inline void runTable() { RUNS.clear(); for (int w = 0; w < 5; w++) for (int m = 0; m <= 32768; m++) { RUNAT[w][m] = RUNS.size(); if (m < 32768) scan(m, w, [&](int lo, int hi) { RUNS.push_back(lo * 16 + hi); }); } }
template <class Fn> inline void windows(unsigned have, int w, Fn f) { if (!w && !(have & have >> 1 & have >> 2)) return; if (w > 4) return scan(have, w, f);
    for (const u8 *p = RUNS.data() + RUNAT[w][have], *q = RUNS.data() + RUNAT[w][have + 1]; p < q; p++) f(*p >> 4, *p & 15); }

template <class Fn> void learns(const Hand& h, Fn f) {  // f(spell, hand afterwards)
    if (h.size() < 3) return;
    u16 pk[5]; pick(h, pk); unsigned any = pk[0] | pk[1] | pk[2] | pk[3] | pk[4];
    for (int use = 0; use <= h.w; use++) {
        for (int e = 0; e < NE; e++) if (h.m[e]) { u16 one[5] = {}; one[e] = h.m[e];
            windows(h.m[e], use, [&](int lo, int hi) { Sp s = seqOf(lo, hi, one); if (natural(s)) f(s, minus(h, s)); });
            if (pc(h.m[e]) + use >= 3) { Sp s = conjOf(e, h.m[e], use); f(s, minus(h, s)); } }
        windows(any, use, [&](int lo, int hi) { Sp s = seqOf(lo, hi, pk); if (natural(s)) f(s, minus(h, s)); });
        for (unsigned rs = shared(h.m, 3 - use); rs; rs &= rs - 1) { int r = __builtin_ctz(rs); unsigned es = 0; for (int e = 0; e < NE; e++) es |= (h.m[e] >> r & 1) << e;
            int k = std::min(EMAX, pc(es) + use); if (k >= 3 && k - use >= 1) { while (pc(es) > k - use) es &= ~(1u << (31 - __builtin_clz(es))); Sp s = enchOf(r, es, use); f(s, minus(h, s)); } } } }

// The points of the best spell in `learns`, and the hand without it. The same spell as going through `learns` and keeping the first best one, without building the others.
inline int bestLearn(Hand& h) { if (h.size() < 3) return 0; u16 pk[5]; pick(h, pk); unsigned any = pk[0] | pk[1] | pk[2] | pk[3] | pk[4]; int best = 0; Sp b{};
    auto run = [&](int lo, int hi, const u16* m) { if (pts(P, hi - lo + 1) <= best) return; Sp s = seqOf(lo, hi, m); int v = pts(s); if (v > best && natural(s)) best = v, b = s; };
    for (int use = 0; use <= h.w; use++) {
        for (int e = 0; e < NE; e++) if (h.m[e]) { u16 one[5] = {}; one[e] = h.m[e]; windows(h.m[e], use, [&](int lo, int hi) { run(lo, hi, one); });
            int n = pc(h.m[e]) + use; if (n >= 3 && pts(P, n) > best) { Sp s = conjOf(e, h.m[e], use); int v = pts(s); if (v > best) best = v, b = s; } }
        windows(any, use, [&](int lo, int hi) { run(lo, hi, pk); });
        for (unsigned rs = shared(h.m, 3 - use); rs; rs &= rs - 1) { int r = __builtin_ctz(rs); unsigned es = 0; for (int e = 0; e < NE; e++) es |= (h.m[e] >> r & 1) << e;
            int k = std::min(EMAX, pc(es) + use); if (k >= 3 && k - use >= 1 && pts(E, k) > best) { while (pc(es) > k - use) es &= ~(1u << (31 - __builtin_clz(es))); best = pts(E, k); b = enchOf(r, es, use); } } }
    if (best) h = minus(h, b); return best; }

struct Edit { Sp s[6]; int n = 0; Hand h; int loss = 0; };
inline bool LATE = false, NORESHAPE = false; inline int MOST = 9;
inline bool MORE = true;                                // also: take a run's middle out, grow a run into a Conjuration
template <class Fn> void edits(const Sp& s, const Hand& h, Fn f) {  // one Empower, Unlearn or single Reshape
    auto one = [&](const Sp& x, const Hand& nh, int loss = 0) { Edit d; d.s[0] = x; d.n = 1; d.h = nh; d.loss = loss; f(d); };
    u16 um = s.m[0] | s.m[1] | s.m[2] | s.m[3] | s.m[4];
    if (s.k == E) { if (s.n < EMAX) { unsigned have = 0, es = 0; for (int e = 0; e < NE; e++) { have |= (s.m[e] != 0) << e; es |= (h.m[e] >> s.key & 1) << e; }
            for (unsigned x = es; x; x &= x - 1) { Sp a = enchOf(s.key, have | (x & -x), s.w); Hand nh = h; nh.del(__builtin_ctz(x) * 15 + s.key); one(a, nh); }
            if (pc(es) > 1 && s.n + 2 <= EMAX) { unsigned two = es & -es; two |= (es ^ two) & -(es ^ two); Hand nh = h; for (int e = 0; e < 5; e++) if (two >> e & 1) nh.del(e * 15 + s.key); one(enchOf(s.key, have | two, s.w), nh); }
            if (!es && h.w) { Hand nh = h; nh.w--; one(enchOf(s.key, have, s.w + 1), nh); } } }
    else if (s.k == C) { int e = s.key; u16 mine = h.m[e];
        for (int use = 0; use <= h.w; use++) {
            if (mine || use) { Hand nh = h; nh.m[e] = 0; nh.w -= use; one(conjOf(e, mine | s.m[e], s.w + use), nh); }
            if (!s.w) { int a = __builtin_ctz(s.m[e]), b = 31 - __builtin_clz(s.m[e]); u16 full[5] = {}; full[e] = mine | s.m[e];
                windows(full[e], use, [&](int lo, int hi) { if (lo <= a && hi >= b) { Sp x = seqOf(lo, hi, full); if (x.n > s.n) { Hand nh = h; nh.m[e] &= ~x.m[e]; nh.w -= x.w; one(x, nh); } } }); } } }
    else { u16 pool[2][5]; int np = 1; pick(h, pool[0]); int pe = -1;
        if (s.k == P) { for (int e = 0; e < 5; e++) if (s.m[e]) pe = e; memset(pool[1], 0, 10); pool[1][pe] = h.m[pe]; np = 2; }
        for (int q = 0; q < np; q++) { u16 av = pool[q][0] | pool[q][1] | pool[q][2] | pool[q][3] | pool[q][4];
            for (int use = 0; use <= h.w; use++) for (int first = -1; first <= 1; first += 2) { int lo = s.key, hi = s.key + s.n - 1, left = use;
                for (int d : {first, -first, first}) for (;;) { int r = d > 0 ? hi + 1 : lo - 1; if (r < 0 || r > 14) break; bool c = av >> r & 1; if (!c && !left) break; if (!c) left--; (d > 0 ? hi : lo) = r; }
                if (hi - lo + 1 > s.n) { Sp x{}; u16 m[5]; u16 inner = ((1 << s.n) - 1) << s.key; for (int e = 0; e < 5; e++) m[e] = s.m[e] | (pool[q][e] & ~inner);
                    x = seqOf(lo, hi, m); Hand nh = h; for (int e = 0; e < 5; e++) nh.m[e] &= ~(x.m[e] & ~s.m[e]); nh.w -= x.w - s.w; one(x, nh); } } }
        if (MORE && s.k == P && h.m[pe]) { Sp x = conjOf(pe, s.m[pe] | h.m[pe], s.w); if (x.k == C) { Hand nh = h; nh.m[pe] = 0; one(x, nh); } } }
    { Edit d; d.n = 0; d.h = plus(h, s); d.loss = s.k == E ? CAP[s.n] : 0; f(d); }       // Unlearn
    if (s.k == E && s.n > 3) { int ls = CAP[s.n] - CAP[s.n - 1]; unsigned es = 0; for (int e = 0; e < 5; e++) es |= (s.m[e] != 0) << e;
        for (unsigned x = es; x; x &= x - 1) { Hand nh = h; nh.add(__builtin_ctz(x) * 15 + s.key); if (pc(es) > 1) one(enchOf(s.key, es & ~(x & -x), s.w), nh, ls); }
        if (s.w) { Hand nh = h; nh.w++; one(enchOf(s.key, es, s.w - 1), nh, ls); } }
    else if (s.k == T || s.k == P) {
        for (int a = 0; a < s.n - 2; a++) for (int b = 0; b < s.n - 2 - a; b++) if (a || b) { Sp x = seqOf(s.key + a, s.key + s.n - 1 - b, s.m); if (natural(x)) { Hand nh = plus(h, s); nh = minus(nh, x); one(x, nh); } }
        if (MORE && s.k == P && s.n > 3) { int e = 0; while (!s.m[e]) e++;
            for (unsigned x = s.m[e]; x; x &= x - 1) { u16 rest = s.m[e] & ~(x & -x); if (!rest) continue; for (int w = 0; w <= s.w; w++) { Sp y = conjOf(e, rest, w); if (y.n < 3 || y.k != C) continue; Hand nh = minus(plus(h, s), y); one(y, nh); } } } }
    else if (s.k == C && s.n > 3) { int e = s.key; u16 own = s.m[e], all = own | h.m[e]; u16 pulls[32]; int n = 0;
        for (unsigned x = all; x;) { int a = __builtin_ctz(x), b = a; while (x >> (b + 1) & 1) b++; u16 run = ((1 << (b - a + 1)) - 1) << a; x &= ~run; if (run & own) pulls[n++] = run & own; }
        for (unsigned x = own; x; x &= x - 1) pulls[n++] = x & -x;
        for (int i = 0; i < n; i++) { u16 rest = own & ~pulls[i]; if (rest && pc(rest) + s.w >= 3) { Hand nh = h; nh.m[e] |= pulls[i]; one(conjOf(e, rest, s.w), nh); } }
        if (s.w && s.n - 1 >= 3) { Hand nh = h; nh.w++; one(conjOf(e, own, s.w - 1), nh); } }
    if (NORESHAPE) return;
    // Reshape this spell alone
    if (s.k == T) { for (int a = 0; a < s.n - 2; a++) for (int b = a + 3; b <= s.n; b++) { if (a == 1 || a == 2 || s.n - b == 1 || s.n - b == 2 || b - a == s.n) continue;
            Edit d; d.h = h; bool ok = true; auto part = [&](int x, int y) { if (x < y) { Sp q = seqOf(s.key + x, s.key + y - 1, s.m); ok &= natural(q) > 0; d.s[d.n++] = q; } };
            Sp mid = seqOf(s.key + a, s.key + b - 1, s.m); if (mid.k != P) continue; part(0, a); part(a, b); part(b, s.n); if (ok) f(d); } }
    else if (s.k == C && !s.w) { int e = s.key; u16 runs[5]; int n = 0; for (unsigned x = s.m[e]; x;) { int a = __builtin_ctz(x), b = a; while (x >> (b + 1) & 1) b++; u16 run = ((1 << (b - a + 1)) - 1) << a; x &= ~run; if (b - a >= 2) runs[n++] = run; }
        for (int q = 1; q < 1 << n; q++) { u16 rest = s.m[e]; Edit d; d.h = h; for (int i = 0; i < n; i++) if (q >> i & 1) { rest &= ~runs[i]; d.s[d.n++] = conjOf(e, runs[i], 0); }
            int c = pc(rest); if (c == 1 || c == 2) continue; if (c) d.s[d.n++] = conjOf(e, rest, 0); f(d); } }
    (void)um; }

// ---- what a set of cards could be built into ----
inline int PV[32768], TV[32768], INRUN[32768], FILLV[32768]; inline u16 FILLM[32768]; inline float PROX[32768];
inline void tables() { runTable(); for (int m = 1; m < 32768; m++) { int hi = 32 - __builtin_clz(m), r = 0; while (r < hi && m >> (hi - 1 - r) & 1) r++;
        int block = ((1 << r) - 1) << (hi - r), rest = m ^ block; PV[m] = PV[rest] + pts(P, r); TV[m] = TV[rest] + pts(T, r); INRUN[m] = INRUN[rest] | (r >= 3 ? block : 0); PROX[m] = pc(m & m >> 1) + 0.5f * pc(m & m >> 2); }
    for (int m = 0; m < 32768; m++) { FILLV[m] = -1; for (int r = 0; r < 15; r++) if (!(m >> r & 1)) { int x = m | 1 << r; if (PV[x] >= FILLV[m]) FILLV[m] = PV[x], FILLM[m] = x; } if (m == 32767) FILLV[m] = PV[m], FILLM[m] = m; } }
inline double F(const Hand& h, double px) { int ms[5]; double total = 0, soft = 0; for (int e = 0; e < NE; e++) ms[e] = h.m[e], soft += PROX[ms[e]]; soft *= px;
    for (int i = 0; i < h.w; i++) { int g = -1, b = 0; for (int e = 0; e < NE; e++) { int x = FILLV[ms[e]] - PV[ms[e]]; if (x >= g) g = x, b = e; } if (g > 4) ms[b] = FILLM[ms[b]]; else total += 4; }
    u16 now[5]; for (int e = 0; e < NE; e++) now[e] = ms[e]; for (unsigned rs = shared(now, 2); rs; rs &= rs - 1) { int r = __builtin_ctz(rs), c = 0, l[5], who[5]; for (int e = 0; e < NE; e++) if (ms[e] >> r & 1) { int ls = PV[ms[e]] - PV[ms[e] ^ 1 << r], j = c++; while (j && l[j - 1] > ls) l[j] = l[j - 1], who[j] = who[j - 1], j--; l[j] = ls; who[j] = e; }
        if (c == 2) soft += px; else if (c >= 3) { int best = -999, k = 0, sum = l[0] + l[1]; for (int j = 3; j <= c; j++) { sum += l[j - 1]; int g = pts(E, j) - sum; if (g >= best) best = g, k = j; }
            if (best > 0) { total += pts(E, k); for (int j = 0; j < k; j++) ms[who[j]] ^= 1 << r; } } }
    int left = 0; for (int e = 0; e < NE; e++) { int c = pts(C, pc(ms[e])); if (c > PV[ms[e]]) total += c; else total += PV[ms[e]], left |= ms[e] & ~INRUN[ms[e]]; }
    return total + TV[left] + soft; }

// ---- Reshape of several spells together ----
template <class Fn> void covers(const Hand& p, int c, Fn f) { int ce = c / 15, cr = c % 15; unsigned same = 0; for (int e = 0; e < NE; e++) if (e != ce) same |= (p.m[e] >> cr & 1) << e;
    u16 suit[5] = {}; suit[ce] = p.m[ce]; u16 mixd[5]; pick(p, mixd); for (int e = 0; e < 5; e++) mixd[e] &= ~(1 << cr); mixd[ce] |= 1 << cr;
    for (int use = 0; use <= p.w; use++) { for (unsigned x = same;; x = (x - 1) & same) { int k = pc(x) + 1 + use; if (k >= 3 && k <= EMAX) f(enchOf(cr, x | 1u << ce, use)); if (!x) break; }
        if (pc(suit[ce]) + use >= 3) f(conjOf(ce, suit[ce], use)); }
    for (const u16* have : {(const u16*)suit, (const u16*)mixd}) { unsigned av = have[0] | have[1] | have[2] | have[3] | have[4];
        for (int lo = 0; lo <= cr; lo++) { int miss = 0; for (int r = lo; r < cr; r++) miss += !(av >> r & 1); for (int hi = cr; hi < 15; hi++) { miss += !(av >> hi & 1); if (miss > p.w) break; if (hi - lo >= 2) f(seqOf(lo, hi, have)); } } }
    windows(suit[ce], 0, [&](int lo, int hi) { u16 rest = suit[ce] & ~(((1 << (hi - lo + 1)) - 1) << lo); if (pc(rest) >= 3 && rest >> cr & 1) f(conjOf(ce, rest, 0)); }); }
struct Built { Book b; int sc; };
inline std::vector<Built> rebuild(const Hand& pool) { struct N { Hand p; Book b; double v; }; std::vector<N> layer{{pool, Book(), 0}}; std::vector<Built> done; std::unordered_set<u64> seen;
    while (!layer.empty()) { std::vector<N> nx; for (auto& x : layer) { int c = -1, low = 99; for (int e = 0; e < NE; e++) for (unsigned q = x.p.m[e]; q; q &= q - 1) { int r = __builtin_ctz(q), t = 0; unsigned m = x.p.m[e]; for (int f = 0; f < NE; f++) t += x.p.m[f] >> r & 1; t += (m >> (r + 1) & 1) + (m >> (r + 2) & 1) + (r > 0 && m >> (r - 1) & 1) + (r > 1 && m >> (r - 2) & 1); if (t < low) low = t, c = e * 15 + r; }
            if (c < 0) continue;
            covers(x.p, c, [&](const Sp& s) { if (!natural(s) || x.b.n >= NB - 1) return; Hand l = minus(x.p, s); int n = l.size(); if (n == 1 || n == 2) return; Book b = x.b; b.push(s); if (!seen.insert(b.hash() + (n ? l.hash() : 1)).second) return; if (!n) done.push_back({b, score(b)}); else nx.push_back({l, b, score(b) + F(l, 0)}); }); }
        std::stable_sort(nx.begin(), nx.end(), [](const N& a, const N& b) { return a.v > b.v; }); if (nx.size() > 20) nx.resize(20); layer.swap(nx); }
    std::vector<Built> out; auto take = [&](int k, double g) { std::stable_sort(done.begin(), done.end(), [&](const Built& a, const Built& b) { return a.sc + g * grant(a.b) > b.sc + g * grant(b.b); }); for (int i = 0; i < k && i < (int)done.size(); i++) { bool dup = false; for (auto& o : out) dup |= o.b.hash() == done[i].b.hash(); if (!dup) out.push_back(done[i]); } };
    take(4, 0); take(2, 3); return out; }
template <class Fn> void bigReshapes(const Book& b, const Hand& h, int left, Fn f) { int top = std::min({left, b.n, MOST}); if (top < 2) return; struct Cn { double g; int q; Hand p; }; std::vector<Cn> cs;
    for (int q = 1; q < 1 << b.n; q++) { int k = pc(q); if (k < 2 || k > top) continue; Hand p{}; int sc = 0; for (int i = 0; i < b.n; i++) if (q >> i & 1) p = plus(p, b.s[i]), sc += pts(b.s[i]); double g = F(p, 0) - sc; if (k == 2 || g > 0) cs.push_back({g, q, p}); }
    std::stable_sort(cs.begin(), cs.end(), [](const Cn& a, const Cn& b) { return a.g > b.g; }); if (cs.size() > 12) cs.resize(12);
    for (auto& c : cs) { Book rest, old; for (int i = 0; i < b.n; i++) (c.q >> i & 1 ? old : rest).push(b.s[i]); for (auto& nb : rebuild(c.p)) { int loss = LATE ? 0 : std::max(0, grant(old) - grant(nb.b)); if (left < pc(c.q) + loss || nb.b.hash() == old.hash() || rest.n + nb.b.n > NB) continue; Book x = rest; for (int i = 0; i < nb.b.n; i++) x.push(nb.b.s[i]); f(x, h, pc(c.q) + loss); } } }
// Every learning action from here: f(book, hand, counters used)
template <class Fn> void moves(const Book& b, const Hand& h, int left, bool big, Fn f) {
    learns(h, [&](const Sp& s, const Hand& nh) { Book x = b; x.push(s); f(x, nh, 1); });
    for (int i = 0; i < b.n; i++) edits(b.s[i], h, [&](const Edit& d) { int cost = 1 + (LATE ? 0 : d.loss); if (left < cost || b.n - 1 + d.n > NB) return; Book x = b; x.erase(i); for (int j = 0; j < d.n; j++) x.push(d.s[j]); f(x, d.h, cost); });
    if (big && left >= 2 && !NORESHAPE) bigReshapes(b, h, left, f); }
