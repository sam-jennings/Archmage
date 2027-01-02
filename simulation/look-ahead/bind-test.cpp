// Does a way of binding win more? bind-test PLAYERS SECONDS SEED RULES PLAYER OTHERS [CHANGE] : the same deals with one seat binding the old way, then with CHANGE (usually binds=2). Everyone else binds as OTHERS says.
#define NOMAIN
#include "sim.cpp"
int main(int c,char**a){int n=atoi(a[1]),S=atoi(a[2]);u64 seed=atoll(a[3]);setPlayers(n);tables();setRules(a[4]);FAST=parseCfg("blind=3/depth=3/width=4/big=0/w=3");LIGHT=FAST;LIGHT.depth=LIGHT.width=2;TEMP=n==2?16:n==3?8:6;int J=getenv("JOBS")?atoi(getenv("JOBS")):4;
 Cfg A=parseCfg(a[5]),O=parseCfg(a[6]),B=parseCfg(string(a[5])+"/"+(c>7?a[7]:"binds=2"));std::atomic<int> nx{0};std::mutex mu;int m=0,df=0;double w=0,ww=0,p=0,pp=0,wo=0,so=0;auto t0=time(0);vector<std::thread> th;
 for(int j=0;j<J;j++)th.emplace_back([&]{while(time(0)-t0<S){int t=nx++;int me=t%n;vector<Cfg> ca(n,O),cb;ca[me]=A;cb=ca;cb[me]=B;u64 sd=seed*1000000+t;Game q;deal(q,n,sd);q.order(0,q.ord);bool same=toBind(q,A,me)==toBind(q,B,me);
  auto res=[&](const Game&g,double&win){int mn=score(g.p[me].b),b=0,e=1;for(int i=0;i<n;i++)if(i!=me){int s=score(g.p[i].b);b=std::max(b,s);e+=s==mn;}win=mn>=b?1.0/e:0;return mn;};double x=0,y=0,wa,wb;int sa;
  if(!same||t%4==0){Game ga=run(n,sd,ca);sa=res(ga,wa);if(!same){Game gb=run(n,sd,cb);int sb=res(gb,wb);x=wb-wa;y=sb-sa;}}std::lock_guard<std::mutex>l(mu);m++;df+=!same;w+=x;ww+=x*x;p+=y;pp+=y*y;}});for(auto&t:th)t.join();
 printf("%dp %-18s %-22s deals %6d differ %2.0f%% | win %+.2f%% (se %.2f) pts %+.2f (se %.2f)\n",n,a[4],a[5],m,100.*df/m,100*w/m,100*sqrt(ww)/m,p/m,sqrt(pp)/m);}
