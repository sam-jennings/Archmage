const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const url='file:///home/user/phone/out/index.html';let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
for(const [w,theme] of [[390,'dark'],[360,'light']]){
 const c=await b.newContext({viewport:{width:w,height:844},colorScheme:theme,deviceScaleFactor:1.5});const p=await c.newPage();
 p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});p.on('console',m=>m.type()==='error'&&console.log('con',m.text()));
 for(const n of [2,3]){
  await p.goto(url);await p.click(`[data-a=n][data-v="${n}"]`);
  await p.screenshot({path:`s-${w}-${n}-home.png`,fullPage:true});
  const gs=await p.$$eval('.games a',a=>a.map(x=>x.getAttribute('href').slice(1)));console.log(w,n,gs.join());
  for(const g of gs)for(const t of ['rules',...(g==='plain'?[]:['play']),'spells','notes']){
   await p.goto(url+`#${g}-${t}`);await p.waitForTimeout(60);
   const r=await p.evaluate(()=>({o:document.documentElement.scrollWidth-innerWidth,txt:document.querySelector('main').innerText,h1:document.querySelector('h1').innerText,
     small:[...document.querySelectorAll('button,.top a,.seg a,input,summary')].filter(e=>e.offsetHeight&&e.offsetHeight<44).length,
     clip:[...document.querySelectorAll('main *')].filter(e=>!e.closest('.fan')&&(e.getBoundingClientRect().right>innerWidth+1)).length}));
   ok(r.o<=0&&!r.clip,`overflow ${w} ${n} ${g}-${t} ${r.o} ${r.clip}`);ok(!r.small,`small target ${g}-${t} ${r.small}`);
   ok(!/undefined|null|NaN|—/.test(r.txt),`text ${n} ${g}-${t}`);
   if(n===2)ok(!/Warded|Uncle|third player/.test(r.txt),`3p text in 2p ${g}-${t}: ${r.txt.match(/.*(Warded|Uncle|third player).*/)}`);
   else ok(!/two of you|the other player\b/.test(r.txt),`2p text in 3p ${g}-${t}: ${r.txt.match(/.*(two of you|the other player\b).*/)}`);
   await p.screenshot({path:`s-${w}-${n}-${g}-${t}.png`,fullPage:true});
  }}
 await p.goto(url);await p.click('.wide');await p.waitForTimeout(60);ok(/Same energy, in a row/.test(await p.innerText('main'))&&await p.locator('.eg li').count()===14,'sheet');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sheet w');await p.screenshot({path:`f-${w}-sheet.png`,fullPage:true});await p.click('.top a');await p.waitForTimeout(60);ok(await p.locator('.games').count()===1,'back');
 // flows
 const go=async(n,h)=>{await p.goto(url);await p.click(`[data-a=n][data-v="${n}"]`);await p.goto(url+'#'+h);await p.waitForTimeout(50)};
 const T=()=>p.innerText('main');
 await go(2,'schism-play');await p.click('[data-a=sev][data-v="0"]');
 await p.click('[data-a=rift][data-v="1"]');await p.click('[data-a=rift][data-v=e]');await p.click('[data-a=rift][data-v="0"]');
 let t=await T();ok(/Sam chose 1 time and got the bigger share 1 time/.test(t)&&/Lauren chose 2 times and got the bigger share 1 time/.test(t),'rift sums '+t);
 await p.click('[data-a=unrift]');ok(/Round 3/.test(await T()),'undo');await p.click('[data-a=dr][data-v="1"]');ok(/Released Reserve/.test(await T()),'drought');
 await p.screenshot({path:`f-${w}-schism.png`,fullPage:true});
 await go(3,'schools-play');for(const i of [0,1,2])await p.locator('[data-a=school]').nth(i*3+i).click().catch(e=>console.log(e.message));
 t=await T();ok(/Your Schools/.test(t),'schools done');await p.screenshot({path:`f-${w}-schools.png`,fullPage:true});
 await p.click('[data-a=offer][data-v=rest]');ok(await p.locator('.card').count()===5,'rest 5');
 await p.click('[data-a=offer][data-v=random]');ok(await p.locator('.card').count()===5,'rand 5');
 await go(2,'rites-play');await p.click('[data-a=rite][data-k=binding][data-v="0"]');await p.click('[data-a=rite][data-k=ash][data-v="0"]');await p.click('[data-a=pts][data-v="3"]');
 ok(/Sam: 2 of 2, 5 points/.test(await T()),'rites sum');ok(await p.isDisabled('[data-a=rite][data-k=grave][data-v="0"]'),'limit');
 await p.click('[data-a=rite][data-k=silence][data-v="1"]');await p.click('[data-a=rite][data-k=dusk][data-v=x]');ok(await p.isDisabled('[data-a=rite][data-k=dusk][data-v="1"]'),'silenced');
 await p.screenshot({path:`f-${w}-rites.png`,fullPage:true});
 for(const n of [2,3]){await go(n,'duels-play');await p.click('[data-v=imprint]');await p.click('[data-a=res][data-v="2"]');t=await T();ok(/Warded coin/.test(t)===(n===3),'ward');await p.screenshot({path:`f-${w}-${n}-duel.png`,fullPage:true});await p.click('[data-a=logduel]');ok(/Duels so far: 1/i.test(await T()),'log')}
 await p.goto(url+'#duels-notes');await p.waitForTimeout(50);await p.fill('textarea[data-k=q0]','Sam <b>x</b> & "q"');await p.click('[data-a=now][data-k=started]');
 await p.reload();ok(await p.inputValue('textarea[data-k=q0]')==='Sam <b>x</b> & "q"','persist');ok(await p.inputValue('[data-k=started]'),'now');
 await p.click('[data-a=copy]');await p.waitForTimeout(100);t=await p.inputValue('#copytext');ok(/Duels: 1/.test(t)&&/part of the game/.test(t),'copy '+t);
 await p.click('[data-a=reset]');ok(await p.inputValue('textarea[data-k=q0]')!=='','one tap keeps');await p.click('[data-a=reset]');ok(await p.inputValue('textarea[data-k=q0]')==='','reset');
 // theme override
 await p.evaluate(()=>document.documentElement.dataset.theme='light');ok(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor)==='rgb(244, 238, 224)','light');
 await c.close();}
