// Simulated games of the base game (v3.3), with players that can look ahead. Usage: see README.md
#include "cards.hpp"
#include <map>
#include <sstream>
#include <thread>
#include <mutex>
#include <atomic>
using std::vector; using std::string;

// ---------------------------------------------------------------- rules under test
struct Rules { bool finish = 0, whole = 0, rotate = 0, snake = 0, lowest = 0; int gate = 0, hand = 7, arr = 5, nowild = 0, recycle = 0, endr = 0, fin = 0, dp = 0;      // gate: 1 = T or PT opens the Array
    int d3 = 2, t3 = 1, d4 = 1, t4 = 1, pd3 = 2, pt3 = 1, pd4 = 1, pt4 = 1, step = 4; } R;   // discard, take for T and for PT at 3 cards and from `step`
inline int disc(int k, int n) { return k == T ? (n < R.step ? R.d3 : R.d4) : (n < R.step ? R.pd3 : R.pd4); }
inline int takeN(int k, int n) { return k == T ? (n < R.step ? R.t3 : R.t4) : k == P ? (n < R.step ? R.pt3 : R.pt4) : 0; }
inline int drawN(int k, int n) { return k == T ? 0 : n >= 6 ? 2 : 1; }
float NET[3][18]; int DRAIN[3][18];
bool swapRule = false, ptSwap = false;
void castTable() { for (int n = 3; n < 18; n++) { int b = n >= 6 ? 2 : 1; NET[C][n] = b; DRAIN[C][n] = b;
        NET[P][n] = b + (n > 3 ? 0.5f : -0.5f); DRAIN[P][n] = b + 1; NET[T][n] = n > 3 ? 0.4f : -0.5f; DRAIN[T][n] = 1;
        if (swapRule) { int t = takeN(T, n); NET[T][n] = t - disc(T, n) + 0.4f * t; DRAIN[T][n] = t; if (ptSwap) { t = takeN(P, n); NET[P][n] = b + t - disc(P, n) + 0.4f * t; DRAIN[P][n] = b + t; } } } }

// ---------------------------------------------------------------- players
struct Cfg { string name = "eng"; double a = 0.6, v = 2, cw = 2, px = 0.5, eb = 0, ep = 0, tc = 0, acc = 0, cd = 0, af = 0; int w = 8, ban = 0, until = 4; char open = 0;
    int depth = 6, width = 14, blind = 8, big = 1, binds = 0;
    int la = 0;          // look-ahead: games played out per option in the first round (0 = none)
    int top = 8;         // learning results considered
    int obj = 0;         // 0 = own score, 1 = winning
    int know = 0;        // remembers the cards others took from the Array
    int dla = 0;         // Drought: sampled draws per option
    double block = 0;    // weight on denying the next players
    double noise = 0; int nolook = 0;    // beginner: random misjudgement; sees only the current Drought turn
    double temp = 0; double z = 1; int st = 4;
    int keep = 0;        // never takes a spell apart if that loses points
    int hz = 0;          // look-ahead stops when the Drought begins (to measure what planning it is worth)
    int lb = 0; };       // look-ahead also for the bound card
Cfg parseCfg(const string& s) { Cfg c; c.name = s; std::stringstream ss(s); string part; while (getline(ss, part, '/')) { size_t q = part.find('='); if (q == string::npos) continue; string k = part.substr(0, q), v = part.substr(q + 1); double x = atof(v.c_str());
        #define OPT(n) else if (k == #n) c.n = x;
        if (k == "ban") { for (char ch : v) c.ban |= 1 << (ch == 'C' ? C : ch == 'T' ? T : ch == 'P' ? P : E); } else if (k == "open") c.open = v[0];
        OPT(a) OPT(v) OPT(cw) OPT(px) OPT(eb) OPT(ep) OPT(tc) OPT(acc) OPT(cd) OPT(af) OPT(w) OPT(until) OPT(depth) OPT(width) OPT(blind) OPT(big) OPT(binds) OPT(la) OPT(top) OPT(obj) OPT(know) OPT(dla) OPT(block) OPT(noise) OPT(nolook) OPT(temp) OPT(z) OPT(st) OPT(keep) OPT(hz) OPT(lb) else { fprintf(stderr, "unknown setting %s\n", k.c_str()); exit(1); } } return c; }
Cfg FAST, LIGHT;                                               // how everyone is assumed to play in the games played out

struct Seat { Book b; Hand h; Hand seen; int counters = 0, turns = 0, dry = 0, casts = 0, slots = 0, castK[3] = {0, 0, 0}, first[4] = {0, 0, 0, 0}, opened = 0, atDry = 0, capDry = 0, enDry = 0, arr = 0, tossed = 0, locked = 0, broke = 0;
    Hand owned() const { Hand x = h; for (int i = 0; i < b.n; i++) x = plus(x, b.s[i]); return x; } };
