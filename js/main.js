'use strict';
// ───────────── Heads-up display ─────────────
const mapc=$('map').getContext('2d');let mb=null,hudT=0;const mx=p=>[112+p[0]*T.ms,112+p[1]*T.ms];
function drawMapBase(){mb=document.createElement('canvas');mb.width=mb.height=224;const x=mb.getContext('2d');x.lineJoin='round';for(const[w,c]of[[17,'#10303acc'],[9,'#fff4dc']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();T.P.forEach((p,i)=>x[i&&T.ty[i-1]!=='g'?'lineTo':'moveTo'](...mx([p.x,p.z])));x.lineTo(...mx([T.P[0].x,T.P[0].z]));x.stroke()}
 const xy=i=>{const p=T.P[(i%T.n+T.n)%T.n];return mx([p.x,p.z])};for(const q of T.secs)if('ifvkts'.includes(q.c)){x.lineWidth=9;x.strokeStyle=PIECE[q.c].tone==='bad'?'#ff6fa8':'#ffc93c';x.beginPath();for(let i=0;i<=q.len;i++)x[i?'lineTo':'moveTo'](...xy(q.a+i));x.stroke()}
 for(const[l,c]of[[T.gaps.map(g=>g.g+3),'#ffc93c'],[[...T.cross,...T.box].map(g=>g.k),'#ff3f8a']])for(const i of l){const[a,b]=xy(i);x.beginPath();x.arc(a,b,8,0,7);x.fillStyle=c;x.fill();x.lineWidth=3;x.strokeStyle='#10303a';x.stroke()}}
const dot=(o,r,c)=>{const[a,b]=mx([o.x,o.z]);mapc.beginPath();mapc.arc(a,b,r,0,7);mapc.fillStyle=c;mapc.fill();mapc.lineWidth=r>8?4:2;mapc.strokeStyle='#10303a';mapc.stroke()};
function hud(dt){if(flashT>0&&(flashT-=dt)<=0)$('big').textContent='';hurtFlash=Math.max(0,hurtFlash-dt*3);$('ouch').style.opacity=hurtFlash*.6+(mode!=='brief'&&P.hp<P.S.maxhp*.25&&!me.dead?.25+.12*Math.sin(performance.now()/160):0);if(mode==='brief')return;coachStep(dt);if((hudT-=dt)>0)return;hudT=.08;
 const[a,b,c]=E.def.hud();$('pos').innerHTML=`${esc(a)}<small>${esc(b)}</small>${starsH(liveStars())}`;roadCall();$('info').textContent=c;
 $('hp').firstElementChild.style.width=clamp(P.hp/P.S.maxhp*100,0,100)+'%';$('hp').lastElementChild.textContent=Math.ceil(P.hp)+(P.plate>0?' +'+Math.ceil(P.plate):'');$('hp').children[1].style.width=clamp(P.plate/Math.max(1,P.S.plate)*100,0,100)+'%';$('hp').style.width=Math.round(clamp(168+(P.S.maxhp-100)*.7,130,Math.min(300,innerWidth*.46)))+'px';$('hp').className=P.hp<P.S.maxhp*.3?'low':'';
 strip();koHud();$('kmh').textContent=Math.round(Math.max(0,me.vf)*4.6);const i=$('bar').firstElementChild;i.style.width=(me.boost>0?Math.min(1,me.boost/P.S.boostTime):me.charge)*100+'%';$('unit').textContent=me.boost>0?'Boosting':me.charge>.45?'Let go!':me.charge>.02?'Drifting':'km/h';i.style.background=me.boost>0?'#f2543d':me.charge>.45?'#ffc93c':'#fff';
 const sp=$('spw'),full=P.sp>=1;sp.style.setProperty('--v',P.sp*100+'%');sp.classList.toggle('full',full);$('pS').classList.toggle('full',full);sp.lastElementChild.textContent=full?(showPads?'Special ready':'Press E'):SPECIALS[carById(P.car).sp][0];
 if(boss){$('bossbar').firstElementChild.style.width=clamp(boss.hp/boss.maxhp*100,0,100)+'%';$('bossbar').lastElementChild.style.width=clamp(boss.sh/boss.sh0*100,0,100)+'%';bossHud(boss)}
 mapc.clearRect(0,0,224,224);mapc.drawImage(mb,0,0);for(const o of foes)if(o.type!=='dart')dot(o,5,'#f2543d');if(boss)for(const p of boss.pts)dot(p,10,'#c92a24');if(E.ro)dot(roadAt(E.rs),12,'#f59a23');for(const c of cars)if(c!==me&&!c.dead)dot(c,c.role==='traffic'?5:7,hex(c.role==='cop'?0x3f6bff:c.color));if(E.type==='knockout'){const l=koLast();if(l)dot(l,15,'#ff3f8a'),dot(l,8,hex(l.color))}if(!me.dead)dot(me,11,hex(me.color))}

// ───────────── Arrows at the edge of the screen: where the enemies you cannot see are ─────────────
const edgeEls=Array.from({length:6},()=>{const e=document.createElement('div');e.hidden=true;e.innerHTML='<svg viewBox="0 0 40 40"><path d="M37 20L15 6v28z"/><circle cx="14" cy="20" r="11"/></svg><b></b>';$('edge').appendChild(e);return e}),ev3=new THREE.Vector3();
function edges(){const l=[];if(mode==='race'&&E&&E.def.fight&&!me.dead&&!paused){const w=innerWidth,h=innerHeight,mx=44,mt=boss?104:72,mb=Math.min(96,h*.2);cam.updateMatrixWorld();
  eachFoe(o=>{const p=aimAt(o),m=Math.sqrt(dist2(p,me))*1;if(m>(o===boss?400:o.role==='flee'?260:o.role==='rival'?55:95))return;ev3.set(p.x,p.y+1,p.z).project(cam);let x=ev3.x,y=ev3.y;if(ev3.z>1){x=-x;y=-y}if(Math.abs(x)<.96&&y<.94&&y>-.94&&ev3.z<1)return;
   const X=x*w/2,Y=-y*h/2,k=Math.min((w/2-mx)/Math.max(1,Math.abs(X)),Y<0?(h/2-mt)/-Y:(h/2-mb)/Math.max(1,Y));l.push({x:w/2+X*k,y:h/2+Y*k,a:Math.atan2(Y,X),m,n:1,big:o===boss})});
  // enemies in the same direction share one arrow, with how many there are
  l.sort((a,b)=>a.m-b.m);for(let i=0;i<l.length;i++)for(let j=l.length-1;j>i;j--)if(Math.hypot(l[i].x-l[j].x,l[i].y-l[j].y)<74){l[i].n+=l[j].n;l[i].big=l[i].big||l[j].big;l.splice(j,1)}}
 edgeEls.forEach((e,i)=>{const q=l[i];e.hidden=!q;if(!q)return;const s=(q.big?1.35:clamp(1.5-q.m/150,.95,1.3)).toFixed(2);e.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%) scale(${s})`;e.firstChild.style.transform=`rotate(${q.a.toFixed(3)}rad)`;e.lastChild.textContent=q.n>1?q.n:'';e.className=q.m<34?'close':''})}

// ───────────── One tick of the game, 60 times a second ─────────────
const DT=1/60;
function tick(dt){
 if(mode==='brief')return;
 if(mode==='count'){const o=Math.ceil(count);count-=dt;const n=Math.ceil(count);if(n!==o&&n>0&&n<4){flash(n,1.1);beep(330,.18)}if(count<=0){mode='race';flash('Go',.9);beep(660,.5);if(P.S.nitroStart)me.boost=1.6;if(E.def.begin)E.def.begin()}else{for(const c of cars){c.px=c.x;c.pz=c.z;c.pa=c.a;c.py=c.y}return}}
 time+=dt;hazStep(dt);for(const c of cars){if(c.dead){if(c.deadT>0&&(c.deadT-=dt)<=0&&mode==='race'){c.dead=false;c.hp=c.maxhp;c.m.visible=true;if(c.role==='cop'){const p=roadAt(absS(me)-16);c.k=p.k;c.lap=Math.floor((absS(me)-16)/T.n)}respawn(c)}continue}
  if(c.human&&mode==='race')input(c);else drive(c,dt);step(c,dt);marks(c);smoke(c)}
 collide();
 if(mode==='race'||mode==='done')fight(dt);
 if(mode==='race'){E.t+=dt;E.log.t+=dt;E.log.dist+=Math.max(0,me.vf)*dt;if(E.def.tick)E.def.tick(dt)}
 if(mode==='done'&&(endT-=dt)<=0)eventOver()}

// ───────────── Camera and drawing ─────────────
const ct=new THREE.Vector3();let lift=0,orbit=0,snap=true,showT=0,wasNear=false;
function draw(f,dt){wearGuns();
 for(const c of cars){if(c.dead){c.m.visible=false;continue}const m=c.m,u=m.userData;m.position.set(lerp(c.px,c.x,f),lerp(c.py,c.y,f),lerp(c.pz,c.z,f));const tf=c.tr?c.tr.f:0;m.position.y+=tf?.9*(1-Math.cos(tf)):0;m.rotation.y=c.pa+wrap(c.a-c.pa)*f+(c.tr?c.tr.a:0);u.rx=lerp(u.rx||0,c.air?clamp(-c.vy*.03,-.35,.3):clamp(-Math.atan2(c.vy,Math.max(8,c.vf)),-.4,.4),.2);m.rotation.x=u.rx-tf;{const b=c.air?0:Math.atan(T.B[c.k])*Math.cos(c.a-Math.atan2(T.D[c.k][0],T.D[c.k][1]));m.rotation.z=lerp(m.rotation.z,-b,.2)}
  u.b.rotation.z=lerp(u.b.rotation.z,clamp(-c.w*c.vf*.0022,-.13,.13),.15);u.fr.forEach(w=>w.rotation.y=-c.steer*.45);u.roll+=c.vf*dt/.5;u.spin.forEach(w=>w.rotation.x=u.roll);u.fl.visible=c.boost>0;if(c.boost>0)u.fl.scale.set(1,1,.7+Math.random()*.6);u.bs.visible=!c.air;u.tl.color.set(c.brk||c.hand?0xff3a22:0x9c1c14);if(u.bar){const q=performance.now()/140&1;u.bar.children[0].material.color.set(q?0xff2a2a:0x4a1010);u.bar.children[1].material.color.set(q?0x10204a:0x3a7aff)}m.visible=!(c.blink&&(c.blink*10&1))&&!(mode==='menu'&&showT>1&&c!==me)}
 if(!me)return;const t=me.m.position,port=cam.aspect<1,menu=mode==='menu';
 if(menu){if(!calm)orbit+=dt*(showT>0?.35:.05);showT-=dt;const near=showT>0;if(world.userData.gantry)world.userData.gantry.visible=!near;const l=near?me.m.position:cars[Math.min(3,cars.length-1)].m.position,w=innerWidth,h=innerHeight,pn=document.querySelector('#ui .panel'),r0=pn?pn.getBoundingClientRect():null,side=uiOn==='side'&&w>820;
  cam.setViewOffset(w,h,side?-r0.width/2:0,r0&&!side&&uiOn!=='full'?clamp(h-r0.top,0,h*.66)/2:0,w,h);
  if(near){ct.set(l.x,l.y+.7,l.z);const r=port?14:11.5;cam.position.set(l.x+Math.sin(orbit)*r,l.y+(port?8:4.6),l.z+Math.cos(orbit)*r);cam.lookAt(ct)}
  else{const r=port?235:205;ct.lerp(l,snap||wasNear?1:.03);cam.position.set(ct.x*.5+Math.sin(orbit)*r*.62,port?165:122,ct.z*.5+Math.cos(orbit)*r*.62);cam.lookAt(ct.x*.7,0,ct.z*.7)}wasNear=near;snap=false}
 else{if(cam.view)cam.clearViewOffset();const sp=Math.hypot(me.vx,me.vz),fixed=save.view===0,low=save.view===2,yaw=fixed?Math.PI:me.a+(sp>6?wrap(Math.atan2(me.vx,me.vz)-me.a)*.6:0);camYaw=fixed?Math.PI:camYaw+wrap(yaw-camYaw)*(1-Math.exp(-dt*(low?4.5:3.2)));
  // Fixed view: always looks the same way, tilted about 52 degrees down, and leads the car slightly
  // it pulls back a little while you are in the air
  lift=lerp(lift,me.air&&!me.dead?clamp(3+me.airT*9,0,12):0,1-Math.exp(-dt*4));
  const tilt=low?.44:fixed?.91:1.02,D=((low?port?30:23:port?78:62)+sp*(low?.08:fixed?.3:.12)+(E.type==='outrun'||E.type==='boss'?low?3:8:0)+lift*(low?.4:1))*ZOOM[save.zoom],h=D*Math.sin(tilt),b=D*Math.cos(tilt),ah=low?9:5+sp*.2,s=Math.sin(camYaw),k=Math.cos(camYaw);shake*=Math.exp(-dt*7);const q=calm?0:shake*1.1,lx=fixed?me.vx*(port?.18:.36):s*ah,lz=fixed?me.vz*.32+(port?4:0):k*ah,m=1-Math.exp(-dt*(fixed?4:9));
  ct.x=lerp(ct.x,t.x+lx,m);ct.z=lerp(ct.z,t.z+lz,m);ct.y=lerp(ct.y,t.y,.08);if(snap||ct.distanceTo(t)>60)ct.set(t.x+lx,t.y,t.z+lz);
  if(E&&E.tw.fog&&scene.fog){scene.fog.near=D*.9;scene.fog.far=D*1.62}
  cam.position.set(ct.x-s*b+(Math.random()-.5)*q,ct.y+h,ct.z-k*b+(Math.random()-.5)*q);cam.lookAt(ct.x,ct.y,ct.z);snap=false}
 const wide=menu&&showT<=0,fx=wide?0:t.x,fz=wide?0:t.z-(menu?0:14),big=wide?170:menu?24:66*Math.max(1,ZOOM[save.zoom]);if(sun.shadow.camera.right!==big){Object.assign(sun.shadow.camera,{left:-big,right:big,top:big,bottom:-big,far:wide?560:220});sun.shadow.camera.updateProjectionMatrix()}
 const sd=wide?230:85,fy=wide?0:t.y;sun.target.position.set(fx,fy,fz);{const d=sun.userData.dir||[.55,1,.35];sun.position.set(fx+sd*d[0],fy+sd,fz+sd*d[2])}const tr=world.userData.train;if(tr)tr.position.x=trainX(clock());
 const n=W.dark;beam.intensity=n?1.7:0;if(n){const s=Math.sin(me.m.rotation.y),k=Math.cos(me.m.rotation.y);beam.position.set(t.x-s*1,t.y+4.5,t.z-k*1);beam.target.position.set(t.x+s*22,t.y,t.z+k*22)}
 drawFight(dt);if(GFX&&world.userData.sea.material.bumpMap&&!paused&&!calm)world.userData.sea.material.bumpMap.offset.set((performance.now()/9000)%1,(performance.now()/14000)%1);world.userData.sea.position.y=calm?0:Math.sin(performance.now()/1400)*.12;puffStep(paused?0:dt);weather(paused?0:dt,ct.x,Math.max(0,ct.y),ct.z);edges();R.render(scene,cam)}
let last=0,acc=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000||0);last=now;if(mode==='race'&&!paused&&E.log){E.log.frames++;E.log.t2=(E.log.t2||0)+dt;if(dt>.034)E.log.slow++}padMenu(dt);if(!paused){stopT=Math.max(0,stopT-dt);acc+=dt*(stopT>0?.06:1)*(mode==='race'&&me.air&&me.airT>.2&&!calm?.78:1); // big jumps play slightly slowed
  while(acc>=DT){tick(DT);acc-=DT}}if(mode!=='menu')hud(dt);hum();music();draw(paused?1:acc/DT,dt)}
backdrop();screens.home();addEventListener('gamepadconnected',()=>{lastIn='pad'});if(!window.__hold)requestAnimationFrame(frame);