// fake db: two phones
{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
 await p.addInitScript(()=>{window.W=[];let cb;const D={'2-plain':{q0:{v:'from the other phone',t:5}}};const snap=()=>({metadata:{fromCache:false},docs:Object.entries(D).map(([id,d])=>({id,data:()=>Object.freeze(d)}))});
  window.push=(id,o)=>{D[id]={...D[id],...o};cb(snap())};
  window.claude={use:async()=>({doc:x=>({set:async o=>{W.push([x,o]);D[x.split('/')[1]]=o;cb(snap())}}),collection:n=>({onSnapshot:f=>{cb=f;setTimeout(()=>f(snap()),200)},add:async o=>W.push([n,o])})})}});
 await p.goto('file:///home/user/phone/out/index.html#plain-notes');await p.fill('textarea[data-k=q1]','early typing');await p.waitForTimeout(1800);
 ok(await p.inputValue('textarea[data-k=q0]')==='from the other phone','remote in');const W=await p.evaluate(()=>W);console.log('writes',W.length,JSON.stringify(W[W.length-1]));
 ok(W.length>=1&&W.length<=2&&W.at(-1)[1].q0&&W.at(-1)[1].q1,'merged write');
 await p.focus('textarea[data-k=q1]');await p.evaluate(()=>push('2-plain',{q2:{v:'live',t:Date.now()}}));ok(await p.inputValue('textarea[data-k=q2]')==='live','live');ok(await p.inputValue('textarea[data-k=q1]')==='early typing','keep focus');
 await p.waitForTimeout(1500);console.log('idle writes',await p.evaluate(()=>W.length));}
console.log('bad',bad);await b.close()})();