enum { COLLECT, CAST, DISCARD, TAKE, LEARN, OVER };
struct Game { int n; Seat p[6]; u8 src[80], arr[5], res[80], rr[80]; int ns = 0, na = 0, nr = 0, nrr = 0, rr0 = 0; bool drought = false, last = false, over = false, rec = false, fin = false;
    int round = 0, pos = 0, cur = 0, phase = COLLECT, casts = 0, kd = 0, kt = 0; u16 used = 0; Rng rng{0}; Rng pol{0};
    void dry() { if (ns || drought) return;
        if (R.recycle && !rec && nr) { rec = true; memcpy(src, res, nr); ns = nr; nr = 0; rng.shuffle(src, ns); return; }
        if (R.finish && !last && nr) { last = true; memcpy(src, res, nr); ns = nr; nr = 0; rng.shuffle(src, ns); return; }
        startDrought(); }
    void startDrought() { drought = true; nrr = 0; for (int i = 0; i < na; i++) rr[nrr++] = arr[i]; for (int i = 0; i < nr; i++) rr[nrr++] = res[i]; for (int i = 0; i < ns; i++) rr[nrr++] = src[i]; na = nr = ns = 0; rng.shuffle(rr, nrr); rr0 = nrr;
        for (int i = 0; i < n; i++) { Seat& s = p[i]; s.atDry = score(s.b); s.capDry = grant(s.b); s.enDry = 0; for (int j = 0; j < s.b.n; j++) s.enDry += s.b.s[j].k == E; } }
    void draw(Seat& s) { s.h.add(src[--ns]); dry(); }
    void take(Seat& s, int c) { int i = 0; while (arr[i] != c) i++; arr[i] = arr[--na]; s.h.add(c); s.seen.add(c); s.arr++; if (ns) { arr[na++] = src[--ns]; dry(); } }
    void toss(Seat& s, int c) { s.h.del(c); if (s.seen.has(c)) s.seen.del(c); res[nr++] = c; s.tossed++; }
    void order(int r, int* o) const { for (int i = 0; i < n; i++) o[i] = i;
        if (R.rotate) for (int i = 0; i < n; i++) o[i] = (i + r) % n; else if (R.snake && r % 2) for (int i = 0; i < n; i++) o[i] = n - 1 - i;
        else if (R.lowest && r) { int sc[6]; for (int i = 0; i < n; i++) sc[i] = score(p[i].b); std::stable_sort(o, o + n, [&](int a, int b) { return sc[a] < sc[b]; }); } }
    int ord[6];
    int later(int i) const { if (fin) return 0; return later0(i) + R.fin; }
    int later0(int i) const { int cards = nrr, turns = 0, o[6]; for (int j = pos + 1; j < n; j++) if (cards) cards--, turns += ord[j] == i; if (R.lowest) return turns + cards / n;
        for (int r = round + 1; cards;) { if (R.whole && cards < n) break; order(r, o); for (int j = 0; j < n && cards; j++) cards--, turns += o[j] == i; r++; } return turns; }
};

double flow(const Book& b, int counters, double tc, double* drain = nullptr) {
    if (counters == 1) { float best = 0; int q = 0; for (int i = 0; i < b.n; i++) if (b.s[i].k != E) { float x = NET[b.s[i].k][b.s[i].n] + tc * (b.s[i].k == T); int y = DRAIN[b.s[i].k][b.s[i].n]; if (x > best || (x == best && x > 0 && y > q)) best = x, q = y; } if (drain) *drain = q; return best; }
    float v[NB]; int d[NB], n = 0;
    for (int i = 0; i < b.n; i++) if (b.s[i].k != E) { float x = NET[b.s[i].k][b.s[i].n] + tc * (b.s[i].k == T); int y = DRAIN[b.s[i].k][b.s[i].n]; if (x <= 0) continue; int j = n++; while (j && (v[j - 1] < x || (v[j - 1] == x && d[j - 1] < y))) v[j] = v[j - 1], d[j] = d[j - 1], j--; v[j] = x; d[j] = y; }
    double s = 0, q = 0; for (int i = 0; i < n && i < counters; i++) s += v[i], q += d[i]; if (drain) *drain = q; return s; }
double turnsLeft(const Game& g) { double d = 0; for (int i = 0; i < g.n; i++) { double q; flow(g.p[i].b, grant(g.p[i].b), 0, &q); d += 1 + q; } return std::max(0.0, (g.ns + (R.recycle && !g.rec ? g.nr : 0)) / d - 0.5); }
double dryTurns(const Game& g) { return double(g.nr + 5 + g.n) / g.n; }   // about how long the Drought will be
struct View { double turns, dry; };
View view(const Game& g) { return {turnsLeft(g), dryTurns(g)}; }
double value(const Cfg& c, const Book& b, const View& w) { int cap = grant(b); double f = flow(b, cap, c.tc); int ne = 0, tp = 0; for (int i = 0; i < b.n; i++) ne += b.s[i].k == E, tp |= b.s[i].k == T || b.s[i].k == P;
    double a = c.a + c.af / (1 + w.turns);
    return (1 - a) * score(b) + c.v * f * w.turns + c.cw * (cap - 1) * (w.turns + 1) / 8 + c.cd * std::min(cap - START, 4) * std::min(w.dry, 5.0) / 4 + c.eb * ne + (R.gate && tp ? c.acc * w.turns : 0); }

// ---------------------------------------------------------------- the Drought planner (beam search)
// A set of hashes that is emptied in no time and keeps its memory.
struct Seen { vector<u64> key; vector<unsigned> when; unsigned now = 0, n = 0, mask = 0;
    void clear() { if (!mask) grow(1 << 12); n = 0; if (!++now) { std::fill(when.begin(), when.end(), 0); now = 1; } }
    void grow(unsigned size) { vector<u64> k(size); vector<unsigned> w(size, 0); std::swap(k, key); std::swap(w, when); unsigned was = now; mask = size - 1; now = 1; n = 0; for (size_t i = 0; i < k.size(); i++) if (w[i] == was) insert(k[i]); }
    bool insert(u64 k) { if (n * 2 > mask) grow((mask + 1) * 2); unsigned i = k & mask; while (when[i] == now) { if (key[i] == k) return false; i = (i + 1) & mask; } key[i] = k; when[i] = now; n++; return true; } };
// The best spells a hand still holds, taken greedily one after the other: the points of each, worked out only as far as they are asked for.
struct Prom { u64 key = 0; u8 n = 0, end = 0; u8 v[7]; Hand l; }; thread_local vector<Prom> PC(1 << 15);
const Prom& promise(const Hand& h, int want) { u64 k = h.hash() | 1; Prom& q = PC[k >> 49]; if (q.key != k) { q.key = k; q.n = q.end = 0; q.l = h; }
    while (q.n < want && q.n < 7 && !q.end) { int v = bestLearn(q.l); if (v) q.v[q.n++] = v; else q.end = 1; } return q; }
