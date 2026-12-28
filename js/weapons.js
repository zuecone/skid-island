'use strict';
// ───────────── Aiming, impact, the guns you can see on the car, and the Armoury ─────────────

// ── Aiming: point the car at someone. Hold them there and you lock on; drifting widens the aim and locks faster.
const aim={t:null,k:0,lost:0,half:0,spin:0,ray:0,rayA:0,was:0};
const drifting=()=>me.slip>4&&me.hand&&!me.air;
function offNose(o){const q=aimAt(o);return Math.abs(wrap(Math.atan2(q.x-me.x,q.z-me.z)-me.a))}
function aimStep(dt){const wide=drifting()||me.boost>0,reach=AIM.range*P.S.range;aim.half+=((wide?AIM.wide:AIM.cone)-aim.half)*Math.min(1,dt*8);
 const alive=o=>o&&!o.dead&&o.hp>0&&!o.gone,far=o=>Math.sqrt(dist2(aimAt(o),me));
 const ok=(o,m)=>alive(o)&&far(o)<reach*m&&offNose(o)<aim.half*m+Math.min(.7,(o===boss?3:1.6)/Math.max(3,far(o)));
 if(aim.t&&!alive(aim.t)){aim.t=null;aim.k*=AIM.keep}
 if(aim.t&&!ok(aim.t,1.15)){if((aim.lost+=dt)>AIM.grace){aim.t=null;aim.k=0}}else aim.lost=0;
 if(!aim.t){let b=1e9;eachFoe(o=>{if(!ok(o,1))return;const v=far(o)+offNose(o)*16-(o.maxhp>60?4:0);if(v<b){b=v;aim.t=o}})}
 if(aim.t&&!aim.lost)aim.k=Math.min(1,aim.k+dt/AIM.lock*(drifting()?AIM.driftLock:1));else aim.k=Math.max(0,aim.k-dt*2);
 const l=locked()?1:0;if(l&&!aim.was){sfx('lock');E.log.locks++;learn('lock')}aim.was=l;if(l)E.log.lockT+=dt;if(aim.t)E.log.aimT+=dt}
const locked=()=>!!aim.t&&aim.k>=1;
const aimReset=()=>{Object.assign(aim,{t:null,k:0,lost:0,half:AIM.cone,spin:0,ray:0,was:0});stopT=0;numbers.length=0;chunks.length=0;flares.length=0;sparksN=0};

