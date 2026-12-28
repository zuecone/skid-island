'use strict';
// ───────────── Cars on the road ─────────────
let cars=[],me=null,sim=false,E=null,P=null; // E: the event being played. P: the player's build and health.
let mode='menu',time=0,count=0,paused=false,flashT=0,camYaw=0,order=[];
function clearCars(){for(const c of cars)dropCar(c);cars=[]}
function dropCar(c){scene.remove(c.m);c.m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map!==blob)o.material.map.dispose();o.material.dispose()}})}
const absS=c=>c.lap*T.n+c.s;
// A spot on the road: s in samples (2 units each), off to the right
function roadAt(s,off=0){const i=Math.floor(s),f=s-i,a=(i%T.n+T.n)%T.n,b=(a+1)%T.n,dx=lerp(T.D[a][0],T.D[b][0],f),dz=lerp(T.D[a][1],T.D[b][1],f),w=T.W[a];if(w<ROAD&&Math.abs(off)>w-.7)off=Math.sign(off)*(w-.7);return{x:lerp(T.P[a].x,T.P[b].x,f)-dz*off,y:lerp(T.H[a],T.H[b],f)+lerp(T.B[a],T.B[b],f)*off,z:lerp(T.P[a].z,T.P[b].z,f)+dx*off,a:Math.atan2(dx,dz),k:a}}
function blankCar(s,o){const p=roadAt(s,o),k=p.k;return{x:p.x,y:p.y,z:p.z,a:p.a,px:p.x,py:p.y,pz:p.z,pa:p.a,vx:0,vz:0,w:0,vy:0,k,lap:Math.floor(s/T.n),s:((s%T.n)+T.n)%T.n,d:o,steer:0,gas:0,brk:0,hand:0,slip:0,charge:0,boost:0,air:false,airT:0,stuck:0,blink:0,skill:.9,lane:o*.7,t0:0,best:0,done:0,vf:0,spinT:0,hit:0,hp:1,maxhp:1,dead:false,deadT:0,oilT:0}}
function addCar(o){ // o: s, off, color, body, no, name, role ('me','rival','cop','flee','traffic'), skill, hp, foe
 const c=Object.assign(blankCar(o.s,o.off||0),{id:cars.length,body:o.body||0,human:o.role==='me',role:o.role||'rival',color:o.color,name:o.name||'',skill:o.skill||.9,hp:o.hp||1,maxhp:o.hp||1,foe:!!o.foe,shootT:1+Math.random()*2,lane:o.lane===undefined?(o.off||0)*.7:o.lane});
 c.no=o.no||'';c.art=o.art||null;c.fin=o.role==='me'||o.mine?finNow():c.id%3===1?2:c.id%4===3?3:0;c.m=carMesh(o.color,o.body,c.no,c.art,c.fin);c.m.userData.cone.visible=W.dark;c.m.scale.setScalar(o.size||1);
 if(o.cop){const g=new THREE.Group(),y=KINDS[o.body].cab[4]+.16;g.add(mesh(new THREE.BoxGeometry(.6,.2,.3),new THREE.MeshBasicMaterial({color:0xff2a2a}),-.35,y,-.45,false),mesh(new THREE.BoxGeometry(.6,.2,.3),new THREE.MeshBasicMaterial({color:0x2a6aff}),.35,y,-.45,false));c.m.userData.b.add(g);c.m.userData.bar=g}
 cars.push(c);scene.add(c.m);if(c.human){me=c;camYaw=me.a}return c}
// The menu backdrop: eight cars lapping by themselves, with your car first
function spawnCars(what){clearCars();const mine=carById(meta.carNow),pal=COLORS.filter((_,i)=>i!==save.car);
 for(let i=0;i<8;i++)addCar({s:-4-i*3,off:(i&1?1:-1)*2.9,color:i?pal[i-1]:COLORS[save.car],mine:!i,body:i?(mine.body+i)%KINDS.length:mine.body,no:i?[0,7,3,88,22,5,41,9][i]:1,art:i?null:ART.wrap,role:'rival',skill:.94-i*.014,name:NAMES[i],size:i?1:mine.m.size,cop:!i&&mine.cop});me=cars[0];camYaw=me.a}
