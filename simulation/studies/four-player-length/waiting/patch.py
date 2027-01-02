s=open('sim.cpp').read()
s=s.replace("    int lb = 0; };","    int lb = 0; int act = 0, wait = 0; };",1)
s=s.replace("OPT(lb) else","OPT(lb) OPT(act) OPT(wait) else",1)
a="vector<Opt> v = choices(g, c, me); int m = v.size(); if (m == 1) return v[0]; CHOICES++;"
assert a in s
s=s.replace(a,"vector<Opt> v = choices(g, c, me); if (g.phase == LEARN && !g.drought && (c.act || c.wait)) restrict(g, c, me, v); int m = v.size(); if (m == 1) return v[0]; CHOICES++;",1)
b="Opt look(Game& g, const Cfg& c, int me) {"
s=s.replace(b,'''// keepsAll: nothing is taken apart. cls: 0 unchanged, 1 only grown, 2 a new spell added (nothing lost), 3 something taken apart
int cls(const Book& a, const Book& b) { for (int i = 0; i < a.n; i++) { bool kept = false; for (int j = 0; j < b.n; j++) { bool in = a.s[i].w <= b.s[j].w; for (int e = 0; e < 5; e++) in &= !(a.s[i].m[e] & ~b.s[j].m[e]); kept |= in; } if (!kept) return 3; }
    int x = 0, y = 0; for (int i = 0; i < a.n; i++) x += a.s[i].n; for (int i = 0; i < b.n; i++) y += b.s[i].n; return b.n > a.n ? 2 : y > x ? 1 : 0; }
bool caster(const Book& b) { for (int i = 0; i < b.n; i++) if (b.s[i].k != E) return true; return false; }
void restrict(Game& g, const Cfg& c, int me, vector<Opt>& v) { const Book& b = g.p[me].b; vector<Opt> w; if (c.wait && caster(b)) { for (auto& o : v) if (cls(b, o.b) == 0) w.push_back(o); } else if (c.act) for (auto& o : v) { int k = cls(b, o.b); if (k == 1 || k == 2) w.push_back(o); } if (w.size()) v = w; }
'''+b,1)
open('simw.cpp','w').write(s)