// ── Impact: everything that makes a hit feel like a hit
let stopT=0,sparksN=0;const flares=[],chunks=[],numbers=[];
function kick(g,back,shk){if(sim)return;g.kick=1;if(!calm)shake=Math.min(1,shake+shk);if(back){me.vx-=Math.sin(me.a)*back;me.vz-=Math.cos(me.a)*back}}
function muzzle(a,s,col){if(sim)return;if(flares.length<12)flares.push({x:me.x+Math.sin(a)*2.1,y:me.y+1.9,z:me.z+Math.cos(a)*2.1,a,s,col,t:.07})}
function shove(o,vx,vz,f){if(o===boss)return;const v=Math.hypot(vx,vz)||1;if(o.m){o.vx+=vx/v*f*.5;o.vz+=vz/v*f*.5}else if(o.type!=='turret'&&o.type!=='tank'){o.x+=vx/v*f*.16;o.z+=vz/v*f*.16}}
function sparks(x,y,z,vx,vz,n,col){if(!sim)flashAt(x,y,z,n>6?3.4:1.5,col);for(let i=0;i<n&&chunks.length<90;i++)chunks.push({x,y,z,vx:-vx*.12+(Math.random()-.5)*15,vy:4+Math.random()*8,vz:-vz*.12+(Math.random()-.5)*15,s:.14+Math.random()*.12,t:.35,col,r:Math.random()*6,glow:1})}
function burst(p,n,col,sz){for(let i=0;i<n&&chunks.length<90;i++){const a=Math.random()*6.28,v=5+Math.random()*14;chunks.push({x:p.x,y:p.y+1,z:p.z,vx:Math.sin(a)*v,vy:7+Math.random()*11,vz:Math.cos(a)*v,s:sz*(.5+Math.random()*.8),t:1.1,col:i%3?col:0x2b2f34,r:Math.random()*6})}}
function hitStop(s){if(!calm)stopT=Math.max(stopT,s)}
function tally(o,d,big){if(save.nums===false||d<.5)return;const n=numbers.find(q=>q.o===o&&q.age<.35);if(n){n.v+=d;n.age=0;n.big=n.big||big;n.pop=1}else if(numbers.length<14){const p=aimAt(o);numbers.push({o,v:d,age:0,big,pop:1,x:p.x,y:p.y,z:p.z})}}
const numBox=$('nums'),numEls=Array.from({length:14},()=>{const s=document.createElement('span');s.hidden=true;numBox.appendChild(s);return s}),nv=new THREE.Vector3();
function impactDraw(dt){
 for(const f of flares){const k=f.t/.07,l=f.s*(1.6+k);dot3(f.x,f.y,f.z,f.s*2.6*k+.6,f.col,.9*k);dot3(f.x,f.y,f.z,f.s*1.1*k+.3,0xffffff,k);for(const[d,m]of[[0,2.2],[.5,1.1],[-.5,1.1],[1.4,.7],[-1.4,.7]]){const S=Math.sin(f.a+d),C=Math.cos(f.a+d);streak(f.x+S*l*m,f.y,f.z+C*l*m,S,0,C,l*m,f.s*.75,f.col,k)}f.t-=dt}
 for(let i=flares.length-1;i>=0;i--)if(flares[i].t<=0)flares.splice(i,1);
 for(const c of chunks){c.t-=dt;c.vy-=34*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;if(c.y<me.y-.2&&c.vy<0&&!c.glow){c.y=me.y-.2;c.vy*=-.4;c.vx*=.6;c.vz*=.6}c.r+=dt*9;const s=c.s*Math.min(1,c.t*4);if(c.glow){const v=Math.hypot(c.vx,c.vy,c.vz)||1;streak(c.x,c.y,c.z,c.vx/v,c.vy/v,c.vz/v,Math.min(2.6,v*.09),.34,c.col,Math.min(1,c.t*5))}else pl.chunk.put(c.x,c.y,c.z,c.r,c.r*.7,0,s,s*.6,s,c.col)}
 for(let i=chunks.length-1;i>=0;i--)if(chunks[i].t<=0)chunks.splice(i,1);
 // the lock: four corners that close in on the target, white while locking and yellow when locked
 const t=aim.t;if(t&&mode==='race'&&!me.dead){const q=aimAt(t),m=t.m&&t.m.position,x=m?m.x:q.x,y=(m?m.y:q.y)+1.2,z=m?m.z:q.z,L=locked(),r=(t===boss?3.6:Math.max(1.9,rad(t)*1.25))+(1-aim.k)*2.4,face=Math.atan2(cam.position.x-ct.x,cam.position.z-ct.z),c=L?0xffc93c:0xffffff,s=Math.sin(face),k=Math.cos(face),w=L?.34:.22,l=r*.62;
  const at=(u,v,a,b)=>pl.bar.put(x+k*u-s*v*.78,y+v*.62,z-s*u-k*v*.78,-.9,face,0,a,b,1,c);
  for(const i of[-1,1])for(const j of[-1,1]){at(i*(r-l/2),j*r,l,w);at(i*r,j*(r-l/2),w,l)}}
 numbers.forEach(n=>{n.age+=dt;n.pop=Math.max(0,n.pop-dt*7);if(n.o.hp>0&&!n.o.dead){const p=aimAt(n.o);n.x=p.x;n.y=p.y;n.z=p.z}});
 for(let i=numbers.length-1;i>=0;i--)if(numbers[i].age>.75)numbers.splice(i,1);
 numEls.forEach((e,i)=>{const n=numbers[i];e.hidden=!n;if(!n)return;nv.set(n.x,n.y+3.2+n.age*2.4,n.z).project(cam);e.textContent=Math.round(n.v);e.className=n.big?'lk':'';e.style.opacity=clamp((.75-n.age)*4,0,1);e.style.transform=`translate(${((nv.x+1)/2*innerWidth).toFixed(1)}px,${((1-nv.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-50%) scale(${(1+n.pop*.45+Math.min(.7,n.v/220)).toFixed(2)})`})}

