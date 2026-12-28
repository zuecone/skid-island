'use strict';
// ───────────── Turning a track into an island ─────────────
// Fog as the theme has it. The fog twist closes in for one event only, so this puts it back before a menu.
const clearAir=()=>{scene.fog=new THREE.Fog(W.sky,W.fog||190,W.fog?W.fog*2.4:520)};
let world=null,T=null,solids=[];
function makeTrack(def){
 const q=def.p,cv=new THREE.CatmullRomCurve3(q.map(p=>new THREE.Vector3(p[0],p[2],p[1])),true,'centripetal');cv.arcLengthDivisions=1200;
 const n=Math.round(cv.getLength()/2),P=[],H=[],ty=[],sp=[];
 for(let i=0;i<n;i++){const t=cv.getUtoTmapping(i/n),v=cv.getPoint(t);H.push(v.y);P.push(new THREE.Vector3(v.x,0,v.z));const code=q[Math.min(q.length-1,Math.floor(t*q.length))][3]||'';ty.push((code.match(/[bdg]/)||[''])[0]);sp.push(code.replace(/[bdg]/g,''))}
 const D=P.map((_,i)=>{const a=P[(i-1+n)%n],b=P[(i+1)%n],l=Math.hypot(b.x-a.x,b.z-a.z);return[(b.x-a.x)/l,(b.z-a.z)/l]});
 const K=P.map((_,i)=>{const a=P[(i-3+n)%n],b=P[i],c=P[(i+3)%n];return wrap(Math.atan2(c.x-b.x,c.z-b.z)-Math.atan2(b.x-a.x,b.z-a.z))/6});
 const gaps=[];for(let i=0;i<n;i++)if(ty[i]==='g'&&ty[(i-1+n)%n]!=='g'){let l=i;while(ty[l%n]==='g')l++;gaps.push({g:i,l:l%n});for(let j=1;j<=6;j++)H[(i-j+n)%n]+=2*((7-j)/6)**2}const gap=gaps.length?gaps[0].g:-1; // the kick at the lip
 let ex=0;for(const p of P)ex=Math.max(ex,Math.abs(p.x),Math.abs(p.z));
 return shapeRoad({P,K,H,D,ty,sp,n,gap,gaps,land:gaps.length?gaps[0].l:-1,ms:98/ex,name:def.name,def},def)}
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
const GS=2.5,GN=164,G0=-GS*GN/2;let hgt=null;
function terrainY(x,z){const u=clamp((x-G0)/GS,0,GN-.001),v=clamp((z-G0)/GS,0,GN-.001),i=u|0,j=v|0,f=u-i,g=v-j,w=GN+1;
 return lerp(lerp(hgt[j*w+i],hgt[j*w+i+1],f),lerp(hgt[(j+1)*w+i],hgt[(j+1)*w+i+1],f),g)}
function nearest(x,z){let b=1e9,k=0;for(let i=0;i<T.n;i++){const d=(T.P[i].x-x)**2+(T.P[i].z-z)**2;if(d<b){b=d;k=i}}return[Math.sqrt(b),k]}
const wob=(x,z)=>Math.sin(x*.05+1)*Math.cos(z*.06)+.5*Math.sin(x*.13+z*.11);
function natural(x,z,look){const no=wob(x,z);
 if(look==='canyon'){const r=Math.hypot(x,z);return Math.max(3+27*clamp(1-(r-25)/52,0,1)+5*ss(17,9,r),3+no*1.5+9*ss(.7,.95,Math.sin(x*.043+2)*Math.cos(z*.05+x*.01)))}
 if(LOOKS[look].hill)return LOOKS[look].hill(x,z,no);
 return look==='birch'?4.5+no*3.4:3.6+no*2.6+(z<-30&&x<0?8*ss(-30,-80,z):0)}
function inst(geo,mat,list,shadow){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length)),o=new THREE.Object3D(),c=new THREE.Color();m.count=list.length;
 list.forEach((t,i)=>{o.position.set(t.x,t.y,t.z);o.rotation.set(t.rx||0,t.r||0,0);const s=t.s||1;o.scale.set(s*(t.sx||1),s*(t.sy||1),s*(t.sz||1));o.updateMatrix();m.setMatrixAt(i,o.matrix);if(t.c!==undefined)m.setColorAt(i,c.set(t.c))});
 m.castShadow=!!shadow;m.receiveShadow=!shadow;m.frustumCulled=false;world.add(m);return m}
