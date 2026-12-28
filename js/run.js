'use strict';
// ───────────── A run: eight events, two bosses, one car ─────────────
const LAST=7,isBoss=s=>s%4===3;
let run=meta.run;
function rr(){run.rs=run.rs+0x6D2B79F5>>>0;let t=run.rs;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rpick=a=>a[rr()*a.length|0],rshuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rr()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const saveRun=()=>{meta.run=run;keep()};
const runStats=()=>makeStats(run.car,run.parts,{heat:run.heat,tough:run.tough});
function newRun(car,heat,daily){const diff=daily?1:meta.diff;const sd=daily||(Math.random()*4294967295>>>0);run={id:Date.now().toString(36),start:Date.now(),seed:sd,rs:sd,car,heat,diff,daily:daily||0,stage:0,parts:{},guns:[{id:daily?carById(car).gun:startGun(carById(car)),l:!daily&&gunMark(startGun(carById(car)))>=5?2:1}],scrap:20+30*perk('purse'),rerolls:1+perk('reroll'),kills:0,bosses:0,sp:0,revUsed:0,fixes:0,cards:null,shop:null,offer:null};run.hp=runStats().maxhp;deal();saveRun()}
const dailySeed=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function deal(){ // the events you can choose from next, and the shop
 const s=run.stage;run.cards=[];
 const pickTrack=()=>{const o=openTracks();if(trackOpen('gen')&&rr()<.3){const g=1e10+(rr()*1e9|0),look=rpick(o).look;return{gen:g,look}}if(run.daily)return rpick(o).id;return rpick([...o,...keptTracks()].flatMap(t=>Array(meta.votes[t.id]>0?6:meta.votes[t.id]<0?1:3).fill(t.id)))},sky=t=>{const L=LOOKS[t.look||trackById(t).look];return rpick([...L.skies,L.skies[0]])};
 if(isBoss(s)){const order=rshuf(Object.keys(BOSSES)),k=order.find(b=>b!==run.lastBoss),t=(()=>{for(let i=0;i<30;i++){const t=pickTrack(),d=t.look?null:trackById(t);if(!d||!d.rail&&!d.cross)return t}return'palm'})();run.cards=[{type:'boss',boss:k,track:t,wx:sky(t),reward:'boss'}]}
 else{const pool=s===0?['sprint','swarm','brawl','drift']:['sprint','brawl','knockout','swarm','hunt','getaway','drift','outrun','trial'],ty=rshuf(pool).filter(t=>t!==run.lastType),n=3+perk('maps'),rw=rshuf(['part','gun','part','scrap','repair','gun']);
  // always offer at least one fight
  if(!ty.slice(0,n).some(t=>EVENTS[t].fight)){const i=ty.findIndex(t=>EVENTS[t].fight);[ty[0],ty[i]]=[ty[i],ty[0]]}
  for(let i=0;i<n;i++){const t=pickTrack(),danger=s>0&&rr()<.24,moon=(t.look||trackById(t).look)==='moon';let tw=null;if(s>0&&rr()<(danger?1:.42)){const g=!!t.gen,no=['sprint','trial','knockout','drift'].includes(ty[i]);tw=rpick(Object.keys(TWISTS).filter(k=>!(k==='floaty'&&moon)&&!(k==='crowd'&&no)&&!(k==='payday'&&no)&&!(k==='traffic'&&['outrun','swarm','knockout'].includes(ty[i]))&&!(k==='mirror'&&g)))}
   run.cards.push({type:ty[i],track:t,wx:sky(t),twist:tw,danger,reward:danger?'rare':rw[i]})}}
 const goods=[];for(const k of['part','part','gun']){const it=makeItem(k,0,goods);if(it)goods.push(it)}
 run.shop=goods.map(i=>({...i,cost:price(i)}))}
const price=i=>Math.round([34,58,92,140][i.k==='gun'?WEAPONS[i.id].rar:PART[i.id].rar]*(1+run.stage*.05)*runStats().shop*(run.heat>=4?1.25:1));
const gunHave=id=>run.guns.find(g=>g.id===id);
const canEvo=g=>g.l>=4&&!g.evo&&run.parts[WEAPONS[g.id].evo[0]];
function rollRar(boost){const L=runStats().luck+boost,w=RARITY.map((r,i)=>r[2]*Math.pow(1+L*.55,i));let t=rr()*w.reduce((a,b)=>a+b);for(let i=0;i<4;i++)if((t-=w[i])<=0)return i;return 0}
function makeItem(kind,boost,skip=[],min=0){
 const evo=run.guns.find(canEvo);if(evo&&!skip.some(s=>s.evo)&&(kind==='gun'||rr()<.5))return{k:'gun',id:evo.id,evo:1};
 if(kind==='gun'){const S=runStats(),c=Object.keys(WEAPONS).filter(id=>gunOpen(id)&&!skip.some(s=>s.id===id)&&(gunHave(id)?gunHave(id).l<4:run.guns.length<S.slots));if(c.length){const w=c.map(id=>gunHave(id)?1.6:WEAPONS[id].legend?.5:[1,.75,.45][WEAPONS[id].rar]);let t=rr()*w.reduce((a,b)=>a+b);for(let i=0;i<c.length;i++)if((t-=w[i])<=0)return{k:'gun',id:c[i]}}}
 for(let q=0;q<14;q++){const r=Math.max(min,rollRar(boost)),c=PARTS.filter(p=>p.rar===r&&partOpen(p)&&(run.parts[p.id]||0)<p.max&&!skip.some(s=>s.id===p.id));if(c.length)return{k:'part',id:rpick(c).id}}
 const any=PARTS.filter(p=>partOpen(p)&&(run.parts[p.id]||0)<p.max&&!skip.some(s=>s.id===p.id));return any.length?{k:'part',id:rpick(any).id}:null}
function makeOffer(kind,stars){const n=3+perk('choice')-(run.heat>=6?1:0),l=[];for(let i=0;i<n;i++){const it=makeItem(kind==='gun'?(i<2?'gun':'part'):kind==='boss'?(i===0?'gun':'part'):rr()<.22?'gun':'part',stars===3?1.1:stars===2?.4:0,l,kind==='rare'||kind==='boss'?1:0);if(it)l.push(it)}return l}
function gain(it){if(it.k==='gun'){const g=gunHave(it.id);if(it.evo){g.evo=1;progress(()=>bumpStat('evos'))}else if(g)g.l++;else run.guns.push({id:it.id,l:1});return}
 const p=PART[it.id],was=runStats().maxhp;if(it.id==='chaos'){for(let i=0;i<3;i++){const c=PARTS.filter(q=>q.rar===0&&partOpen(q)&&(run.parts[q.id]||0)<q.max);if(c.length){const x=rpick(c).id;run.parts[x]=(run.parts[x]||0)+1}}}
 run.parts[it.id]=(run.parts[it.id]||0)+1;const S=runStats();run.hp=clamp(run.hp+Math.max(0,S.maxhp-was),1,S.maxhp)}
function goEvent(i){note({kind:'choose',run:run.id,stage:run.stage,hp:Math.round(run.hp),offered:run.cards.map(q=>[q.type,q.danger?'danger':'',q.twist||'',q.reward].filter(Boolean).join(' ')),took:i});const c=run.cards[i],trk=typeof c.track==='object'?genTrack(c.track.gen,c.track.look):c.track;run.now=i;
 const pl=newPlayer({car:run.car,parts:run.parts,guns:run.guns,hp:run.hp,heat:run.heat,tough:run.tough});pl.sp=run.sp;pl.S.revive=Math.max(0,pl.S.revive-run.revUsed);
 if(c.type==='boss')lastBoss={spec:{...c,track:trk,depth:run.stage,heat:run.heat,diff:run.diff||0},car:run.car,parts:run.parts,guns:run.guns,tough:run.tough};startEvent({...c,track:trk,gen:typeof c.track==='object',depth:run.stage,heat:run.heat,diff:run.diff||0},pl,afterEvent);if(pl.S.nitroStart)me.boostStart=1}
function afterEvent(r,e){const c=run.cards[run.now];let S=P.S;run.sp=P.sp;run.revUsed+=P.used||0;run.kills+=e.kills;run.lastType=e.type;(run.hist=run.hist||[])[run.stage]=[e.type,r.ok?r.stars:0];const got=Math.round(e.scrap)+(r.ok?14+r.stars*12+run.stage*3:4);run.scrap+=got;
 if(r.wreck||P.hp<=0)return endRun(false,r);
 run.hp=P.hp;let note='';if(!r.ok){const d=Math.min(run.hp-1,16+run.stage*2);run.hp-=d;note='The car took '+Math.round(d)+' damage, and there is no reward this time.'}
 let grew=0;if(r.ok){const was=S.maxhp;run.tough=(run.tough||0)+(e.type==='boss'?TOUGH.boss:TOUGH.win);S=runStats();grew=Math.max(0,S.maxhp-was);run.hp=Math.min(S.maxhp,run.hp+grew)}
 if(r.ok)run.hp=Math.min(S.maxhp,run.hp+DIFF[run.diff||0].heal);
 if(e.type==='boss'&&r.ok){run.bosses++;run.lastBoss=e.boss;run.hp=Math.min(S.maxhp,run.hp+S.maxhp*(run.diff?.25:.35))}
 if(perk('patch'))run.hp=Math.min(S.maxhp,run.hp+4*perk('patch'));
 let kind=r.ok?c.reward:null;if(kind==='scrap'){const n=50+run.stage*10;run.scrap+=n;note='Bonus: '+n+' scrap.';kind=null}if(kind==='repair'){const h=Math.round(S.maxhp*.4);run.hp=Math.min(S.maxhp,run.hp+h);note='Repaired '+h+' health.';kind=null}
 run.offer=kind?makeOffer(kind,r.stars):null;run.result={track:r.track,rules:r.rules,mine:r.mine,ok:r.ok,stars:r.stars,text:r.text,name:e.def.name,got,note,grew,kills:e.kills,xp:e.xp};
 if(e.type==='boss'&&!r.ok){run.stage++;}else run.stage++;run.fixes=0;run.won=run.stage>LAST&&!run.won?1:run.won?2:0;deal();saveRun();screens.result()}
function endRun(won,r){const h=run.heat,b=Math.round(((r&&r.text==='You gave up'?0:TOUGH.try)+run.stage*9+run.kills*.12+run.bosses*22+(won||run.won?90:0))*(1+.1*perk('bolts'))*(1+.12*h)*DIFF[run.diff||0].bolts),info={won:won||!!run.won,stage:run.stage,kills:run.kills,bolts:b,heat:h,car:run.car,parts:run.parts,guns:run.guns,text:r&&r.text,daily:run.daily,boss:!won&&run.cards&&run.cards[run.now]&&run.cards[run.now].type==='boss'?run.cards[run.now].boss:''};
 note({kind:'run',run:run.id,won:info.won,stage:run.stage,lastType:r&&r.text==='You gave up'?'':run.cards&&run.cards[run.now]?run.cards[run.now].type:'',end:r?r.text:'finished',diff:run.diff||0,heat:h,car:run.car,daily:!!run.daily,guns:Object.fromEntries(run.guns.map(g=>[g.id,g.l+(g.evo?10:0)])),parts:run.parts,kills:run.kills,bosses:run.bosses,bolts:b,mins:run.start?r1((Date.now()-run.start)/60000):0,level:meta.level,perks:{...meta.perks}});
 if(!(r&&r.rules))markGoals();progress(()=>{meta.bolts+=b;meta.xp+=run.stage*8+(info.won?60:0);maxStat('bestStage',run.stage);if(info.won){bumpStat('runsWon');maxStat('heatWon',h);meta.heatMax=Math.max(meta.heatMax,Math.min(10,h+1))}if(run.daily){const s=run.stage*1000+run.kills;if(!meta.daily||meta.daily.day!==run.daily){meta.daily={day:run.daily,best:s};bumpStat('dailies')}else meta.daily.best=Math.max(meta.daily.best,s)}});
 run=null;meta.run=null;keep();screens.over(info)}
