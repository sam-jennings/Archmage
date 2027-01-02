// Compare trials.cpp's scoring with the companion's own resolver. node check.mjs TRIALS_DIR < json
import fs from 'node:fs'; const d=process.argv[2]; const {deriveState}=await import(d+'/engine/power.js'); const {resolveProfile}=await import(d+'/engine/resolve.js');
const P={Rulebook:'current-draft',C1:'c1-coherent-claim',Undivided:'undivided-power',Duel:'undivided-duel'}; const mod={}; for(const k in P)mod[k]=(await import(`${d}/rulesets/${P[k]}.js`)).default;
for(const o of mod.Rulebook.options)o.apply(mod.Rulebook.config);
const dom=['void','flux','radiance','aether','echo','transformation','enchantment'],ty={C:'conjuration',T:'transfiguration',P:'perfect_transmutation',E:'enchantment'};
let n=0,bad=0,by={};
for(const l of fs.readFileSync(0,'utf8').trim().split('\n')){const g=JSON.parse(l),N=g.p.length,k=g.k==='Undivided'&&N===2?'Duel':g.k,m=mod[k],hy=k!=='Rulebook';
 const T=['energy_purity','energy_harmony',hy?'transformation_mastery':'transformation',hy?'enchantment_mastery':'enchantment','focused_power','universal_power','archspell','complete_mastery'];
 const S={},A={};g.p.forEach((p,i)=>{const id='p'+i;S[id]=deriveState(m.config,p.s.map((s,j)=>({id:'s'+j,type:ty[s[0]],size:s[1],energy_domain:'CP'.includes(s[0])?dom[s[2]]:undefined})),{playerId:id,extras:m.extras||{}});A[id]={player_id:id,normal:{},wild:{}};p.a.forEach((r,t)=>{const o={};r.forEach((x,q)=>{if(x)o[dom[q]]=x});if(Object.keys(o).length)A[id].normal[T[t]]=o;if(p.w[t])A[id].wild[T[t]]=p.w[t];});});
 const r=resolveProfile(m.config,S,A,N,m.extras||{});n++;by[N+k]=(by[N+k]||0)+1;const ok=r.valid&&g.p.every((p,i)=>r.player_results['p'+i].recognition_points===p.rp);
 const w=g.p.map((p,i)=>r.player_results['p'+i]); const pl=w.map(x=>x.place??x.final_place??x.rank); const ok2=pl[0]===undefined||g.p.every((p,i)=>(p.o>0)===(pl[i]===1));
 if(!ok||!ok2){if(bad++<2)console.log(k,N,g.p.map(p=>[p.rp,p.o]),w.map(x=>x.recognition_points),pl)}}
console.log(n,'checked',bad,'differ',by);
