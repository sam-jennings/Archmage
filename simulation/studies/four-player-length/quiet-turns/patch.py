s=open('sim.cpp').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep("recycle = 0, endr = 0, fin = 0, dp = 0;","recycle = 0, endr = 0, fin = 0, dp = 0, qx = 0, qs = 0, qd = 0, dd = 0;")
rep("struct Seat { Book b; Hand h; Hand seen; int counters = 0,","struct Seat { Book b; Hand h; Hand seen; bool quiet = false; int counters = 0,")
# qx: after a turn with nothing learned, also draw 1 from the Source when you collect. qs: instead draw 2 and keep 1 (rest to the Reserve). qd: 1 extra in the Drought too. dd: everyone draws dd extra in each Drought turn
rep("case COLLECT: if (o.c[0] < 0) g.draw(s); else g.take(s, o.c[0]); cast(); break;",
"""case COLLECT: if (o.c[0] < 0) g.draw(s); else g.take(s, o.c[0]);
        if (s.quiet && R.qx && !g.drought && g.ns) { s.extra++; g.draw(s); if (R.qx == 2 && !g.drought && s.h.size()) { int out[1]; Hand h = s.h; worst(FAST, h, s.owned(), 1, out); g.toss(s, out[0]); } }
        cast(); break;""")
rep("castK[3] = {0, 0, 0},","extra = 0, castK[3] = {0, 0, 0},")
rep("s.dry++; s.h.add(g.rr[--g.nrr]); }","s.dry++; s.h.add(g.rr[--g.nrr]); for (int i = R.dd + (R.qd && s.quiet); i-- > 0 && g.nrr > g.n - 1 - g.pos;) s.h.add(g.rr[--g.nrr]), s.extra++; }")
rep("s.b = o.b; s.h = o.h;","s.quiet = s.b.hash() == o.b.hash(); s.b = o.b; s.h = o.h;")
rep('else if (x == "nowild") R.nowild = 1;','else if (x == "nowild") R.nowild = 1; else if (x == "test") { R.hand = NP == 2 ? 7 : 5; R.nowild = 1; R.whole = 1; } else if (x == "qx") R.qx = 1; else if (x == "qs") R.qx = 2; else if (x == "qd") R.qd = 1; else if (x == "dd") R.dd = 1;')
rep("void setRules(const string& s) {","int NP = 0;\nvoid setRules(const string& s) {")
open('simq.cpp','w').write(s)
