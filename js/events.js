'use strict';
// ───────────── Event types ─────────────
// Each event has a goal, whether weapons are live (fight), and how many stars you earned.
// spec: {type, track, wx, twist, depth 0-8, heat, danger}
const nth=n=>n+(n%100>3&&n%100<21?'th':['th','st','nd','rd'][n%10]||'th');
const fmt=t=>{const m=t/60|0,s=t-m*60;return m+':'+s.toFixed(2).padStart(5,'0')};
const score=c=>c.out?-1e6+c.out:c.done?1e9-c.done:absS(c);
const ranked=()=>cars.filter(c=>c.role==='me'||c.role==='rival').sort((a,b)=>score(b)-score(a));
const place=()=>ranked().indexOf(me)+1;
function grid(n,role,o={}){const pal=COLORS.filter((_,i)=>i!==save.car),my=o.last===undefined?Math.min(5,n):o.last;for(let i=0;i<n;i++){const slot=i<my?i:i+1;addCar({s:-4-slot*3,off:(slot&1?1:-1)*2.9,color:o.color||pal[i%pal.length],body:o.body!==undefined?o.body:(i*5+1+E.depth)%KINDS.length,no:o.cop?'':[7,3,88,22,5,41,9][i%7],role,name:NAMES[1+i%7],skill:E.skill*(1.03-i*.016),hp:(o.hp||1)*E.foeHp,foe:!!o.hp,cop:o.cop})}return my}
function meCar(slot){const c=carById(P.car);addCar({s:-4-slot*3,off:(slot&1?1:-1)*2.9,color:save&&c.cop?0x2b3a4a:COLORS[save.car],body:c.body,no:1,art:ART.wrap,role:'me',name:'You',size:c.m.size||1,cop:c.cop})}
const raceEnd=()=>{const p=place();E.end(p<=E.need,p===1?3:p<=E.need?(p<=(E.need+1)/2?2:1):0,p===1?'You win':'You came '+nth(p))};
const goalText=(t,d)=>EVENTS[t].goal.replace('{n}',DIFF[d].need);
const timer=()=>Math.max(0,E.limit-E.t);
const EVENTS={
 sprint:{name:'Sprint',col:'#2f9bff',goal:'Finish in the top {n}. First place earns 3 stars.',laps:2,setup(){meCar(grid(7,'rival'))},lap(){raceEnd()},hud:()=>[nth(place()),'/'+ranked().length,lapText()]},
 brawl:{name:'Combat race',col:'#f2543d',fight:1,rivalGuns:1,rivalsBack:1,goal:'A race where everyone is armed. Finish in the top {n}.',laps:2,setup(){meCar(grid(7,'rival',{hp:150}))},lap(){raceEnd()},hud:()=>[nth(place()),'/'+ranked().length,lapText()]},
 knockout:{name:'Knockout',col:'#b06cf0',goal:'When the clock hits zero, last place is out. Be the last one left.',setup(){meCar(grid(7,'rival'));E.limit=E.wait=KO[0];E.nOut=0;E.beat=0},
  tick(){const left=E.limit-E.t,n=Math.ceil(left);if(n<=5&&n>0&&n!==E.beat){sfx('tick',null,n);if(n<=3){if(innerHeight>500)flash(n,.8);if(koLast()===me&&!calm)shake=Math.max(shake,.25)}}E.beat=n;
   if(left<=0){const r=koLeft(),l=r[r.length-1];E.t=0;E.nOut++;E.limit=E.wait=Math.max(KO[3],KO[1]-(E.nOut-1)*KO[2]);const more=r.length-1;if(l===me)return E.end(r.length<=E.need,r.length===2?2:r.length<=E.need?1:0,'You were '+nth(r.length)+' of 8');l.out=8-more;l.dead=true;l.m.visible=false;boom(l,3);burst(l,16,l.color,.8);sfx('out',l);flash(l.name+' is out',1.4);if(more===1)E.end(true,3,'Last one standing')}},hud:()=>{const r=koLeft();return[nth(r.indexOf(me)+1),'/'+r.length,r.length>2?r.length+' cars left':'Just the two of you']}},
 swarm:{name:'Swarm',col:'#ffb000',fight:1,swarm:1,goal:'Survive until the timer runs out. Wreck plenty for more stars.',setup(){meCar(0);E.limit=42+Math.min(8,E.depth*4);E.target=24+E.depth*14;E.sp=1},
  tick(dt){const f=E.t/E.limit;if((E.sp-=dt)<=0){E.sp=lerp(2.1,.95,f)/(.85+E.depth*.13)/(E.tw.crowd?1.6:1)/DIFF[E.diff].more;const s=absS(me)+20+Math.random()*15,o=()=>(Math.random()-.5)*11,r=Math.random();const kind=r<.62?'dart':r<.78?'spit':r<.92?'bomb':'turret';if(foes.length<(touch?42:64)){if(kind==='dart'){const n=2+(f>.5)+(E.depth>3);for(let i=0;i<n;i++)addFoe('dart',s+i*1.5,o())}else addFoe(kind,s,kind==='turret'?(Math.random()<.5?-6:6):o())}}
   if(f>.45&&!E.tank){E.tank=1;addFoe('tank',absS(me)+24,0)}if(E.depth>3&&f>.75&&E.tank===1){E.tank=2;addFoe('tank',absS(me)+24,2)}
   if(E.t>=E.limit)E.end(true,E.kills>=E.target?3:E.kills>=E.target*.6?2:1,E.kills+' wrecked')},hud:()=>[Math.ceil(timer()),'s','Wrecked '+E.kills+' of '+E.target]},
 hunt:{name:'Bounty hunt',col:'#e8574a',fight:1,goal:'Chase down and wreck the marked cars before time runs out.',setup(){meCar(7);const n=E.target=E.tw.crowd?7:5;for(let i=0;i<n;i++)addCar({s:14+i*9,off:(i&1?1:-1)*2.6,color:0x23262a,body:(i*3+2)%KINDS.length,no:'$',role:'flee',name:'Target',skill:.84+E.depth*.008,hp:180*E.foeHp,foe:1});E.limit=66+n*3},
  tick(dt){for(const c of cars)if(c.role==='flee'&&!c.dead&&(c.shootT-=dt)<0){c.shootT=4+Math.random()*3;if(absS(c)-absS(me)<20&&absS(c)>absS(me)){const p=roadAt(absS(c)-3,c.d);zones.push({k:'mine',x:p.x,y:p.y,z:p.z,r:1.9,t:8,arm:.6,dmg:12,team:1})}}const l=cars.filter(c=>c.role==='flee'&&!c.dead).length;if(!l)return E.end(true,timer()>12?3:2,'All targets wrecked');if(E.t>=E.limit){const got=E.target-l;E.end(got>=E.target-2,got>=E.target-2?1:0,got+' of '+E.target+' wrecked')}},hud:()=>{const l=cars.filter(c=>c.role==='flee'&&!c.dead),g=l.map(c=>absS(c)-absS(me)).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];return[Math.ceil(timer()),'s','Targets left: '+l.length+(l.length?', nearest '+Math.round(Math.abs(g)*2)+' m '+(g>=0?'ahead':'behind'):'')]}},
 getaway:{name:'Getaway',col:'#3f6bff',fight:1,rivalsBack:1,goal:'Finish every lap with the police on your tail.',laps:2,setup(){meCar(0);const n=(E.tw.crowd?5:3)+(E.depth>4?1:0);for(let i=0;i<n;i++)addCar({s:-16-i*5,off:(i%3-1)*3.4,color:0xf4f6f8,body:2,no:'',role:'cop',name:'Police',skill:.95+E.depth*.01,hp:110*E.foeHp,foe:1,cop:1});E.par=E.lapPar*E.laps*1.32},
  tick(dt){E.cp=(E.cp||9)-dt;if(E.cp<0){E.cp=11;const s=absS(me)+34;addFoe('turret',s,Math.random()<.5?-5.5:5.5);if(E.depth>2)addFoe('turret',s+6,0)}},lap(){E.end(true,P.taken<P.S.maxhp*.2?3:P.taken<P.S.maxhp*.45?2:1,'You got away')},hud:()=>[lapText().replace('Lap ',''),'','Police: '+cars.filter(c=>c.role==='cop'&&!c.dead).length+' chasing']},
 drift:{name:'Drift show',col:'#ff6fb0',goal:'Score points by drifting. Keep one going for a bigger multiplier.',setup(){meCar(0);E.limit=50;E.target=Math.round((40+E.depth*3)*(.8+.2*DIFF[E.diff].more**2))*100;E.pts=0;E.combo=0;E.ct=0},
  tick(dt){if(me.slip>4&&me.hand&&!me.air){E.ct+=dt;E.combo=1+Math.min(4,E.ct*.9);E.pts+=me.slip*9*E.combo*dt}else{E.ct=Math.max(0,E.ct-dt*2.2);E.combo=1+Math.min(4,E.ct*.9)}if(E.t>=E.limit){const f=E.pts/E.target,s=f>=1?3:f>=.65?2:f>=.35?1:0;E.end(s>0,s,Math.round(E.pts)+' points')}},hud:()=>[Math.ceil(timer()),'s',Math.round(E.pts)+' of '+E.target+(E.combo>1.2?'  x'+E.combo.toFixed(1):'')]},
 outrun:{name:'Outrun',col:'#ff8a1c',goal:'A giant road roller is behind you. Do not let it catch you.',setup(){meCar(0);E.limit=52;const g=E.ro=new THREE.Group();const d=mesh(new THREE.CylinderGeometry(4,4,13.6,26).rotateZ(Math.PI/2),lam(0x5a6068),0,4,0);for(let i=0;i<18;i++){const a=i/18*6.283,s=mesh(new THREE.ConeGeometry(.6,1.3,5),lam(0xc9d0d6),((i*5)%7-3)*2,Math.cos(a)*4.3,Math.sin(a)*4.3);s.rotation.x=a;d.add(s)}const body=mesh(new THREE.BoxGeometry(9,5,7),lam(0xf59a23),0,5,-8);g.add(d,body,mesh(new THREE.BoxGeometry(6,3,4),lam(0x23262a),0,9,-8));E.drum=d;E.rs=-26;scene.add(g);for(let i=0;i<6;i++)addCar({s:26+i*22,off:(i%3-1)*3.8,color:COLORS[i],body:i%KINDS.length,role:'traffic',skill:.8,no:''})},
  tick(dt){const f=E.t/E.limit,gap=absS(me)-E.rs,v=lerp(25+E.diff,31.5+E.diff*1.2+Math.min(3.5,E.depth*.5),f)+(gap>30?6:gap>20?2:0);E.rs+=v*dt/2;const p=roadAt(E.rs);E.ro.position.set(p.x,p.y,p.z);E.ro.rotation.y=p.a;E.drum.rotation.x+=v*dt/4;if(gap<10)shake=Math.max(shake,.3*(1-gap/10));
   for(const c of cars)if(c.role==='traffic'&&!c.dead&&absS(c)<E.rs+2){c.dead=true;c.m.visible=false;boom(c,3)}
   if(gap<2.6){hurtMe(34,'crush');me.boost=1;const q=roadAt(E.rs+8);me.x=me.px=q.x;me.z=me.pz=q.z;me.a=me.pa=q.a;me.k=q.k;me.vx=Math.sin(q.a)*38;me.vz=Math.cos(q.a)*38;locate(me);E.caught=(E.caught||0)+1}
   if(E.t>=E.limit)E.end(true,E.caught?E.caught>1?1:2:3,'You outran it')},stop(){scene.remove(E.ro);E.ro.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})},hud:()=>[Math.ceil(timer()),'s','Roller '+Math.max(0,Math.round((absS(me)-E.rs)*2))+' m behind']},
 trial:{name:'Time trial',col:'#19b3a6',goal:'A few laps, just you and the clock. Your best lap counts.',laps:2,setup(){meCar(0);E.gold=E.lapPar*1.02;E.silver=E.lapPar*1.1;E.bronze=E.lapPar*1.24},lap(){const t=me.best;E.end(t<=E.bronze,t<=E.gold?3:t<=E.silver?2:t<=E.bronze?1:0,'Best lap '+fmt(t))},hud:()=>[fmt(Math.max(0,time-me.t0)).slice(0,-1),'',lapText()+'   3 stars: '+fmt(E.gold)]},
 boss:{name:'Boss',col:'#c92a24',fight:1,goal:'Wreck it before it gets away.',setup(){meCar(0);E.limit=BOSSES[E.boss].time},begin(){addBoss(E.boss)},
  tick(){if(!boss)return;if(E.bossDown)return E.end(true,timer()>30?3:timer()>12?2:1,BOSSES[E.boss].name+' is scrap');if(E.t>=E.limit)E.end(false,0,BOSSES[E.boss].name+' got away')},hud:()=>[Math.ceil(timer()),'s','Wreck '+BOSSES[E.boss].name+(boss?', '+Math.round(Math.abs(boss.s-absS(me))*2)+' m '+(boss.s>=absS(me)?'ahead':'behind'):'')]}};
