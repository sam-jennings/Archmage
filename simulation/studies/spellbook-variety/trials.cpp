// Ascension Trials on simulated final Spellbooks, 2 to 6 players, up to five energies. After trials_solver.cpp (3 players).
// Every player learns by fictitious play on win chance. Usage: ./trials books.txt GAMES PLANS ROUNDS [json] > out.tsv
// Lines: game package seat | chance with good play, chance with a random plan against good play, different plans used (effective), trials entered
#include <bits/stdc++.h>
#include <thread>
#include <mutex>
#include <atomic>
using namespace std; typedef vector<int> VI; typedef unsigned long long U;
thread_local mt19937 rng(7); int R(int n){return n<=0?0:rng()%n;}
enum{PUR,HAR,TM,EM,FOC,UNI,ARC,CM,NT}; const int D=7,TF=5,EN=6;
struct Sp{char t;int n,e;};
struct Pk{string id;bool legacy,flex;int floor,bw;bool chain;map<int,int> rp;};
struct Bk{int conj[5]={},flex[5]={},cap[D]={},tf=0,W=0,tot=0,cnt=0,big=0,maxs[D]={};};
int P(const Pk&k,int n){return !k.legacy?2*n-3:n<=4?n:n==5?8:n==6?9:2*n;}
Bk mk(const Pk&k,const vector<Sp>&s){Bk b;for(auto&x:s){b.cnt++;b.big=max(b.big,x.n);auto mx=[&](int d,int p){b.cap[d]+=p;b.maxs[d]=max(b.maxs[d],p);};
  if(x.t=='E'){mx(EN,k.legacy?x.n:4*(x.n-2));if(x.n>=4)b.W++;continue;} int p=P(k,x.n);
  if(x.t=='C')b.conj[x.e]+=p,mx(x.e,p); if(x.t=='T')b.tf+=p,mx(TF,p); if(x.t=='P')b.flex[x.e]+=p,mx(x.e,p),mx(TF,p),b.W++;}
  b.W+=k.bw;b.tot=b.tf+b.cap[EN];for(int e=0;e<5;e++)b.tot+=b.conj[e]+b.flex[e]*(k.flex?1:2);return b;}
struct St{short a[NT][D],w[NT];St(){memset(this,0,sizeof*this);}};
bool feas(const Pk&k,const Bk&b,const St&s){int u[D]={};for(int t=0;t<NT;t++)for(int d=0;d<D;d++)u[d]+=s.a[t][d];for(int d=0;d<D;d++)if(u[d]>b.cap[d])return false;
  if(k.flex){int fr=b.tf;for(int e=0;e<5;e++)fr+=b.flex[e]-max(0,u[e]-b.conj[e]);if(u[TF]>fr)return false;}return true;}
bool allow(int t,int d){return t==PUR||t==HAR?d<5:t==TM?d==TF:t==EM?d==EN:true;}
struct Key{U k[NT];};
Key key(const Pk&k,const Bk&b,const St&s){Key r;int all=0;for(int t=0;t<NT;t++)for(int d=0;d<D;d++)all+=s.a[t][d];
  for(int t=0;t<NT;t++){int n=0,c=0,cp=0,en=0;for(int d=0;d<D;d++)if(s.a[t][d])n+=s.a[t][d],c++,cp+=b.cap[d],en+=d<5;bool ok=k.rp.count(t)&&n>0&&n>=k.floor;
    if(ok&&(t==PUR||t==FOC||t==ARC)&&c!=1)ok=false;if(ok&&(t==HAR||t==UNI)&&c<2)ok=false;if(ok&&t==CM&&!(en&&s.a[t][TF]&&s.a[t][EN]))ok=false;if(ok&&t==ARC)for(int d=0;d<D;d++)if(s.a[t][d]>b.maxs[d])ok=false;
    int br=(t==HAR||t==UNI||(t==CM&&!k.legacy))?c:0;r.k[t]=ok?((U)(n+s.w[t])<<46)|(k.legacy?((U)llround(1e6*n/cp)<<25)|((U)llround(1e6*n/all)<<4):(U)n<<4)|br:0;}return r;}
