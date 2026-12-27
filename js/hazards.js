'use strict';
// ───────────── Things that live on the road: boost strips, and one moving danger for each theme ─────────────
// roll: something heavy crosses from side to side. jet: one half of the road at a time, with a red warning first.
const HAZ={palm:['jet','Blowholes',0xdff6ff],canyon:['roll','Boulders',0xc9683a],birch:['roll','Rolling logs',0x8a5a34],neon:['jet','Laser gates',0xff3f8a],haunt:['roll','Giant pumpkins',0xf08a1c],toy:['roll','Marbles',0x3f8cff],lava:['jet','Fire jets',0xff7a1c],moon:['roll','Moon rocks',0xa3a5ae]};
const JET={warn:.9,on:1.05};
function placeRoadThings(){const n=T.n,free=(i,a,b,bend,lip)=>{for(let k=a;k<=b;k++){const j=(i+k+n)%n;if(Math.abs(T.K[j])>bend||T.ty[j]==='g'||T.ty[j]==='d')return false}for(const q of T.kicks||[])if(i+b>q.k-6&&i+a<q.k+34)return false;for(const g of T.gaps){const d=(i-g.l+n)%n;if(d<16||lip&&(g.g-i+n)%n<36)return false}return true};
 const taken=[],far=(i,m)=>taken.every(t=>Math.min((i-t+n)%n,(t-i+n)%n)>m);
 T.haz=[];const kind=HAZ[T.def.look],len=T.def.gen?3:2;for(const bend of[.014,.022,.03])for(let i=52;i<n-26&&T.haz.length<len;i+=3)if(far(i,Math.max(60,n*.22))&&free(i,-7,6,bend,1)){taken.push(i);T.haz.push({k:i,kind:kind[0],ph:(i*.37)%6,d:0,r:1.75,on:0,side:1,hitT:0,t:0})}
 T.strips=[];for(const bend of[.016,.026])for(let i=22;i<n-14&&T.strips.length<3;i+=2)if(far(i,34)&&free(i,-3,9,bend)){taken.push(i);T.strips.push({k:i,off:T.strips.length&1?3.2:-3.2})}
 // pictures
 const chev=canvasTex(64,128,x=>{x.fillStyle='#10303a';x.fillRect(0,0,64,128);x.fillStyle='#ffc93c';for(let i=0;i<4;i++){x.beginPath();x.moveTo(4,28+i*32);x.lineTo(32,6+i*32);x.lineTo(60,28+i*32);x.lineTo(60,38+i*32);x.lineTo(32,16+i*32);x.lineTo(4,38+i*32);x.fill()}});
 for(const s of T.strips)T.paint(chev,s.k+2,s.off,3.4,8,1);
 const sign=canvasTex(128,128,x=>{x.fillStyle='#fff';x.strokeStyle='#d8262c';x.lineWidth=13;x.lineJoin='round';x.beginPath();x.moveTo(64,16);x.lineTo(116,112);x.lineTo(12,112);x.closePath();x.fill();x.stroke();x.fillStyle='#d8262c';x.fillRect(57,48,14,34);x.fillRect(57,89,14,13)});
 for(const h of T.haz){T.paint(sign,(h.k-13+n)%n,0,4.6,4.6);h.m=hazMesh(h);world.add(h.m)}}
function hazMesh(h){const g=new THREE.Group(),L=T.def.look,c=HAZ[L][2],p=roadAt(h.k,0);g.position.set(p.x,p.y,p.z);g.rotation.y=p.a;
 if(h.kind==='roll'){const r=h.r;let m;if(L==='birch'){m=mesh(new THREE.CylinderGeometry(r*.8,r*.8,5,12).rotateX(Math.PI/2),lam(c),0,0,0);for(const z of[-2.52,2.52])m.add(mesh(new THREE.CylinderGeometry(r*.62,r*.62,.08,12).rotateX(Math.PI/2),lam(0xe0b987),0,0,z));for(const a of[0,2.1,4.2])m.add(mesh(new THREE.BoxGeometry(.18,.4,4.4),lam(0x5d3a20),Math.cos(a)*r*.8,Math.sin(a)*r*.8,0));h.r=r*.8;h.len=2.5}
   else if(L==='toy'){m=mesh(new THREE.SphereGeometry(r,20,14),new THREE.MeshPhongMaterial({color:c,shininess:120}),0,0,0);m.add(mesh(new THREE.TorusGeometry(r*.97,.16,6,24),lam(0xffc93c),0,0,0),mesh(new THREE.TorusGeometry(r*.97,.16,6,24).rotateY(1.57),lam(0xffffff),0,0,0))}
   else if(L==='haunt'){const q=new THREE.SphereGeometry(r,18,12),v=q.attributes.position;for(let i=0;i<v.count;i++){const a=Math.atan2(v.getZ(i),v.getX(i)),f=1+.09*Math.abs(Math.sin(a*4));v.setXYZ(i,v.getX(i)*f,v.getY(i)*.9,v.getZ(i)*f)}q.computeVertexNormals();m=mesh(q,lam(c,{emissive:0x5a2000}),0,0,0);m.add(mesh(new THREE.CylinderGeometry(.18,.3,.8,6),lam(0x5a7a3a),0,r*.98,0))}
   else m=mesh(new THREE.IcosahedronGeometry(r,1),lam(c,{flatShading:true}),0,0,0);
   m.position.y=h.r;g.add(m);h.ball=m;return g}
 h.jets=[-1,1].map(s=>{const j=new THREE.Group();if(L==='neon'){for(const y of[.7,1.5,2.3])j.add(mesh(new THREE.BoxGeometry(6.6,.2,.2),new THREE.MeshBasicMaterial({color:c}),-s*3.5,y,0,false))}else for(let i=0;i<3;i++){const x=-s*(1.5+i*2.1),a=mesh(new THREE.ConeGeometry(1.15,7.5,9,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.72,depthWrite:false,side:2}),x,3.7,0,false),b=mesh(new THREE.ConeGeometry(.6,5.5,8,1,true),new THREE.MeshBasicMaterial({color:L==='lava'?0xffe27a:0xffffff,transparent:true,opacity:.85,depthWrite:false,side:2}),x,2.7,0,false);a.rotation.x=b.rotation.x=Math.PI;j.add(a,b)}j.visible=false;g.add(j);return j});
 for(const x of L==='neon'?[-ROAD-.1,0,ROAD+.1]:[])g.add(mesh(new THREE.CylinderGeometry(x?.3:.22,.35,x?3.4:.5,8),lam(0x3b3f5e),x,x?1.7:.2,0));
 if(L!=='neon')for(const s of[-1,1])for(let i=0;i<3;i++)g.add(mesh(new THREE.CylinderGeometry(.55,.7,.14,10),lam(L==='lava'?0x2a2226:0x5d6a6e),-s*(1.5+i*2.1),.08,0));return g}
