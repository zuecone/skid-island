'use strict';
// ───────────── Drawing many small things cheaply ─────────────
class Pool{constructor(g,m,n,sh){this.n=n;this.i=0;this.m=new THREE.InstancedMesh(g,m,n);this.m.frustumCulled=false;this.m.castShadow=!!sh;const w=new THREE.Color(1,1,1);for(let i=0;i<n;i++)this.m.setColorAt(i,w);this.m.count=0;scene.add(this.m)}
 put(x,y,z,rx,ry,rz,sx,sy,sz,c){if(this.i>=this.n)return;po.position.set(x,y,z);po.rotation.set(rx,ry,rz,'YXZ');po.scale.set(sx,sy,sz);po.updateMatrix();this.m.setMatrixAt(this.i,po.matrix);this.m.setColorAt(this.i,pc.set(c));this.i++}
 end(){this.m.count=this.i;if(this.i){this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}this.i=0}}
const glowM=o=>new THREE.MeshBasicMaterial({color:0xffffff,...o}),ico=(r,d)=>new THREE.IcosahedronGeometry(r,d||0);
const pl={shot:new Pool(ico(.3,1),glowM(),260),foeShot:new Pool(ico(.55,1),glowM(),260),foeCore:new Pool(ico(.3,1),glowM(),260),
 rocket:new Pool(merge([cylG(.2,.2,1.1,7),(()=>{const g=new THREE.ConeGeometry(.2,.5,7);g.translate(0,.8,0);return g})()]).rotateX(Math.PI/2),lam(0xffffff),60,true),
 mine:new Pool(merge([cylG(.8,1,.45,10,0,.25,0),cylG(.28,.28,.35,8,0,.6,0)]),lam(0xffffff),90,true),
 blade:new Pool((()=>{const s=new THREE.Shape();for(let i=0;i<20;i++){const a=i/20*Math.PI*2,r=i&1?.95:.66;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false});g.rotateX(-Math.PI/2);return g})(),lam(0xffffff,{emissive:0x445566}),24,true),
 fire:new Pool(ico(1,0),glowM({transparent:true,opacity:.72,depthWrite:false}),200),
 disc:new Pool(new THREE.CircleGeometry(1,22).rotateX(-Math.PI/2),glowM({transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),90),
 ring:new Pool(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),glowM({transparent:true,opacity:.85,depthWrite:false,side:2}),40),
 gem:new Pool(new THREE.OctahedronGeometry(.5,0),lam(0xffffff,{emissive:0x664400}),140),
 bar:new Pool(new THREE.PlaneGeometry(1,1),glowM({depthTest:false,transparent:true}),190),
 chunk:new Pool(new THREE.BoxGeometry(1,1,1),lam(0xffffff),90,true),
 bubble:new Pool(new THREE.SphereGeometry(2.9,20,14),glowM({transparent:true,opacity:.28,depthWrite:false}),8)};
pl.bar.m.renderOrder=9;
// Enemy bodies, each a single mesh so there can be plenty of them
const wing=(x,w,d)=>{const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute([0,0,d/2,x,.25,0,0,0,-d/2,0,0,-d/2,x,.25,0,0,0,d/2],3));s.computeVertexNormals();return s};
const foeGeo={
 dart:merge([(()=>{const g=ico(.75,0);g.scale(.8,.7,1.35);return g})(),wing(1.9,0,1.4),wing(-1.9,0,1.4)]),
 spit:merge([ico(1,1),cylG(.3,.42,1.2,8).rotateX(Math.PI/2).translate(0,-.1,1.1),cylG(1.6,1.6,.14,14,0,-.45,0)]),
 bomb:merge([ico(1.05,1),...[[0,1.2,0],[0,-1.2,0],[1.2,0,0],[-1.2,0,0],[0,0,1.2],[0,0,-1.2]].map(p=>boxG(.36,.36,.36,...p))]),
 tank:merge([boxG(3.4,1.5,4,0,.2,0),boxG(2.4,1,2.2,0,1.4,-.3),cylG(.26,.26,2.6,8).rotateX(Math.PI/2).translate(0,1.4,1.9),cylG(.8,.8,4.2,10).rotateX(Math.PI/2).translate(1.8,-.4,0),cylG(.8,.8,4.2,10).rotateX(Math.PI/2).translate(-1.8,-.4,0)]),
 turret:merge([cylG(1,1.5,1.4,8,0,.2,0),boxG(1.5,1.1,1.5,0,1.4,0),cylG(.2,.2,1.8,7).rotateX(Math.PI/2).translate(0,1.4,1.4)])};
const foePool={};for(const k in foeGeo)foePool[k]=new Pool(foeGeo[k],lam(0xffffff),{dart:80,spit:24,bomb:24,tank:10,turret:16}[k],true);
const FOES={dart:{hp:13,r:1.3,dmg:4.5,v:15,scrap:1},spit:{hp:24,r:1.5,dmg:6,v:9,scrap:2},bomb:{hp:20,r:1.5,dmg:12,v:11,scrap:2},tank:{hp:120,r:2.6,dmg:16,v:6,scrap:8},turret:{hp:40,r:1.7,dmg:9,v:0,scrap:4}};
const bolts=[],BN=90,bp=new Float32Array(BN*6),bgeo=new THREE.BufferGeometry();bgeo.setAttribute('position',new THREE.BufferAttribute(bp,3));
const boltM=new THREE.LineSegments(bgeo,new THREE.LineBasicMaterial({color:0xbfefff}));boltM.frustumCulled=false;scene.add(boltM);
const beamM=new THREE.Mesh(boxG(1,.5,1,0,0,.5),glowM({color:0xfff3b0,transparent:true,opacity:.9}));beamM.visible=false;scene.add(beamM);let beamT=0;

let shots=[],zones=[],foes=[],gems=[],boss=null;
function clearFight(){shots=[];zones=[];foes=[];gems=[];bolts.length=0;beamT=0;if(typeof aim!=='undefined')aimReset();if(boss){scene.remove(boss.g);boss.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}boss=null}
function newPlayer(o){ // o: car, parts, guns, hp, heat, bare
 const S=makeStats(o.car,o.parts||{},{heat:o.heat,bare:o.bare,tough:o.tough});return{car:o.car,S,parts:o.parts||{},guns:(o.guns||[]).map(g=>({...g,cd:Math.random()*.5})),hp:Math.min(o.hp===undefined?S.maxhp:o.hp,S.maxhp),plate:S.plate,bare:!!o.bare,sp:0,shield:0,ramT:0,safe:0,taken:0,saw:0,flame:0,over:0}}

