'use strict';
// ───────────── Cars ─────────────
// Bodies are lofted from cross-sections: [z, half width, sill y, shoulder y, top y], front is +z.
const RING=[[-.9,0,.02],[-1,.25,.08],[-1,.72,.15],[-.93,.98,.2],[-.76,1.1,.25],[-.38,1.9,.38],[0,2,.5]]; // x, height code, u
function loft(st,L,crown){ // smooth skin with u across the car, v along it
 const pos=[],uv=[],ix=[],n=13;
 st.forEach(([z,hw,b,s,t])=>{for(let i=0;i<n;i++){const m=i<7?RING[i]:RING[12-i],sg=i<7?1:-1,h=m[1];pos.push(m[0]*sg*hw,h<=1?lerp(b,s,h):h<1.5?lerp(s,t,.35):lerp(s,t,h-1),z);uv.push(i<7?1-m[2]:m[2],(z-L[0])/(L[1]-L[0]))}});
 for(let k=0;k<st.length-1;k++)for(let i=0;i<n-1;i++){const a=k*n+i,b=a+1,c=a+n,d=c+1;ix.push(a,c,b,b,c,d)}
 for(const k of[0,st.length-1]){const o=k*n;for(let i=1;i<n-1;i++)k?ix.push(o,o+i+1,o+i):ix.push(o,o+i,o+i+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function merge(list){const p=[],n=[],u=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);const q=g.attributes.uv;if(q)u.push(...q.array);else for(let i=0;i<g.attributes.position.count*2;i++)u.push(.5)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g}
const plainUV=(g,u,v)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,u,v);return g};
const env=(()=>{ // a photo studio at dusk: soft boxes above, a bright horizon and dark ground, so paint and glass have something to reflect
 const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);[[0,'#a9c8dc'],[.28,'#e6f1f6'],[.44,'#ffffff'],[.485,'#b9cdd6'],[.5,'#46525a'],[.6,'#2a2f33'],[1,'#15181a']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,512,256);
 x.filter='blur(3px)';x.fillStyle='#fff';for(const[a,b,w,h]of[[40,14,96,34],[190,26,44,22],[300,12,130,30],[462,30,36,18]])x.fillRect(a,b,w,h);x.fillStyle='#39464e';for(let i=0;i<26;i++){const h=5+(i*37%19);x.fillRect(i*20,128-h,13+(i*7%8),h)}
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(R),e=pm.fromEquirectangular(t).texture;return e})();
// Paint reflects its own room: dark, with narrow bright strips. A bright room washes the colour out of paint.
const paintEnv=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);[[0,'#3c4852'],[.3,'#465664'],[.44,'#8fa3b0'],[.495,'#f4f8fa'],[.51,'#2a2f34'],[.62,'#121517'],[1,'#0a0c0d']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,1024,512);
 x.fillStyle='#fff';for(const[a,b,w,h]of[[60,40,250,34],[60,112,250,16],[420,30,60,150],[560,50,280,40],[900,34,50,160]])x.fillRect(a,b,w,h);
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(R),e=pm.fromEquirectangular(t).texture;return e})();
// Finishes for the paint: name, car level that opens it, roughness, metalness, clear coat, wear, strength of reflections, depth of colour
const FINISH=[['Showroom',0,.5,0,1,0,1.1,.74],['Toy',0,.8,0,0,0,.25,.92],['Road-worn',1,.95,0,0,1,.12,.74],['Metallic',2,.4,.7,1,0,1.4,.78],['Black trim',3,.6,.1,0,0,.6,.78],['Chrome',5,.07,1,0,0,3,.92]];
const finNow=()=>{const i=save.fin||0;return FINISH[i]&&(meta.all||carLevel(meta.carNow)>=FINISH[i][1])?i:0};
const paintMat=(f,map)=>{const[, ,r,m,cc,,k,q]=FINISH[f],tone=new THREE.Color().setScalar(GFX?q:1),o={map,color:tone,envMap:paintEnv,envMapIntensity:k*(W.dark?.5:1)};return touch||!cc?std(0xffffff,r,m,o):new THREE.MeshPhysicalMaterial({roughness:r,metalness:m,clearcoat:cc,clearcoatRoughness:.03,...o})};
const std=(c,rough,metal,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:rough,metalness:metal,envMap:env,envMapIntensity:W.dark?.4:.75},o));
// The paint job is a picture 512 x 1024, nose at the top, so any drawing can become a car.
function paintCar(color,kind,no,art,fin=0){const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d'),pale=color===0xffffff||color===0xffc93c,tr=pale?'#10303a':'#fff4dc';{const k=new THREE.Color(color),m=Math.max(k.r,k.g,k.b);if(GFX)for(const q of['r','g','b'])k[q]=m*Math.pow(k[q]/m,1.3);x.fillStyle='#'+k.getHexString()}x.fillRect(0,0,512,1024);
 if(art)x.drawImage(art,0,0,512,1024);else{x.fillStyle=tr;
  const K=KINDS[kind].paint;if(K===0){x.fillRect(196,0,44,1024);x.fillRect(272,0,44,1024)}
  else if(K===1){x.beginPath();x.moveTo(140,0);x.lineTo(256,420);x.lineTo(372,0);x.fill();x.fillRect(0,300,46,560);x.fillRect(466,300,46,560)}
  else if(K===2){x.fillRect(150,0,64,1024);x.fillRect(224,0,10,1024);x.fillRect(298,0,64,1024);x.fillRect(278,0,10,1024)}
  else{x.fillRect(0,560,512,60);x.fillStyle='#ffc93c';x.fillRect(0,630,512,34);x.fillStyle='#f2543d';x.fillRect(0,674,512,34)}
  for(const q of[62,450]){x.save();x.translate(q,540);x.rotate(q<256?Math.PI/2:-Math.PI/2);x.fillStyle='#fff';x.beginPath();x.arc(0,0,44,0,7);x.fill();x.fillStyle='#10303a';x.font='900 56px Bungee,Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(no,0,4);x.restore()}}
 // panel gaps: a dark line with a thin light edge, as on real bodywork. Bonnet, doors, boot, fuel flap, handles, vents
 const gap=(X,Y,w,h,r)=>{for(const[o,col,lw]of[[2.5,'#ffffff40',2.5],[0,'#0009',3.5]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();const a=X+o,b=Y+o;x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();x.stroke()}};
  if(fin===3){for(let i=0;i<16000;i++){x.fillStyle=i%3?'#ffffff3a':'#00000026';x.fillRect(i*7919%512,i*104729%1024,1.6,1.6)}}
 if(fin===4){x.fillStyle='#16191c';x.fillRect(118,60,276,310);x.fillRect(118,400,276,470);x.fillRect(0,900,512,124);x.fillRect(0,0,26,1024);x.fillRect(486,0,26,1024)}
 gap(118,60,276,310,26);gap(-14,400,132,250,16);gap(394,400,132,250,16);gap(126,880,260,120,20);gap(424,730,34,34,10);
 x.fillStyle='#000a';for(const X of[86,414])x.fillRect(X,604,12,30);for(const X of[176,300])for(let i=0;i<4;i++)x.fillRect(X,250+i*13,38,5);
 {const wear=FINISH[fin][5];let q=no*97+kind*31+7;const rr=()=>{q=q*16807%2147483647;return q/2147483647};if(wear){if(fin===2){x.fillStyle='#8a786040';x.fillRect(0,0,512,1024)}for(let i=0;i<150*wear;i++){const e=rr()<.7,X=e?(rr()<.5?rr()*70:512-rr()*70):rr()*512,Y=rr()*1024;x.fillStyle=['#6b4a30aa','#8a8f94bb','#4a3526aa','#c9c2b0aa'][rr()*4|0];x.beginPath();x.ellipse(X,Y,1+rr()*6,1+rr()*13,rr()*3,0,7);x.fill()}x.strokeStyle='#d8d8d066';x.lineWidth=1.5;for(let i=0;i<26*wear;i++){const X=rr()*512,Y=rr()*1024;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(rr()-.5)*40,Y+rr()*70);x.stroke()}const d=x.createLinearGradient(0,0,512,0);d.addColorStop(0,'#5a4326cc');d.addColorStop(.14,'#5a432600');d.addColorStop(.86,'#5a432600');d.addColorStop(1,'#5a4326cc');x.fillStyle=d;x.fillRect(0,0,512,1024)}}
 const sh=x.createLinearGradient(0,0,512,0);sh.addColorStop(0,'#0007');sh.addColorStop(.09,'#0000');sh.addColorStop(.91,'#0000');sh.addColorStop(1,'#0007');x.fillStyle=sh;x.fillRect(0,0,512,1024);
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
let blob=null;
function carMesh(color,kind,no,art,fin=0){
 const g=new THREE.Group(),b=new THREE.Group(),K=KINDS[kind],P={paint:[],glass:[],dark:[],chrome:[],head:[],tail:[]};
 const box=(m,w,h,d,x,y,z,rx)=>{const q=new THREE.BoxGeometry(w,h,d);if(rx)q.rotateX(rx);q.translate(x,y,z);if(m==='paint')plainUV(q,.3,.5);P[m].push(q)};
 const beam=(m,a,c,t)=>{const A=new THREE.Vector3(...a),C=new THREE.Vector3(...c),l=A.distanceTo(C),q=new THREE.BoxGeometry(t,t,l+t*.6);const o=new THREE.Object3D();o.position.copy(A).lerp(C,.5);o.lookAt(C);o.updateMatrix();q.applyMatrix4(o.matrix);if(m==='paint')plainUV(q,.3,.5);P[m].push(q)};
 const cyl=(m,r,h,x,y,z,ax)=>{const q=new THREE.CylinderGeometry(r,r,h,12);if(ax==='x')q.rotateZ(Math.PI/2);else if(ax==='z')q.rotateX(Math.PI/2);q.translate(x,y,z);if(m==='paint')plainUV(q,.3,.5);P[m].push(q)};
 P.paint.push(loft(K.body,K.L));
 // cabin: a glass block, painted pillars and a painted roof that carries the artwork
 const[[bz,bw],[fz,fw],[rz,rw],[tz,tw],top]=K.cab,at=z=>{const q=K.body;for(let i=0;i<q.length-1;i++)if(z<=q[i+1][0]){const f=(z-q[i][0])/(q[i+1][0]-q[i][0]);return lerp(q[i][3],q[i+1][3],f)}return 1},y0=at(bz)-.02,y1=at(fz)-.02;
 const c8=[[-bw,y0,bz],[bw,y0,bz],[fw,y1,fz],[-fw,y1,fz],[-rw,top,rz],[rw,top,rz],[tw,top,tz],[-tw,top,tz]],gp=[];
 for(const[p,q,s2,t]of[[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0],[4,7,6,5]])gp.push(...c8[p],...c8[q],...c8[s2],...c8[p],...c8[s2],...c8[t]);
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gg.computeVertexNormals();P.glass.push(gg);
 for(const[p,q]of[[0,4],[1,5],[2,6],[3,7],[4,7],[5,6],[4,5],[6,7]])beam('paint',c8[p],c8[q],.1);
 for(const s of[-1,1]){const z=lerp(rz,tz,.42);beam('paint',[s*lerp(bw,fw,.45),at(z),lerp(bz,fz,.45)],[s*lerp(rw,tw,.42),top,z],.11)}
 const roof=loft([[rz-.06,rw*.98,top-.03,top+.02,top+.04],[rz+.1,rw*1.04,top-.03,top+.05,top+.1],[tz-.1,tw*1.04,top-.03,top+.05,top+.1],[tz+.06,tw*.98,top-.03,top+.02,top+.04]],K.L);
 {const p=roof.attributes.position,u=roof.attributes.uv;for(let i=0;i<p.count;i++)u.setX(i,.5-p.getX(i)/2.6)}P.paint.push(roof);
 // nose and tail
 const wr=K.w||.48,tr=K.tr||.92;
 const F=K.L[1],B=K.L[0],nf=K.body[K.body.length-1],nb=K.body[0],ny=nf[2],wf=nf[1];
 box('dark',wf*1.55,.16,.1,0,ny+.05,F-.01);box('dark',Math.min(2,wf*2.7),.09,.5,0,K.body[4][2]-.03,F-.2);box('dark',nb[1]*2.1,.12,.34,0,nb[2]-.1,B+.12);
 for(const s of[-1,1]){const hy=lerp(nf[2],nf[3],.95)+.06;box('dark',.5,.25,.16,s*(wf-.13),hy,F-.09,-.25);box('head',.38,.16,.1,s*(wf-.13),hy+.01,F+.01,-.25);
  box('dark',.56,.24,.1,s*(nb[1]-.26),nb[3]-.12,B-.01);box('tail',.46,.14,.1,s*(nb[1]-.26),nb[3]-.12,B-.05);
  box('paint',.24,.13,.2,s*(fw+.2),y1+.17,fz-.3);cyl('chrome',.09,.3,s*.45,nb[2]-.06,B-.04,'z');box('dark',.1,.12,K.wb[0]-K.wb[1]-1.1,s*(tr+.05),.34,(K.wb[0]+K.wb[1])/2)}
 box('dark',.5,.16,.05,0,nb[3]-.18,B-.03);
 // number plate, grille bars, wipers and a front splitter
 box('head',.42,.12,.03,0,nb[3]-.18,B-.065);for(let i=0;i<3;i++)box('chrome',wf*1.35,.022,.03,0,ny+.005+i*.045,F+.045);for(const s of[-.32,.22])beam('dark',[s,y1+.04,fz+.05],[s+.36,lerp(y1,top,.42),lerp(fz,tz,.42)+.03],.035);box('dark',Math.min(2.1,wf*2.8),.05,.24,0,nf[2]-.06,F+.04);
 if(K.scoop){box('paint',.62,.1,.5,0,1.1,1.15,.08);box('dark',.5,.07,.06,0,1.11,1.41);box('paint',1.4,.06,.42,0,top+.04,rz-.16,-.16)}
 if(K.wing){box('dark',2.05,.07,.52,0,1.6,B+.2,-.12);for(const s of[-1,1]){box('dark',.08,.55,.3,s*.62,1.32,B+.24);box('paint',.07,.28,.6,s*1.02,1.6,B+.2)}for(let i=0;i<4;i++)box('dark',1.05,.05,.12,0,1.17+i*.075,-1.62+i*.17,.35)}
 if(K.blower){box('dark',.56,.16,.72,0,1.12,1.1);box('chrome',.44,.2,.56,0,1.25,1.1);cyl('dark',.13,.12,-.12,1.38,1.1);cyl('dark',.13,.12,.12,1.38,1.1);box('paint',1.8,.07,.34,0,1.18,B+.16,-.2)}
 if(K.bed){box('dark',1.62,.06,1.4,0,1.2,-1.5);for(const s of[-1,1]){beam('chrome',[s*.7,1.16,-.86],[s*.62,2.02,-.78],.11)}beam('chrome',[-.62,2.02,-.78],[.62,2.02,-.78],.11);for(let i=0;i<4;i++){cyl('dark',.13,.12,-.48+i*.32,2.2,.3,'z');cyl('head',.1,.13,-.48+i*.32,2.2,.31,'z')}cyl('dark',.44,.26,0,1.32,-1.5);cyl('chrome',.2,.28,0,1.33,-1.5)}
 if(K.lights)for(let i=0;i<4;i++){cyl('dark',.13,.12,-.48+i*.32,top+.14,tz,'z');cyl('head',.1,.13,-.48+i*.32,top+.14,tz+.01,'z')}
 if(K.cone){const q=new THREE.ConeGeometry(.42,1.3,10);q.rotateX(Math.PI);q.translate(0,2.75,-.7);P.chrome.push(q);const o=new THREE.SphereGeometry(.56,12,9);o.translate(0,3.5,-.7);P.head.push(o)}
 // flared arches
 for(const z of K.wb)for(const s of[-1,1]){const q=new THREE.TorusGeometry(wr+.09,.085,6,12,Math.PI);q.scale(1,1,1.7);q.rotateY(Math.PI/2);q.translate(s*(tr+.08),wr,z);P.paint.push(plainUV(q,.3,.5));cyl('dark',wr+.07,.1,s*(tr+.045),wr,z,'x')}
 const mats={paint:paintMat(fin,paintCar(color,kind,no,art,fin)),glass:std(0x101c24,.04,.75,{envMapIntensity:W.dark?.6:1.25}),dark:std(0x15191c,.7,.1),chrome:std(0xdfe6ea,.18,.95),head:W.dark?new THREE.MeshBasicMaterial({color:0xfff6d0}):std(0xf4f8ff,.08,.35,{emissive:0x6a6450}),tail:new THREE.MeshBasicMaterial({color:0x9c1c14})};
 for(const k in P)if(P[k].length){b.add(mesh(merge(P[k]),mats[k],0,0,0,k!=='head'&&k!=='tail'));P[k].forEach(q=>q.dispose())}
 // wheels: tyre, dish and five spokes in one mesh each
 const tyre=[],rim=[];{const t=new THREE.CylinderGeometry(wr,wr,.4,18);t.rotateZ(Math.PI/2);tyre.push(t);const d=new THREE.CylinderGeometry(wr*.64,wr*.64,.41,14);d.rotateZ(Math.PI/2);tyre.push(d);const e=new THREE.TorusGeometry(wr*.66,.035,5,18);e.rotateY(Math.PI/2);for(const s of[-.2,.2])rim.push(e.clone().translate(s,0,0));
  for(let i=0;i<5;i++){const q=new THREE.BoxGeometry(.44,wr*.66,.1);q.translate(0,wr*.33,0);q.rotateX(i*Math.PI*.4);rim.push(q)}{const bd=new THREE.CylinderGeometry(wr*.46,wr*.46,.3,16);bd.rotateZ(Math.PI/2);rim.push(bd)}const h=new THREE.CylinderGeometry(.09,.09,.47,8);h.rotateZ(Math.PI/2);rim.push(h)}
 const tg=merge(tyre),rg=merge(rim),rm=std(K.gold?0xd9a93a:0xe3e8eb,.25,.8),fr=[],spin=[];
 K.wb.forEach((z,i)=>{for(const x of[-tr,tr]){const h=new THREE.Group(),w=new THREE.Group();h.position.set(x,wr,z);w.add(mesh(tg,mats.dark),mesh(rg,rm,0,0,0,false));h.add(w);g.add(h);spin.push(w);if(!i)fr.push(h)}});
 // exhaust flames, soft contact shadow, headlight beams
 const fl=new THREE.Group();for(const s of[-.45,.45])for(const[q,c2,l]of[[.17,0xff7a1c,1.5],[.09,0xfff0a0,.9]]){const e=new THREE.ConeGeometry(q,l,7);e.rotateX(-Math.PI/2);e.translate(s,nb[2]-.06,B-.15-l/2);fl.add(new THREE.Mesh(e,new THREE.MeshBasicMaterial({color:c2,transparent:true,opacity:.9})))}fl.visible=false;b.add(fl);
 if(!blob)blob=canvasTex(64,64,x=>{const q=x.createRadialGradient(32,32,6,32,32,32);q.addColorStop(0,'#000000b0');q.addColorStop(.6,'#00000070');q.addColorStop(1,'#00000000');x.fillStyle=q;x.fillRect(0,0,64,64)});
 const bs=mesh(new THREE.PlaneGeometry(3.1,5.6),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),0,.05,0,false);bs.rotation.x=-Math.PI/2;g.add(bs);
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute([-.7,.2,F,.7,.2,F,-4.5,.2,17,.7,.2,F,4.5,.2,17,-4.5,.2,17],3));
 cg.setAttribute('color',new THREE.Float32BufferAttribute([.45,.4,.25,.45,.4,.25,0,0,0,.45,.4,.25,0,0,0,0,0,0],3));
 const cone=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:2}));g.add(b,cone);
 g.userData={b,fr,spin,fl,bs,tl:mats.tail,cone,roll:0};g.rotation.order='YXZ';return g}