void fill(const Pk&k,const Bk&b,St&s,const VI&ts){for(int g=0;g<60;g++){int t=ts[R(ts.size())],d=R(D);if(!allow(t,d)||!b.cap[d])continue;int c=0;for(int x=0;x<D;x++)c+=s.a[t][x]>0;if((t==PUR||t==FOC||t==ARC)&&!s.a[t][d]&&c)continue;
  int best=0;for(int amt:{16,8,4,2,1}){St q=s;q.a[t][d]+=best+amt;if(t==ARC&&q.a[t][d]>b.maxs[d])continue;if(feas(k,b,q))best+=amt;}if(best)s.a[t][d]+=R(2)?best:1+R(best);}}
St rnd(const Pk&k,const Bk&b,const VI&ts){St s;VI sub;for(int t:ts)if(R(100)<65)sub.push_back(t);if(sub.empty())sub=ts;fill(k,b,s,sub);for(int i=0;i<b.W;i++)s.w[sub[R(sub.size())]]++;return s;}
St mut(const Pk&k,const Bk&b,St s,const VI&ts){int r=R(10),a=ts[R(ts.size())],c=ts[R(ts.size())];if(r<3){if(s.w[a]){int n=1+R(s.w[a]);s.w[a]-=n;s.w[c]+=n;}}
  else if(r<8){int d=R(D);if(s.a[a][d]&&allow(c,d)){int n=R(3)?1+R(min(3,(int)s.a[a][d])):s.a[a][d];s.a[a][d]-=n;s.a[c][d]+=n;}}else{for(int d=0;d<D;d++)s.a[a][d]=0;fill(k,b,s,ts);}if(!feas(k,b,s))fill(k,b,s,ts);return s;}
