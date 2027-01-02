// Three-player Ascension Trials: estimated win chances on simulated Spellbooks (trials_books.py).
// Each seat has a pool of legal allocations (random, plus improved replies added as it goes) and
// learns by fictitious play on win chance. "casual" = everyone picks a random full allocation.
// Domains: 0-3 energies, 4 Transformation, 5 Enchantment.
// Usage: ./trials_solver books.txt part of N rounds [json]
#include <bits/stdc++.h>
using namespace std; typedef vector<int> VI;
mt19937 rng(7); int R(int n){return n<=0?0:rng()%n;}
struct Sp{char t;int n;int e;};
enum{PUR,HAR,TM,EM,FOC,UNI,ARC,NT};
struct Pk{string id;bool legacy;bool flex;int floor;int bw;int mark;int tb;/*0 local 1 hybrid ratio 2 legacy*/ bool chain; map<int,int> rp;};
struct Bk{int conj[4]={},flex[4]={},cap[6]={},tf=0,W=0,tot=0,cnt=0,big=0,maxs[6]={},score=0;vector<Sp> s;};
int P(const Pk&k,int n){if(!k.legacy)return 2*n-3; return n<=4?n:n<=6?(n==5?8:9):2*n;}
int SC[4][16]={{0,0,0,0,1,2,3,7,13,20,29,38,50,63,79,100},{0,0,0,3,4,5,7,8,10,13,16,20,25,31,38,48},{0,0,0,5,11,18,24,31,39,47,56,65,74,85,97,100},{0,0,0,4,10,16}};
Bk mk(const Pk&k,const vector<Sp>&s){Bk b;b.s=s;for(auto&x:s){b.cnt++;b.big=max(b.big,x.n);
 if(x.t=='E'){int p=k.legacy?x.n:4*(x.n-2);b.cap[5]+=p;b.maxs[5]=max(b.maxs[5],p);if(x.n>=4)b.W++;b.score+=SC[3][x.n];continue;}
 int p=P(k,x.n);
 if(x.t=='C'){b.conj[x.e]+=p;b.cap[x.e]+=p;b.maxs[x.e]=max(b.maxs[x.e],p);b.score+=SC[0][x.n];}
 if(x.t=='T'){b.tf+=p;b.cap[4]+=p;b.maxs[4]=max(b.maxs[4],p);b.score+=SC[1][x.n];}
 if(x.t=='P'){b.flex[x.e]+=p;b.cap[x.e]+=p;b.cap[4]+=p;b.maxs[x.e]=max(b.maxs[x.e],p);b.maxs[4]=max(b.maxs[4],p);b.W++;b.score+=SC[2][x.n];}}
 b.W+=k.bw;b.tot=b.tf+b.cap[5];for(int e=0;e<4;e++)b.tot+=b.conj[e]+b.flex[e]*(k.flex?1:2);return b;}
struct St{short a[NT][6];short w[NT];int m;St(){memset(this,0,sizeof*this);}};
struct Ev{short tot[NT],nor[NT],br[NT];float r1[NT],r2[NT];int m;};
bool feas(const Pk&k,const Bk&b,const St&s){int u[6]={};for(int t=0;t<NT;t++)for(int d=0;d<6;d++)u[d]+=s.a[t][d];
 for(int d=0;d<6;d++)if(u[d]>b.cap[d])return false;
 if(k.flex){int fr=b.tf;for(int e=0;e<4;e++)fr+=b.flex[e]-max(0,u[e]-b.conj[e]);if(u[4]>fr)return false;}
 return true;}
bool allow(int t,int d){if(t==PUR||t==HAR)return d<4;if(t==TM)return d==4;if(t==EM)return d==5;return true;}
Ev eval(const Pk&k,const Bk&b,const St&s){Ev v;v.m=s.m;int all=0;for(int t=0;t<NT;t++)for(int d=0;d<6;d++)all+=s.a[t][d];
 for(int t=0;t<NT;t++){int n=0,c=0,cp=0;for(int d=0;d<6;d++)if(s.a[t][d]){n+=s.a[t][d];c++;cp+=b.cap[d];}
  bool ok=k.rp.count(t)&&n>0&&n>=k.floor;if(ok){if((t==PUR||t==FOC||t==ARC)&&c!=1)ok=false;if((t==HAR||t==UNI)&&c<2)ok=false;
   if(t==ARC)for(int d=0;d<6;d++)if(s.a[t][d]>b.maxs[d])ok=false;}
  v.tot[t]=ok?n+s.w[t]:0;v.nor[t]=ok?n:0;v.br[t]=(t==HAR||t==UNI)?c:0;v.r1[t]=ok?(float)n/cp:0;v.r2[t]=ok?(float)n/(k.tb==2?max(all,1):b.tot):0;}
 return v;}
