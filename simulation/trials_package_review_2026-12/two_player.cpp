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
 vector<Pk> K={{"current",1,0,0,0,0,2,0,cur},{"hybrid",0,0,0,0,0,1,1,h},{"C1",0,0,3,1,0,0,1,f7},{"C2",0,0,5,0,4,0,1,f8},{"C3",0,0,0,1,4,0,1,f7},{"C4",0,0,3,1,0,0,1,ar},
  {"C1+once",0,1,3,1,0,0,1,f7},{"C4+once",0,1,3,1,0,0,1,ar},{"C1+mark",0,0,3,1,4,0,1,f7},{"C1+once+mark",0,1,3,1,4,0,1,f7},{"C4+once+mark",0,1,3,1,4,0,1,ar},{"current+once",1,1,0,0,0,2,0,cur}};
 vector<vector<Sp>> B={{{'P',7},{'P',6},{'P',3},{'E',4},{'E',3},{'C',4}},{{'P',7},{'P',3},{'P',3},{'P',3},{'T',5},{'E',4},{'E',3}},{{'P',9},{'P',8},{'P',3},{'P',3},{'E',3},{'E',3}},{{'P',11},{'P',4},{'P',3},{'E',3}},
  {{'C',9},{'C',8},{'C',5},{'C',4},{'E',4}},{{'P',10},{'P',7},{'T',4},{'E',4}},{{'P',6},{'P',5},{'P',4},{'P',3},{'T',6},{'E',4},{'C',4}},{{'P',5},{'P',5},{'P',4},{'E',3}}};
 const char*nm[]={"S5Sam","S5Lau","S6Sam","S6Lau","S7a","S7b","S8a","S8b"};
 int job=0;for(int i=0;i<8;i++)for(int j=i+1;j<8;j++)for(int d=0;d<3;d++){
  mt19937 g(1000*i+10*j+d);vector<Sp> a,b;bool ok=false;for(int tr=0;tr<20000&&!ok;tr++){a=B[i];b=B[j];int u[4]={};auto as=[&](vector<Sp>&z){for(auto&q:z){q.e=g()%4;if(q.t=='P'||q.t=='C')u[q.e]+=q.n;}};as(a);as(b);
    if(i==4||j==4){auto&z=i==4?a:b;for(int e=0;e<4;e++)u[e]=0;for(int q=0;q<4;q++)z[q].e=q;for(auto*zz:{&a,&b})for(auto&q:*zz)if(q.t=='P'||q.t=='C')u[q.e]+=q.n;}
    ok=true;for(int e=0;e<4;e++)if(u[e]>15)ok=false;}
  if(!ok){if(part==0&&d==0)fprintf(stderr,"skip %s %s\n",nm[i],nm[j]);continue;}
  if(job++%of!=part)continue;
  for(auto&k:K){rng.seed(99+job);Bk A=mk(k,a),C=mk(k,b);Res r=solve(k,A,C,N,rd);
   printf("%s\t%s\t%s\t%d\t%d\t%d\t%d\t%d\t%d\t%d\t%.4f\t%.4f\t%d\t%.3f\t%.2f\t%.3f\t%.3f",k.id.c_str(),nm[i],nm[j],d,(i/2==j/2),A.score,C.score,A.tot,C.tot,A.W*100+C.W,r.v,r.tie,r.det,r.marg,r.ent,r.uncon,r.cheap);
   for(auto&q:k.rp)printf("\t%d:%.2f:%.2f",q.first,r.dead[q.first],r.contest[q.first]);puts("");fflush(stdout);}}
}