// ───────────── Hurting things ─────────────
const eachFoe=f=>{for(const o of foes)if(o.hp>0)f(o);for(const c of cars)if(c.foe&&!c.dead)f(c);if(boss&&boss.hp>0)f(boss)};
const aimAt=o=>o===boss?boss.pts.reduce((a,b)=>dist2(b,me)<dist2(a,me)?b:a):o;
const dist2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2+((a.y-b.y)*1.4)**2;
const rad=o=>o===boss?0:o.r||1.7;
function touching(o,p,r){if(o===boss)return boss.pts.some(q=>dist2(q,p)<(q.r+r)**2);return dist2(o,p)<(rad(o)+r)**2}
function near(p,range,skip){let b=range*range,t=null;eachFoe(o=>{if(skip&&skip.includes(o))return;const q=aimAt(o),d=dist2(q,p);if(d<b){b=d;t=o}});return t}
const charged=()=>me.charge>.45||P.over>0;
function raiseShield(b){b.gates.shift();b.sh=b.sh0=b.maxhp*SHIELD.size;b.shT=SHIELD.max;b.rate*=1.12;b.v+=SHIELD.surge;b.cd=1;flash('Shield up',1.2);sfx('lock');sfx('big');const p=b.pts[0];for(let i=0;i<8;i++)gems.push({x:p.x+(Math.random()-.5)*4,y:me.y+2,z:p.z+(Math.random()-.5)*4,vx:(Math.random()-.5)*14,vz:(Math.random()-.5)*14,t:14})}
function dropShield(b){b.sh=0;flash('Shield down',1);sfx('crunch');const p=aimAt(b);burst(p,22,0xff3f8a,.8);hitStop(.08)}
function hurt(o,d,src){if(o.hp<=0||o.dead||(o.blink>0&&o!==boss))return;const S=P.S;if(src!=='foe'){d*=S.dmg*(P.hp<P.S.maxhp*.4?1+S.rage:1);const lk=locked()&&o===aim.t;if(lk)d*=AIM.dmg;const cr=Math.random()<S.crit;if(cr)d*=2;if(E.tw.fragile)d*=2;const cold=o===boss&&boss.sh>0&&!charged()&&by!=='special'&&src!=='ram';if(!sim)tally(o,cold?d*SHIELD.cold:d,(lk||cr)&&!cold)}
 if(o===boss&&src!=='foe'){const b=boss,g=b.maxhp*(b.gates[0]||0);if(b.sh>0){const hot=charged()||src==='ram'&&me.boost>0||by==='special';b.sh-=d*(hot?1:SHIELD.cold);b.hit=hot?.12:.03;if(b.sh<=0)dropShield(b);return}if(b.gates.length&&b.hp-d<=g){d=Math.max(0,b.hp-g);raiseShield(b)}}
 if(src!=='foe')addTo(E.log.out,by||(src==='ram'?'ram':'parts'),Math.min(d,Math.max(0,o.hp)));o.hp-=d;o.hit=.12;if(o.hp<=0)wreck(o,src)}
function wreck(o,src){const p=aimAt(o);if(src!=='foe'){burst(p,o===boss?40:o.maxhp>50?16:7,o.m?o.color:o===boss?0xf2543d:LOOKS[T.def.look].foes[1],o===boss?1.3:o.maxhp>50?.8:.45);if(o===boss)hitStop(.22);else if(o.maxhp>50)hitStop(.07);sfx(o.maxhp>50?'crunch':'pop')}boom(p,o===boss?9:o.maxhp>90?4:2.2,o===boss?40:0);if(src!=='foe'){E.kills++;P.sp=Math.min(1,P.sp+.035*P.S.spRate);if(P.S.vamp)heal(P.S.vamp);if(src==='ram')E.ramKills++}
 const n=o===boss?26:o.m?5:FOES[o.type].scrap;for(let i=0;i<n;i++)gems.push({x:p.x+(Math.random()-.5)*4,y:Math.min(p.y,me.y+2)+1,z:p.z+(Math.random()-.5)*4,vx:(Math.random()-.5)*14,vz:(Math.random()-.5)*14,t:14});
 if(o.m){o.dead=true;o.deadT=E.def.rivalsBack?3.5:0;o.m.visible=false;if(E.onWreck)E.onWreck(o,src)}
 if(o===boss)E.bossDown=true}
function boom(p,r,extra){sfx('boom');if(dist2(p,me)<1600)shake=Math.min(1,shake+r*.05);for(let i=0;i<6+r*2+(extra||0);i++){const a=Math.random()*6.28,v=Math.random()*r*4;puff(p.x,p.y+1,p.z,Math.cos(a)*v,Math.sin(a)*v,.6+Math.random()*r*.4,[0xff9a3c,0xffd23c,0x555555,0xff5a2c][Math.random()*4|0])}zones.push({k:'ring',x:p.x,y:p.y+.4,z:p.z,r:0,max:r*1.5,v:r*6,t:.25,col:0xfff0b0})}
function blast(p,r,d,team){r*=team?1:P.S.splash;boom(p,r*.6);if(team){if(dist2(me,p)<(r+1)**2)hurtMe(d,'blast')}else eachFoe(o=>{if(touching(o,p,r))hurt(o,d,'blast')})}
function heal(n){P.hp=Math.min(P.S.maxhp,P.hp+n)}
function hurtMe(d,kind){if(mode!=='race'||P.shield>0||P.ramT>0||me.blink>0||me.dead)return;const c=kind==='touch';if(c&&(P.safe>0||(P.S.ghost&&me.boost>0)))return;if(c)P.safe=.35;
 d*=P.S.armour*(kind==='wall'||kind==='fall'?1:E.foeDmg)*(E.tw.fragile?2:1);addTo(E.log.in,kind,Math.min(d,Math.max(0,P.hp)));E.log.last=kind;if(kind==='wall')E.log.walls++;if(kind==='fall')E.log.falls++;if(P.plate>0){const k=Math.min(P.plate,d);P.plate-=k;d-=k;E.log.plate+=k;if(P.plate<=0){flash('Armour gone',.9);sfx('crunch')}}P.hp-=d;P.taken+=d;me.hit=.15;hurtFlash=1;sfx('hurt');
 if(P.hp<=0){if(P.S.revive>0){P.S.revive--;P.used=(P.used||0)+1;P.hp=P.S.maxhp*.5;P.shield=2.5;flash('Spare car',1.6);boom(me,4)}else{P.hp=0;me.dead=true;me.m.visible=false;boom(me,5);E.end(false,0,'Your car was wrecked')}}}
let hurtFlash=0;
function rammed(o,v,front){ // you touched another car: v is how hard, front how squarely with your nose
 const S=P.S;if(E.def.fight||o.foe){const hit=v*(front>.3?.9:.35)*S.ram*(P.ramT>0?6:1)*(me.boost>0?1.5:1);if(o.foe)hurt(o,hit,'ram');if(S.thorns&&o.foe)hurt(o,S.thorns*.3,'ram');
  if(o.foe&&!(front>.55&&me.boost>0))hurtMe(v*(o.role==='cop'?.55:.28),'touch')}
 if(P.ramT>0)o.spinT=.8}
function landed(c){const S=P.S;if(c.airT>.35)E.air+=c.airT;if(c.airT>.4)zones.push({k:'wave',x:c.x,y:c.y+.4,z:c.z,r:1,max:5+S.thump*4,v:34,dmg:16+26*S.thump,team:0,done:[],col:0xffc93c})}
function onBoost(){if(!P||mode!=='race')return;if(E.arm>0&&E.t>.8)goLive();learn('boost');E.log.boosts++;sfx('boost');P.over=1.1;for(const g of P.guns)if(g.id==='rail')g.cd=0}