const int SECOND[NT]={3,2,3,3,3,2,3,4};
int main(int c,char**v){int N=atoi(v[2]),PL=atoi(v[3]),RD=atoi(v[4]);bool JS=c>5;ifstream f(v[1]);vector<string> L;string l;while((int)L.size()<N&&getline(f,l))L.push_back(l);
  atomic<int> nx{0};mutex mu;vector<thread> th;
  for(int j=0;j<4;j++)th.emplace_back([&]{for(int g;(g=nx++)<(int)L.size();){stringstream ss(L[g]);string cell;getline(ss,cell,'\t');vector<vector<Sp>> bs;while(getline(ss,cell,'\t')){bs.push_back({});stringstream q(cell.substr(cell.rfind('|')+1));string t;while(getline(q,t,',')){size_t z=t.find(':');bs.back().push_back({t[0],atoi(t.substr(1,z-1).c_str()),t[z+1]=='-'?0:t[z+1]-'0'});}}
    int n=bs.size();vector<Pk> K;if(n<5){map<int,int> m;int x[3][6]={{6,4,7,4,6,3},{8,5,9,5,7,4},{8,6,9,6,7,5}};for(int i=0;i<6;i++)m[i]=x[n-2][i];K.push_back({"Rulebook",1,0,0,0,0,m});}
    map<int,int> h={{PUR,8},{TM,7},{EM,7},{FOC,7},{UNI,6}};if(n>3)h[HAR]=6;if(n>4)h[CM]=9;K.push_back({"C1",0,0,3,1,1,h});h.erase(FOC);h[ARC]=7;K.push_back({"Undivided",0,1,3,n==2?8:1,1,h});
    for(auto&k:K){rng.seed(g*31+7);VI T;for(auto&q:k.rp)T.push_back(q.first);vector<Bk> b;for(auto&x:bs)b.push_back(mk(k,x));int st[6]={};if(k.chain)for(int p=0;p<n;p++)for(int q=0;q<n;q++)st[p]+=make_tuple(b[p].tot,b[p].cnt,b[p].big)>make_tuple(b[q].tot,b[q].cnt,b[q].big);
      auto res=[&](const Key*const*e,double*o,int*rp=nullptr){int sc[6]={},pt[6]={};for(int t:T){U m=0,m2=0;for(int p=0;p<n;p++)m=max(m,e[p]->k[t]);if(!m)continue;int w=0;for(int p=0;p<n;p++){w+=e[p]->k[t]==m;if(e[p]->k[t]<m)m2=max(m2,e[p]->k[t]);}int r=k.rp.at(t);for(int p=0;p<n;p++){U x=e[p]->k[t];if(x==m)sc[p]+=r*1000+(w==1&&k.chain?10:0),pt[p]+=r;else if(n==6&&w==1&&x&&x==m2)sc[p]+=SECOND[t]*1000,pt[p]+=SECOND[t];}}
        int m=-1,w=0;for(int p=0;p<n;p++)sc[p]+=st[p],m=max(m,sc[p]);for(int p=0;p<n;p++)w+=sc[p]==m;for(int p=0;p<n;p++){o[p]=sc[p]==m?1.0/w:0;if(rp)rp[p]=pt[p];}};
      vector<vector<St>> S(n);vector<vector<Key>> E(n);vector<VI> H(n);for(int p=0;p<n;p++){for(int i=0;i<PL;i++){S[p].push_back(rnd(k,b[p],T));E[p].push_back(key(k,b[p],S[p][i]));}H[p]={0};}
      const Key*e[6];double o[6];auto pick=[&](int q){int z=H[q].size();return H[q][z/3+R(z-z/3)];};
      if(JS){for(int r=0;r<4;r++){int ix[6],rp[6];for(int q=0;q<n;q++)ix[q]=R(PL),e[q]=&E[q][ix[q]];res(e,o,rp);lock_guard<mutex> lk(mu);printf("{\"k\":\"%s\",\"p\":[",k.id.c_str());for(int q=0;q<n;q++){printf("%s{\"o\":%.4f,\"rp\":%d,\"s\":[",q?",":"",o[q],rp[q]);for(size_t i=0;i<bs[q].size();i++)printf("%s[\"%c\",%d,%d]",i?",":"",bs[q][i].t,bs[q][i].n,bs[q][i].e);St&s=S[q][ix[q]];printf("],\"w\":[");for(int t=0;t<NT;t++)printf("%s%d",t?",":"",s.w[t]);printf("],\"a\":[");for(int t=0;t<NT;t++){printf("%s[",t?",":"");for(int d=0;d<D;d++)printf("%s%d",d?",":"",s.a[t][d]);printf("]");}printf("]}");}puts("]}");}continue;}
      for(int it=1;it<=RD;it++)for(int p=0;p<n;p++){if(bs[p].empty()){H[p].push_back(0);continue;}int sm[24][6];for(auto&z:sm)for(int q=0;q<n;q++)z[q]=pick(q);auto val=[&](const Key&me){double s=0;for(auto&z:sm){for(int q=0;q<n;q++)e[q]=&E[q][z[q]];e[p]=&me;res(e,o);s+=o[p];}return s;};
        double bv=-1;int bi=0;for(size_t i=0;i<E[p].size();i++){double s=val(E[p][i]);if(s>bv)bv=s,bi=i;}
        if(it%10==0&&bv<23.5){St s=S[p][bi];for(int i=0;i<150;i++){St q=mut(k,b[p],s,T);double w=val(key(k,b[p],q));if(w>=bv){if(w>bv)bi=-1;bv=w;s=q;}}if(bi<0){S[p].push_back(s);E[p].push_back(key(k,b[p],s));bi=S[p].size()-1;}}H[p].push_back(bi);}
      const int M=2000;vector<double> W(n,0),Q(n,0);for(int i=0;i<M;i++){for(int q=0;q<n;q++)e[q]=&E[q][pick(q)];res(e,o);for(int q=0;q<n;q++)W[q]+=o[q]/M;}
      for(int p=0;p<n;p++)for(int i=0;i<M;i++){for(int q=0;q<n;q++)e[q]=&E[q][pick(q)];e[p]=&E[p][R(PL)];res(e,o);Q[p]+=o[p]/M;}
      lock_guard<mutex> lk(mu);for(int p=0;p<n;p++){map<int,int> use;double en=0;int z=H[p].size();for(int i=z/3;i<z;i++){int m=0;for(int t:T)m|=(E[p][H[p][i]].k[t]>0)<<t,en+=E[p][H[p][i]].k[t]>0;use[m]++;}double h=0,tt=z-z/3;for(auto&u:use)h-=u.second/tt*log(u.second/tt);printf("%d\t%s\t%d\t%.4f\t%.4f\t%.3f\t%.3f\n",g,k.id.c_str(),p,W[p],Q[p],exp(h),en/tt);}}}});
  for(auto&x:th)x.join();}