struct Pos { Book b; Hand h; };
struct Node { Book b; Hand h; int lf, tn, end; double v; };
struct Plan { int best; Pos end; };
struct Alt { Pos p; double v; };
Plan plan(const Book& b, const Hand& h, int left, int turns, int depth, int width, bool big, vector<Alt>* alts = nullptr, bool keep = false) {
    thread_local Seen seen; thread_local vector<Pos> ends; thread_local vector<Node> layer, nx; seen.clear(); ends.clear(); layer.clear(); layer.push_back({b, h, left, turns, -1, 0}); Plan out{score(b), {b, h}}; std::map<u64, int> where;
    auto note = [&](int end, const Book& x, const Hand& y, double v) { if (!alts) return; const Pos p = end >= 0 ? ends[end] : Pos{x, y}; u64 k = p.b.hash() ^ p.h.hash() * 3; auto it = where.find(k); if (it == where.end()) { where[k] = alts->size(); alts->push_back({p, v}); } else if ((*alts)[it->second].v < v) (*alts)[it->second].v = v; };
    if (alts) { double v = out.best; const int acts = left + turns * (grant(b) + R.dp); const Prom& q = promise(h, acts); for (int i = 0; i < q.n && i < acts; i++) v += 0.9 * q.v[i]; note(-1, b, h, v); }
    for (int d = 1; d <= depth; d++) { nx.clear();
        for (size_t z = 0; z < layer.size(); z++) { const Node x = layer[z]; int st[2][3], m = 0; if (x.lf) st[m][0] = x.lf, st[m][1] = x.tn, st[m++][2] = x.end;
            int gr = grant(x.b) + R.dp; if (x.tn && x.lf < gr) { int e = x.end; if (e < 0) { e = ends.size(); ends.push_back({x.b, x.h}); } st[m][0] = gr; st[m][1] = x.tn - 1; st[m++][2] = e; }
            for (int i = 0; i < m; i++) { int l0 = st[i][0], t0 = st[i][1], e0 = st[i][2];
                moves(x.b, x.h, l0, big, [&](const Book& b2, const Hand& h2, int cost) { int l = l0 - cost; const bool last = d == depth && !alts; if (last && score(b2) <= out.best) return; u64 k = last ? 0 : mix(b2.hash() + h2.hash() * 3 + l * 1000003ull + t0 * 7919ull * 1000003ull); if (!last && !seen.insert(k)) return;
                    int sc = score(b2); if (keep && sc < score(x.b)) return; if (sc > out.best) { out.best = sc; out.end = e0 >= 0 ? ends[e0] : Pos{b2, h2}; }
                    if (last) return; int acts = l + t0 * (grant(b2) + R.dp); double v = sc; if (acts) { const Prom& q = promise(h2, acts); for (int j = 0; j < q.n && j < acts; j++) v += 0.9 * q.v[j]; } note(e0, b2, h2, v); if (acts) nx.push_back({b2, h2, l, t0, e0, v}); }); } }
        if (nx.empty()) break; if ((int)nx.size() > width) { std::nth_element(nx.begin(), nx.begin() + width, nx.end(), [](const Node& a, const Node& b) { return a.v > b.v; }); nx.resize(width); } std::stable_sort(nx.begin(), nx.end(), [](const Node& a, const Node& b) { return a.v > b.v; }); layer.swap(nx); }
    return out; }

// ---------------------------------------------------------------- the player without look-ahead
struct Opt { int c[3] = {-1, -1, -1}; Book b; Hand h; double v = 0; };
bool banned(const Cfg& c, const Book& x, const Book& was, const Seat& s) { if (!c.ban && c.open != 'n') return false; for (int i = 0; i < x.n; i++) { int k = x.s[i].k; if (c.ban >> k & 1) return true; if (k == E && c.open == 'n' && s.turns <= c.until) return true; } return false; }
Opt think(const Cfg& c, const Seat& s, const Book& b, const Hand& h, int left, const View& w, int width, bool big, vector<Opt>* all = nullptr) {
    struct N { Book b; Hand h; int lf; double v; }; Opt best; best.b = b; best.h = h; best.v = value(c, b, w); if (all) all->push_back(best);
    thread_local vector<N> layer, nx; layer.clear(); layer.push_back({b, h, left, 0}); thread_local Seen seen; seen.clear(); bool one = left == 1;
    while (!layer.empty()) { nx.clear(); bool leaf = !all; for (auto& x : layer) leaf &= x.lf == 1;   // nothing follows this layer, so only a better value matters
        for (size_t z = 0; z < layer.size(); z++) { const N x = layer[z];
            auto got = [&](const Book& b2, const Hand& h2, int cost) { if (banned(c, b2, b, s)) return; if (c.keep && score(b2) < score(x.b)) return; if (!leaf && (!one || all)) if (!seen.insert(b2.hash() + h2.hash() * 3)) return;
                double v = value(c, b2, w); if (v > best.v + 1e-9) { best.b = b2; best.h = h2; best.v = v; } if (all) { Opt o; o.b = b2; o.h = h2; o.v = v; all->push_back(o); } if (x.lf - cost > 0) nx.push_back({b2, h2, x.lf - cost, v}); };
            moves(x.b, x.h, x.lf, big, got);
            for (int e = 0; e < NE; e++) { int q = pc(x.h.m[e]); if (q < 4 || q > 7 || x.b.n >= NB) continue; u16 m = x.h.m[e]; bool had = false;       // small Conjurations that leave the other cards free
                for (unsigned i = m; i; i &= i - 1) for (unsigned j = i & (i - 1); j; j &= j - 1) for (unsigned k = j & (j - 1); k; k &= k - 1) { Sp t = conjOf(e, (i & -i) | (j & -j) | (k & -k), 0); if (leaf && t.k == C) { if (had) continue; had = true; } Book b2 = x.b; b2.push(t); got(b2, minus(x.h, t), 1); } } }
        std::stable_sort(nx.begin(), nx.end(), [](const N& a, const N& b) { return a.v > b.v; }); if ((int)nx.size() > width) nx.resize(width); layer.swap(nx); }
    return best; }