// ───────────── Your weapons ─────────────
const gunPow=g=>(1+.38*(g.l-1))*(g.evo?1.75:1)*(P.bare?1:markPow(g.id));
function shoot(x,y,z,a,v,o){shots.push({x,y,z,vx:Math.sin(a)*v,vy:0,vz:Math.cos(a)*v,t:.9,dmg:6,r:.5,team:0,pierce:P.S.pierce,hits:[],col:0xffe27a,k:'shot',w:by,...o})}
function lead(t,sp){const q=aimAt(t),d=Math.sqrt(dist2(q,me)),f=d/sp,vx=t.vx||0,vz=t.vz||0,x=q.x+vx*f,z=q.z+vz*f;return{a:Math.atan2(x-me.x,z-me.z),vy:(q.y+.8-me.y-.9)/Math.max(.05,f),d}}
const FIRE={
 pepper(g,t){const n=1+(g.l>=3?1:0)+P.S.multi,L=lead(t,95);for(let i=0;i<n;i++)shoot(me.x,me.y+1,me.z,L.a+(i-(n-1)/2)*.07,95,{vy:L.vy,dmg:WEAPONS.pepper.dmg*gunPow(g),col:g.evo?0xff6a3c:0xffe27a,big:locked()?1.5:1.15,push:2});muzzle(L.a,.8,0xffb03c);kick(g,.12,.05);sfx('pew')},
 scatter(g,t){const n=5+g.l+P.S.multi*2,L=lead(t,80);for(let i=0;i<n;i++)shoot(me.x,me.y+1,me.z,L.a+(i-(n-1)/2)*.1,72+Math.random()*16,{vy:L.vy,t:.36*P.S.range,dmg:WEAPONS.scatter.dmg*gunPow(g),col:0xffb04a,big:1.2,push:7});muzzle(L.a,1.9,0xffb03c);kick(g,1.3,.3);sfx('blam')},
 rocket(g,t){const n=1+(g.l>=3?1:0)+(g.evo?2:0)+P.S.multi;for(let i=0;i<n;i++)shoot(me.x,me.y+1.4,me.z,me.a+(i-(n-1)/2)*.6,34,{k:'rocket',home:t,t:2.4,dmg:WEAPONS.rocket.dmg*gunPow(g),blast:4.4,push:9,col:0xf2543d});kick(g,.6,.14);sfx('whoosh')},
 mines(g){const n=g.evo?3:1;for(let i=0;i<n;i++)zones.push({k:'mine',x:me.x-Math.sin(me.a)*3-Math.cos(me.a)*(i-(n-1)/2)*3.2,y:me.y,z:me.z-Math.cos(me.a)*3+Math.sin(me.a)*(i-(n-1)/2)*3.2,r:2.4,t:9,arm:.3,dmg:WEAPONS.mines.dmg*gunPow(g),team:0,w:'mines'})},
 arc(g,t){let from={x:me.x,y:me.y+1.4,z:me.z},hit=[],n=2+g.l+(g.evo?4:0);for(let i=0;i<n&&t;i++){const q=aimAt(t);zap(from,q);hurt(t,WEAPONS.arc.dmg*gunPow(g)*(1-.08*i));hit.push(t);from={x:q.x,y:q.y+1,z:q.z};t=near(q,15*P.S.range,hit)}sfx('zap')},
 hubcap(g,t){const n=1+P.S.multi+(g.evo?2:0),L=lead(t,52);for(let i=0;i<n;i++)shoot(me.x,me.y+1,me.z,L.a+(i-(n-1)/2)*.4,52,{k:'disc',vy:L.vy,t:1.7,dmg:WEAPONS.hubcap.dmg*gunPow(g),pierce:99,r:1.1,push:5,back:.75});kick(g,.3,.1);sfx('whoosh')},
 rail(g,t){const A=aim.rayA=lead(t,900).a,l=60*P.S.range,s=Math.sin(A),c=Math.cos(A),w=g.evo?4:2;eachFoe(o=>{for(const q of o===boss?boss.pts:[o]){const dx=q.x-me.x,dz=q.z-me.z,f=dx*s+dz*c,r=Math.abs(-dx*c+dz*s);if(f>0&&f<l&&r<w+(q.r||rad(o))&&Math.abs(q.y-me.y)<6){hurt(o,WEAPONS.rail.dmg*gunPow(g));break}}});beamT=.2;beamM.scale.set(w*.7,1,l);muzzle(aim.rayA,1.8,0x9fe8ff);kick(g,2.2,.45);sfx('rail')},
 bees(g,t){const n=2+g.l+P.S.multi+(g.evo?4:0);for(let i=0;i<n;i++)shoot(me.x,me.y+1.5,me.z,Math.random()*6.28,24+Math.random()*8,{home:t,turn:5,t:3.6,dmg:WEAPONS.bees.dmg*gunPow(g),r:.7,col:0xffc93c,k:'bee'})},
 corn(g,t){const L=lead(t,105),n=1+P.S.multi+(g.evo?1:0);for(let i=0;i<n;i++)shoot(me.x,me.y+1,me.z,L.a+(Math.random()-.5)*.09+(i-(n-1)/2)*.05,105,{vy:L.vy,dmg:WEAPONS.corn.dmg*gunPow(g),col:Math.random()<.5?0xffe27a:0xfff4dc,big:locked()?1.6:1.3,push:1.6});muzzle(L.a,1,0xffc93c);kick(g,.1,.07);sfx('gat')},
 bertha(g,t){const L=lead(t,78),n=1+P.S.multi;for(let i=0;i<n;i++)shoot(me.x,me.y+1,me.z,L.a+(i-(n-1)/2)*.16,78,{vy:L.vy,dmg:WEAPONS.bertha.dmg*gunPow(g),blast:g.evo?9:6,r:1,big:3.4,push:26,col:0xffd27a,k:'shell'});muzzle(L.a,3.2,0xff9a3c);kick(g,4.5,.85);hitStop(.035);sfx('cannon')},
 ray(g){aim.ray=1.35+(g.evo?.7:0);aim.rayTick=0;g.kick=1;sfx('ray')}};
function rayStep(g,dt){if(aim.ray<=0)return;aim.ray-=dt;let want=me.a;if(aim.t){const q=aimAt(aim.t);want=Math.atan2(q.x-me.x,q.z-me.z)}aim.rayA=aim.ray>1.3?want:aim.rayA+wrap(want-aim.rayA)*Math.min(1,dt*9);const l=WEAPONS.ray.range*P.S.range,s=Math.sin(aim.rayA),k=Math.cos(aim.rayA),w=g.evo?2.6:1.5;g.kick=.5;beamT=.05;beamM.scale.set(w*(.85+Math.random()*.3),1.6,l);if(!calm)shake=Math.max(shake,.16);
 if((aim.rayTick-=dt)>0)return;aim.rayTick=.09;eachFoe(o=>{for(const q of o===boss?boss.pts:[o]){const dx=q.x-me.x,dz=q.z-me.z,f=dx*s+dz*k,r=Math.abs(-dx*k+dz*s);if(f>0&&f<l&&r<w+(q.r||rad(o))&&Math.abs(q.y-me.y)<7){hurt(o,WEAPONS.ray.dmg*gunPow(g));if(!sim)sparks(q.x,q.y+1,q.z,s*40,k*40,2,0xfff0a0);break}}})}
