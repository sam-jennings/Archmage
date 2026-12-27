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
struct Out{float u;int mar;};

struct W{string id;int pw;int ptb;int cap;int arc;int tb;map<int,int> rp;int once;};
int pwr(const W&k,const Sp&x){ if(k.pw==0)return x.n+(x.t=='P'?k.ptb:0); if(x.t=='E')return 4*(x.n-2)+(x.n>=4); return 2*x.n-3+(x.t=='P'?k.ptb:0);}
typedef array<signed char,9> St; struct Ev{short tot[NT],big[NT];};
int NTk[5]={PUR,TM,EM,ARC,UNI};
bool can(int t,char c){return t==PUR?(c=='P'||c=='C'):t==TM?(c=='P'||c=='T'):t==EM?c=='E':true;}
Ev evalw(const W&k,const vector<Sp>&s,const St&a){Ev v;memset(&v,0,sizeof v);int en[NT],n[NT]={},ty[NT]={};bool bad[NT]={};
 for(size_t i=0;i<s.size();i++){int t=a[i];if(t<0)continue;n[t]++;int p=pwr(k,s[i]);v.tot[t]+=p;v.big[t]=max<int>(v.big[t],s[i].n);ty[t]|=s[i].t=='P'?1:s[i].t=='T'?2:s[i].t=='E'?4:8;if(t==PUR){if(n[t]>1&&en[t]!=s[i].e)bad[t]=true;en[t]=s[i].e;}}
 if(n[ARC]>1)bad[ARC]=true;if(n[UNI]&&__builtin_popcount(ty[UNI])<2)bad[UNI]=true;for(int t=0;t<NT;t++)if(bad[t])v.tot[t]=v.big[t]=-1;return v;}
Out playw(const W&k,const Bk&A,const Bk&B,const Ev&a,const Ev&b){int m=0,f=0;for(auto&q:k.rp){int t=q.first;int x=a.tot[t],y=b.tot[t];int c=x>y?1:x<y?-1:0;if(!c&&x&&k.tb)c=a.big[t]>b.big[t]?1:a.big[t]<b.big[t]?-1:0;m+=c*q.second;f+=c;}
 int s=m>0?1:m<0?-1:0;if(!s)s=f>0?1:f<0?-1:0;if(!s)s=A.cnt>B.cnt?1:A.cnt<B.cnt?-1:0;if(!s)s=A.big>B.big?1:A.big<B.big?-1:0;return{(float)s,m};}
struct Res{double v,tie,marg,uncon,cheap,ent;bool det;map<int,double> dead,contest;};
Res solvew(const W&k,const Bk&A,const Bk&B){const Bk*bk[2]={&A,&B};vector<Ev> E[2];
 for(int p=0;p<2;p++){set<vector<short>> seen;St a;a.fill(-1);auto&s=bk[p]->s;function<void(int,int)> go=[&](int i,int u){if(i==(int)s.size()){if(!u)return;Ev e=evalw(k,s,a);vector<short> key;for(int t=0;t<NT;t++){if(e.tot[t]<0)return;key.push_back(e.tot[t]);key.push_back(e.big[t]);}if(seen.insert(key).second)E[p].push_back(e);return;}
   for(auto&q:k.rp)if(can(q.first,s[i].t)&&u<k.cap){a[i]=q.first;go(i+1,u+1);}a[i]=-1;go(i+1,u);};go(0,0);}
 // double oracle, exact best responses over the full enumerated sets
 vector<int> I[2];for(int p=0;p<2;p++)for(int i=0;i<20;i++)I[p].push_back(R(E[p].size()));vector<double> x,y;vector<vector<float>>M;double ub=1,lb=-1;
 for(int r=0;r<120;r++){for(auto&z:I){sort(z.begin(),z.end());z.erase(unique(z.begin(),z.end()),z.end());}int n=I[0].size(),m=I[1].size();M.assign(n,vector<float>(m));for(int i=0;i<n;i++)for(int j=0;j<m;j++){Out o=playw(k,A,B,E[0][I[0][i]],E[1][I[1][j]]);M[i][j]=o.u;}
  vector<double> rx(n,0),ry(m,0),ax(n,0),ay(m,0),cx(n,1.0/n),cy(m,1.0/m);auto norm=[](vector<double>&r,vector<double>&c){double s=0;for(double z:r)s+=z;for(size_t i=0;i<r.size();i++)c[i]=s>0?r[i]/s:1.0/r.size();};
  for(int t=1;t<=1200;t++){vector<double> g(n,0),h(m,0);for(int i=0;i<n;i++)for(int j=0;j<m;j++)g[i]+=cy[j]*M[i][j];double v=0;for(int i=0;i<n;i++)v+=cx[i]*g[i];for(int i=0;i<n;i++)rx[i]=max(0.0,rx[i]+g[i]-v);norm(rx,cx);for(int i=0;i<n;i++)if(cx[i]>1e-9)for(int j=0;j<m;j++)h[j]-=cx[i]*M[i][j];v=0;for(int j=0;j<m;j++)v+=cy[j]*h[j];for(int j=0;j<m;j++)ry[j]=max(0.0,ry[j]+h[j]-v);norm(ry,cy);for(int i=0;i<n;i++)ax[i]+=t*cx[i];for(int j=0;j<m;j++)ay[j]+=t*cy[j];}
  double s=0;for(double z:ax)s+=z;for(double&z:ax)z/=s;s=0;for(double z:ay)s+=z;for(double&z:ay)z/=s;x=ax;y=ay;
  double bu=-9,bl=9;int bi=0,bj=0;for(size_t i=0;i<E[0].size();i++){double v=0;for(int j=0;j<m;j++)if(y[j]>1e-4)v+=y[j]*playw(k,A,B,E[0][i],E[1][I[1][j]]).u;if(v>bu)bu=v,bi=i;}
  for(size_t j=0;j<E[1].size();j++){double v=0;for(int i=0;i<n;i++)if(x[i]>1e-4)v+=x[i]*playw(k,A,B,E[0][I[0][i]],E[1][j]).u;if(v<bl)bl=v,bj=j;}
  ub=bu;lb=bl;if(bu-bl<0.02||r==119)break;I[0].push_back(bi);I[1].push_back(bj);}
 Res r{};r.v=(ub+lb)/2;r.ent=ub-lb;
 int n=x.size(),m=y.size();for(int i=0;i<n;i++)for(int j=0;j<m;j++){double p=x[i]*y[j];if(p<1e-7)continue;auto&a=E[0][I[0][i]],&b=E[1][I[1][j]];Out o=playw(k,A,B,a,b);if(!o.u)r.tie+=p;r.marg+=p*o.mar;int un=0;for(auto&q:k.rp){int t=q.first;if(!a.tot[t]&&!b.tot[t])r.dead[t]+=p;else if(!a.tot[t]||!b.tot[t])un++;else r.contest[t]+=p;}r.uncon+=p*un/k.rp.size();}
 double h=0;for(double z:x)if(z>1e-3)h-=z*log(z);double h2=0;for(double z:y)if(z>1e-3)h2-=z*log(z);r.cheap=(exp(h)+exp(h2))/2;r.det=fabs(r.v)>.985;return r;}