double gain(const Game& g, const Cfg& c, int me, int card, const View& w, bool quick) { const Seat& s = g.p[me]; Hand own = s.owned(); own.add(card); double v = c.a * F(own, c.px);
    if (c.ep) { static const double st[6] = {0, 0, 1, 2.2, 3.5, 5}; Hand pool = s.h; pool.add(card); for (int i = 0; i < s.b.n; i++) if (s.b.s[i].k == E) pool = plus(pool, s.b.s[i]); for (int r = 0; r < 15; r++) { int k = 0; for (int e = 0; e < NE; e++) k += pool.m[e] >> r & 1; v += c.ep * st[k]; } }
    if (!quick) { Hand h = s.h; h.add(card); v += think(c, s, s.b, h, 1, w, 1, false).v; } return v; }
double deny(const Game& g, const Cfg& c, int me, int card) { if (!c.block) return 0; double best = 0; for (int q = 0; q < g.n; q++) if (q != me) { const Seat& t = g.p[q]; Hand k = t.seen; for (int i = 0; i < t.b.n; i++) k = plus(k, t.b.s[i]); double a = F(k, 0.5); k.add(card); best = std::max(best, 0.6 * (F(k, 0.5) - a)); } return c.block * best; }
int worst(const Cfg& c, Hand& h, Hand own, int k, int* out) { for (int i = 0; i < k; i++) { int bc = -1; double bv = -1e9; for (int x = 0; x < NE * 15 + 1; x++) { int card = x == NE * 15 ? WILD : x; if (!h.has(card)) continue; Hand o = own; o.del(card); double v = F(o, c.px) - (card == WILD ? 1e-6 : 0); if (v > bv) bv = v, bc = card; } if (bc < 0) return i; out[i] = bc; h.del(bc); own.del(bc); } return k; }
bool castable(const Game& g, const Seat& s, int i) { const Sp& q = s.b.s[i]; if (q.k == E || g.used >> i & 1) return false; int n = drawN(q.k, q.n), t = takeN(q.k, q.n), k = q.k == C ? 0 : disc(q.k, q.n); return g.ns >= n + t && s.h.size() + n >= k; }
double gauss(Rng& r) { double s = 0; for (int i = 0; i < 12; i++) s += r.u(); return s - 6; }

Opt policy(Game& g, const Cfg& c, int me) {             // the choice without look-ahead, at the game's current step
    Seat& s = g.p[me]; Opt o; View w = view(g); auto wob = [&]() { return c.noise ? c.noise * gauss(g.pol) : 0.0; };
    bool force = c.open == 'E' && s.turns <= c.until; if (force) for (int i = 0; i < s.b.n; i++) force &= s.b.s[i].k != E;
    if (g.phase == COLLECT) { u8 pool[80]; int n = 0; Hand vis = s.owned(); for (int i = 0; i < g.na; i++) vis.add(g.arr[i]); for (int i = 0; i < g.n; i++) if (i != me) for (int j = 0; j < g.p[i].b.n; j++) vis = plus(vis, g.p[i].b.s[j]);
        for (int x = 0; x < NE * 15; x++) if (!vis.has(x)) pool[n++] = x; int k = std::min(c.blind, n); double avg = 0; for (int i = 0; i < k; i++) { std::swap(pool[i], pool[i + g.pol.below(n - i)]); avg += gain(g, c, me, pool[i], w, false); } avg = k ? avg / k : 0; avg += wob();
        bool opened = true; if (R.gate) { opened = false; for (int i = 0; i < s.b.n; i++) opened |= s.b.s[i].k == T || s.b.s[i].k == P; }
        double bv = -1e9; int bc = -1; for (int i = 0; i < g.na; i++) { int x = g.arr[i]; double v = gain(g, c, me, x, w, false) + deny(g, c, me, x) + wob(); if (force && x != WILD) { int q = s.h.w; for (int e = 0; e < NE; e++) q += s.h.m[e] >> x % 15 & 1; if (q >= 2) v += 50; } if (v > bv) bv = v, bc = x; }
        o.c[0] = opened && bc >= 0 && bv >= avg ? bc : -1; return o; }
    if (g.phase == CAST) { int idx[NB], n = 0; for (int i = 0; i < s.b.n; i++) if (castable(g, s, i)) idx[n++] = i; auto net = [&](int i) { return NET[s.b.s[i].k][s.b.s[i].n] + c.tc * (s.b.s[i].k == T); }; std::stable_sort(idx, idx + n, [&](int a, int b) { return net(a) > net(b); });
        for (int z = 0; z < n; z++) { const Sp& q = s.b.s[idx[z]]; if (c.noise && g.pol.u() < c.noise / 12) continue;
            if (q.k == T) { Hand own = s.owned(), h = s.h; double now = F(own, c.px); int out[3], k = worst(c, h, own, disc(T, q.n), out); for (int i = 0; i < k; i++) own.del(out[i]); u8 a[5]; int na = g.na; memcpy(a, g.arr, 5); for (int i = 0; i < takeN(T, q.n) && na; i++) { int bi = 0; double bv = -1e9; for (int j = 0; j < na; j++) { Hand x = own; x.add(a[j]); double v = F(x, c.px); if (v > bv) bv = v, bi = j; } own.add(a[bi]); a[bi] = a[--na]; } if (F(own, c.px) <= now + 0.3) continue; }
            o.c[0] = idx[z]; return o; } return o; }
    if (g.phase == DISCARD) { Hand h = s.h; worst(c, h, s.owned(), g.kd, o.c); return o; }
    if (g.phase == TAKE) { double bv = -1e9; for (int i = 0; i < g.na; i++) { double v = gain(g, c, me, g.arr[i], w, true) + deny(g, c, me, g.arr[i]) + wob(); if (v > bv) bv = v, o.c[0] = g.arr[i]; } return o; }
    if (g.drought) { Plan q = plan(s.b, s.h, s.counters, c.nolook ? 0 : g.later(me), c.depth, c.width, c.big, nullptr, c.keep); o.b = q.end.b; o.h = q.end.h; return o; }
    Book b = s.b; Hand h = s.h; int left = s.counters; if (force) { Sp bs{}; int bn = 0; learns(h, [&](const Sp& x, const Hand&) { int v = x.n * 10 - x.w; if (x.k == E && v > bn) bn = v, bs = x; }); if (bn) { b.push(bs); h = minus(h, bs); left--; s.opened = s.turns * 10 + bs.n; } }
    if (c.noise) { vector<Opt> all; think(c, s, b, h, left, w, c.w, false, &all); double bv = -1e9; for (auto& x : all) { double v = x.v + wob(); if (v > bv) bv = v, o = x; } return o; }
    if (!left) { o.b = b; o.h = h; return o; }
    return think(c, s, b, h, left, w, c.w, c.big && left >= 2); }