function zap(a,b){for(let i=0;i<4&&bolts.length<BN;i++){const f=i/4,g=(i+1)/4,j=(x,k)=>x+(k===0||k===1?0:(Math.random()-.5)*2.4);bolts.push({t:.13,p:[j(lerp(a.x,b.x,f),f),lerp(a.y,b.y+1,f),j(lerp(a.z,b.z,f),f),j(lerp(a.x,b.x,g),g),lerp(a.y,b.y+1,g),j(lerp(a.z,b.z,g),g)]})}}
function goLive(){E.arm=0;E.log.armedAt=Math.round(E.t*10)/10;if(E.arm0>2){flash('Weapons live',.9);sfx('lock')}}
function guns(dt){if(E.arm>0){if((E.arm-=dt)<=0)goLive();else return}aimStep(dt);if(boss&&boss.sh>0){E.log.shield+=dt;if((boss.shT-=dt)<=0)dropShield(boss)}const S=P.S,hot=me.charge>.45||P.over>0;P.over=Math.max(0,P.over-dt);const rate=S.rate*(hot?1+S.over:1);
 for(const g of P.guns){const d=WEAPONS[g.id];
  by=g.id;if(g.id==='saw'){P.saw+=dt*4.2;const n=1+g.l+(g.evo?3:0),R=4.3+(g.evo?1.4:0);for(let i=0;i<n;i++){const a=P.saw+i/n*Math.PI*2,p={x:me.x+Math.sin(a)*R,y:me.y+.8,z:me.z+Math.cos(a)*R};pl.blade.put(p.x,p.y,p.z,0,P.saw*5,0,1,1,1,g.evo?0xffd23c:0xe3e8eb);eachFoe(o=>{if(touching(o,p,1)&&!(o.sawT>time)){o.sawT=time+.32/rate;hurt(o,d.dmg*gunPow(g))}})}continue}
  if(g.id==='ray')rayStep(g,dt);if(g.id==='corn')aim.spin=clamp(aim.spin+(aim.t?dt/.9:-dt*.8),0,1);
  g.cd-=dt*rate;if(g.cd>0)continue;
  if(g.id==='flame'){if((me.slip>4.5||me.boost>0)&&!me.air){g.cd=d.cd;zones.push({k:'fire',x:me.x-Math.sin(me.a)*2,y:me.y,z:me.z-Math.cos(me.a)*2,r:g.evo?3:1.9,t:2.4,dmg:d.dmg*gunPow(g),team:0,w:'flame'})}continue}
  const t=d.front?(aim.t&&Math.sqrt(dist2(aimAt(aim.t),me))<d.range*S.range&&(g.id!=='ray'||locked())?aim.t:null):near(me,d.range*S.range);if(!t&&!d.front){if(g.id==='mines'||g.id==='rail')g.cd=.1;continue}
  if(d.front&&!t){g.cd=0;continue}g.cd=g.id==='corn'?d.cd*(3.2-2.2*aim.spin):d.cd;FIRE[g.id](g,t)}by=''}
function special(){if(!P||P.sp<1||mode!=='race'||E.arm>0)return;P.sp=0;learn('special');const k=carById(P.car).sp;by='special';flash(SPECIALS[k][0],1);sfx('big');E.specials++;
 if(k==='nova'){zones.push({k:'wave',x:me.x,y:me.y+.5,z:me.z,r:1,max:24,v:46,dmg:70,team:0,w:'special',done:[],col:0x7fe8ff,spin:1});shots=shots.filter(s=>!s.team)}
 if(k==='barrage')for(let i=0;i<10;i++)shoot(me.x,me.y+1.5,me.z,me.a+(i-4.5)*.35,26+Math.random()*14,{k:'rocket',home:near(me,80),t:2.8,dmg:34,blast:4.4,col:0xf2543d});
 if(k==='shield')P.shield=4;if(k==='ram'){P.ramT=3;me.boost=Math.max(me.boost,3)}
 if(k==='swap'){heal(20);shots=shots.filter(s=>!s.team);zones.push({k:'ring',x:me.x,y:me.y+.4,z:me.z,r:0,max:20,v:60,t:.4,col:0x8aff9a})}
 by=''}

// ───────────── Enemies ─────────────
function addFoe(type,s,off,o){const d=FOES[type],p=roadAt(s,off),h=d.hp*E.foeHp;foes.push({type,x:p.x,y:p.y+1.3,z:p.z,a:p.a+Math.PI,s,off,r:d.r,hp:h,maxhp:h,cd:1+Math.random()*2,hit:0,ph:Math.random()*6,...o})}
function foeShot(x,y,z,a,v,o){shots.push({x,y,z,vx:Math.sin(a)*v*P.S.slow,vy:0,vz:Math.cos(a)*v*P.S.slow,t:4.5,dmg:8,r:.75,team:1,pierce:0,hits:[],k:'foe',col:0xff3f8a,...o})}
function aimed(o,v,spread,n,x){const f=Math.sqrt(dist2(o,me))/(v*P.S.slow+12),a=Math.atan2(me.x+me.vx*f*.75-o.x,me.z+me.vz*f*.75-o.z);for(let i=0;i<n;i++)foeShot(o.x,o.y+.4,o.z,a+(i-(n-1)/2)*spread,v,{vy:(me.y+.8-o.y)/Math.max(.4,f),...x})}
function foeStep(dt){const ms=absS(me);
 for(const o of foes){const d=FOES[o.type];o.hit=Math.max(0,o.hit-dt);o.ph+=dt*4;const dx=me.x-o.x,dz=me.z-o.z,l=Math.hypot(dx,dz)||1;
  if(o.type==='dart'||o.type==='bomb'){const v=d.v*(o.type==='dart'&&l<22?1.5:1),sw=Math.sin(o.ph)*.5;o.x+=(dx/l*v+dz/l*sw*v)*dt;o.z+=(dz/l*v-dx/l*sw*v)*dt;o.y+=(me.y+1.1-o.y)*Math.min(1,dt*2.4);o.a=Math.atan2(dx,dz)}
  else{o.s-=d.v*dt*.5*(o.type==='tank'?1:.6);const p=roadAt(o.s,o.off+(o.type==='spit'?Math.sin(o.ph*.4)*2.4:0));o.x=p.x;o.z=p.z;o.y=p.y+(o.type==='spit'?1.7:o.type==='tank'?1.2:.6);o.a=Math.atan2(dx,dz)}
  if((o.type==='spit'||o.type==='turret'||o.type==='tank')&&l<52&&(o.cd-=dt)<=0){o.cd=o.type==='spit'?2.3:o.type==='tank'?2.6:2;aimed(o,19,.17,o.type==='spit'?1:3,{dmg:d.dmg})}
  if(l<o.r+1.7&&Math.abs(o.y-me.y)<3.4){const plough=me.boost>0||P.ramT>0;if(o.type==='bomb'){o.hp=0;blast(o,4.5,d.dmg,plough?0:1);continue}
   if(!plough)hurtMe(d.dmg,'touch');hurt(o,(8+Math.abs(me.vf)*.55)*P.S.ram*(plough?2.4:1)+P.S.thorns,'ram');if(o.hp>0&&o.type!=='turret'){o.x-=dx/l*2.4;o.z-=dz/l*2.4}}
  const back=(o.type==='dart'||o.type==='bomb')?l>75:o.s<ms-14;if(back&&o.hp>0){if(E.def.swarm){const s=ms+26+Math.random()*16,p=roadAt(s,(Math.random()-.5)*11);o.s=s;o.x=p.x;o.y=p.y+1.3;o.z=p.z}else o.gone=true}}
 foes=foes.filter(o=>o.hp>0&&!o.gone);
 // rivals with guns shoot whoever is in front of them
 if(E.def.fight&&E.def.rivalGuns&&E.t>E.arm0)for(const c of cars){if(c.dead||c.human||c.role==='traffic'||(c.shootT-=dt)>0)continue;c.shootT=1.5+Math.random()*1.4;let t=null,b=38*38;for(const q of cars){if(q===c||q.dead)continue;const dd=dist2(q,c);if(dd<b&&Math.cos(wrap(Math.atan2(q.x-c.x,q.z-c.z)-c.a))>.82){b=dd;t=q}}
  if(t)shots.push({x:c.x,y:c.y+1,z:c.z,...(()=>{const f=Math.sqrt(b)/62,a=Math.atan2(t.x+t.vx*f-c.x,t.z+t.vz*f-c.z)+(Math.random()-.5)*.09;return{vx:Math.sin(a)*62,vz:Math.cos(a)*62}})(),vy:0,t:.8,dmg:7,r:.6,team:1,by:c,pierce:0,hits:[],k:'foe',col:0xff5a5a})}}