// Knockout: who is still in, who would go next, and the clock at the top of the screen
const koLeft=()=>ranked().filter(c=>!c.out),koLast=()=>{const r=koLeft();return r[r.length-1]};
function koHud(){const on=E.type==='knockout'&&mode!=='count',el=$('ko');el.hidden=!on;$('hud').classList.toggle('kohud',E.type==='knockout');if(!on)return;const r=koLeft(),last=r[r.length-1],i=r.indexOf(me),left=timer(),mine=last===me,near=left<5.05,m=(a,b)=>Math.max(1,Math.round(Math.abs(absS(a)-absS(b))*2));
 el.className=mine?'mine':near?'near':'';$('koN').textContent=Math.ceil(left);$('koB').style.width=clamp(left/E.wait*100,0,100)+'%';
 $('koT').textContent=mine?'You are last!':'Out next: '+last.name;$('koS').textContent=mine?`Pass ${r[i-1].name}, ${m(r[i-1],me)} m ahead`:`You are ${m(me,last)} m clear`;
 const dots=8-r.length;if($('koD').dataset.n!==String(dots)){$('koD').dataset.n=dots;$('koD').innerHTML=Array.from({length:8},(_,k)=>`<i class="${k<8-dots?'':'x'}"></i>`).join('')}}
const lapText=()=>`Lap ${clamp(me.lap+1,1,E.laps)} of ${E.laps}`;