// ---------------------------------------------------------------- playing a choice
void nextTurn(Game& g);
void begin(Game& g) { Seat& s = g.p[g.cur]; s.counters = grant(s.b); if (g.drought) { s.counters += R.dp; if (!g.fin) { s.dry++; s.h.add(g.rr[--g.nrr]); } g.phase = LEARN; } else { s.turns++; s.slots += s.counters; g.phase = COLLECT; g.used = 0; g.casts = s.counters; if (R.gate) { bool o = false; for (int i = 0; i < s.b.n; i++) o |= s.b.s[i].k == T || s.b.s[i].k == P; s.locked += !o; } } }
bool finish(Game& g) { if (!R.fin || g.fin) { g.over = true; return true; } g.fin = true; g.pos = 0; g.cur = g.ord[0]; begin(g); return true; }
void nextTurn(Game& g) { if (g.fin) { if (++g.pos == g.n) { g.over = true; return; } g.cur = g.ord[g.pos]; begin(g); return; }
    if (g.drought && !g.nrr) { finish(g); return; }
    if (++g.pos == g.n) { g.pos = 0; g.round++; if (!g.drought && (g.last || (R.endr && (g.rec || !R.recycle) && g.ns < R.endr * g.n))) g.startDrought(); if (g.drought && (!g.nrr || (R.whole && g.nrr < g.n))) { finish(g); return; } g.order(g.round, g.ord); }
    g.cur = g.ord[g.pos]; begin(g); }
void apply(Game& g, const Opt& o) { Seat& s = g.p[g.cur]; auto cast = [&] { g.phase = g.drought || !g.casts ? LEARN : CAST; };
    switch (g.phase) {
    case COLLECT: if (o.c[0] < 0) g.draw(s); else g.take(s, o.c[0]); cast(); break;
    case CAST: if (o.c[0] < 0) { g.phase = LEARN; break; } { Sp q = s.b.s[o.c[0]]; g.used |= 1 << o.c[0]; g.casts--; s.casts++; s.castK[q.k]++; for (int i = drawN(q.k, q.n); i--;) g.draw(s); if (q.k == C || g.drought) { cast(); break; } g.kd = disc(q.k, q.n); g.kt = takeN(q.k, q.n); g.phase = g.kd ? DISCARD : TAKE; } break;
    case DISCARD: for (int i = 0; i < g.kd; i++) g.toss(s, o.c[i]); g.phase = TAKE; break;
    case TAKE: if (g.na) g.take(s, o.c[0]); if (--g.kt <= 0 || g.drought) cast(); break;
    case LEARN: { if (g.drought) { bool br = false; for (int i = 0; i < s.b.n; i++) { bool kept = false; for (int j = 0; j < o.b.n; j++) { bool in = true; for (int e = 0; e < 5; e++) in &= !(s.b.s[i].m[e] & ~o.b.s[j].m[e]); kept |= in; } br |= !kept; } s.broke += br; } s.b = o.b; s.h = o.h; Hand& q = s.seen; for (int e = 0; e < 5; e++) q.m[e] &= s.h.m[e]; q.w = std::min(q.w, s.h.w); if (!g.drought) for (int i = 0; i < s.b.n; i++) { int k = s.b.s[i].k; if (!s.first[k]) s.first[k] = s.turns; } nextTurn(g); } } }

// ---------------------------------------------------------------- look-ahead
// Deal the cards `me` can't see at random. Visible: Spellbooks, the Array, the Arcane Reserve, own hand (and, if `know`, cards seen taken).
void redeal(Game& g, int me, int know, Rng& r) { u8 pool[80]; int n = 0; int need[6] = {};
    for (int i = 0; i < g.n; i++) if (i != me) { Seat& s = g.p[i]; Hand keep{}; if (know) keep = s.seen; for (int e = 0; e < NE; e++) for (unsigned x = s.h.m[e] & ~keep.m[e]; x; x &= x - 1) pool[n++] = e * 15 + __builtin_ctz(x), need[i]++; for (int j = keep.w; j < s.h.w; j++) pool[n++] = WILD, need[i]++; s.h = keep; }
    for (int i = 0; i < g.ns; i++) pool[n++] = g.src[i]; for (int i = 0; i < g.nrr; i++) pool[n++] = g.rr[i]; r.shuffle(pool, n);
    for (int i = 0; i < g.n; i++) while (need[i]--> 0) g.p[i].h.add(pool[--n]); for (int i = 0; i < g.ns; i++) g.src[i] = pool[--n]; for (int i = 0; i < g.nrr; i++) g.rr[i] = pool[--n]; g.rng.s = r.next(); g.pol.s = r.next(); }
double TEMP = 8;
double worth(const Game& g, int me, int obj) { int mine = score(g.p[me].b); if (!obj) return mine; int best = -1; for (int i = 0; i < g.n; i++) if (i != me) best = std::max(best, score(g.p[i].b)); return 100 / (1 + exp(-(mine - best) / TEMP)) + 0.02 * mine; }
double playOut(Game g, int me, int obj, int hz = 0, const Cfg* mine = nullptr) {               // in the Drought nobody affects anyone else, so skip seats that don't matter
    while (!g.over) { if (hz && g.drought) break; if (g.drought && !obj && g.cur != me) { Opt o; o.b = g.p[g.cur].b; o.h = g.p[g.cur].h; apply(g, o); continue; } apply(g, policy(g, mine && g.cur == me ? *mine : g.drought ? LIGHT : FAST, g.cur)); } return worth(g, me, obj); }