// ── Models: chunky toy guns, readable from above
const gunMat={};const gm=(c,shiny)=>gunMat[c+(shiny?'s':'')]=gunMat[c+(shiny?'s':'')]||new THREE.MeshStandardMaterial({color:c,roughness:shiny?.35:.6,metalness:shiny?.25:.05});
const tube=(a,b,l,n,x,y,z)=>{const g=new THREE.CylinderGeometry(a,b,l,n);g.rotateX(Math.PI/2);g.translate(x||0,y||0,z||0);return g},ball=(r,x,y,z)=>{const g=new THREE.SphereGeometry(r,12,9);g.translate(x||0,y||0,z||0);return g},hoop=(r,t,x,y,z,flat)=>{const g=new THREE.TorusGeometry(r,t,6,18);if(flat)g.rotateX(Math.PI/2);g.translate(x||0,y||0,z||0);return g};
const DK=0x2b2f34,ST=0xc9d2d8,YE=0xffc93c,RD=0xf2543d,WHT=0xfff4dc;
const GUN_LOOK={ // colour, shiny, shapes. The gun points along +z.
 pepper:()=>[[DK,0,[boxG(.7,.45,1,0,.25,-.1)]],[ST,1,[tube(.12,.12,1.3,10,-.18,.32,.9),tube(.12,.12,1.3,10,.18,.32,.9)]],[RD,0,[ball(.34,0,.62,-.2),tube(.17,.17,.22,10,-.18,.32,1.5),tube(.17,.17,.22,10,.18,.32,1.5)]]],
 scatter:()=>[[DK,0,[boxG(.5,.45,.9,0,.25,-.3)]],[YE,1,[tube(.62,.16,1.2,16,0,.38,.75),hoop(.62,.07,0,.38,1.35)]],[RD,0,[ball(.36,0,.4,-.85)]]],
 rocket:()=>[[DK,0,[boxG(1.35,.7,1.1,0,.4,0)]],[RD,0,[-.4,0,.4].flatMap(x=>[.24,.58].map(y=>{const g=new THREE.ConeGeometry(.15,.5,9);g.rotateX(Math.PI/2);g.translate(x,y,.78);return g}))],[WHT,0,[boxG(1.42,.14,.2,0,.78,-.2),boxG(1.42,.14,.2,0,.78,.25)]]],
 mines:()=>[[DK,0,[boxG(1.3,.5,.9,0,.25,0)]],[RD,0,[-.36,.36].map(x=>cylG(.26,.32,.24,10,x,.6,0))],[YE,0,[-.36,.36].map(x=>cylG(.09,.09,.14,8,x,.78,0))]],
 saw:()=>[[DK,0,[cylG(.4,.5,.35,12,0,.18,0)]],[ST,1,[(()=>{const s=new THREE.Shape();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=i&1?.9:.66;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,.42,0);return g})()]],[RD,0,[cylG(.2,.2,.24,10,0,.58,0)]]],
 flame:()=>[[RD,0,[cylG(.36,.36,1,14,-.3,.4,.2).rotateX(0),cylG(.36,.36,1,14,.3,.4,.2)]],[ST,1,[ball(.36,-.3,.9,.2),ball(.36,.3,.9,.2),tube(.2,.34,.8,12,0,.3,-.6)]],[DK,0,[boxG(1.2,.16,.7,0,.45,.2)]]],
 arc:()=>[[DK,0,[cylG(.5,.62,.3,12,0,.15,0),cylG(.12,.12,1.1,8,0,.75,0)]],[0xd98a4a,1,[.45,.65,.85].map(y=>hoop(.3,.08,0,y,0,1))],[0x9fe8ff,0,[ball(.36,0,1.4,0)]]],
 hubcap:()=>[[DK,0,[boxG(.95,.3,1.3,0,.2,0),boxG(.16,.5,1.3,-.5,.4,0),boxG(.16,.5,1.3,.5,.4,0)]],[ST,1,[.42,.56,.7].map(y=>cylG(.42,.42,.09,18,0,y,-.1))],[RD,0,[cylG(.15,.15,.1,10,0,.78,-.1)]]],
 rail:()=>[[DK,0,[boxG(.62,.5,.9,0,.3,-.5)]],[ST,1,[boxG(.14,.3,2.4,-.2,.4,.9),boxG(.14,.3,2.4,.2,.4,.9)]],[0x9fe8ff,0,[boxG(.2,.12,2.2,0,.4,.9),ball(.24,0,.65,-.5)]]],
 bees:()=>[[YE,0,[cylG(.62,.7,.3,14,0,.15,0),cylG(.62,.62,.28,14,0,.47,0),cylG(.42,.56,.28,14,0,.79,0),ball(.34,0,.95,0)]],[DK,0,[hoop(.63,.06,0,.32,0,1),hoop(.58,.06,0,.63,0,1),tube(.16,.16,.1,10,0,.42,.62)]]],
 corn:()=>[[DK,0,[boxG(1,.7,1.1,0,.4,-.5),tube(.5,.5,.2,14,0,.45,.2),tube(.5,.5,.14,14,0,.45,1.5)]],[ST,1,Array.from({length:6},(_,i)=>tube(.12,.12,1.7,8,Math.sin(i*1.047)*.32,.45+Math.cos(i*1.047)*.32,.95))],[RD,0,[boxG(1.1,.5,.7,0,.95,-.55)]],[YE,0,[[-.3,-.7],[.05,-.4],[.3,-.72],[-.1,-.8],[.28,-.4]].map(p=>ball(.2,p[0],1.24,p[1]))]],
 bertha:()=>[[DK,0,[boxG(1.35,.6,1.4,0,.3,-.4),tube(.52,.52,.3,18,0,.72,2.1)]],[0x7d93a8,1,[tube(.38,.52,2.3,18,0,.72,.9),ball(.56,0,.72,-.3)]],[RD,0,[tube(.5,.5,.18,18,0,.72,.5),tube(.46,.46,.18,18,0,.72,1.2)]],[YE,1,[cylG(.3,.3,.2,12,-.72,.6,-.4).rotateZ(0),cylG(.3,.3,.2,12,.72,.6,-.4)]]],
 ray:()=>[[DK,0,[boxG(1,.45,1.2,0,.25,-.3),boxG(.14,.7,.3,-.62,.55,.3),boxG(.14,.7,.3,.62,.55,.3)]],[YE,1,[tube(.78,.3,.5,20,0,.75,.55),hoop(.78,.08,0,.75,.8),tube(.3,.2,.9,12,0,.75,-.2)]],[0xfff0a0,0,[ball(.36,0,.75,.75)]],[ST,1,[tube(.07,.07,.8,8,0,.75,1.2)]]]};
