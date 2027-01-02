s=open('simq.cpp').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep("qd = 0, dd = 0;","qd = 0, dd = 0, dv = 0, dl = 0, ql = 0, ss = 0;")
# dv: in the Drought, collect from dv face-up cards. dl: look at the top dl cards in the Drought, keep one, the rest go to the bottom. ql: the same with two cards, only after a turn with nothing learned, in and before the Drought
rep("s.h.add(g.rr[--g.nrr]); for","{ int k = std::max(R.dv, std::max(R.dl, R.ql && s.quiet ? 2 : 1)); s.h.add(k > 1 ? pickDry(g, k, !R.dv) : g.rr[--g.nrr]); } for")
rep("void begin(Game& g) {","""double fit(const Game& g, int me, int x) { const Seat& s = g.p[me]; Hand h = s.h, o = s.owned(); h.add(x); o.add(x); return plan(s.b, h, grant(s.b), g.later(me), 2, 2, false).best + 0.1 * F(o, 0.5); }
int pickDry(Game& g, int k, bool under) { k = std::min(k, g.nrr); int b = g.nrr - 1; double bv = -1e9; for (int i = g.nrr - k; i < g.nrr; i++) { double v = fit(g, g.cur, g.rr[i]); if (v > bv) bv = v, b = i; } int x = g.rr[b]; g.rr[b] = g.rr[--g.nrr]; if (under && k > 1) { int m = g.nrr; u8 t[8]; for (int i = 0; i < k - 1; i++) t[i] = g.rr[m - 1 - i]; memmove(g.rr + k - 1, g.rr, m - k + 1); for (int i = 0; i < k - 1; i++) g.rr[i] = t[i]; } return x; }
void begin(Game& g) {""")
rep("case COLLECT: if (o.c[0] < 0) g.draw(s);","""case COLLECT: if (o.c[0] < 0) { if (R.ql && s.quiet && g.ns > 1) { View w = view(g); if (gain(g, FAST, g.cur, g.src[g.ns - 2], w, false) > gain(g, FAST, g.cur, g.src[g.ns - 1], w, false)) std::swap(g.src[g.ns - 1], g.src[g.ns - 2]); g.draw(s); u8 x = g.src[g.ns - 1]; memmove(g.src + 1, g.src, g.ns - 1); g.src[0] = x; } else g.draw(s); }""")
rep('else if (x == "dd") R.dd = 1;','else if (x == "dd") R.dd = 1; else if (x == "ql") R.ql = 1; else if (x.rfind("dv", 0) == 0) R.dv = atoi(x.c_str() + 2); else if (x.rfind("dl", 0) == 0) R.dl = atoi(x.c_str() + 2);')
open('simq.cpp','w').write(s)
q=open('quiet.cpp').read()
q=q.replace("""bool dry = g.p[g.cur].dry > 0;""","""bool dry = g.p[g.cur].dry > 0;
      if (EAGER && g.phase == LEARN && g.drought && z.b.hash() == o.b.hash() && z.counters) { int base = plan(z.b, z.h, z.counters, g.later(g.cur), cf.depth, cf.width, cf.big, nullptr, cf.keep).best, had = 0, bs = -1; for (int i = 0; i < z.b.n; i++) had += z.b.s[i].n; vector<std::pair<Book, Hand>> al; moves(z.b, z.h, 1, false, [&](const Book& b, const Hand& h, int) { int k = 0; for (int i = 0; i < b.n; i++) k += b.s[i].n; if (k > had && score(b) >= score(z.b)) al.push_back({b, h}); });
        for (auto& x : al) { int p = plan(x.first, x.second, z.counters - 1, g.later(g.cur), cf.depth, cf.width, cf.big, nullptr, cf.keep).best; if (p >= base && p * 100 + score(x.first) > bs) bs = p * 100 + score(x.first), o.b = x.first, o.h = x.second; } }""",1)
q=q.replace("int main(","bool EAGER = !getenv(\"LAZY\");   // in the Drought, don't put off learning when it costs nothing\nint main(",1)
open('quiet.cpp','w').write(q)