std::atomic<long> ROLL{0}, CHOICES{0}, CHANGED{0};

vector<Opt> choices(Game& g, const Cfg& c, int me) { Seat& s = g.p[me]; vector<Opt> v{policy(g, c, me)}; auto add1 = [&](int x) { if (x != v[0].c[0]) { Opt o; o.c[0] = x; v.push_back(o); } };
    if (g.phase == COLLECT) { bool open = !R.gate; for (int i = 0; i < s.b.n; i++) open |= s.b.s[i].k == T || s.b.s[i].k == P; add1(-1); if (open) for (int i = 0; i < g.na; i++) add1(g.arr[i]); }
    else if (g.phase == CAST) { add1(-1); for (int i = 0; i < s.b.n; i++) if (castable(g, s, i)) add1(i); }
    else if (g.phase == TAKE) { for (int i = 0; i < g.na; i++) add1(g.arr[i]); }
    else if (g.phase == DISCARD) { if (g.kd == 1) { Hand h = s.h; h.del(v[0].c[0]); int out[3], k = worst(c, h, s.owned(), std::min(3, h.size()), out); for (int i = 0; i < k; i++) add1(out[i]); }
        else if (g.kd == 2) { Hand h = s.h; int out[4], k = worst(c, h, s.owned(), std::min(3, h.size()), out); if (k == 3) for (int i = 0; i < 2; i++) { Opt o; o.c[0] = out[i]; o.c[1] = out[2]; v.push_back(o); } } }
    else { auto key = [](const Opt& o) { return o.b.hash() + o.h.hash() * 3; }; auto put = [&](const Opt& o) { for (auto& x : v) if (key(x) == key(o)) return; v.push_back(o); };
        if (g.drought) { vector<Alt> al; plan(s.b, s.h, s.counters, g.later(me), c.depth, c.width, c.big, &al); std::stable_sort(al.begin(), al.end(), [](const Alt& a, const Alt& b) { return a.v > b.v; }); for (int i = 0; i < (int)al.size() && (int)v.size() < c.top; i++) { Opt o; o.b = al[i].p.b; o.h = al[i].p.h; put(o); } Opt o; o.b = s.b; o.h = s.h; put(o); }
        else { vector<Opt> all; View w = view(g); think(c, s, s.b, s.h, s.counters, w, c.w, c.big && s.counters >= 2, &all); auto best = [&](const Cfg& k, int n) { vector<std::pair<double, int>> q; for (int i = 0; i < (int)all.size(); i++) q.push_back({-value(k, all[i].b, w), i}); std::partial_sort(q.begin(), q.begin() + std::min<int>(n, q.size()), q.end()); for (int i = 0; i < n && i < (int)q.size(); i++) put(all[q[i].second]); };
            best(c, c.top); Cfg k = c; k.a = 0.1; k.v = 1; best(k, 2); k = c; k.eb = 5; k.cw = 4; best(k, 2); k = c; k.v = 4; best(k, 2); Opt o; o.b = s.b; o.h = s.h; put(o); } }
    return v; }
Opt look(Game& g, const Cfg& c, int me) { int N = g.drought ? c.dla : c.la; if (!N) return policy(g, c, me); vector<Opt> v = choices(g, c, me); int m = v.size(); if (m == 1) return v[0]; CHOICES++; Cfg own = FAST; own.ban = c.ban; own.open = c.open; own.until = c.until; own.eb = c.eb; own.ep = c.ep; own.keep = c.keep;   // it expects to keep to its own plan
    vector<double> sum(m, 0); vector<vector<double>> got(m); vector<int> live(m); for (int i = 0; i < m; i++) live[i] = i; Rng r{g.pol.next()}; int done = 0;
    for (int stage = 0; live.size() > 1 && stage < c.st; stage++) { int k = stage ? done : N; for (int t = 0; t < k; t++) { Rng q{mix(r.s + (done + t) * 1315423911ull)}; Game d = g; redeal(d, me, c.know, q);
            for (int i : live) { Game x = d; apply(x, v[i]); double y = x.over ? worth(x, me, c.obj) : playOut(x, me, c.obj, c.hz, &own); sum[i] += y; got[i].push_back(y); ROLL++; } } done += k;
        // drop the worse half, but always keep the choice without look-ahead to compare against
        std::stable_sort(live.begin(), live.end(), [&](int a, int b) { return sum[a] > sum[b]; }); if (live.size() > 2) { live.resize((live.size() + 1) / 2); if (std::find(live.begin(), live.end(), 0) == live.end()) live.push_back(0); } }
    int b = live[0]; if (b) { double d = 0, q = 0; int k = got[b].size(); for (int i = 0; i < k; i++) { double x = got[b][i] - got[0][i]; d += x; q += x * x; } d /= k; double e = sqrt(std::max(0.0, q / k - d * d) / k); if (d <= c.z * e) b = 0; } if (b) CHANGED++; return v[b]; }


// ---------------------------------------------------------------- a whole game
double oldValue(const Hand& h, int card) { if (card == WILD) return 6; int e = card / 15, r = card % 15; double b = 0; int same = 0; unsigned any = 0; for (int f = 0; f < NE; f++) same += h.m[f] >> r & 1, any |= h.m[f]; if (same >= 2) b = 7; else if (same == 1) b = 1.5;
    auto run = [&](unsigned m) { int lo = r, hi = r; while (lo > 0 && m >> (lo - 1) & 1) lo--; while (hi < 14 && m >> (hi + 1) & 1) hi++; return hi - lo + 1; }; int L = run(h.m[e]); if (L >= 3) b = std::max(b, (double)pts(P, L) - pts(P, L - 1)); else if (L == 2) b = std::max(b, 2.0); if (run(any) >= 3) b = std::max(b, 2.5); if (pc(h.m[e]) >= 2) b = std::max(b, 0.5); return b; }