function startEvent(spec,player,after){
 const def=EVENTS[spec.type];
 E={...spec,def,t:0,laps:def.laps||999,tw:spec.twist?{[spec.twist]:1}:{},kills:0,ramKills:0,scrap:0,drift:0,air:0,specials:0,after,over:false};E.depth=spec.depth||0;const h=E.heat=spec.heat||0,df=DIFF[E.diff=spec.diff===undefined?0:spec.diff];E.need=df.need;E.tricks=0;E.quick=spec.quick;E.arm=E.arm0=def.fight?ARM[spec.type]||0:0;
 E.foeHp=(1+E.depth*.2+Math.max(0,E.depth-4)*.1)*(h>=5?1.45:h>=1?1.15:1)*(spec.danger?1.2:1)*df.hp;E.foeDmg=(1+E.depth*.055)*(h>=9?1.45:h>=3?1.15:1)*(spec.danger?1.15:1)*df.dmg;E.bossRate=(1+E.depth*.035)*(.5+df.more*.5)*(h>=7?1.3:1);
 E.skill=spec.skill||Math.min(1.16,.84+df.skill+E.depth*.019+(h>=2?.035:0)+(h>=10?.02:0)+(spec.danger?.025:0));
 E.end=(ok,stars,text)=>{if(E.over)return;E.over=true;E.res={ok,stars,text,wreck:me.dead};mode='done';endT=ok?2.2:1.9;flash(ok?(stars===3?'Brilliant':'Done'):me.dead?'Wrecked':'Failed',2);sfx(ok?'good':'bad',null,stars)};
 E.onLap=c=>{if(c.lap>=E.laps){c.done=time;if(c===me)def.lap()}else if(c===me&&c.lap===E.laps-1&&c.lap>0){flash('Last lap');sfx('last')}else if(c===me&&c.lap>0)sfx('lap')};
 clearFight();clearCars();P=player;E.log=newLog();P.taken=0;P.shield=P.ramT=P.safe=0;P.sp=Math.min(P.sp,1);
 {const d=typeof spec.track==='object'?spec.track:trackById(spec.track);buildWorld(spec.type==='boss'?{...(d.gen&&!d.p?genTrack(d.gen,d.look):d),arena:1}:d,spec.wx,!!E.tw.mirror)}
 if(E.tw.fog)scene.fog=new THREE.Fog(W.sky,62,112);
 mode='setup';E.lapPar=parLap();time=0;const LP=LAPS[spec.type];if(LP)E.laps=clamp(Math.round(LP[0]/E.lapPar),LP[1],LP[2]);def.setup();
 if(E.tw.traffic&&E.type!=='knockout')for(let i=0;i<7;i++)addCar({s:30+i*Math.floor(T.n/8),off:(i%3-1)*3.6,color:TRAFFIC,body:(i*2)%KINDS.length,no:'',role:'traffic',skill:.8});
 if(E.tw.minefield)for(let i=0;i<18;i++){const p=roadAt(24+i*(T.n-40)/18,(Math.random()-.5)*10);if(T.ty[p.k]!=='g')zones.push({k:'mine',x:p.x,y:p.y,z:p.z,r:1.7,t:999,arm:0,dmg:10,team:1})}
 mode='count';snap=true;count=spec.quickStart?.05:3.4;paused=false;flashT=0;ui(null);$('hud').hidden=false;$('pads').hidden=!showPads;$('big').textContent='';$('pS').hidden=$('spw').hidden=!def.fight&&!['nova','ram','shield'].includes(carById(P.car).sp);$('bossbar').hidden=$('bmove').hidden=spec.type!=='boss';hudT=0;jumpGems();coachReset();audio();if(!spec.quickStart)openBrief()}