int cmpT(const Pk&k,const Ev&a,const Ev&b,int t){if(a.tot[t]!=b.tot[t])return a.tot[t]>b.tot[t]?1:-1;if(!a.tot[t])return 0;
 if(k.tb==0){if(a.nor[t]!=b.nor[t])return a.nor[t]>b.nor[t]?1:-1;}
 else{if(fabs(a.r1[t]-b.r1[t])>1e-5)return a.r1[t]>b.r1[t]?1:-1;if(fabs(a.r2[t]-b.r2[t])>1e-5)return a.r2[t]>b.r2[t]?1:-1;}
 if(a.br[t]!=b.br[t])return a.br[t]>b.br[t]?1:-1;return 0;}
VI trialsOf(const Pk&k){VI v;for(auto&q:k.rp)v.push_back(q.first);return v;}
// greedily add leftover power
void fill(const Pk&k,const Bk&b,St&s,const VI&ts){for(int g=0;g<60;g++){int t=ts[R(ts.size())],d=R(6);if(!allow(t,d)||!b.cap[d])continue;int c=0;for(int x=0;x<6;x++)c+=s.a[t][x]>0;
  if((t==PUR||t==FOC||t==ARC)&&!s.a[t][d]&&c)continue;St q=s;int lo=1,best=0;for(int amt:{16,8,4,2,1}){q=s;q.a[t][d]+=best+amt;if(t==ARC&&q.a[t][d]>b.maxs[d])continue;if(feas(k,b,q))best+=amt;}
  if(!best)continue;int put=R(2)?best:1+R(best);s.a[t][d]+=put;}}
St rnd(const Pk&k,const Bk&b){VI ts=trialsOf(k);St s;VI sub;for(int t:ts)if(R(100)<65)sub.push_back(t);if(sub.empty())sub=ts;fill(k,b,s,sub);
 for(int i=0;i<b.W;i++)s.w[sub[R(sub.size())]]++;s.m=ts[R(ts.size())];return s;}
St mut(const Pk&k,const Bk&b,St s){VI ts=trialsOf(k);int r=R(10);if(r<2){int a=ts[R(ts.size())],c=ts[R(ts.size())];if(s.w[a]){int n=1+R(s.w[a]);s.w[a]-=n;s.w[c]+=n;}}
 else if(r==2)s.m=ts[R(ts.size())];
 else if(r<8){int a=ts[R(ts.size())],c=ts[R(ts.size())],d=R(6);if(s.a[a][d]&&allow(c,d)){int n=R(3)?1+R(min(3,(int)s.a[a][d])):s.a[a][d];s.a[a][d]-=n;s.a[c][d]+=n;}}
 else{int a=ts[R(ts.size())];for(int d=0;d<6;d++)s.a[a][d]=0;fill(k,b,s,ts);}
 if(!feas(k,b,s))fill(k,b,s,ts);return s;}