void deal(Game& g, int n, u64 seed) { g = Game(); g.n = n; g.rng.s = mix(seed * 1000003 + 17); g.pol.s = mix(seed * 7777777 + 5); int k = 0; for (int i = 0; i < NE * 15; i++) g.src[k++] = i; for (int i = 0; i < NWILD; i++) g.src[k++] = WILD; g.rng.shuffle(g.src, k); g.ns = k;
    for (int i = 0; i < n; i++) { g.p[i].h = Hand{}; g.p[i].seen = Hand{}; for (int j = 0; j < R.hand; j++) g.p[i].h.add(g.src[--g.ns]); } for (int i = 0; i < R.arr; i++) g.arr[g.na++] = g.src[--g.ns];
    if (R.nowild) for (int i = 0; i < g.na; i++) while (g.arr[i] == WILD) { int j = g.rng.below(g.ns); std::swap(g.arr[i], g.src[j]); } }
// Sam's way of choosing the card to bind: how much card x adds to spells that the rest of the hand can make with at most one more card.
// Worth of a three-card spell: same energy 1, consecutive in one energy 2, same number 2, a mixed run 0.1. Times 4 if no card is missing; if the missing card is
// in the Array, times 4 for the first player and 0.7 of that for each player who goes before; otherwise times 1 for each card that would do.
double fits(const Game& g, int me, const Hand& rest, int x) { if (x == WILD) return 1e6; int h[8], n = 0, pos = 0; for (int y = 0; y < NE * 15; y++) if (rest.has(y)) h[n++] = y; while (g.ord[pos] != me) pos++; double near = 4 * pow(0.7, pos), v = 0; u8 inArr[76] = {}; for (int i = 0; i < g.na; i++) inArr[g.arr[i]] = 1;
    auto three = [](int a, int b, int c) { int p = a % 15, q = b % 15, r = c % 15, lo = std::min({p, q, r}), hi = std::max({p, q, r}); bool run = p != q && q != r && p != r && hi - lo == 2, suit = a / 15 == b / 15 && b / 15 == c / 15; return suit ? (run ? 2 : 1) : p == q && q == r ? 2 : run ? 0.1 : 0; };
    auto pair = [&](int a, int b) { int p = a % 15, q = b % 15, d = abs(p - q); return a / 15 == b / 15 ? (d <= 2 ? 2 : 1) : d == 0 ? 2 : d <= 2 ? 0.1 : 0; };      // together with a wild
    for (int i = 0; i < n; i++) { for (int j = 0; j < i; j++) v += 4 * three(x, h[i], h[j]); v += 4 * rest.w * pair(x, h[i]); for (int z = 0; z < NE * 15; z++) if (z != x && !rest.has(z)) v += three(x, h[i], z) * (inArr[z] ? near : 1); } return v; }
int toBind(const Game& g, const Cfg& c, int me) { const Hand h = g.p[me].h; double bv = 1e9; int b = 0; for (int x = 0; x <= WILD; x++) if (h.has(x)) { Hand o = h; o.del(x); double v = c.binds == 2 ? fits(g, me, o, x) : c.binds ? -F(o, c.px) + (x == WILD) : oldValue(o, x); if (v < bv) bv = v, b = x; } return b; }
void bind(Game& g, const vector<Cfg>& c) { g.order(0, g.ord); int out[6]; for (int i = 0; i < g.n; i++) out[i] = toBind(g, c[i], i); for (int i = 0; i < g.n; i++) { g.p[i].h.del(out[i]); g.res[g.nr++] = out[i]; } }
void bindLook(Game& g, const Cfg& c, int me) {         // undo this seat's bound card and choose it by playing out the best four by judgement
    Seat& s = g.p[me]; int was = g.res[me], cand[4], n = 1; cand[0] = was; s.h.add(was); { Hand h = s.h, own = s.h; h.del(was); int out[3], k = worst(c, h, own, 3, out); for (int i = 0; i < k; i++) cand[n++] = out[i]; } double sum[4] = {}, sq[4] = {}; Rng r{g.pol.next()}; int N = c.la * 8;
    for (int t = 0; t < N; t++) { Rng q{mix(r.s + t * 1315423911ull)}; double b0 = 0; u64 k = q.next(); for (int i = 0; i < n; i++) { Game x = g; x.p[me].h.del(cand[i]); x.res[me] = cand[i]; for (int j = 0; j < g.n; j++) if (j != me) x.p[j].h.add(g.res[j]), x.res[j] = 0; Rng q2{k}; redeal(x, me, 0, q2); for (int j = 0; j < g.n; j++) if (j != me) { int o = 0; double bv = 1e9; for (int y = 0; y <= WILD; y++) if (x.p[j].h.has(y)) { Hand z = x.p[j].h; z.del(y); double v = oldValue(z, y); if (v < bv) bv = v, o = y; } x.p[j].h.del(o); x.res[j] = o; }
            x.order(0, x.ord); x.cur = x.ord[0]; begin(x); double y = playOut(x, me, c.obj, c.hz); if (!i) b0 = y; sum[i] += y - b0; sq[i] += (y - b0) * (y - b0); } }
    int b = 0; for (int i = 1; i < n; i++) { double d = sum[i] / N, e = sqrt(std::max(0.0, sq[i] / N - d * d) / N); if (d > c.z * e && sum[i] > sum[b]) b = i; } s.h.del(cand[b]); g.res[me] = cand[b]; }
