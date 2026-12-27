// Two-player Trials equilibrium estimate on WIN utility. pools: 0-3 energies,4 T,5 E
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
struct Out{float u;int mar;};
Out play(const Pk&k,const Bk&A,const Bk&B,const Ev&a,const Ev&b){int m=0,f=0;for(auto&q:k.rp){int t=q.first;int c=cmpT(k,a,b,t);m+=c*q.second;f+=c;
  if(k.mark){if(a.tot[t]&&c>=0&&a.m==t)m+=k.mark;if(b.tot[t]&&c<=0&&b.m==t)m-=k.mark;}}
 int s=m>0?1:m<0?-1:0;if(!s&&k.chain){s=f?(f>0?1:-1):0;if(!s)s=A.tot>B.tot?1:A.tot<B.tot?-1:0;if(!s)s=A.cnt>B.cnt?1:A.cnt<B.cnt?-1:0;if(!s)s=A.big>B.big?1:A.big<B.big?-1:0;}
 return{(float)s,m};}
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
struct Res{double v,tie,domi,marg,eff,uncon,cheap,ent;map<int,double> dead,contest;bool det;};
Res solve(const Pk&k,const Bk&A,const Bk&B,int N,int rounds){vector<St> S[2];vector<Ev> E[2];const Bk*bk[2]={&A,&B};
 for(int p=0;p<2;p++)for(int i=0;i<N;i++){St s=rnd(k,*bk[p]);S[p].push_back(s);E[p].push_back(eval(k,*bk[p],s));}
 vector<double> x,y;vector<vector<float>> M;
 auto fp=[&](int it){int n=S[0].size(),m=S[1].size();M.assign(n,vector<float>(m));for(int i=0;i<n;i++)for(int j=0;j<m;j++){Out o=play(k,A,B,E[0][i],E[1][j]);M[i][j]=o.u+0.002f*o.mar/10;}
  // regret matching+ alternating
  vector<double> rx(n,0),ry(m,0),ax(n,0),ay(m,0),cx(n,1.0/n),cy(m,1.0/m);
  auto norm=[](vector<double>&r,vector<double>&c){double s=0;for(double z:r)s+=z;for(size_t i=0;i<r.size();i++)c[i]=s>0?r[i]/s:1.0/r.size();};
  for(int t=1;t<=it;t++){vector<double> g(n,0);for(int j=0;j<m;j++)if(cy[j]>1e-9)for(int i=0;i<n;i++)g[i]+=cy[j]*M[i][j];double v=0;for(int i=0;i<n;i++)v+=cx[i]*g[i];for(int i=0;i<n;i++)rx[i]=max(0.0,rx[i]+g[i]-v);norm(rx,cx);
   vector<double> h(m,0);for(int i=0;i<n;i++)if(cx[i]>1e-9)for(int j=0;j<m;j++)h[j]-=cx[i]*M[i][j];v=0;for(int j=0;j<m;j++)v+=cy[j]*h[j];for(int j=0;j<m;j++)ry[j]=max(0.0,ry[j]+h[j]-v);norm(ry,cy);
   for(int i=0;i<n;i++)ax[i]+=t*cx[i];for(int j=0;j<m;j++)ay[j]+=t*cy[j];}
  double s=0;for(double z:ax)s+=z;for(double&z:ax)z/=s;s=0;for(double z:ay)s+=z;for(double&z:ay)z/=s;x=ax;y=ay;};
 for(int r=0;r<rounds;r++){fp(250);for(int p=0;p<2;p++){vector<double>&o=p?x:y;vector<pair<double,int>> sup;for(size_t i=0;i<o.size();i++)if(o[i]>0.002)sup.push_back({o[i],(int)i});
   auto val=[&](const St&s){Ev e=eval(k,*bk[p],s);double v=0;for(auto&q:sup){Out z=p?play(k,A,B,E[0][q.second],e):play(k,A,B,e,E[1][q.second]);double u=z.u+0.002*z.mar/10;v+=q.first*(p?-u:u);}return v;};
   vector<double>&me=p?y:x;int ns=S[p].size();vector<St> add;for(int q=0;q<24;q++){St s=(q%2)?rnd(k,*bk[p]):S[p][q<12?(max_element(me.begin(),me.end())-me.begin()):R(ns)];double v=val(s);for(int i=0;i<350;i++){St c=mut(k,*bk[p],s);double w=val(c);if(w>=v){v=w;s=c;}}add.push_back(s);}
   for(auto&s:add){S[p].push_back(s);E[p].push_back(eval(k,*bk[p],s));}}}
 fp(1200);
 Res r{};double pw=0,pl=0;int n=S[0].size(),m=S[1].size();
 for(int i=0;i<n;i++)if(x[i]>1e-4)for(int j=0;j<m;j++)if(y[j]>1e-4){double p=x[i]*y[j];Out o=play(k,A,B,E[0][i],E[1][j]);if(o.u>0)pw+=p;else if(o.u<0)pl+=p;else r.tie+=p;r.marg+=p*o.mar;double un=0,ch=0;
   for(auto&q:k.rp){int t=q.first;int a=E[0][i].tot[t],b=E[1][j].tot[t];if(!a&&!b)r.dead[t]+=p;else if(!a||!b){un++;if(max(a,b)<=3)ch++;}else r.contest[t]+=p;}r.uncon+=p*un/k.rp.size();r.cheap+=p*ch/k.rp.size();}
 double tot=pw+pl+r.tie;r.v=(pw-pl)/tot;r.tie/=tot;
 // guaranteed: a pure allocation beating every pooled reply
 r.det=false;for(int i=0;i<n&&!r.det;i++){bool ok=true;for(int j=0;j<m&&ok;j++)ok=M[i][j]>0.5;r.det=ok;}
 for(int j=0;j<m&&!r.det;j++){bool ok=true;for(int i=0;i<n&&ok;i++)ok=M[i][j]<-0.5;r.det=ok;}
 for(int p=0;p<2;p++){auto&o=p?y:x;double h=0;for(double z:o)if(z>1e-4)h-=z*log(z);r.ent+=exp(h)/2;}
 return r;}