function mesh(g,m,x,y,z,sh){const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=sh!==false;return o}
// A ribbon along the road between two offsets, each with its own height
function ribbon(a,ya,b,yb,keep,col,uv){const pos=[],c=[],u=[],q=new THREE.Color();
 for(let i=0;i<T.n;i++){const cc=keep(i);if(cc===false)continue;const j=(i+1)%T.n,v=(k,o,y)=>{const f=typeof o==='function',m=f?o(k):wo(k,o);return[T.P[k].x-T.D[k][1]*m,y(k,f?0:o),T.P[k].z+T.D[k][0]*m]};
  const A=v(i,a,ya),B=v(i,b,yb),C=v(j,a,ya),E=v(j,b,yb);pos.push(...A,...B,...C,...B,...E,...C);
  if(col){q.set(cc);for(let k=0;k<6;k++)c.push(q.r,q.g,q.b)}
  if(uv){const m=T.n/Math.round(T.n/uv),y0=i/m,y1=(i+1)/m;u.push(0,y0,1,y0,0,y1,1,y0,1,y1,0,y1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g}
const bend=(r0,r1,h,cv)=>{const g=new THREE.CylinderGeometry(r0,r1,h,6,5);g.translate(0,h/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+cv*(p.getY(i)/h)**2);g.computeVertexNormals();return g};
// Plants: leaf cards with a painted leaf cluster, as hand-made foliage usually is
function plant(){const p=[],n=[],u=[],c=[];return{
 card(x,y,z,s,nx,ny,nz,a,b,sh){const A=[Math.cos(a)*s,Math.sin(b)*s*.5,Math.sin(a)*s],B=[-Math.sin(a)*Math.sin(b)*s,Math.cos(b)*s,Math.cos(a)*Math.sin(b)*s],q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(e=>[x+A[0]*e[0]+B[0]*e[1],y+A[1]*e[0]+B[1]*e[1],z+A[2]*e[0]+B[2]*e[1]]);
  for(const i of[0,1,2,0,2,3,0,2,1,0,3,2]){p.push(...q[i]);n.push(nx,ny,nz);u.push(i===1||i===2?1:0,i>1?1:0);const k=sh*(i>1?1:.86);c.push(k,k,k)}},
 crown(num,rx,ry,cy,size){for(let i=0;i<num;i++){const a=i*2.4,h=1-2*(i+.5)/num,r=Math.sqrt(1-h*h);const nx=Math.cos(a)*r,nz=Math.sin(a)*r;this.card(nx*rx*.62,cy+h*ry*.62,nz*rx*.62,size,nx*.6,h*.5+.75,nz*.6,a+1.3,rnd()*1.2-.6+(h>.5?1.1:0),.72+.28*(h*.5+.5))}return this},
 frond(a,len,top,w,sag){const S=4;for(let k=0;k<S;k++){const f=k/S,g=(k+1)/S,y=t=>top+len*(.34*t-sag*t*t),W=t=>w*(t<.25?.35+t*2.6:1.33*(1-t)+.05),ca=Math.cos(a),sa=Math.sin(a);for(const s of[-1,1]){
  const q=[[f,0],[f,s],[g,s],[g,0]].map(([t,e])=>[ca*len*t-sa*W(t)*e,y(t)-(e?W(t)*.45:0),sa*len*t+ca*W(t)*e]);for(const i of[0,1,2,0,2,3,0,2,1,0,3,2]){p.push(...q[i]);n.push(-sa*s*.5,.8,ca*s*.5);u.push(.5,.5);const v=(s>0?1:.78)*(.8+.3*f);c.push(v,v,v)}}}return this},
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}}}
const leafTex=thin=>canvasTex(128,128,x=>{for(let i=0;i<(thin?150:120);i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*52,v=165+rnd()*90|0;x.save();x.translate(64+Math.cos(a)*r,64+Math.sin(a)*r);x.rotate(rnd()*6.28);x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(0,0,thin?9:11,thin?3:6,0,0,7);x.fill();x.restore()}});
let W={...WX[0],id:0};
const setW=(wi,look)=>{const L=LOOKS[look];W={...WX[wi],...(L.base||{}),...((L.wx&&L.wx[wi])||{}),id:wi};W.dark=wi===3||!!W.dark;return W};
function buildWorld(def,wi,mirror){
 if(world){scene.remove(world);world.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();if(o.material.bumpMap)o.material.bumpMap.dispose();if(o.material.userData.tex)o.material.userData.tex.dispose();if(o.material.emissiveMap)o.material.emissiveMap.dispose();o.material.dispose()}})}
 world=new THREE.Group();scene.add(world);if(mirror)def={...def,p:def.p.map(p=>[-p[0],p[1],p[2],p[3]])};seed=def.seed||77;setW(wi,def.look);T=makeTrack(def);solids=[];const look=def.look,L=LOOKS[look],rail=def.rail,n=T.n,night=W.dark,snow=wi===2;
 scene.background=new THREE.Color(W.sky);clearAir();
 hemi.intensity=W.amb;sun.intensity=W.sun;sun.color.set(W.sunC);hemi.color.set(night?0x9db8ff:0xffffff);hemi.groundColor.set(0x8a8f70);lightUp3();
 const at=(i,o)=>{o=wo(i,o);return[T.P[i].x-T.D[i][1]*o,T.P[i].z+T.D[i][0]*o]},put=(o,i,off,y)=>{const[x,z]=at(i,off);o.position.set(x,T.H[i]+T.B[i]*wo(i,off)+(y||0),z);o.rotation.y=Math.atan2(T.D[i][0],T.D[i][1]);world.add(o);return o};
 // ── ground: natural shape, bent to meet every stretch of road that sits on it
 const w=GN+1;hgt=new Float32Array(w*w);const nd=new Float32Array(w*w),palm=look==='palm';
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=G0+i*GS,z=G0+j*GS;let b=1e9,k=-1,any=1e9,ka=0,cap=99,sw=0,sy=0;
  for(let q=0;q<n;q++){const d=(T.P[q].x-x)**2+(T.P[q].z-z)**2;if(d<any){any=d;ka=q}const t=T.ty[q];if(t==='b'||t==='g'){if(d<110)cap=Math.min(cap,T.H[q]-(t==='g'?(rail!==undefined?4.5:9):4.4))}else{if(d<b){b=d;k=q}if(!(q&1)){const e=1/(d*d+1);sw+=e;sy+=e*T.G[q]}}}
  b=Math.sqrt(b)-(T.W[k]-ROAD);any=Math.sqrt(any)-(T.W[ka]-ROAD);const no=wob(x,z);let y=natural(x,z,look);
  const inMt=look==='canyon'&&Math.hypot(x,z)<88;y=lerp(inMt?lerp(sy/sw,y,.35):sy/sw,y,ss(12,palm?22:30,b));
  if(!inMt)y=lerp(y,-7,palm?ss(15+no*4,36+no*7,b):ss(31+no*6,58+no*9,any));
  y=lerp(T.G[k]-.4,y,ss(9.6,13.5,b));y=Math.min(y,b<9.6?99:cap);
  if(rail!==undefined){const r=Math.abs(z-rail);y=lerp(.9,y,ss(4,10,r))}
  hgt[j*w+i]=y;nd[j*w+i]=any}
 const pos=[],col=[],uv=[],ix=[],c=new THREE.Color(),C=h=>new THREE.Color(h);
 const grass=C(ART.ground?(night?0xb8c4d8:0xffffff):look==='canyon'&&!snow&&!night?(wi===1?0xb58a45:0x9db04c):W.grass),grass2=grass.clone().multiplyScalar(ART.ground?1:.8),dry=C(L.dry||(snow?0xe4ebf0:night?0x4a5f45:wi===1?0x8a6a34:0xa3a544)),
  sand=C(L.sand?L.sand:night?0x8d8468:snow?0xe6e2d6:0xf3dca2),dirtC=C(night?0x4a3a2e:snow?0xb9aa9a:0x7a5638),rock=C(L.rock).multiplyScalar(wi===3?.5:1),rock2=rock.clone().multiplyScalar(.72),deepC=C(W.sea).multiplyScalar(.8),foam=C(L.foam||(night?0x9db2c8:0xffffff));
 if(GFX&&!L.bare&&!night&&!snow&&!ART.ground&&wi===0){const m=C(0x6f7a3a);grass.lerp(m,.42);grass2.copy(grass).multiplyScalar(.72);dry.lerp(C(0x9a8a4a),.5)}
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){const o=j*w+i,x=G0+i*GS,z=G0+j*GS,y=hgt[o],sl=Math.hypot((hgt[j*w+Math.min(GN,i+1)]-hgt[j*w+Math.max(0,i-1)]),(hgt[Math.min(GN,j+1)*w+i]-hgt[Math.max(0,j-1)*w+i]))/(2*GS),v=wob(x*2.3+9,z*2.1);
  pos.push(x,y,z);uv.push(x/(GFX?17:9),-z/(GFX?17:9));
  c.copy(grass).lerp(grass2,clamp(v*.6+.4,0,1));if(!ART.ground)c.lerp(dry,ss(.5,1.1,wob(x*1.4-30,z*1.7+12))*.7);
  c.lerp(sand,ss(palm?2.6:1.7,palm?1.9:1.1,y+v*.25));
  const band=look==='canyon'?.5+.5*Math.sin(y*2.4+v):.5+.5*v,rk=ss(.62,1.05,sl)*(snow?.75:1)*(y>.6?1:0);if(look==='canyon'&&y>8&&Math.hypot(x,z)<88)c.lerp(C(0xe08a4c).multiplyScalar(night?.45:1),snow?.25:.75);
  c.lerp(band>.5?rock:rock2,rk);if(y<.25)c.copy(y>-.55?foam:sand).lerp(deepC,ss(-.6,-4.5,y));col.push(c.r,c.g,c.b)}
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const a=j*w+i,b=a+1,d=a+w,e=d+1;if(Math.max(hgt[a],hgt[b],hgt[d],hgt[e])<-6.8)continue;if((i+j)&1)ix.push(a,d,b,b,d,e);else ix.push(a,d,e,a,e,b)}
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));tg.setIndex(ix);tg.computeVertexNormals();
 const gg3=GFX&&!ART.ground?grassTex(L.bare):null;const gt=gg3?gg3[0]:ART.ground?artTex('ground',true):canvasTex(256,256,x=>{x.fillStyle='#e9e9e9';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=190+rnd()*65|0;x.strokeStyle=`rgba(${v},${v},${v},.8)`;x.lineWidth=1+rnd();const a=rnd()*256,b=rnd()*256;x.beginPath();x.moveTo(a,b);x.lineTo(a+rnd()*8-4,b-3-rnd()*7);x.stroke()}});
 const tm=new THREE.Mesh(tg,rough3({vertexColors:true,map:gt,roughness:.96},gg3&&gg3[1],.09));tm.receiveShadow=true;tm.castShadow=true;world.add(tm);
 const seaT=canvasTex(256,256,x=>{x.fillStyle='#dfe9ea';x.fillRect(0,0,256,256);for(let i=0;i<70;i++){x.strokeStyle=`rgba(255,255,255,${.15+rnd()*.35})`;x.lineWidth=2+rnd()*4;const a=rnd()*256,b=rnd()*256;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+14,b-10,a+30,b+10,a+46,b);x.stroke()}});seaT.repeat.set(46,46);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),L.glow?new THREE.MeshBasicMaterial({color:W.sea,map:seaT}):!L.solidSea&&save.sea!==0?waveSea(hgt,w,G0,GS,GN):lam(W.sea,{transparent:true,opacity:L.solidSea?1:night?.8:.6,map:L.solidSea?null:seaT}));sea.rotation.x=-Math.PI/2;world.add(sea);world.userData.sea=sea;
 const deep=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),lam(deepC));deep.rotation.x=-Math.PI/2;deep.position.y=-6.7;world.add(deep);
 // ── road surface
 const base=(!snow&&L.road)||['#2c2e33','#23262c','#7f8890','#262a36'][wi],Hy=l=>(k,o)=>T.H[k]+l+(T.B[k]?T.B[k]*wo(k,o||0):0),solid=i=>T.ty[i]!=='g',tar=i=>solid(i)&&T.ty[i]!=='d',isD=i=>T.ty[i]==='d',X=i=>(i+n)%n,open=i=>!/[xr]/.test(T.sp[i]),plain=i=>tar(i)&&T.plain(i);
 const r3=GFX?tarmacTex(base,snow,1):null;const rt=r3?r3[0]:canvasTex(256,512,x=>{x.fillStyle=base;x.fillRect(0,0,256,512);for(let i=0;i<1500;i++){x.fillStyle=rnd()>.5?'#ffffff0b':'#00000016';x.fillRect(rnd()*256,rnd()*512,2,3)}
  for(let i=0;i<46;i++){const g=(rnd()+rnd()+rnd())/3*200+28;x.fillStyle=snow?'#ffffff14':'#00000026';x.fillRect(g,0,3+rnd()*9,512)}
  if(snow){x.fillStyle='#eef4f7c8';x.fillRect(0,0,44,512);x.fillRect(212,0,44,512);x.fillStyle='#eef4f755';x.fillRect(112,0,30,512)}
  x.fillStyle=snow?'#ffffff':'#d9dbd8';x.fillRect(22,0,3,512);x.fillRect(231,0,3,512)});
 const dt=canvasTex(256,256,x=>{x.fillStyle=palm?'#d9bd84':snow?'#b7a998':'#6d4c33';x.fillRect(0,0,256,256);for(let i=0;i<1100;i++){x.fillStyle=rnd()>.5?'#ffffff12':'#0000001c';x.fillRect(rnd()*256,rnd()*256,2+rnd()*3,3+rnd()*8)}for(let i=0;i<14;i++){x.fillStyle='#00000018';x.fillRect(30+rnd()*190,0,5+rnd()*8,256)}});
 const add=(g,m,cast)=>{const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=!!cast;world.add(o);return o};
 add(ribbon(-ROAD,Hy(0),ROAD,Hy(0),tar,null,14),r3?rough3({color:night?0xaab4cc:0xffffff,map:rt,side:2,roughness:W.id===1?.38:.82,envMapIntensity:W.id===1?.8:night?.15:.3},r3[1],.035):lam(night?0xaab4cc:0xffffff,{map:rt,side:2}),true);
 add(ribbon(-ROAD-1.4,Hy(-.02),ROAD+1.4,Hy(-.02),isD,null,7),lam(night?0x8a93a8:0xffffff,{map:dt,side:2}));
 // ── kerbs, concrete walls, retaining walls
 const near=i=>{let m=0;for(let k=-7;k<=7;k++)m=Math.max(m,Math.abs(T.K[X(i+k)]));return m},kerb=i=>tar(i)&&open(i)&&near(i)>.017?((i>>1)&1?L.kerb[0]:L.kerb[1]):false,vm=()=>lam(night?0x9aa6c0:0xffffff,{vertexColors:true,side:2}),kvm=()=>L.neon?new THREE.MeshBasicMaterial({vertexColors:true,side:2}):vm();
 const grey=snow?0xb9c0c6:L.wall||0x8f9296,top=snow?0xf4f8fa:L.wallTop||0xb4b7ba,wallAt=i=>tar(i)&&open(i),floor=(k,o)=>{if(T.ty[k]==='b'||T.ty[X(k+1)]==='g'||T.ty[X(k-1)]==='g')return T.H[k]-1.9;const[x,z]=at(k,o);return Math.min(T.H[k]-.8,terrainY(x,z)-.9)};
 const con=canvasTex(128,128,x=>{x.fillStyle='#eee';x.fillRect(0,0,128,128);for(let i=0;i<260;i++){x.fillStyle=rnd()>.5?'#ffffff40':'#0000000f';x.fillRect(rnd()*128,rnd()*128,3+rnd()*14,2)}x.fillStyle='#00000030';x.fillRect(0,0,128,2)});
 for(const s of[-1,1]){const R1=s*ROAD,R0=s*(ROAD-1.35),R2=s*(ROAD+.75);
  add(ribbon(R0,Hy(.07),R1,Hy(.16),L.neon?i=>tar(i)&&open(i)&&((i>>2)&1?L.kerb[0]:L.kerb[1]):kerb,true),kvm());
  add(ribbon(R1,Hy(-.1),R1,Hy(1),i=>wallAt(i)&&grey,true,4),lam(night?0x9aa6c0:0xffffff,{vertexColors:true,side:2,map:con}));
  add(ribbon(R1,Hy(1),R2,Hy(1),i=>wallAt(i)&&top,true),vm(),true);
  add(ribbon(R2,Hy(1),R2,floor,i=>wallAt(i)&&grey,true,4),lam(night?0x9aa6c0:0xe6e6e6,{vertexColors:true,side:2,map:con}),true)}
 // underside of bridges, and piers wherever they miss the road below
 const isB=i=>T.ty[i]==='b';add(ribbon(-ROAD-.75,Hy(-1.9),ROAD+.75,Hy(-1.9),isB),lam(0x6f7378,{side:2}));
 const piers=[];for(let i=4;i<n;i+=9)if(isB(i))for(const o of[-5,5]){const[x,z]=at(i,o),g=terrainY(x,z);let ok=T.H[i]-g>3;for(let q=0;q<n&&ok;q++)if(T.H[q]<T.H[i]-3&&(T.P[q].x-x)**2+(T.P[q].z-z)**2<100)ok=false;if(rail!==undefined&&Math.abs(z-rail)<5)ok=false;if(ok){const h=T.H[i]-1.8-g+1.5;piers.push({x,y:g-1.5+h/2,z,sy:h})}}
 inst(new THREE.CylinderGeometry(.85,1,1,10),lam(night?0x6a7488:0x9a9da0),piers,true);
 // ── tyre walls along dirt
 const tyres=[],tw=[0x23262a,0x2b2f34,0x1c1f22];for(let i=0;i<n;i++)if(isD(i))for(const s of[-1,1]){const[x,z]=at(i,s*(ROAD+.7));for(const h of[.32,.92])tyres.push({x:x+rnd()*.2,y:T.H[i]+h,z:z+rnd()*.2,c:tw[rnd()*3|0],r:rnd()*3})}
 {const g=new THREE.TorusGeometry(.72,.33,6,11);g.rotateX(Math.PI/2);inst(g,lam(0xffffff),tyres,true)}
 // ── the jump: striped lip, arrows, and rubble under it
 for(const J of T.gaps){const g=J.g,lip=(i,c2)=>add(ribbon(-ROAD+.1,Hy(.06),ROAD-.1,Hy(.06),q=>q===X(i)&&c2,true),vm());for(const[a,c2]of[[1,0xf59a23],[2,0x23262b],[3,0xf59a23],[4,0x23262b]])lip(g-a,c2);const e=J.l;lip(e,0xf59a23);
  const arrow=canvasTex(64,128,x=>{x.fillStyle='#fffffff0';x.beginPath();x.moveTo(32,6);x.lineTo(60,52);x.lineTo(42,52);x.lineTo(42,122);x.lineTo(22,122);x.lineTo(22,52);x.lineTo(4,52);x.fill()});T.arrow=arrow;
  for(const i of[g-12,g-19,g-26,...(J===T.gaps[0]?[Math.round(n*.12),Math.round(n*.93)]:[])])paint(arrow,X(i),0,3.2,6.4);
  for(const k of[X(g-1),X(e)])for(const s of[-1,1]){for(let q=0;q<3;q++){const b=mesh(new THREE.BoxGeometry(1.6,1.1,1.1),lam(0x63686e),0,0,0);put(b,k,s*(ROAD+1.7+q*.5),-.6-q*.9);b.rotation.set(rnd(),rnd()*3,rnd()*.5)}}}
 function paint(tex,i,o,wd,ln){if(T.ty[i]==='g')return;const q=new THREE.PlaneGeometry(wd,ln,1,6),p=q.attributes.position;for(let j=0;j<p.count;j++){const f=p.getY(j)/2,r=Math.round(f),k=X(i+r),e=(f-r)*2,a=o-p.getX(j)*-1,x=T.P[k].x-T.D[k][1]*a,z=T.P[k].z+T.D[k][0]*a;p.setXYZ(j,x+T.D[k][0]*e,lerp(T.H[k],T.H[X(k+(e<0?-1:1))],Math.abs(e)/2)+.06+T.B[k]*a,z+T.D[k][1]*e)}q.computeVertexNormals();
  const m=new THREE.Mesh(q,lam(0xffffff,{map:tex,transparent:true,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;world.add(m)}
 T.paint=paint;if(ART.decal){const t=artTex('decal');for(let i=14;i<n-8;i+=Math.floor(n/13))paint(t,i,((i*7)%5-2)*1.2,6.2,6.2)}
 // start line and gantry
 const chk=canvasTex(128,32,x=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)&1?'#16181b':'#f4f2ec';x.fillRect(i*8,j*8,8,8)}});
 {const sl=new THREE.Group(),lp=mesh(new THREE.PlaneGeometry(ROAD*2-.2,3.6),lam(0xffffff,{map:chk}),0,.1,0,false);lp.rotation.x=-Math.PI/2;lp.receiveShadow=true;sl.add(lp);for(const s of[-1,1])sl.add(mesh(new THREE.BoxGeometry(.6,8,.6),lam(0xc3c7ca),s*(ROAD+1.3),3.5,0));
  for(const y of[7.1,8.3])sl.add(mesh(new THREE.BoxGeometry(ROAD*2+3,.22,.22),lam(0xc3c7ca),0,y,0));sl.add(mesh(new THREE.BoxGeometry(6,1.1,.3),lam(0xd8262c),0,7.7,0));put(sl,0,0);world.userData.gantry=sl}
 // ── railway and train
 world.userData.train=null;
 if(rail!==undefined){const sl=[];for(let x=-240;x<240;x+=1.7)sl.push({x,y:1.02,z:rail});inst(new THREE.BoxGeometry(.6,.18,3.4),lam(0x5d4330),sl);add(new THREE.BoxGeometry(480,.4,5).translate(0,.75,rail),lam(snow?0xe4e9ec:0x8d8478));for(const s of[-.95,.95])world.add(mesh(new THREE.BoxGeometry(480,.18,.16),lam(0xb9bec2),0,1.18,rail+s,false));
  const tr=new THREE.Group();for(let q=0;q<6;q++){const f=q===0,b=new THREE.Group();b.add(mesh(new THREE.BoxGeometry(14,2.7,2.9),lam(0xf1f2f0),0,2.75,0),mesh(new THREE.BoxGeometry(14.05,.45,2.95),lam(0xd8262c),0,1.95,0),mesh(new THREE.BoxGeometry(12.6,.8,2.96),lam(night?0xffe29a:0x22313c,night?{emissive:0xffd070,emissiveIntensity:.8}:{}),0,3.2,0),mesh(new THREE.BoxGeometry(13,.35,2),lam(0xa9adb0),0,4.2,0));if(f)b.add(mesh(new THREE.CylinderGeometry(1.45,1.45,2.7,12,1,false,0,Math.PI),lam(0xf1f2f0),7,2.75,0));b.position.x=-q*14.8;tr.add(b)}
  tr.position.set(0,0,rail);world.add(tr);world.userData.train=tr}
 // ── planting
 const spot=(tries,max,min,far,fn,gap)=>{let m=0;for(let k=0;k<tries&&m<max;k++){const x=(rnd()-.5)*380,z=(rnd()-.5)*380,d=nd[Math.round((z-G0)/GS)*w+Math.round((x-G0)/GS)],y=terrainY(x,z);if(d<min||d>far||y<(palm?1.3:1.9))continue;const sl=Math.abs(terrainY(x+1.5,z)-terrainY(x-1.5,z))+Math.abs(terrainY(x,z+1.5)-terrainY(x,z-1.5));if(sl>2.6)continue;if(rail!==undefined&&Math.abs(z-rail)<7)continue;if(gap&&solids.some(s=>(s.x-x)**2+(s.z-z)**2<(s.r+gap)**2))continue;if(gap)solids.push({x,z,r:gap});fn(x,y,z,m);m++}};
 // cottages first, so trees make room
 const homes=[];spot(700,L.homes||0,17,40,(x,y,z,i)=>homes.push([x,y,z,i]),6);
 for(const[x,y,z,i]of homes){const h=new THREE.Group(),wc=look==='canyon'?0xe9c79a:palm?[0xf4f2ec,0x8fd0cf,0xf5b49a][i%3]:0xb3282b;h.add(mesh(new THREE.BoxGeometry(6.4,4.4,4.8),lam(wc),0,1.5,0));
  const s=new THREE.Shape();s.moveTo(-3.1,0);s.lineTo(3.1,0);s.lineTo(0,2.5);const e=new THREE.ExtrudeGeometry(s,{depth:7.4,bevelEnabled:false});e.translate(0,0,-3.7);e.rotateY(Math.PI/2);h.add(mesh(e,lam(snow?0xf6fafc:palm?0xd98a4c:0x33363b),0,3.7,0));
  for(const q of[-2,2]){h.add(mesh(new THREE.BoxGeometry(1.35,1.5,.1),lam(0xffffff),q,2,2.42,false),mesh(new THREE.BoxGeometry(1,1.15,.14),night?new THREE.MeshBasicMaterial({color:0xffd873}):lam(0x2c4552),q,2,2.42,false))}h.add(mesh(new THREE.BoxGeometry(1.2,2.4,.14),lam(0xf4f2ec),0,.95,2.42,false),mesh(new THREE.BoxGeometry(.8,1.8,.8),lam(0x8a4a3a),1.7,5.8,-.6));h.position.set(x,y,z);h.rotation.y=(i%3-1)*.5;world.add(h)}
 const kinds={palm:[],leaf:[],tall:[],pine:[],bush:[],cactus:[],rock:[]},pick=a=>a[rnd()*a.length|0];
 const mix={palm:['palm','palm','palm','palm','leaf','bush','bush','rock'],canyon:['cactus','bush','bush','rock','rock','rock','leaf','pine'],birch:['tall','tall','tall','tall','leaf','leaf','pine','pine','bush','rock']}[look]||L.mix||[];
 if(L.props)L.props({spot,inst,mesh,night,snow,wi,rnd,add,C,rock,bend});
 if(mix.length)spot(9000,touch?260:380,11.5,46,(x,y,z)=>{let k=pick(mix);// nothing tall in front of the road, where it would hide the cars
  if(['palm','leaf','tall','pine'].includes(k)&&T.P.some(p=>Math.abs(p.x-x)<7&&z>p.z&&z-p.z<20))k='bush';const s=.8+rnd()*.55,far=1;kinds[k].push({x,y:y-.1,z,s:k==='rock'?s*1.2:s*far,r:rnd()*6.3,c:pick(W.leaf)})},2.1);
 T.paint=paint;trackside(add,at,X,plain,near,kinds);
 const tint=(l,f)=>l.map(t=>({...t,c:f(t)}));
 if(ART.tree){const pl=[0,1,2].map(i=>{const q=new THREE.PlaneGeometry(8,8);q.translate(0,3.9,0);q.rotateY(i*Math.PI/3);return q}),tx=artTex('tree');
  const m=inst(merge(pl),new THREE.MeshBasicMaterial({color:[0xffffff,0xc4ccd0,0xf0f4f8,0x5a6a8c][wi],map:tx,alphaTest:.45,side:2}),[].concat(kinds.palm,kinds.leaf,kinds.tall,kinds.pine).map(t=>({x:t.x,y:t.y,z:t.z,s:t.s,r:t.r})),true);m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tx,alphaTest:.45});kinds.palm=[];kinds.leaf=[];kinds.tall=[];kinds.pine=[]}
 const lt=leafTex(false),lt2=leafTex(true),cards=(g,l,tx)=>{if(!l.length)return;const m=inst(g,lam(0xffffff,{vertexColors:true,map:tx,alphaTest:.5}),l,true);m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tx,alphaTest:.5})};
 const trunkM=c2=>lam(c2);
 const greens=L.greens||{0:[0x4fa03a,0x67b544,0x3b8c3a],1:[0xe0742a,0xd23a26,0xe8a52c,0xc92a24],2:[0xdcebed,0xf4fafb,0xb4d3d0,0xc99a94],3:[0x2f6e4a,0x3d7a4c,0x28583f]}[night&&wi<1?3:wi];for(const k of['leaf','tall','bush'])for(const t of kinds[k])t.c=pick(greens);
 if(!palm&&look==='birch'&&wi===0)for(const t of kinds.tall)t.c=pick([0x86c04e,0x9acb58,0x74b244]);
 inst(bend(.2,.34,7,1.6),trunkM(0x9a7650),tint(kinds.palm,()=>0xffffff),true);{const g=plant();for(let i=0;i<10;i++)g.frond(i*.63+rnd()*.2,4.3,0,.85,i%2?.95:.6);const gg=g.geo();gg.translate(1.6,6.95,0);inst(gg,lam(0xffffff,{vertexColors:true}),tint(kinds.palm,()=>pick(snow?[0xb5cfb4,0xdfe9e4]:night?[0x2f6e44]:wi===1?[0x7f9a3a,0xa99a3a]:[0x4faa3c,0x68ba40,0x3f9a40])),true)}
 inst(bend(.22,.4,3.6,.2),trunkM(0x6b4a34),tint(kinds.leaf,()=>0xffffff),true);cards(plant().crown(touch?16:24,3.1,2.4,5.2,1.75).geo(),kinds.leaf,lt);
 inst(bend(.12,.24,7,.3),trunkM(0xf0eee6),tint(kinds.tall,()=>0xffffff),true);cards(plant().crown(touch?14:20,1.75,3.3,5.6,1.35).geo(),kinds.tall,lt2);
 cards(plant().crown(10,1.4,.9,.8,1.05).geo(),kinds.bush,lt);
 inst(new THREE.CylinderGeometry(.18,.32,2,5).translate(0,1,0),trunkM(0x6b4a34),tint(kinds.pine,()=>0xffffff),true);{const g=plant();for(let l=0;l<6;l++)for(let i=0;i<7;i++)g.frond(i*.9+l*.45,2.7-l*.4,1.7+l*1.05,.62-l*.05,.62);const pc2=snow?[0x7fa59a,0xdfeaec]:night?[0x24523c]:[0x2f7a45,0x3b8a4a,0x2a6a48];inst(g.geo(),lam(0xffffff,{vertexColors:true}),tint(kinds.pine,()=>pick(pc2)),true)}
 {const parts=[];const cy=(r,h,x,y,rot)=>{const g=new THREE.CylinderGeometry(r,r,h,8);if(rot)g.rotateZ(Math.PI/2);g.translate(x,y,0);parts.push(g)};cy(.42,4,0,2);cy(.28,1,.7,1.9,1);cy(.28,1.5,1.2,2.5);cy(.28,.9,-.6,1.4,1);cy(.28,1.1,-1.05,1.8);inst(merge(parts),lam(0xffffff),tint(kinds.cactus,()=>snow?0x9fc0a8:night?0x2f5a40:0x5a9a4a),true)}
 const rg=new THREE.DodecahedronGeometry(1.2,1);{const p=rg.attributes.position;for(let i=0;i<p.count;i++){const f=1+.22*Math.sin(p.getX(i)*3.1+p.getZ(i)*2.3)+.12*Math.sin(p.getY(i)*5);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.8,p.getZ(i)*f)}}
 inst(flat(rg),lam(0xffffff),tint(kinds.rock,()=>rock.clone().multiplyScalar(.8+rnd()*.2)),true);
 // grass tufts and flowers close to the road, where the camera sees them
 {const g=plant();for(let i=0;i<5;i++)g.frond(i*1.26+.3,.85,0,.13,-.35);const l=[],f=[],fc=palm?[0xffffff,0xff7ab8,0xffd23c]:[0xffe04a,0x7fb8ff,0xffffff];
  if(!L.bare)spot(30000,touch?1500:3600,9,30,(x,y,z)=>{if((look==='canyon'&&y>8||snow)&&rnd()<.7)return;c.copy(ART.ground?C(0x6fb046):snow?C(0xc2b183):grass).multiplyScalar(.75+rnd()*.5);c.setRGB(Math.min(1,c.r),Math.min(1,c.g),Math.min(1,c.b));l.push({x,y,z,s:.8+rnd()*.9,r:rnd()*6,c:c.getHex()});if(wi===0&&wob(x*2+5,z*2)>.45&&rnd()<.6)f.push({x:x+.4,y:y+.55,z,s:.8+rnd()*.5,r:rnd()*6,c:pick(fc)})});
  inst(g.geo(),lam(0xffffff,{vertexColors:true}),l);inst(new THREE.OctahedronGeometry(.24,0),lam(0xffffff),f)}
 // fallen leaves and puddles when it rains
 if(wi===1){const l=[];for(let i=0;i<(touch?700:1500);i++){const k=rnd()*n|0;if(!solid(k)||wob(T.P[k].x*1.5,T.P[k].z*1.5)<.1)continue;const[x,z]=at(k,(rnd()-.5)*(ROAD*2-1));l.push({x:x+rnd(),y:T.H[k]+.09,z,r:rnd()*6,s:.7+rnd()*.7,c:pick(greens)})}const lg=new THREE.CircleGeometry(.24,5);lg.rotateX(-Math.PI/2);inst(lg,lam(0xffffff,{side:2}),l);
  const pt=canvasTex(128,128,x=>{x.fillStyle='#fff';x.filter='blur(2px)';for(let i=0;i<7;i++){x.beginPath();x.ellipse(64+rnd()*40-20,64+rnd()*56-28,14+rnd()*18,12+rnd()*18,0,0,7);x.fill()}});for(let i=20;i<n;i+=37)if(tar(i)){paint(pt,i,(rnd()-.5)*7,6,8);const m=world.children[world.children.length-1];m.material.dispose();m.material=new THREE.MeshStandardMaterial({color:0x5f88a8,map:pt,transparent:true,opacity:.62,roughness:.08,metalness:.6,envMap:env,envMapIntensity:.9,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}}
 // doodles chalked on tall walls that face the camera
 {const words=L.words||['SKID','GO TURNIP','WHEEE','OLD SALT WOZ ERE','POGO!'];let m=0;for(let i=0;i<n&&m<7;i+=9){if(!tar(i)||isB(i))continue;for(const s of[-1,1]){const nz=T.D[i][0]*s;if(nz<.75)continue;const o=s*(ROAD+.82),h=T.H[i]-floor(i,o);if(h<3.4||Math.abs(T.K[i])>.03)continue;const wd=words[m%5],t=canvasTex(256,96,x=>{x.strokeStyle=x.fillStyle='#ffffffd8';x.lineWidth=4;x.font='700 '+(wd.length>9?26:44)+'px Barlow,sans-serif';x.translate(12,62);x.rotate(-.08);x.fillText(wd,0,0);x.beginPath();x.arc(212,-10,22,0,7);x.moveTo(222,-4);x.arc(212,-6,11,.2,2.9);x.stroke();x.fillRect(203,-20,5,7);x.fillRect(216,-20,5,7)});
  const q=mesh(new THREE.PlaneGeometry(6.4,2.4),lam(0xffffff,{map:t,transparent:true,side:2}),0,0,0,false),[x,z]=at(i,o);q.position.set(x,T.H[i]-1.1,z);q.rotation.y=Math.atan2(-T.D[i][1]*s,nz);world.add(q);m++;break}}}
 // lamps at night
 if(night){const lamps=[],poles=[];for(let i=6;i<n;i+=17){if(!solid(i))continue;const s=(i>>4)&1?1:-1,[x,z]=at(i,s*(ROAD+1.1));poles.push({x,y:T.H[i]+2.7,z});lamps.push({x,y:T.H[i]+5.4,z})}
  inst(new THREE.CylinderGeometry(.1,.15,5.4,5),lam(0x8d98a3),poles);inst(new THREE.SphereGeometry(.5,8,6),new THREE.MeshBasicMaterial({color:0xffe6a0}),lamps);const gl=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffdf90aa');g.addColorStop(1,'#ffdf9000');x.fillStyle=g;x.fillRect(0,0,64,64)}),pg=new THREE.PlaneGeometry(19,19);pg.rotateX(-Math.PI/2);
  inst(pg,new THREE.MeshBasicMaterial({map:gl,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-40}),lamps.map(l=>({x:l.x,y:l.y-5.2,z:l.z})))}
 wearAndShade(add,X,plain,i=>tar(i)&&!/[ivf]/.test(T.sp[i]),[].concat(kinds.palm.map(t=>({...t,R:8})),kinds.leaf.map(t=>({...t,R:9})),kinds.tall.map(t=>({...t,R:6})),kinds.pine.map(t=>({...t,R:6})),kinds.bush.map(t=>({...t,R:4.4})),kinds.rock.map(t=>({...t,R:4.2})),homes.map(q=>({x:q[0],y:q[1],z:q[2],R:12}))));
 placeKicks();placeRoadThings();drawPieces(add,Hy);drawMapBase();skidReset();
}