void check(const Game& g) { int t = g.ns + g.na + g.nr + g.nrr; for (int i = 0; i < g.n; i++) { Hand o = g.p[i].owned(); t += o.size(); int q = g.p[i].h.size(); for (int j = 0; j < g.p[i].b.n; j++) { const Sp& s = g.p[i].b.s[j]; q += s.n; int es = 0; u16 u = 0; for (int e = 0; e < 5; e++) es += s.m[e] != 0, u |= s.m[e]; bool ok = s.n >= 3 && natural(s) > 0;
            if (s.k == C) ok &= es == 1; if (s.k == P) ok &= es == 1 && s.key + s.n <= 15; if (s.k == T) ok &= es > 1 && s.key + s.n <= 15; if (s.k == E) ok &= s.n <= EMAX && pc(u) == 1; else { int c = 0; for (int e = 0; e < 5; e++) c += pc(s.m[e]); ok &= c == s.n - s.w; } if (!ok) { fprintf(stderr, "bad spell k%d n%d\n", s.k, s.n); abort(); } } if (q != o.size()) { fprintf(stderr, "cards lost\n"); abort(); } }
    if (t != NE * 15 + NWILD) { fprintf(stderr, "count %d\n", t); abort(); } }
Game run(int n, u64 seed, const vector<Cfg>& c) { Game g; deal(g, n, seed); bind(g, c); for (int i = 0; i < n; i++) if (c[i].lb && c[i].la) bindLook(g, c[i], i); g.order(0, g.ord); g.cur = g.ord[0]; begin(g); while (!g.over) { const Cfg& q = c[g.cur]; apply(g, (g.drought ? q.dla : q.la) ? look(g, q, g.cur) : policy(g, q, g.cur)); } check(g); return g; }
void setRules(const string& s) { R = Rules(); LATE = NORESHAPE = swapRule = ptSwap = false; std::stringstream ss(s); string x; while (getline(ss, x, '+')) { if (x == "now") {} else if (x == "finish") R.finish = 1; else if (x == "whole") R.whole = 1; else if (x == "fair") R.finish = R.whole = 1; else if (x == "rotate") R.rotate = 1; else if (x == "snake") R.snake = 1; else if (x == "lowest") R.lowest = 1; else if (x == "gate") R.gate = 1; else if (x == "late") LATE = true; else if (x.rfind("hand", 0) == 0) R.hand = atoi(x.c_str() + 4); else if (x.rfind("arr", 0) == 0) R.arr = atoi(x.c_str() + 3); else if (x == "nowild") R.nowild = 1; else if (x == "recycle") R.recycle = 1; else if (x.rfind("end", 0) == 0) R.endr = atoi(x.c_str() + 3); else if (x == "last") R.fin = 1; else if (x.rfind("dp", 0) == 0) R.dp = atoi(x.c_str() + 2);
        else if (x[0] == 'w' && isdigit(x[1])) NWILD = atoi(x.c_str() + 1); else if (x == "echo") { NE = 5; EMAX = 5; NWILD = 4; } else if (x == "echo2") { NE = 5; EMAX = 5; NWILD = 4; START = 2; } else if (x == "echo15") { NE = 5; EMAX = 4; NWILD = 2; } else if (x == "start1") START = 1; else if (x == "start2") START = 2; else if (x == "noecho") { NE = 4; EMAX = 4; NWILD = 2; } else if (x == "noreshape") NORESHAPE = true;
        else if (x == "swap" || x == "swapT") { swapRule = true; R.d3 = 1; R.t3 = 1; R.d4 = 1; R.t4 = 2; if (x == "swap") { ptSwap = true; R.pd3 = 1; R.pt3 = 1; R.pd4 = 1; R.pt4 = 2; } }
        else if (x == "full") { swapRule = ptSwap = true; R.d3 = R.pd3 = 2; R.t3 = R.pt3 = 2; R.d4 = R.pd4 = 2; R.t4 = R.pt4 = 3; } else { fprintf(stderr, "unknown rule %s\n", x.c_str()); exit(1); } } castTable(); }
#ifndef NOMAIN
int main(int argc, char** argv) {                       // sim PLAYERS GAMES SEED RULES PLAYER[,PLAYER...] : one line per game and seat. The list of players is rotated round the table, game by game.
    int n = atoi(argv[1]), N = atoi(argv[2]); u64 seed = atoll(argv[3]); setPlayers(n); tables(); setRules(argv[4]); vector<Cfg> ps; { std::stringstream ss(argv[5]); string x; while (getline(ss, x, ',')) ps.push_back(parseCfg(x)); } while ((int)ps.size() < n) ps.push_back(ps.back());
    FAST = parseCfg(getenv("FAST") ? getenv("FAST") : "blind=3/depth=3/width=4/big=0/w=3"); LIGHT = FAST; LIGHT.depth = getenv("LD") ? atoi(getenv("LD")) : 2; LIGHT.width = getenv("LW") ? atoi(getenv("LW")) : 2; TEMP = getenv("TEMP_") ? atof(getenv("TEMP_")) : n == 2 ? 16 : n == 3 ? 8 : 6; int J = getenv("JOBS") ? atoi(getenv("JOBS")) : 4;
    std::atomic<int> next{0}; std::mutex mu; vector<std::thread> th; for (int j = 0; j < J; j++) th.emplace_back([&] { for (int t; (t = next++) < N;) { vector<Cfg> c(n); for (int i = 0; i < n; i++) c[(i + t) % n] = ps[i]; Game g = run(n, seed * 1000000 + t, c); std::lock_guard<std::mutex> l(mu);
            for (int i = 0; i < n; i++) { const Seat& s = g.p[i]; int k[4] = {}, lp = 0, ne = 0; for (int q = 0; q < s.b.n; q++) { k[s.b.s[q].k] += pts(s.b.s[q]); ne += s.b.s[q].k == E; if (s.b.s[q].k == P) lp = std::max<int>(lp, s.b.s[q].n); }
                printf("%d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d %d\n", t, i, (i - t % n + n) % n, score(s.b), s.turns, s.dry, s.casts, s.slots, s.castK[0], s.castK[1], s.castK[2], s.atDry, s.capDry, s.enDry, s.owned().size(), k[0], k[1], k[2], k[3], lp, s.b.n, grant(s.b), g.rr0, s.opened, s.arr, s.locked, s.first[T], s.broke); } } }); for (auto& x : th) x.join();
    fprintf(stderr, "%ld games played out, %ld choices, %ld changed\n", ROLL.load(), CHOICES.load(), CHANGED.load()); }
#endif