// Where it is now, which follows the race clock so it is the same for everyone
function hazAt(h,t){if(h.kind==='roll'){h.d=Math.sin(t*1.15+h.ph)*4.9;return}const c=JET.warn+JET.on,f=(t+h.ph)%(c*2);h.side=f<c?-1:1;const q=f%c;h.on=q>JET.warn?1:0;h.t=q}
function hazStep(dt){if(!T.haz)return;
 for(const s of T.strips)for(const c of cars){if(c.dead||c.air||c.role==='cop'||c.role==='traffic')continue;const d=c.s-s.k;if(d>=0&&d<4.5&&Math.abs(c.d-s.off)<2.1&&!(c.boost>.75)){const was=c.boost;c.boost=.8;if(c.human&&was<=0){sfx('boost');puffAt(c,5,0xffc93c);E.log.strips++}}}
 if(mode!=='race')return;for(const h of T.haz){hazAt(h,time);h.hitT=Math.max(0,h.hitT-dt);if(h.kind==='jet'&&!h.on)continue;
  for(const c of cars){if(c.dead||c.blink>0||c.spinT>0||c.y>T.H[h.k]+3)continue;let ds=(c.s-h.k)*2;if(ds>T.n)ds-=T.n*2;if(ds<-T.n)ds+=T.n*2;
   const hit=h.kind==='roll'?Math.abs(ds)<(h.len||h.r)+1.4&&Math.hypot(h.len?0:ds,c.d-h.d)<h.r+1.2:Math.abs(ds)<1.7&&c.d*h.side>.3;if(!hit)continue;
   if(c.human){if(h.hitT>0)continue;h.hitT=1.2;if(P.shield>0||P.S.ghost&&c.boost>0)continue;hurtMe(7,'hazard');flash(['Ouch','Bonk','Oof'][Math.random()*3|0],.8);sfx('crunch')}
   c.spinT=c.human?.45:.6;c.vx*=.6;c.vz*=.6;c.boost=0;if(h.kind==='roll'){const s=Math.sign(c.d-h.d)||1;c.vx+=-T.D[h.k][1]*s*7;c.vz+=T.D[h.k][0]*s*7}}}}
function hazDraw(f){if(!T||!T.haz)return;const t=mode==='race'?time-(1-f)*DT:performance.now()/1000;for(const h of T.haz){if(!h.m)continue;hazAt(h,t);
  if(h.ball){h.ball.position.x=-h.d;h.ball.rotation.z=h.d/h.r;const p=h.pz||(h.pz={x:0,y:0,z:0});pl.disc.put(h.m.position.x-T.D[h.k][1]*h.d,h.m.position.y+.12,h.m.position.z+T.D[h.k][0]*h.d,0,0,0,h.len?1.4:1.6,1,h.len?2.4:1.6,0)}
  else{h.jets.forEach((j,i)=>{j.visible=!!h.on&&h.side===(i?1:-1);if(j.visible&&T.def.look!=='neon')j.scale.y=.85+.15*Math.sin(t*40)});if(!h.on){for(let i=0;i<3;i++){const key=h.side*(i+1),q=(h.z=h.z||{})[key]=h.z[key]||(()=>{const p=roadAt(h.k,h.side*(1.5+i*2.1));return{x:p.x,y:p.y,z:p.z}})();patch(patchShape(q,1.15),0,Math.min(1,h.t/JET.warn),0xff3a22,.65,.1);patch(q.rim,.86,1,0xffe04a,.9,.12)}}}}}