let endT=0;
function eventOver(){const r=E.res,e=E;r.track=e.track&&(e.track.gen&&!/^g\d/.test(e.track.id)?trackKey(e.track):e.track.id||e.track);r.rules=starRules(starCtx(e));r.mine=r.wreck?'your car was wrecked':yourResult(e);noteEvent(r.wreck?'wreck':r.ok?'pass':'fail');gfxCheck(e.log);if(r.ok)e.scrap+=gems.filter(g=>!g.air).length*(e.type==='boss'?1:.5)*P.S.scrap; // sweep up what was left
 if(e.def.stop)e.def.stop();
 markGoals();progress(()=>{bumpStat('races');if(r.ok&&r.stars===3)bumpStat('wins');bumpStat('kills',e.kills);bumpStat('ramKills',e.ramKills);bumpStat('drift',e.drift);bumpStat('air',e.air);bumpStat('tricks',e.tricks);bumpStat('scrap',Math.round(e.scrap));
  if(r.ok){if(P.taken<=0)bumpStat('flawless');if(e.type==='swarm')bumpStat('swarms');if(e.type==='getaway')bumpStat('getaways');if(e.type==='boss')bumpStat('bosses');if(e.type==='drift'&&r.stars===3)bumpStat('drift3');if(e.danger)bumpStat('danger');if(e.gen)bumpStat('uncharted')}
  const gain=8+r.stars*7+(e.type==='boss'&&r.ok?25:0);meta.xp+=gain;meta.carXp[P.car]=(meta.carXp[P.car]||0)+gain;e.xp=gain});
 mode='menu';clearAir();snap=true;showT=0;$('hud').hidden=$('pads').hidden=true;clearFight();e.after(r,e)}
