s=open('simq.cpp').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep("ql = 0, ss = 0;","ql = 0, ss = 0, fu = 0;")
# fu: in the Drought the top card lies face up (1: until taken; 2: a fresh one each turn, the old one goes to the bottom). Take it or draw the next card blind.
rep("extra = 0, castK[3]","extra = 0, offered = 0, took = 0, castK[3]")
rep("{ int k = std::max(R.dv,","if (R.fu) s.h.add(faceUp(g)); else { int k = std::max(R.dv,")
rep("void begin(Game& g) {","""int faceUp(Game& g) { Seat& s = g.p[g.cur]; int top = g.nrr - 1; if (!top) return g.rr[--g.nrr]; s.offered++; u8 pool[80]; int n = 0; for (int i = 0; i < top; i++) pool[n++] = g.rr[i];
    for (int i = 0; i < g.n; i++) if (i != g.cur) { const Hand& h = g.p[i].h; for (int x = 0; x < NE * 15; x++) if (h.has(x)) pool[n++] = x; for (int w = h.w; w--;) pool[n++] = WILD; }   // everything this player can't see
    double blind = 0; int k = std::min(6, n); for (int i = 0; i < k; i++) { std::swap(pool[i], pool[i + g.pol.below(n - i)]); blind += fit(g, g.cur, pool[i]); } bool take = fit(g, g.cur, g.rr[top]) >= blind / k;
    if (take) { s.took++; return g.rr[--g.nrr]; }
    int x = g.rr[top - 1]; g.rr[top - 1] = g.rr[top]; g.nrr--; if (R.fu == 2) { u8 y = g.rr[g.nrr - 1]; memmove(g.rr + 1, g.rr, g.nrr - 1); g.rr[0] = y; } return x; }
void begin(Game& g) {""")
rep('else if (x == "ql") R.ql = 1;','else if (x == "ql") R.ql = 1; else if (x == "up") R.fu = 1; else if (x == "upf") R.fu = 2;')
open('simq.cpp','w').write(s)
q=open('quiet.cpp').read()
q=q.replace("rb = 0, lastb = 0;","rb = 0, lastb = 0, off = 0, tk = 0, ks[4] = {}, kinds = 0, nsp = 0, pp = 0, last[6] = {}, sc2 = 0;")
q=q.replace("ex += g.p[i].extra;","ex += g.p[i].extra; sc2 += x * x; off += g.p[i].offered; tk += g.p[i].took; { int m = 0; const Book& b = g.p[i].b; for (int y = 0; y < b.n; y++) { m |= 1 << b.s[y].k; if (b.s[y].k == P) pp += pts(b.s[y]); } for (int y = 0; y < 4; y++) ks[y] += m >> y & 1; kinds += pc(m); nsp += b.n; }")
q=q.replace('printf("\\n"); }','printf(" |taken %.0f%% of offers|kinds %.2f spells %.2f C %.0f T %.0f P %.0f E %.0f%% points from P %.0f%%|s.e. score %.2f\\n", pc1(tk, off), kinds / M, nsp / M, pc1(ks[C], M), pc1(ks[T], M), pc1(ks[P], M), pc1(ks[E], M), pc1(pp, sc), sqrt((sc2 / M - sc * sc / M / M) / M)); }')
open('quiet.cpp','w').write(q)