const gunGeo={};
function gunMesh(id,gold){const parts=gunGeo[id]=gunGeo[id]||GUN_LOOK[id]().map(p=>[p[0],p[1],merge(p[2])]),g=new THREE.Group();for(const[c,s,q]of parts){const m=new THREE.Mesh(q,gm(gold&&s?0xf0b429:c,s));m.castShadow=true;g.add(m)}return g}
// Put the guns you carry on your car. Called every frame, but only does work when something changed.
let gunsOn='',mounts=[];
function wearGuns(){if(!me||!me.m)return;const show=mode==='menu'?(showT>1?[{id:startGun(carById(meta.carNow))}]:[]):P?P.guns:[],key=me.m.uuid+show.map(g=>g.id+(g.evo?'e':'')+gunMark(g.id)).join();
 if(key!==gunsOn){gunsOn=key;for(const m of mounts)if(m.g.parent)m.g.parent.remove(m.g);const K=KINDS[me.body||0],c=K.cab,top=c[4],mid=(c[2][0]+c[3][0])/2,B=K.L[0],F=K.L[1],spots=[[0,top-.04,mid,1.12],[0,(K.bed?1.15:top>1.95?top-.05:1),B+.55,.8],[.72,top*.62,F-.9,.62],[-.72,top*.62,F-.9,.62],[0,top*.6,F-.6,.6]];
  const heavy=id=>WEAPONS[id].legend?3:WEAPONS[id].front?2:1,order=[...show].sort((a,b)=>heavy(b.id)-heavy(a.id));
  mounts=order.map((o,i)=>{const g=gunMesh(o.id,o.evo||gunMark(o.id)>=5),s=spots[Math.min(i,4)];g.position.set(s[0],s[1],s[2]);g.scale.setScalar(s[3]*(WEAPONS[o.id].legend?1.18:1));g.userData={z:s[2],o};me.m.userData.b.add(g);return{g,o}})}
 for(const m of mounts){const d=WEAPONS[m.o.id],o=m.o,u=m.g.userData;let a=0;if(d.front&&aim.t&&mode==='race'){const q=aimAt(aim.t);a=clamp(wrap(Math.atan2(q.x-me.x,q.z-me.z)-me.a),-1.3,1.3)}m.g.rotation.y+=wrap(a-m.g.rotation.y)*.3;o.kick=Math.max(0,(o.kick||0)-.12);m.g.position.z=u.z-o.kick*(d.legend?.55:.3);if(o.id==='saw')m.g.rotation.y+=.5}}