int main(int c,char**v){int part=atoi(v[1]),of=atoi(v[2]),N=atoi(v[3]),rd=atoi(v[4]);
 map<int,int> cur={{PUR,6},{HAR,4},{TM,7},{EM,4},{FOC,6},{UNI,3}},f7={{PUR,8},{TM,7},{EM,7},{FOC,7},{UNI,6}},f8={{PUR,8},{TM,8},{EM,8},{FOC,7},{UNI,6}},h={{PUR,8},{TM,8},{EM,8},{UNI,6}},ar={{PUR,8},{TM,7},{EM,7},{ARC,7},{UNI,6}};
 vector<vector<Sp>> B={{{'P',7},{'P',6},{'P',3},{'E',4},{'E',3},{'C',4}},{{'P',7},{'P',3},{'P',3},{'P',3},{'T',5},{'E',4},{'E',3}},{{'P',9},{'P',8},{'P',3},{'P',3},{'E',3},{'E',3}},{{'P',11},{'P',4},{'P',3},{'E',3}},
  {{'C',9},{'C',8},{'C',5},{'C',4},{'E',4}},{{'P',10},{'P',7},{'T',4},{'E',4}},{{'P',6},{'P',5},{'P',4},{'P',3},{'T',6},{'E',4},{'C',4}},{{'P',5},{'P',5},{'P',4},{'E',3}}};
 const char*nm[]={"S5Sam","S5Lau","S6Sam","S6Lau","S7a","S7b","S8a","S8b"};

 int NP=atoi(v[5]);int CAP=NP==3?18:14;
 vector<Pk> K4;{map<int,int> c3={{PUR,8},{HAR,5},{TM,9},{EM,5},{FOC,7},{UNI,4}},c4={{PUR,8},{HAR,6},{TM,9},{EM,6},{FOC,7},{UNI,5}};auto f=f7,a=ar,hh=h,g8=f8;hh[FOC]=7;if(NP==4){f[HAR]=6;a[HAR]=6;hh[HAR]=6;g8[HAR]=6;}
 K4={{"current",1,0,0,0,0,2,0,NP==3?c3:c4},{"hybrid",0,0,0,0,0,1,1,hh},{"C1",0,0,3,1,0,0,1,f},{"C2",0,0,5,0,0,0,1,g8},{"C3",0,0,0,1,0,0,1,f},{"C4",0,0,3,1,0,0,1,a},{"New",0,1,3,1,0,0,1,a}};}
 for(int job=0;job<48;job++){if(job%of!=part)continue;mt19937 g(500+job);vector<vector<Sp>> bs;bool ok=false;
  while(!ok){bs.clear();int u[4]={};vector<int> id={0,1,2,3,4,5,6,7};shuffle(id.begin(),id.end(),g);for(int p=0;p<NP;p++){auto z=B[id[p]];shuffle(z.begin(),z.end(),g);int c=0;vector<Sp> o;for(auto&q:z)if(c+q.n<=CAP){c+=q.n;q.e=g()%4;if(q.t=='P'||q.t=='C')u[q.e]+=q.n;o.push_back(q);}bs.push_back(o);}ok=true;for(int e=0;e<4;e++)if(u[e]>15)ok=false;}
  for(auto&k:K4){rng.seed(job);vector<Bk> b;vector<vector<Ev>> E(NP);vector<vector<int>> H(NP);for(int p=0;p<NP;p++){b.push_back(mk(k,bs[p]));for(int i=0;i<N;i++)E[p].push_back(eval(k,b[p],rnd(k,b[p])));H[p]={0};}
   auto res=[&](vector<const Ev*>&e,vector<double>&out,int*un,int*ch,int*de){vector<int> rp(NP,0),so(NP,0);for(auto&q:k.rp){int t=q.first;vector<int> top;for(int p=0;p<NP;p++){if(!e[p]->tot[t])continue;if(top.empty())top={p};else{int c=cmpT(k,*e[p],*e[top[0]],t);if(c>0)top={p};else if(!c)top.push_back(p);}}
      int n=0;for(int p=0;p<NP;p++)n+=e[p]->tot[t]>0;if(un){if(!n)(*de)++;else if(n==1){(*un)++;if(e[top[0]]->tot[t]<=3)(*ch)++;}}for(int p:top)rp[p]+=q.second;if(top.size()==1)so[top[0]]++;}
     int bst=-1;vector<int> w;auto better=[&](int a,int c){if(rp[a]!=rp[c])return rp[a]>rp[c]?1:-1;if(!k.chain)return 0;if(so[a]!=so[c])return so[a]>so[c]?1:-1;if(b[a].tot!=b[c].tot)return b[a].tot>b[c].tot?1:-1;if(b[a].cnt!=b[c].cnt)return b[a].cnt>b[c].cnt?1:-1;return b[a].big>b[c].big?1:b[a].big<b[c].big?-1:0;};
     (void)bst;for(int p=0;p<NP;p++){if(w.empty())w={p};else{int c=better(p,w[0]);if(c>0)w={p};else if(!c)w.push_back(p);}}out.assign(NP,0);for(int p:w)out[p]=1.0/w.size();};
   vector<const Ev*> e(NP);vector<double> o;
   for(int it=0;it<rd;it++)for(int p=0;p<NP;p++){vector<vector<int>> sm(24,vector<int>(NP));for(auto&z:sm)for(int q=0;q<NP;q++){int L=H[q].size();z[q]=H[q][L/3+R(L-L/3)];}double bv=-1;int bi=0;for(int i=0;i<N;i++){double s=0;for(auto&z:sm){for(int q=0;q<NP;q++)e[q]=&E[q][z[q]];e[p]=&E[p][i];res(e,o,0,0,0);s+=o[p];}if(s>bv)bv=s,bi=i;}H[p].push_back(bi);}
   vector<double> W(NP,0);int un=0,ch=0,de=0;for(int i=0;i<4000;i++){for(int q=0;q<NP;q++){int L=H[q].size();e[q]=&E[q][H[q][L/3+R(L-L/3)]];}res(e,o,&un,&ch,&de);for(int q=0;q<NP;q++)W[q]+=o[q]/4000;}
   int bs1=0;for(int p=1;p<NP;p++)if(b[p].score>b[bs1].score)bs1=p;double nt=4000.0*k.rp.size();printf("%s\t%.3f\t%.3f\t%.3f\t%.3f\t%.3f\t%.3f\n",k.id.c_str(),*max_element(W.begin(),W.end()),*min_element(W.begin(),W.end()),W[bs1],un/nt,ch/nt,de/nt);}}
}