function shotStep(dt){const S=P.S;for(const s of shots){s.t-=dt;
  if(s.home){if(s.home.hp<=0||s.home.dead)s.home=near(s,50);if(s.home){const q=aimAt(s.home),v=Math.hypot(s.vx,s.vz),w=Math.min(70,v+dt*(s.k==='rocket'?46:14)),a=Math.atan2(s.vx,s.vz),b=Math.atan2(q.x-s.x,q.z-s.z),n=a+clamp(wrap(b-a),-dt*(s.turn||6.5),dt*(s.turn||6.5));s.vx=Math.sin(n)*w;s.vz=Math.cos(n)*w;s.vy=(q.y+.8-s.y)*3}}
  if(s.back!==undefined&&(s.back-=dt)<0){const a=Math.atan2(me.x-s.x,me.z-s.z);s.vx=Math.sin(a)*60;s.vz=Math.cos(a)*60;s.vy=(me.y+1-s.y)*3;if(!s.turned){s.turned=1;s.hits=[]}if(dist2(s,me)<6)s.t=0}
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
  if(s.team){if(!me.dead&&dist2(s,{x:me.x,y:me.y+.7,z:me.z})<(s.r+1.25*S.size)**2){hurtMe(s.dmg,'shot');s.t=0}
   if(s.by&&s.t>0)for(const c of cars)if(c!==s.by&&!c.human&&!c.dead&&c.foe&&dist2(s,c)<5){c.hp-=s.dmg*1.6;c.hit=.12;if(c.hp<=0)wreck(c,'foe');s.t=0;break}}
  else{by=s.w||'';eachFoe(o=>{if(s.t<=0||s.hits.includes(o))return;if(touching(o,s,s.r)){if(s.push){shove(o,s.vx,s.vz,s.push);if(s.push>20&&o.m)o.spinT=1.1}if(!sim)sparks(s.x,s.y,s.z,s.vx,s.vz,s.k==='shell'?12:3,0xffe27a);if(s.blast){if(s.k==='shell')hitStop(.05);blast(s,s.blast,s.dmg);s.t=0;return}hurt(o,s.dmg);sfx('hit');s.hits.push(o);if(s.pierce--<=0)s.t=0}});by=''}}
 for(const s of shots)if(s.t<=0&&s.blast&&!s.hits.length&&!s.gone){s.gone=1}
 shots=shots.filter(s=>s.t>0);if(shots.length>420)shots.splice(0,shots.length-420)}
function zoneStep(dt){for(const z of zones){by=z.w||'';
  if(z.k==='ring'){z.r=Math.min(z.max,z.r+z.v*dt);z.t-=dt;if(z.r>=z.max&&z.t>0)z.t=Math.min(z.t,.06);continue}
  if(z.k==='wave'){const a=z.r;z.r+=z.v*dt;if(z.r>z.max)z.t=0;else z.t=1;if(z.team){const d=Math.sqrt(dist2(z,me));if(!z.done.length&&d>a-1.2&&d<z.r+1.2&&!me.air&&!(me.boost>0)){hurtMe(z.dmg,'wave');z.done.push(1)}}
   else{eachFoe(o=>{if(!z.done.includes(o)&&touching(o,z,z.r)){z.done.push(o);if(z.spin&&o.m)o.spinT=.9;hurt(o,z.dmg)}});if(z.spin)for(const c of cars)if(!c.human&&!c.dead&&!z.done.includes(c)&&dist2(c,z)<z.r*z.r){z.done.push(c);c.spinT=.9}}continue}
  z.t-=dt;
  if(z.k==='mine'){z.arm-=dt;if(z.arm>0)continue;let go=false;if(z.team){if(dist2(me,z)<(z.r+.6)**2&&!me.air)go=true;for(const c of cars)if(!c.human&&!c.dead&&c.foe&&dist2(c,z)<4)go=true}else eachFoe(o=>{if(touching(o,z,z.r))go=true});if(go){z.t=0;blast(z,4.6,z.dmg,z.team)}}
  else if(z.k==='fire'){if(z.team){if(dist2(me,z)<(z.r+.8)**2&&!me.air)hurtMe(z.dmg,'touch')}else{z.tk=(z.tk||0)-dt;if(z.tk<=0){z.tk=.22;eachFoe(o=>{if(touching(o,z,z.r))hurt(o,z.dmg*.22)})}}}
  else if(z.k==='oil'){for(const c of cars)if(!c.human&&!c.dead&&c.spinT<=0&&dist2(c,z)<z.r*z.r+2){c.spinT=.9;if(c.foe)hurt(c,8)}}
  else if(z.k==='bomb'){if(z.t<=0)blast(z,z.r,z.dmg,1)}}
 by='';zones=zones.filter(z=>z.t>0);if(zones.length>260)zones.splice(0,zones.length-260)}