// ── Pictures of the guns for menus, taken once from the real models
const gunPics={};
function shoot3d(g,turn,lift){const w=360,h=240,s=new THREE.Scene(),c=new THREE.PerspectiveCamera(28,w/h,.1,80),box=new THREE.Box3().setFromObject(g),mid=box.getCenter(new THREE.Vector3()),r=box.getSize(new THREE.Vector3()).length();g.position.sub(mid);const q=new THREE.Group();q.add(g);q.rotation.y=turn;s.add(q,new THREE.HemisphereLight(0xffffff,0x8a7a66,.95));const l=new THREE.DirectionalLight(0xffffff,1.15);l.position.set(2,5,4);const l2=new THREE.DirectionalLight(0xffd9a0,.6);l2.position.set(-5,1,-2);s.add(l,l2);
  c.position.set(0,r*lift,r*1.75);c.lookAt(0,0,0);const rt=new THREE.WebGLRenderTarget(w*2,h*2);rt.texture.encoding=R.outputEncoding;const old=R.getRenderTarget(),col=new THREE.Color(),al=R.getClearAlpha();R.getClearColor(col);R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(s,c);const px=new Uint8Array(w*h*16);R.readRenderTargetPixels(rt,0,0,w*2,h*2,px);R.setRenderTarget(old);R.setClearColor(col,al);rt.dispose();
  const a=document.createElement('canvas');a.width=w*2;a.height=h*2;const x=a.getContext('2d'),im=x.createImageData(w*2,h*2);for(let y=0;y<h*2;y++)im.data.set(px.subarray((h*2-1-y)*w*8,(h*2-y)*w*8),y*w*8);x.putImageData(im,0,0);const b=document.createElement('canvas');b.width=w;b.height=h;const y=b.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(a,0,0,w,h);return b.toDataURL()}
function gunPic(id,gold){const key=id+(gold?'g':'');if(gunPics[key]===undefined)try{gunPics[key]=shoot3d(gunMesh(id,gold),.95,.62)}catch(e){gunPics[key]=''}return gunPics[key]}
const gunImg=(id,gold)=>`<img class="gp" src="${gunPic(id,gold)}" alt="">`;

