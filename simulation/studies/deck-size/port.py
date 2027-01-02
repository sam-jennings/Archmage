import re
c=open('cards0.hpp').read(); s=open('sim0.cpp').read(); s=s.replace
def sub(t,pairs):
    for a,b,*n in pairs:
        k=t.count(a); assert k==(n[0] if n else 1),(a,k); t=t.replace(a,b)
    return t
c=c.replace('u16','u32').replace('typedef uint32_t u32; typedef','typedef').replace('typedef uint16_t u32;','typedef uint32_t u32;')
c=sub(c,[('MAXE = 5, WILD = 75, NB = 14','MAXE = 5, RK = 20, WILD = 5 * RK, NB = 14'),
 ('u32 m[5]; u32 w; ','u32 m[5]; u32 w; '),
 ('m[c / 15] |= 1 << c % 15','m[c / RK] |= 1u << c % RK'),('m[c / 15] &= ~(1 << c % 15)','m[c / RK] &= ~(1u << c % RK)'),('m[c / 15] >> c % 15','m[c / RK] >> c % RK'),
 ('{ u64 a = 0; memcpy(&a, m, 8); return mix(a * 31 + ((u64)m[4] << 8 | w) * 0x9e3779b97f4a7c15ull + 77); }','{ u64 a = (u64)m[0] | (u64)m[1] << 20 | (u64)m[2] << 40, b = (u64)m[3] | (u64)m[4] << 20 | (u64)w << 40; return mix(mix(a + 77) + b * 0x9e3779b97f4a7c15ull); }'),
 ('{ u64 a = 0, b = 0; memcpy(&a, m, 8); memcpy(&b, (const char*)this + 8, 6); return mix(mix(a) + b * 0x9e3779b97f4a7c15ull + 5); }','{ u64 a = (u64)m[0] | (u64)m[1] << 20 | (u64)m[2] << 40, b = (u64)m[3] | (u64)m[4] << 20 | (u64)k << 40 | (u64)key << 42 | (u64)n << 47 | (u64)w << 53; return mix(mix(a) + b * 0x9e3779b97f4a7c15ull + 5); }'),
 ('inline int NE = 4,','inline int MV = 15, EK = 15;                            // highest value; highest Echo value\ninline bool real(int c) { return c == WILD || c % RK < (c / RK == 4 ? EK : MV); }\ninline int NE = 4,'),
 ('std::min(spare, 14 - hi)','std::min(spare, MV - 1 - hi)'),
 ('memset(out, 0, 10); int best[15]','memset(out, 0, 5 * sizeof(u32)); int best[RK]'),
 ('lo < 13','lo < MV - 2'),('hi < 14 && miss','hi < MV - 1 && miss'),
 ('for (int r = 0; r < 15; r++) { unsigned es','for (int r = 0; r < MV; r++) { unsigned es'),
 ('__builtin_ctz(x) * 15 + s.key','__builtin_ctz(x) * RK + s.key',2),('e * 15 + s.key','e * RK + s.key'),
 ('r > 14','r >= MV'),('memset(pool[1], 0, 10)','memset(pool[1], 0, sizeof pool[1])'),
 ('PV[32768], TV[32768], INRUN[32768], FILLV[32768]; inline u32 FILLM[32768]; inline float PROX[32768];','PV[1 << RK], TV[1 << RK], INRUN[1 << RK], FILLV[1 << RK]; inline u32 FILLM[1 << RK]; inline float PROX[1 << RK];'),
 ('{ for (int m = 1; m < 32768; m++)','{ const int ALL = 1 << MV; for (int m = 1; m < ALL; m++)'),('m = 0; m < 32768','m = 0; m < ALL'),
 ('FILLV[m] = -1; for (int r = 0; r < 15; r++)','FILLV[m] = -1; for (int r = 0; r < MV; r++)'),('m == 32767','m == ALL - 1'),
 ('for (int r = 0; r < 15; r++) { int c = 0','for (int r = 0; r < MV; r++) { int c = 0'),
 ('ce = c / 15, cr = c % 15','ce = c / RK, cr = c % RK'),('hi < 15; hi++','hi < MV; hi++'),('c = e * 15 + r','c = e * RK + r')])
print(re.findall(r'.{25}\b(?:13|14|15)\b.{15}',c)); open('cards.hpp','w').write(c)
t=open('sim0.cpp').read().replace('u16','u32')
t=sub(t,[('NET[3][18]','NET[3][32]'),('DRAIN[3][18]','DRAIN[3][32]'),('n < 18','n < 32'),('src[80], arr[5], res[80], rr[80]','src[128], arr[5], res[128], rr[128]'),
 ('u8 pool[80]','u8 pool[128]',2),
 ('for (int r = 0; r < 15; r++)','for (int r = 0; r < MV; r++)'),
 ('for (int x = 0; x < NE * 15 + 1; x++) { int card = x == NE * 15 ? WILD : x;','for (int x = 0; x < NE * RK + 1; x++) { int card = x == NE * RK ? WILD : x;'),
 ('for (int x = 0; x < NE * 15; x++) if (!vis.has(x))','for (int x = 0; x < NE * RK; x++) if (real(x) && !vis.has(x))'),
 ('x % 15','x % RK'),('e * 15 +','e * RK +'),('e = card / 15, r = card % 15','e = card / RK, r = card % RK'),('hi < 14','hi < MV - 1'),
 ('for (int i = 0; i < NE * 15; i++) g.src','for (int i = 0; i < NE * RK; i++) if (real(i)) g.src'),
 ('s.key + s.n <= 15','s.key + s.n <= MV',2),('t != NE * 15 + NWILD','t != (4 * MV + (NE == 5 ? EK : 0)) + NWILD'),
 ('R = Rules();','R = Rules(); MV = EK = 15;'),
 ('if (x == "now") {}','if (x == "now") {} else if (x[0] == \'v\') MV = atoi(x.c_str() + 1); else if (x[0] == \'e\' && isdigit(x[1])) { NE = 5; EK = atoi(x.c_str() + 1); } else if (x[0] == \'w\' && isdigit(x[1])) NWILD = atoi(x.c_str() + 1); else if (x[0] == \'x\') EMAX = atoi(x.c_str() + 1); '),
 ('tables(); setRules(argv[4]);','setRules(argv[4]); tables();'),
 ('int k[4] = {}, lp = 0, ne = 0;','int k[4] = {}, lp = 0, ne = 0, used = 0, bigc = 0, kinds = 0; for (int q = 0; q < s.b.n; q++) { used += s.b.s[q].n; bigc = std::max<int>(bigc, s.b.s[q].n); kinds |= 1 << s.b.s[q].k; }'),
 (' %d %d %d\\n", t, i,',' %d %d %d %d %d %d\\n", t, i,'),('s.first[T], s.broke)','s.first[T], s.broke, used, bigc, pc(kinds))')])
print(re.findall(r'.{25}\b(?:13|14|15|80|75)\b.{15}',t)); open('sim.cpp','w').write(t)