int main(int c,char**v){int part=atoi(v[1]),of=atoi(v[2]),N=atoi(v[3]),rd=atoi(v[4]);
 map<int,int> cur={{PUR,6},{HAR,4},{TM,7},{EM,4},{FOC,6},{UNI,3}},f7={{PUR,8},{TM,7},{EM,7},{FOC,7},{UNI,6}},f8={{PUR,8},{TM,8},{EM,8},{FOC,7},{UNI,6}},h={{PUR,8},{TM,8},{EM,8},{UNI,6}},ar={{PUR,8},{TM,7},{EM,7},{ARC,7},{UNI,6}};
 map<int,int> A7={{PUR,8},{TM,7},{EM,7},{ARC,7},{UNI,6}},FL={{PUR,1},{TM,1},{EM,1},{ARC,1},{UNI,1}};
 vector<W> K={{"W-size",0,0,99,1,1,A7},{"W-size+1PT",0,1,99,1,1,A7},{"W-2n3",1,0,99,1,1,A7},{"W-2n3+1",1,1,99,1,1,A7},{"W-size-cap4",0,0,4,1,1,A7},{"W-size-cap3",0,0,3,1,1,A7},{"W-size-flat",0,0,99,1,1,FL},{"W-size-flat-cap4",0,0,4,1,1,FL},{"W-2n3-cap4",1,0,4,1,1,A7}};
 vector<vector<Sp>> B={{{'P',7},{'P',6},{'P',3},{'E',4},{'E',3},{'C',4}},{{'P',7},{'P',3},{'P',3},{'P',3},{'T',5},{'E',4},{'E',3}},{{'P',9},{'P',8},{'P',3},{'P',3},{'E',3},{'E',3}},{{'P',11},{'P',4},{'P',3},{'E',3}},
  {{'C',9},{'C',8},{'C',5},{'C',4},{'E',4}},{{'P',10},{'P',7},{'T',4},{'E',4}},{{'P',6},{'P',5},{'P',4},{'P',3},{'T',6},{'E',4},{'C',4}},{{'P',5},{'P',5},{'P',4},{'E',3}}};
 const char*nm[]={"S5Sam","S5Lau","S6Sam","S6Lau","S7a","S7b","S8a","S8b"};
 int job=0;for(int i=0;i<8;i++)for(int j=i+1;j<8;j++)for(int d=0;d<3;d++){
  mt19937 g(1000*i+10*j+d);vector<Sp> a,b;bool ok=false;for(int tr=0;tr<20000&&!ok;tr++){a=B[i];b=B[j];int u[4]={};auto as=[&](vector<Sp>&z){for(auto&q:z){q.e=g()%4;if(q.t=='P'||q.t=='C')u[q.e]+=q.n;}};as(a);as(b);
    if(i==4||j==4){auto&z=i==4?a:b;for(int e=0;e<4;e++)u[e]=0;for(int q=0;q<4;q++)z[q].e=q;for(auto*zz:{&a,&b})for(auto&q:*zz)if(q.t=='P'||q.t=='C')u[q.e]+=q.n;}
    ok=true;for(int e=0;e<4;e++)if(u[e]>15)ok=false;}
  if(!ok){if(part==0&&d==0)fprintf(stderr,"skip %s %s\n",nm[i],nm[j]);continue;}
  if(job++%of!=part)continue;
  Pk pk{"x",0,1,0,0,0,0,1,{}};for(auto&k:K){rng.seed(5+job);Bk A=mk(pk,a),C=mk(pk,b);Res r=solvew(k,A,C);
   printf("%s\t%s\t%s\t%d\t%d\t%d\t%d\t%d\t%d\t%d\t%.4f\t%.4f\t%d\t%.3f\t%.2f\t%.3f\t%.3f",k.id.c_str(),nm[i],nm[j],d,(i/2==j/2),A.score,C.score,A.tot,C.tot,0,r.v,r.tie,r.det,r.marg,r.cheap,r.uncon,r.ent);
   for(auto&q:k.rp)printf("\t%d:%.2f:%.2f",q.first,r.dead[q.first],r.contest[q.first]);puts("");fflush(stdout);}}
}