typedef unsigned long long U;
struct Key{U k[NT];};
int main(int c,char**v){int part=atoi(v[2]),of=atoi(v[3]),N=atoi(v[4]),rd=atoi(v[5]);bool JS=c>6;
 map<int,int> cur={{PUR,8},{HAR,5},{TM,9},{EM,5},{FOC,7},{UNI,4}},f7={{PUR,8},{TM,7},{EM,7},{FOC,7},{UNI,6}},ar={{PUR,8},{TM,7},{EM,7},{ARC,7},{UNI,6}};
 vector<Pk> K;for(int pur:{8,6,4}){auto a=cur,b=f7,d=ar;a[PUR]=b[PUR]=d[PUR]=pur;string x=to_string(pur);
  K.push_back({"current-"+x,1,0,0,0,0,2,0,a});K.push_back({"C1-"+x,0,0,3,1,0,0,1,b});K.push_back({"Undivided-"+x,0,1,3,1,0,0,1,d});}
 if(JS)K.resize(3);
 ifstream f(v[1]);string line;int g=-1;
 while(getline(f,line)){g++;if(g%of!=part)continue;stringstream ss(line);string cell;getline(ss,cell,'\t');getline(ss,cell,'\t');
  vector<vector<Sp>> bs(3);for(int p=0;p<3;p++){getline(ss,cell,'\t');stringstream q(cell.substr(cell.find('|')+1));string t;while(getline(q,t,',')){size_t z=t.find(':');bs[p].push_back({t[0],atoi(t.substr(1,z-1).c_str()),t[z+1]=='-'?0:t[z+1]-'0'});}}
  for(auto&k:K){rng.seed(g*31+7);vector<int> T,RP;for(auto&q:k.rp)T.push_back(q.first),RP.push_back(q.second);int nt=T.size();
   vector<Bk> b;for(int p=0;p<3;p++)b.push_back(mk(k,bs[p]));
   int st[3]={};if(k.chain)for(int p=0;p<3;p++)for(int q=0;q<3;q++)st[p]+=make_tuple(b[p].tot,b[p].cnt,b[p].big)>make_tuple(b[q].tot,b[q].cnt,b[q].big);
   auto key=[&](int p,const St&s){Ev e=eval(k,b[p],s);Key r;for(int i=0;i<nt;i++){int t=T[i];r.k[i]=e.tot[t]?((U)e.tot[t]<<40)|(k.tb?((U)llround(e.r1[t]*1e5)<<21)|((U)llround(e.r2[t]*1e5)<<3):(U)e.nor[t]<<21)|e.br[t]:0;}return r;};
   auto res=[&](const Key*const*e,double*o){int sc[3]={};for(int i=0;i<nt;i++){U a=e[0]->k[i],y=e[1]->k[i],z=e[2]->k[i],m=max(a,max(y,z));if(!m)continue;int w=(a==m)+(y==m)+(z==m);int add=RP[i]*1000+(w==1&&k.chain?10:0);if(a==m)sc[0]+=add;if(y==m)sc[1]+=add;if(z==m)sc[2]+=add;}
    for(int p=0;p<3;p++)sc[p]+=st[p];int m=max(sc[0],max(sc[1],sc[2])),w=(sc[0]==m)+(sc[1]==m)+(sc[2]==m);for(int p=0;p<3;p++)o[p]=sc[p]==m?1.0/w:0;};
   vector<St> S[3];vector<Key> E[3];vector<int> H[3];for(int p=0;p<3;p++){for(int i=0;i<N;i++){S[p].push_back(rnd(k,b[p]));E[p].push_back(key(p,S[p][i]));}H[p]={0};}
   const Key*e[3];double o[3];auto pick=[&](int q){int L=H[q].size();return H[q][L/3+R(L-L/3)];};
   for(int it=1;it<=rd;it++)for(int p=0;p<3;p++){int sm[24][3];for(auto&z:sm)for(int q=0;q<3;q++)z[q]=pick(q);
     auto val=[&](const Key&me){double s=0;for(auto&z:sm){for(int q=0;q<3;q++)e[q]=&E[q][z[q]];e[p]=&me;res(e,o);s+=o[p];}return s;};
     double bv=-1;int bi=0;for(size_t i=0;i<E[p].size();i++){double s=val(E[p][i]);if(s>bv)bv=s,bi=i;}
     if(it%10==0&&bv<23.5){St s=S[p][bi];for(int i=0;i<150;i++){St q=mut(k,b[p],s);double w=val(key(p,q));if(w>=bv){if(w>bv)bi=-1;bv=w;s=q;}}if(bi<0){S[p].push_back(s);E[p].push_back(key(p,s));bi=S[p].size()-1;}}
     H[p].push_back(bi);}
   if(JS){for(int r=0;r<6;r++){int ix[3];for(int q=0;q<3;q++){ix[q]=r%2?pick(q):R(N);e[q]=&E[q][ix[q]];}res(e,o);printf("{\"k\":\"%s\",\"o\":[%.4f,%.4f,%.4f],\"p\":[",k.id.c_str(),o[0],o[1],o[2]);for(int q=0;q<3;q++){printf("%s{\"s\":[",q?",":"");for(size_t i=0;i<bs[q].size();i++)printf("%s[\"%c\",%d,%d]",i?",":"",bs[q][i].t,bs[q][i].n,bs[q][i].e);St&s=S[q][ix[q]];printf("],\"w\":[");for(int t=0;t<NT;t++)printf("%s%d",t?",":"",s.w[t]);printf("],\"a\":[");for(int t=0;t<NT;t++){printf("%s[",t?",":"");for(int d=0;d<6;d++)printf("%s%d",d?",":"",s.a[t][d]);printf("]");}printf("]}");}puts("]}");}continue;}
   double W[3]={},Q[3]={},un=0,pw[3]={},pu=0;const int M=3000;for(int i=0;i<M;i++){for(int q=0;q<3;q++)e[q]=&E[q][pick(q)];res(e,o);for(int q=0;q<3;q++)W[q]+=o[q]/M;
     for(int j=0;j<nt;j++){int n=0;for(int q=0;q<3;q++)n+=e[q]->k[j]>0;un+=n==1;if(T[j]==PUR){pu+=n==1;U m=max(e[0]->k[j],max(e[1]->k[j],e[2]->k[j]));if(m)for(int q=0;q<3;q++)pw[q]+=(e[q]->k[j]==m)/(double)M;}}}
   for(int i=0;i<M;i++){for(int q=0;q<3;q++)e[q]=&E[q][R(N)];res(e,o);for(int q=0;q<3;q++)Q[q]+=o[q]/M;}
   printf("%d\t%s\t%.4f\t%.4f\t%.4f\t%.4f\t%.4f\t%.4f\t%.3f\t%.3f\t%.3f\t%.3f\t%.3f\n",g,k.id.c_str(),W[0],W[1],W[2],Q[0],Q[1],Q[2],un/M/nt,pu/M,pw[0],pw[1],pw[2]);}}
}