const roadY=c=>{const i=Math.floor(c.s)%T.n,f=c.s-Math.floor(c.s),j=(i+1)%T.n;return T.ty[j]==='g'&&T.ty[i]!=='g'?T.H[i]:lerp(T.H[i],T.H[j],f)};
const groundY=c=>T.ty[Math.floor(c.s)%T.n]==='g'?-99:roadY(c)+lerp(T.B[Math.floor(c.s)%T.n],T.B[(Math.floor(c.s)+1)%T.n],c.s-Math.floor(c.s))*c.d+kickY(c);
const gripAt=k=>{const s=T.sp[k];return s.includes('i')?.62:s.includes('k')?1.5:1};
const rough=c=>T.ty[c.k]==='d';
function locate(c){let b=1e9,k=c.k;for(let j=-6;j<=8;j++){const i=(c.k+j+T.n)%T.n,d=(T.P[i].x-c.x)**2+(T.P[i].z-c.z)**2;if(d<b){b=d;k=i}}
 const old=c.k;c.k=k;if(old>T.n*.75&&k<T.n*.25)crossed(c);else if(old<T.n*.25&&k>T.n*.75)c.lap--;
 const dx=c.x-T.P[k].x,dz=c.z-T.P[k].z,al=dx*T.D[k][0]+dz*T.D[k][1];c.d=-dx*T.D[k][1]+dz*T.D[k][0];
 let s=k+clamp(al/2,-.5,.5);c.s=s<0?0:Math.min(s,T.n-.001)}
function respawn(c){c.tr=null;c.air=false;c.airT=0;let k=c.k;if(T.ty[k]==='g'){while(T.ty[k]==='g')k=(k+1)%T.n;k=(k+3)%T.n}c.k=k;c.x=T.P[k].x;c.z=T.P[k].z;c.a=c.pa=Math.atan2(T.D[k][0],T.D[k][1]);c.vx=T.D[k][0]*9;c.vz=T.D[k][1]*9;c.w=0;c.vy=0;c.y=T.H[k]+1.5;c.px=c.x;c.pz=c.z;c.py=c.y;c.stuck=0;c.spinT=0;c.blink=1.5;c.boost=c.charge=0;locate(c)}
function crossed(c){c.lap++;if(sim||mode==='menu'||c.done)return;const t=time-c.t0;if(c.lap>0&&c.t0){if(!c.best||t<c.best)c.best=t}else if(c.lap>0&&!c.best)c.best=t;c.t0=time;if(E)E.onLap(c)}
function drive(c,dt){ // steering for everyone but you: aim down the road, slow for bends
 const sp=Math.hypot(c.vx,c.vz),L=4+sp*.13|0,i=(c.k+L)%T.n;let ln=c.lane,pace=c.skill;
 if(mode==='race'&&me&&!c.human&&!me.dead){const gap=absS(c)-absS(me);
  if(c.role==='rival'&&!E.noRub)pace*=clamp(1-gap*.0011,.93,1.06);
  else if(c.role==='cop'){pace=gap<-3?1.13:gap>5?.62:1.03;if(Math.abs(gap)<16)ln=clamp(me.d,-5.5,5.5)}
  else if(c.role==='flee')pace*=gap<6?1.06:gap>34?.7:.93;
  else if(c.role==='traffic')pace=.4}
 if(T.haz&&!sim)for(const h of T.haz){const to=(h.k-c.k+T.n)%T.n;if(to<15)ln=h.kind==='roll'?(h.d>0?-4.4:4.4):-h.side*3.6}
 const lw=Math.min(4.8,T.W[i]-2.2);let o=clamp(ln-T.K[i]*(c.role==='cop'?10:40),-lw,lw);if(T.F[i]||T.F[c.k])o=forkLane(T.F[i]?i:c.k,c.role==='cop'&&me?Math.sign(me.d-T.F[c.k])||1:(c.id||0)&1?1:-1);
 const tx=T.P[i].x-T.D[i][1]*o-c.x,tz=T.P[i].z+T.D[i][0]*o-c.z,e=wrap(Math.atan2(tx,tz)-(sp>5?.35*wrap(Math.atan2(c.vx,c.vz)-c.a)+c.a:c.a));
 c.steer=clamp(-e*2.6,-1,1);let v=99;const g=.55+.45*W.grip,sk=Math.max(c.skill,.8);for(let j=0;j<26;j+=2){const k=Math.abs(T.K[(c.k+j)%T.n]);v=Math.min(v,Math.sqrt((1.62*g*sk*(T.sp[(c.k+j)%T.n]?gripAt((c.k+j)%T.n):1)/Math.max(k,.004))**2+2*20*g*j*2))}
 // carry enough speed over a jump
 for(const J of T.gaps)if((J.g-c.k+T.n)%T.n<14)pace=Math.max(pace,.86);
 v=Math.min(v,TUNE.top*pace,trainWait(c));c.gas=sp<v?1:0;c.brk=sp>v+3?1:0;c.hand=Math.abs(e)>.62&&sp>17?1:0;
 if(sp<3&&trainWait(c)>90)c.stuck+=dt;else c.stuck=0;if(c.stuck>2)respawn(c)}