function gemStep(dt){const m=P.S.magnet;for(const g of gems){g.t-=dt;g.vx*=Math.exp(-3*dt);g.vz*=Math.exp(-3*dt);const d=Math.sqrt(dist2(g,me));if((d<m&&(!g.air||me.air))||g.pull){g.pull=1;const v=me.vf+26,q=Math.max(.1,d);g.x+=(me.x-g.x)/q*v*dt;g.z+=(me.z-g.z)/q*v*dt;g.y+=(me.y+.6-g.y)*Math.min(1,dt*9)}else{g.x+=g.vx*dt;g.z+=g.vz*dt}if(d<2.4&&(!g.air||g.pull)){g.t=0;const n=P.S.scrap*(E.tw.payday?2:1);E.scrap+=n;sfx('gem')}}gems=gems.filter(g=>g.t>0)}

function fight(dt){ // one tick of everything above
 const S=P.S;P.safe=Math.max(0,P.safe-dt);P.shield=Math.max(0,P.shield-dt);P.ramT=Math.max(0,P.ramT-dt);if(S.regen&&P.hp>0)heal(S.regen*dt);
 if(!me.dead&&mode==='race'){if(me.slip>4&&me.hand){E.drift+=dt;P.sp=Math.min(1,P.sp+.075*dt*S.spRate)}P.sp=Math.min(1,P.sp+.012*dt*S.spRate);
  if(S.hot&&me.slip>5&&!me.air&&(P.flame-=dt)<0){P.flame=.14;zones.push({k:'fire',x:me.x-Math.sin(me.a)*1.6,y:me.y,z:me.z-Math.cos(me.a)*1.6,r:1.6,t:1.8,dmg:13*S.hot,team:0})}
  if(S.oil&&me.charge>.6&&!me.air&&(me.oilT-=dt)<0){me.oilT=.5;zones.push({k:'oil',x:me.x-Math.sin(me.a)*2.6,y:me.y,z:me.z-Math.cos(me.a)*2.6,r:2.3,t:9,team:0})}
  guns(dt);foeStep(dt);if(boss&&boss.hp>0)BOSSES[boss.type].step(boss,dt)}
 shotStep(dt);zoneStep(dt);gemStep(dt)}