// ── Owning weapons for good
const MARKS=['I','II','III','IV','V'];
const gunMark=id=>(meta.guns&&meta.guns[id])||0;
const ownGun=id=>meta.all||gunMark(id)>0||CARS.some(c=>c.gun===id&&ownsCar(c));
const startGun=c=>meta.load&&WEAPONS[meta.load]&&ownGun(meta.load)?meta.load:c.gun;
const gunCost=id=>ownGun(id)?Math.round(WEAPONS[id].price*(.25+.2*Math.max(1,gunMark(id)))/5)*5:WEAPONS[id].price;
const markPow=id=>1+AIM.mark*Math.max(0,gunMark(id)-1);
const goalGun=()=>{if(meta.goal&&WEAPONS[meta.goal]&&!(ownGun(meta.goal)&&gunMark(meta.goal)>=5))return meta.goal;return Object.keys(WEAPONS).filter(id=>WEAPONS[id].legend&&!ownGun(id)).sort((a,b)=>WEAPONS[a].price-WEAPONS[b].price)[0]};
const pips=id=>{const n=Math.max(ownGun(id)?1:0,gunMark(id));return`<span class="pips" role="img" aria-label="Mark ${n} of 5">${MARKS.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`};
const gunBars=id=>`<div class="gbars">${['Damage','Speed','Range'].map((n,i)=>`<span>${n}</span><div><i style="width:${WEAPONS[id].bars[i]*10}%"></i></div>`).join('')}</div>`;
const aims=id=>WEAPONS[id].front?'Aim with the car':'Works all round';
const goalBar=()=>{const id=goalGun();if(!id)return'';const c=gunCost(id),f=Math.min(1,meta.bolts/c),up=ownGun(id);return`<button class="goal" data-a="armoury:${id}">${gunImg(id)}<span><small>${f>=1?'Ready to '+(up?'upgrade':'buy'):up?'Saving to upgrade':'Saving for'}</small><b>${WEAPONS[id].name}</b><span class="gline"><i style="width:${f*100}%"></i></span><small>${meta.bolts} of ${c} bolts</small></span></button>`};
let gunSel='pepper';
screens.armoury=sel=>{gunSel=WEAPONS[sel]?sel:gunSel;const id=gunSel,w=WEAPONS[id],own=ownGun(id),m=Math.max(own?1:0,gunMark(id)),cost=gunCost(id),full=m>=5,start=startGun(carById(meta.carNow))===id,col=RARITY[w.legend?3:w.rar][1],list=Object.keys(WEAPONS).sort((a,b)=>WEAPONS[a].price-WEAPONS[b].price);
 ui(`<div class="panel"><div class="head"><h2>Armoury</h2><b class="purse">${meta.bolts} bolts</b>${btn('back','Back')}</div>
 <div class="show" style="--r:${col}"><div class="stage">${gunImg(id,m>=5)}</div><div class="spec"><small>${w.legend?'Legendary weapon':RARITY[w.rar][0]+' weapon'}. ${aims(id)}</small><h3>${w.name}</h3><p>${w.text}</p>${gunBars(id)}
  <div class="mk"><span>${own?'Mark '+MARKS[m-1]:'Not yours yet'}</span>${pips(id)}</div><p class="nx">${full?'As good as it gets.':own?`Mark ${MARKS[m]}: ${Math.round(AIM.mark*100)}% more damage, for good.${m===4?' It turns gold, and starts every run at level 2.':''}`:w.legend?'Buy it to start runs with it. It can then turn up in runs too.':'Buy it to start runs with it.'}</p>
  <div class="go">${full?'':meta.bolts>=cost?btn('buyGun:'+id,(own?'Upgrade':'Buy')+` for ${cost} bolts`,'red'):btn('goalGun:'+id,meta.goal===id?`Saving: ${cost-meta.bolts} bolts to go`:`Save up for this: ${cost} bolts`,'yellow',meta.goal===id)}${own?btn('loadGun:'+id,start?'On your car':'Put on your car','',start):''}</div></div></div>
 <div class="racks pg">${list.map(k=>{const q=WEAPONS[k],o=ownGun(k);return`<button data-a="armoury:${k}" class="rack${o?'':' off'}" style="--r:${RARITY[q.legend?3:q.rar][1]}" aria-pressed="${k===id}">${gunImg(k,gunMark(k)>=5)}<b>${q.name}</b>${o?pips(k):`<small>${q.price} bolts</small>`}</button>`}).join('')}</div></div>`,'full')};
Object.assign(ACT,{armoury(id){const u=$('ui'),y=uiOn==='full'&&u.querySelector('.racks')?u.scrollTop:0;if(!id&&goalGun())id=startGun(carById(meta.carNow));screens.armoury(id);if(y&&innerWidth>700)u.scrollTop=y},
 buyGun(id){const c=gunCost(id);if(meta.bolts<c||gunMark(id)>=5)return;const was=ownGun(id);progress(()=>{meta.bolts-=c;meta.guns=meta.guns||{};meta.guns[id]=was?Math.max(1,gunMark(id))+1:1;if(!was)meta.load=id;if(meta.goal===id)meta.goal=''});note({kind:'armoury',item:id,mark:gunMark(id),cost:c,left:meta.bolts,runs:stat('races')});sfx('unlock');screens.armoury(id);const s=document.querySelector('.show');if(s)s.classList.add('new')},
 goalGun(id){meta.goal=id;keep();sfx('click');screens.armoury(id)},loadGun(id){meta.load=id===carById(meta.carNow).gun?'':id;keep();sfx('buy');screens.armoury(id)}});