function step(c,dt){
 const Q=c.human&&P?P.S:TUNE,tw=E?E.tw:{};
 c.px=c.x;c.pz=c.z;c.pa=c.a;c.py=c.y;c.blink=Math.max(0,c.blink-dt);c.hit=Math.max(0,c.hit-dt);
 const sa=Math.sin(c.a),ca=Math.cos(c.a);let vf=c.vx*sa+c.vz*ca,vr=-c.vx*ca+c.vz*sa;const dirt=rough(c)&&!Q.dirt;
 const pc=c.air?'':T.sp[c.k],ice=pc.includes('i'),bank=pc.includes('k');let grip=W.grip*(tw.slick?.6:1)*(ice?SHAPE.ice:1);if(Q.wet)grip=lerp(grip,1,Math.min(1,Q.wet));
 if(!c.air){
  let top=c.human?Q.top:TUNE.top*Math.max(.35,c.skill)*(c.role==='cop'?1.1:c.role==='rival'?1.03:1),acc=Q.accel;const g=grip*(dirt?.72:1);
  if(pc.includes('t')){top*=1.1;acc*=1.25}if(bank)top*=1.05;
  if(c.human&&Q.draft&&drafting()){top*=1.1;acc*=1.3}
  const drift=c.hand&&vf>9;
  if(c.gas)vf+=acc*(.55+.45*g)*c.gas*dt*clamp(1-vf/top,-.4,1)*(drift?.92:1);
  if(c.brk)vf-=Q.brake*(.4+.6*g)*dt*(vf>0?1:.35);if(!c.gas&&!c.brk)vf-=vf*.5*dt;vf=Math.max(vf,-9);
  if(c.boost>0){c.boost-=dt;vf+=Q.boost*dt}if(pc.includes('f')&&vf>0)vf-=vf*(.12+.75*tideAt(sim?0:time))*(c.boost>0?.35:1)*dt;
  const over=drift&&vf>0?1-.75*ss(.45,.95,Math.abs(vr)/vf):1; // stops a held drift from spinning out
  const want=-c.steer*over*Q.turn*(.8+.2*grip)*clamp(vf/11,-1,1)*(drift?Q.driftTurn:1)*(bank?1.12:1);c.w+=(want-c.w)*Math.min(1,dt*(drift?7:10));
  if(c.spinT>0){c.spinT-=dt;c.w=9;vf*=Math.exp(-1.1*dt)}
  const gr=(drift||c.spinT>0?Q.driftGrip:Q.grip)*(.25+.75*g)*(bank?1.7:1),k=Math.exp(-gr*dt),v0=Math.hypot(vf,vr);vr*=k;
  if(vf>0){const lost=v0-Math.hypot(vf,vr);vf+=lost*(drift?.72:.55)}
  c.slip=Math.abs(vr);
  if(drift&&c.slip>3.5)c.charge=Math.min(1,c.charge+dt*Q.chargeRate);else if(!c.hand){if(c.charge>.45){c.boost=c.charge*Q.boostTime*(tw.turbo?2:1);if(c.human){puffAt(c,6,0xffc93c);onBoost()}}c.charge=0}
 }else{c.slip=0;c.w*=Math.exp(-9*dt)} // cars straighten out in the air
 c.a+=c.w*dt;const s2=Math.sin(c.a),c2=Math.cos(c.a);
 if(!c.air){c.vx=vf*sa-vr*ca;c.vz=vf*ca+vr*sa}
 c.vf=vf;c.x+=c.vx*dt;c.z+=c.vz*dt;if(!c.air&&T.sp[c.k].includes('v')&&Math.abs(c.d)>.3){const b=(c.d>0?1:-1)*SHAPE.belt*dt;c.x+=T.D[c.k][0]*b;c.z+=T.D[c.k][1]*b}
 locate(c);if(T.M[c.k])islandHit(c);
 if(T.ty[c.k]!=='g'){const lim=T.W[c.k]-1.05,e=Math.abs(c.d)-lim;if(e>0){ // walls: slide along them, lose a little speed
  const sg=Math.sign(c.d),rx=-T.D[c.k][1]*sg,rz=T.D[c.k][0]*sg,vn=c.vx*rx+c.vz*rz;c.x-=rx*e;c.z-=rz*e;c.d=lim*sg;if(vn>0){const f=1-Math.min(.22,vn*.011);c.vx=(c.vx-rx*vn*1.2)*f;c.vz=(c.vz-rz*vn*1.2)*f;if(vn>6)puffAt(c,2,0xffd27a);if(c.human&&!sim){if(vn>2)bump(vn);if(vn>16&&P)hurtMe((vn-16)*(E&&E.def.fight?.3:.18),'wall')}}}}
 const gy=groundY(c),grav=Q.gravity*(LOOKS[T.def.look].gravity||1)*(tw.floaty?.5:1);
 if(c.air){c.airT+=dt;c.vy-=Math.max(grav,9)*dt;c.y+=c.vy*dt;trickStep(c,dt);if(gy>c.y+2.8){fell(c);return}if(c.y<=gy){c.y=gy;if(c.vy<-6){puffAt(c,5);if(c.human&&!sim){bump(6);landed(c)}}if(c.human&&!sim){sfx('land',null,-c.vy);landTrick(c)}c.air=false;c.airT=0;c.vy=0}}
 else{const rise=gy<-50?-999:(gy-c.y)/dt;if(gy<c.y-.25&&c.vy>-8||rise<c.vy-14){c.air=true;c.vy=Math.max(c.vy,0);if(c.human&&c.vy>4)sfx('jump');takeoff(c);c.y+=c.vy*dt}else{c.vy=lerp(c.vy,clamp(rise,-12,15),.5);c.y=gy}}
 if(Math.abs(c.d)>24||c.y<T.H[c.k]-8)fell(c)
}
function fell(c){respawn(c);if(c.human&&!sim&&P)hurtMe(8,'fall')}
function drafting(){for(const c of cars)if(c!==me&&!c.dead){const g=absS(c)-absS(me);if(g>2&&g<11&&Math.abs(c.d-me.d)<2.6)return true}return false}
function collide(){ // each car is two circles, front and back, so bumpers meet instead of overlapping
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(a.dead||b.dead||a.blink||b.blink||Math.abs(a.y-b.y)>1.8||(a.x-b.x)**2+(a.z-b.z)**2>26)continue;
  const mine=a.human?a:b.human?b:null;if(mine&&P&&P.S.ghost&&mine.boost>0)continue;
  let best=2.2,nx=0,nz=0;for(const p of[-1.15,1.15])for(const q of[-1.15,1.15]){const dx=b.x+Math.sin(b.a)*q-a.x-Math.sin(a.a)*p,dz=b.z+Math.cos(b.a)*q-a.z-Math.cos(a.a)*p,l=Math.hypot(dx,dz);if(l<best&&l>1e-3){best=l;nx=dx/l;nz=dz/l}}
  if(best<2.2){const p=(2.2-best)/2;a.x-=nx*p;a.z-=nz*p;b.x+=nx*p;b.z+=nz*p;const v=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(v<0){const m=v*.7;a.vx+=m*nx;a.vz+=m*nz;b.vx-=m*nx;b.vz-=m*nz;if(mine&&P&&mode==='race'){bump(-v);rammed(mine===a?b:a,-v,(mine===a?1:-1)*(nx*Math.sin(mine.a)+nz*Math.cos(mine.a)))}}}}}
// A quick solo lap by a good driver, used to set lap targets
function parLap(){sim=true;const c=blankCar(-12,0);c.role='solo';c.skill=.96;c.lane=0;let t=0,t0=0;while(c.lap<2&&t<200){drive(c,DT);step(c,DT);t+=DT;if(c.lap===1&&!t0)t0=t}sim=false;return Math.max(12,t-t0)}

// Change your car's colour, finish or model while it keeps driving
function refit(){if(!me||!me.m||mode!=='menu')return spawnCars();const c=carById(meta.carNow),old=me.m;me.body=c.body;me.color=c.cop?0x2b3a4a:COLORS[save.car];me.fin=finNow();me.size=c.m.size||1;
 const m=carMesh(me.color,c.body,1,ART.wrap,me.fin);m.position.copy(old.position);m.rotation.copy(old.rotation);m.scale.setScalar(me.size);m.userData.cone.visible=W.dark;scene.add(m);me.m=m;scene.remove(old);old.traverse(o=>{if(o.geometry&&!Object.values(gunGeo).flat(2).includes(o.geometry))o.geometry.dispose();if(o.material&&!Object.values(gunMat).includes(o.material)){if(o.material.map&&o.material.map!==blob)o.material.map.dispose();o.material.dispose()}})}