// ───────────── Bosses ─────────────
const bossBox=(g,c,w,h,d,x,y,z,o)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),o||lam(c),x,y,z);g.add(m);return m};
const BOSSES={
 rig:{name:'The Night Freight',intro:'A runaway truck. Catch it and take it apart.',hp:2000,time:120,
  make(b){const g=b.g;b.segs=[];for(let i=0;i<3;i++){const s=new THREE.Group();if(i===0){bossBox(s,0xc92a24,4,3,4,0,2.3,.6);bossBox(s,0xc92a24,3.6,1.7,2.6,0,1.6,3.6);bossBox(s,0x16262f,3.5,1.1,.2,0,3.1,2.66);bossBox(s,0xe3e8eb,4.1,.5,.4,0,.9,5);for(const x of[-1.7,1.7])s.add(mesh(new THREE.CylinderGeometry(.22,.22,3.4,8),lam(0xdfe6ea),x,4,-1))}
    else{bossBox(s,i===1?0x2b3a4a:0x39424c,4.2,3.8,7.4,0,2.9,0);bossBox(s,0xffc93c,4.3,.5,7.5,0,1.3,0);bossBox(s,0xf2543d,.6,.5,.1,-1.6,1.9,-3.76,glowM({color:0xff3a22}));bossBox(s,0xf2543d,.6,.5,.1,1.6,1.9,-3.76,glowM({color:0xff3a22}));if(i===2){b.tur=new THREE.Group();b.tur.position.set(0,5,0);bossBox(b.tur,0x8d98a3,2,1.1,2,0,.3,0);b.tur.add(mesh(new THREE.CylinderGeometry(.25,.25,2.6,8).rotateX(Math.PI/2),lam(0x23262a),0,.4,1.7));s.add(b.tur)}}
    for(const z of[-2,2])for(const x of[-1.8,1.8])s.add(mesh(new THREE.CylinderGeometry(.85,.85,.7,12).rotateZ(Math.PI/2),lam(0x16181b),x,.85,z));g.add(s);b.segs.push(s)}
   b.pts=b.segs.map(()=>({x:0,y:0,z:0,r:3.1}));b.lean=0},
  step(b,dt){const gap=b.s-absS(me),mad=b.hp<b.maxhp*.5,want=gap<13?Math.max(24,me.vf+5):gap>30?18:27+(mad?2:0);b.v=lerp(b.v,want,dt*1.5);b.s+=b.v*dt/2;b.ph+=dt;const off=Math.sin(b.ph*.7)*2.6;
   b.segs.forEach((s,i)=>{const p=roadAt(b.s-i*4.4,Math.sin(b.ph*.7-i*.45)*2.6);s.position.set(p.x,p.y,p.z);s.rotation.y=p.a;Object.assign(b.pts[i],{x:p.x,y:p.y+1.6,z:p.z})});
   b.tur.rotation.y=Math.atan2(me.x-b.pts[2].x,me.z-b.pts[2].z)-b.segs[2].rotation.y;
   if((b.cd-=dt*b.rate)<0){const back=b.pts[2],k=b.n++%3;b.cd=mad?1.5:2.1;if(k===0)for(let i=-1;i<=1;i++){const p=roadAt(b.s-12,i*4+(Math.random()-.5)*2);zones.push({k:'mine',x:p.x,y:p.y,z:p.z,r:1.9,t:14,arm:.5,dmg:16,team:1})}
    else if(k===1)aimed({x:back.x,y:back.y+3,z:back.z},21,.2,mad?7:5,{dmg:9});else{const n=mad?3:2;for(let i=0;i<n;i++){const p=roadAt(absS(me)+13+i*5,(Math.random()-.5)*9);zones.push({k:'bomb',x:p.x,y:p.y,z:p.z,r:4.2,t:1.25+i*.25,t0:1.25+i*.25,dmg:15,team:1})}}}
   touchBoss(b)}},
 heli:{name:'Eggbeater',intro:'A gunship that will not leave you alone. Watch the ground for its bombs.',hp:1050,time:120,
  make(b){const g=b.g;const body=mesh(new THREE.SphereGeometry(2,16,12),lam(0x3f6a4a));body.scale.set(1,.95,1.6);g.add(body);const gl=mesh(new THREE.SphereGeometry(1.55,14,10),std(0x9fe0ff,.1,.4));gl.position.set(0,.35,1.75);g.add(gl);bossBox(g,0x3f6a4a,.8,.8,6,0,.5,-4.6);bossBox(g,0xffc93c,.3,2.2,1.2,0,1.5,-7.4);
   for(const x of[-1.5,1.5]){bossBox(g,0x23262a,.2,.2,4.4,x,-2.4,0);g.add(mesh(new THREE.CylinderGeometry(.35,.35,2.2,8).rotateX(Math.PI/2),lam(0x23262a),x*1.5,-.6,.8))}b.rot=new THREE.Group();bossBox(b.rot,0x23262a,.5,.12,13,0,0,0);bossBox(b.rot,0x23262a,13,.12,.5,0,0,0);b.rot.position.y=2.4;g.add(b.rot);b.pts=[{x:0,y:0,z:0,r:3.2}]},
  step(b,dt){const mad=b.hp<b.maxhp*.5,ms=absS(me);b.ph+=dt;b.s=lerp(b.s,ms+11+Math.sin(b.ph*.6)*6,dt*2.2);b.off=lerp(b.off||0,Math.sin(b.ph*.9)*9,dt*2);const p=roadAt(b.s,b.off);const q=b.pts[0];q.x=lerp(q.x||p.x,p.x,dt*5);q.y=lerp(q.y||p.y+8,p.y+6.5+Math.sin(b.ph*2)*.5,dt*4);q.z=lerp(q.z||p.z,p.z,dt*5);b.g.position.set(q.x,q.y,q.z);b.g.rotation.set(.12,Math.atan2(me.x-q.x,me.z-q.z),Math.sin(b.ph*.9)*.2,'YXZ');b.rot.rotation.y+=dt*26;
   if(b.burst>0&&(b.bt-=dt)<0){b.burst--;b.bt=.11;aimed({x:q.x,y:q.y-1,z:q.z},30,.1,1,{dmg:7,col:0xff5a7a})}
   if((b.cd-=dt*b.rate)<0){b.cd=mad?1.5:2.2;const k=b.n++%3;if(k===0){b.burst=mad?11:7;b.bt=0}else if(k===1){for(let i=0;i<(mad?6:4);i++){const r=roadAt(ms+7+i*4.5,(i&1?1:-1)*3.2);zones.push({k:'bomb',x:r.x,y:r.y,z:r.z,r:3.9,t:.95+i*.2,t0:.95+i*.2,dmg:11,team:1})}}else for(let i=0;i<(mad?16:11);i++)foeShot(q.x,me.y+.9,q.z,i/(mad?16:11)*6.283,15,{dmg:6})}}},
 crab:{name:'King Pinch',intro:'A crab the size of a house. Boost through the shockwaves when its claws come down.',hp:1250,time:125,
  make(b){const g=b.g,red=lam(0xe8574a),dk=lam(0xb83a30);const s=mesh(new THREE.SphereGeometry(3.4,18,12),red);s.scale.set(1.35,.62,1);s.position.y=3;g.add(s);const cr=mesh(new THREE.CylinderGeometry(1.5,1.2,1.2,6,1,true),std(0xffc93c,.25,.8,{side:2}));cr.position.y=5.6;g.add(cr);
   for(const x of[-1.1,1.1]){g.add(mesh(new THREE.CylinderGeometry(.16,.16,1.6,6),dk,x,5,2));const e=mesh(new THREE.SphereGeometry(.55,10,8),lam(0xffffff),x,5.8,2.1);g.add(e,mesh(new THREE.SphereGeometry(.26,8,6),lam(0x16181b),x,5.85,2.6))}
   b.legs=[];for(const x of[-1,1])for(let i=0;i<3;i++){const l=new THREE.Group();l.position.set(x*3.6,2.6,(i-1)*1.8);l.add(mesh(new THREE.BoxGeometry(3,.5,.5),dk,x*1.3,.5,0),mesh(new THREE.BoxGeometry(.45,3,.45),dk,x*2.7,-1,0));g.add(l);b.legs.push(l)}
   b.claws=[-1,1].map(x=>{const c=new THREE.Group();c.position.set(x*4.2,3.4,2);c.add(mesh(new THREE.BoxGeometry(.8,.8,3.4),dk,0,0,1.4));const k=mesh(new THREE.SphereGeometry(1.7,12,9),red,0,0,4);k.scale.set(.8,.7,1.3);c.add(k,mesh(new THREE.ConeGeometry(.6,2.4,6).rotateX(Math.PI/2),red,.6,.2,6.3),mesh(new THREE.ConeGeometry(.6,2.4,6).rotateX(Math.PI/2),red,-.6,.2,6.3));g.add(c);return c});b.pts=[{x:0,y:0,z:0,r:4}];b.slam=0},
  step(b,dt){const gap=b.s-absS(me),mad=b.hp<b.maxhp*.5,want=gap<10?Math.max(22,me.vf+7):gap>26?14:25;b.v=lerp(b.v,want,dt*1.6);b.s+=b.v*dt/2;b.ph+=dt;const p=roadAt(b.s,Math.sin(b.ph*.55)*3);b.g.position.set(p.x,p.y+Math.abs(Math.sin(b.ph*9))*.3,p.z);b.g.rotation.y=p.a+Math.PI;Object.assign(b.pts[0],{x:p.x,y:p.y+2,z:p.z});b.legs.forEach((l,i)=>l.rotation.z=Math.sin(b.ph*14+i*2)*.3);
   if(b.slam>0){b.slam-=dt;const k=b.slam>.35?1-(b.slam-.35)/.75:-.4;b.claws[b.side].rotation.x=-1.5*k;if(b.slam<.35&&!b.hitG){b.hitG=1;const q=roadAt(b.s-4,b.side?-2.5:2.5);zones.push({k:'wave',x:q.x,y:q.y+.4,z:q.z,r:1,max:26,v:mad?24:20,dmg:8,team:1,done:[],col:0xff5a4a});shake=1;sfx('boom')}}else b.claws.forEach((c,i)=>c.rotation.x=Math.sin(b.ph*3+i)*.18);
   if((b.cd-=dt*b.rate)<0){b.cd=mad?1.9:2.7;const k=b.n++%3;if(k===0){b.slam=1.1;b.hitG=0;b.side=b.n&1}else if(k===1){for(let i=0;i<(mad?9:7);i++)if(i!==(b.n%5)+1)foeShot(p.x,p.y+1.2,p.z,p.a+Math.PI+(i-(mad?4:3))*.2,20,{dmg:6,r:.9})}else for(let i=0;i<(mad?5:3);i++)addFoe('dart',b.s+i*.6,(i-1)*3)}
   touchBoss(b)}}};
function touchBoss(b){for(const q of b.pts)if(dist2(q,me)<(q.r+1.3)**2){hurtMe(13,'touch');hurt(b,(10+Math.abs(me.vf)*.4)*P.S.ram*(P.ramT>0?4:1)*.34,'ram');me.vx*=.985;me.vz*=.985;break}}
function addBoss(type){const d=BOSSES[type],b=boss={type,g:new THREE.Group(),hp:1,maxhp:1,s:absS(me)+24,v:20,ph:0,cd:ARM.boss+1,gates:[...SHIELD.at],sh:0,sh0:1,n:0,rate:E.bossRate,hit:0,pts:[]};d.make(b);b.hp=b.maxhp=d.hp*E.foeHp*(.9+E.depth*.2);scene.add(b.g);sim=true;d.step(b,0);sim=false;return b}

// ───────────── Drawing the fight ─────────────
function drawFight(dt){const on=E&&P&&mode!=='menu';if(on){const spin=performance.now()/200;
  for(const s of shots){const a=Math.atan2(s.vx,s.vz);if(s.k==='rocket'){pl.rocket.put(s.x,s.y,s.z,0,a,0,1.2,1.2,1.2,s.col);if(Math.random()<.5&&!paused)puff(s.x,s.y,s.z,0,0,.45,0xffb066)}else if(s.k==='disc')pl.blade.put(s.x,s.y,s.z,0,spin*3,0,1.1,1.6,1.1,0xdfe6ea);else if(s.team){const z=s.r/.55*(1+.12*Math.sin(spin*3+s.x));pl.foeShot.put(s.x,s.y,s.z,0,a,0,z,z,z*1.15,s.col);pl.foeCore.put(s.x,s.y+.25,s.z,0,a,0,z,z,z,0xffffff)}else{const b=s.big||1;pl.shot.put(s.x,s.y,s.z,0,a,0,b,b,s.k==='bee'?1.2:s.k==='shell'?b*1.3:b*4,s.col);if(s.k==='shell'&&!paused)puff(s.x,s.y,s.z,0,0,.7,0xdddddd)}}
  for(const z of zones){if(z.k==='mine'){pl.mine.put(z.x,z.y,z.z,0,0,0,1,1,1,z.team?0xc92a24:0x3a4a55);if(z.team&&Math.sin(spin*2)>0)patch(patchShape(z,2),0,1,0xff3a22,.55,.1)}else if(z.k==='fire'){for(let i=0;i<2;i++){const f=.6+.4*Math.sin(spin*2+z.x+i*2);pl.fire.put(z.x+Math.sin(z.z+i*3)*z.r*.4,z.y+.5+f*.5,z.z+Math.cos(z.x+i*3)*z.r*.4,spin,i,0,z.r*.5*Math.min(1,z.t*2),z.r*.7*f*Math.min(1,z.t*2),z.r*.5*Math.min(1,z.t*2),i?0xffc93c:0xff6a1c)}}
   else if(z.k==='oil'){const l=patchShape(z,z.r,1),a=Math.min(1,z.t),g=Math.min(1,(9-z.t)*5+.3);patch(l,0,g,0x0c0c14,.85*a,.07);patch(l,.3*g,.55*g,0x5a4a8c,.4*a,.09)}else if(z.k==='bomb'){const f=1-z.t/z.t0;const l=patchShape(z,z.r);patch(l,0,f,0xff3a22,.55,.1);patch(l,.88,1,0xffe04a,.9,.13)}
   else if(z.k==='ring'||z.k==='wave'){pl.ring.put(z.x,z.y,z.z,0,0,0,z.r,1,z.r,z.col);if(z.k==='wave')pl.ring.put(z.x,z.y+.3,z.z,0,0,0,z.r*.93,1,z.r*.93,0xffffff)}}
  const fc=LOOKS[T.def.look].foes[1],tint={dart:fc,spit:0xb06cf0,bomb:0xf2543d,tank:0x8a9a5a,turret:0x9aa5ad};
  for(const o of foes)foePool[o.type].put(o.x,o.y+(o.type==='dart'?Math.sin(o.ph*2)*.25:0),o.z,o.type==='dart'?.1:0,o.type==='bomb'?o.ph:o.a,o.type==='dart'?Math.sin(o.ph*2)*.35:0,1,1,1,o.hit>0?0xffffff:tint[o.type]);
  for(const g of gems)if(g.t>2||Math.sin(g.t*20)>0)pl.gem.put(g.x,g.y+Math.sin(spin+g.x)*.15,g.z,0,spin*.6,0,.9,1.1,.9,0xffc93c);
  const face=Math.atan2(cam.position.x-ct.x,cam.position.z-ct.z),tip=-.9,hp=(x,y,z,f,w)=>{pl.bar.put(x,y,z,tip,face,0,w+.24,.52,1,0x10303a);pl.bar.put(x-Math.cos(face)*w*(1-f)/2,y+.03,z+Math.sin(face)*w*(1-f)/2,tip,face,0,Math.max(.01,w*f),.3,1,f>.5?0x3ecf8e:f>.25?0xffc93c:0xf2543d)};
  for(const o of foes)if(o.hp<o.maxhp&&o.maxhp>30)hp(o.x,o.y+2.4,o.z,Math.max(0,o.hp/o.maxhp),2.4);for(const c of cars)if(c.foe&&!c.dead&&c.hp<c.maxhp)hp(c.m.position.x,c.m.position.y+3,c.m.position.z,Math.max(0,c.hp/c.maxhp),2.8);
  if(E.type==='knockout'&&mode==='race'){const l=koLast();if(l&&!l.dead){const p=l.m.position,hurry=timer()<5,b=Math.abs(Math.sin(performance.now()/(hurry?110:260)))*.7,q=1.15+(hurry?.25:0);for(const s of[-1,1]){pl.bar.put(p.x,p.y+4.3+b,p.z,tip,face,s*.785,.75*q,2.9*q,1,0x10303a);pl.bar.put(p.x,p.y+4.3+b,p.z+.02,tip,face,s*.785,.42*q,2.55*q,1,0xff3f8a)}pl.ring.put(p.x,p.y+.2,p.z,0,0,0,2.9+b*.5,1,2.9+b*.5,0xff3f8a)}}
  for(const c of cars)if(c.air&&!c.dead&&T.ty[c.k]!=='g')pl.disc.put(c.m.position.x,roadY(c)+.12,c.m.position.z,0,0,0,1.7,1,1.7,0x000000);
  if(P.shield>0||P.ramT>0)pl.bubble.put(me.m.position.x,me.m.position.y+.9,me.m.position.z,0,spin*.2,0,1,.8,1,P.ramT>0?0xff9a3c:0x7fe8ff);
  if(boss){boss.g.visible=boss.hp>0;boss.hit=Math.max(0,boss.hit-dt);if(boss.sh>0&&boss.hp>0)for(const q of boss.pts)pl.bubble.put(q.x,q.y+.6,q.z,0,spin*.3,0,q.r*.46,q.r*.4,q.r*.46,boss.hit>.05?0xffffff:0xff3f8a)}
  let n=0;for(const b of bolts){b.t-=paused?0:dt;if(b.t>0&&n<BN){bp.set(b.p,n*6);n++}}for(let i=bolts.length-1;i>=0;i--)if(bolts[i].t<=0)bolts.splice(i,1);bgeo.setDrawRange(0,n*2);bgeo.attributes.position.needsUpdate=true;
  beamT-=dt;beamM.visible=beamT>0;if(beamT>0){beamM.position.set(me.m.position.x,me.m.position.y+1,me.m.position.z);beamM.rotation.y=aim.rayA;beamM.material.color.set(aim.ray>0?0xffe27a:0xbff0ff)}
  impactDraw(paused?0:dt)}
 else{bgeo.setDrawRange(0,0);beamM.visible=false;for(const e of numEls)e.hidden=true}
 hazDraw(typeof f==='number'?f:1);patchEnd();cloudEnd();for(const k in pl)pl[k].end();for(const k in foePool)foePool[k].end()}
