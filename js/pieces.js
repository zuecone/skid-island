'use strict';
// ───────────── Road pieces: what a stretch of road can be, besides plain tarmac ─────────────
// A track point can carry letters: b bridge, d dirt, g gap, and any of the letters below. Two letters can be combined, as in 'kw'.
// tone: good (yellow), bad (pink) or plain. tip: said the first time you meet it.
const PIECE={
 j:{name:'Jump',tone:'good',d:'M2 20h9v-8zM12 9c4-4 8-1 9 6M18 12.500l3 2.500 1.500-3.500',tip:'Hit the ramp fast. In the air, steer to spin or drift to flip'},
 b:{name:'Bridge',tone:'',d:'M2 10h20M5 10v9M19 10v9M5 16c3-5 11-5 14 0',tip:'You are up high'},
 d:{name:'Dirt',tone:'',d:'M3 19h18M6 14v.1M11 15v.1M16 13v.1M8 9v.1M14 8v.1M19 8v.1',tip:'Less grip, so slides last longer. Good for charging a boost'},
 n:{name:'Narrow street',tone:'',d:'M6 3l4 6v6l-4 6M18 3l-4 6v6l4 6',tip:'Room for one car. Get in front before it starts'},
 w:{name:'Wide open',tone:'good',d:'M10 3L4 9v6l6 6M14 3l6 6v6l-6 6',tip:'Plenty of room to pass'},
 s:{name:'Fork',tone:'good',d:'M12 21v-6M12 15c0-5-6-4-6-11M12 15c0-5 6-4 6-11M3.500 6.500L6 4l2.500 2.500M15.500 6.500L18 4l2.500 2.500',tip:'Two ways round. The narrow one has boost pads, the wide one is safe'},
 i:{name:'Ice',tone:'bad',d:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',tip:'Hardly any grip. Turn early and steer gently'},
 f:{name:'Tide',tone:'bad',d:'M2 9c3-3 5 3 8 0s5 3 8 0c1.500-1.500 3-1 4 0M2 16c3-3 5 3 8 0s5 3 8 0c1.500-1.500 3-1 4 0',tip:'The sea comes and goes. Deep water slows you, so boost through'},
 v:{name:'Belts',tone:'good',d:'M4 12l4-4 4 4M4 18l4-4 4 4M12 7l4 4 4-4M12 13l4 4 4-4',tip:'Yellow arrows carry you forward. Pink ones drag you back'},
 k:{name:'Banked bend',tone:'good',d:'M3 6v5c2 9 16 9 18 0V6M3 6c2 9 16 9 18 0',tip:'The road leans into the bend. Keep your foot down'},
 t:{name:'Tunnel',tone:'good',d:'M4 20v-8a8 8 0 0116 0v8M9 20v-6a3 3 0 016 0v6M2 20h20',tip:'The wind is behind you. Everyone is faster in here'},
 x:{name:'Crossroads',tone:'bad',d:'M5 5l14 14M19 5L5 19M5 9.500V5h4.500M14.500 5H19v4.500',tip:'The track crosses itself. Watch for cars from the side'},
 r:{name:'Level crossing',tone:'bad',d:'M6 4h12v11H6zM6 10h12M9 12.500v.1M15 12.500v.1M8 15l-3 5M16 15l3 5M7 18h10',tip:'If the lights flash, a train is coming. Stop or beat it'},
 h:{name:'Road danger',tone:'bad',d:'M12 4l9 16H3zM12 10v5M12 17.300v.1'},
 L:{name:'Tight left',tone:'',d:'M17 21V10a5 5 0 00-10 0v5M3.500 11.500L7 15l3.500-3.500'},
 R:{name:'Tight right',tone:'',d:'M7 21V10a5 5 0 0110 0v5M20.500 11.500L17 15l-3.500-3.500'}};
const pieceIcon=c=>`<svg class="pi ${PIECE[c].tone}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PIECE[c].d}"/></svg>`;
const SHAPE={narrow:4.9,wide:11,fork:11.6,bank:.2,ice:.5,belt:9,tide:15,train:30,trainEvery:530}; // widths, slope, grip, belt speed, seconds per tide, train speed and loop
const TONE={good:0xffc93c,bad:0xff3f8a,'':0xffffff};

// Works out widths, slopes, crossings and forks for a track that has just been laid out
function shapeRoad(t,def){const n=t.n,X=i=>(i%n+n)%n,blur=(a,r)=>a.map((_,i)=>{let s=0;for(let j=-r;j<=r;j++)s+=a[X(i+j)];return s/(2*r+1)}),has=(i,c)=>t.sp[X(i)].includes(c),mark=(i,c)=>{if(!has(i,c))t.sp[X(i)]+=c},level=(k,y,a,b)=>{for(let j=-b;j<=b;j++){const q=X(k+j);t.H[q]=lerp(y,t.H[q],ss(a,b,Math.abs(j)))}};
 if(def.arena)t.sp=t.sp.map(s=>s.replace(/[nsvfi]/g,''));t.cross=[];t.box=[];
 // the railway on the level
 if(def.rail!==undefined)for(let i=0;i<n;i++){const a=t.P[i].z-def.rail,b=t.P[X(i+1)].z-def.rail;if(a*b<=0&&t.H[i]<3.2&&!t.ty[i]){level(i,1.14,5,16);for(let j=-4;j<=4;j++)mark(i+j,'r');t.cross.push({k:i,x:t.P[i].x})}}
 // the track meets itself on the level
 if(def.cross)for(let i=0;i<n;i++)for(let j=i+24;j<n-(i<24?24-i:0);j++){if(Math.hypot(t.P[i].x-t.P[j].x,t.P[i].z-t.P[j].z)>1.5||Math.abs(t.H[i]-t.H[j])>2.6||t.box.some(b=>Math.abs(b.k-i)<20))continue;const y=(t.H[i]+t.H[j])/2;level(i,y,9,20);level(j,y+.03,9,20);for(let q=-6;q<=6;q++){mark(i+q,'x');mark(j+q,'x')}t.box.push({k:i,j})}
 t.secs=[];for(const c of'nwsifvktxr')for(let i=0;i<n;i++)if(has(i,c)&&!has(i-1,c)){let l=0;while(has(i+l,c)&&l<n)l++;t.secs.push({c,a:i,len:l})}
 t.W=blur(blur(t.sp.map(s=>s.includes('n')?SHAPE.narrow:s.includes('w')?SHAPE.wide:s.includes('s')?SHAPE.fork:ROAD),5),3).map((w,i)=>def.arena?arenaW(t,i):w).map(w=>Math.abs(w-ROAD)<.03?ROAD:w);
 const lean=Array(n).fill(0);for(const q of t.secs)if(q.c==='k'){let s=0;for(let i=0;i<q.len;i++)s+=t.K[X(q.a+i)];for(let i=0;i<q.len;i++)lean[X(q.a+i)]=Math.sign(s)*SHAPE.bank}t.B=blur(blur(lean,8),5).map(b=>Math.abs(b)<.003?0:b);
 t.G=t.H.slice();t.H=t.H.map((h,i)=>h+Math.abs(t.B[i])*t.W[i]);
 // forks: an island a little off centre, so one side is narrow
 t.M=Array(n).fill(0);t.C=Array(n).fill(0);t.F=Array(n).fill(0);let f=0;for(const q of t.secs)if(q.c==='s'){const c=(f++&1?-1:1)*2.7;q.side=Math.sign(c);for(let i=-18;i<q.len;i++)t.F[X(q.a+i)]=c;for(let i=6;i<q.len-6;i++){t.M[X(q.a+i)]=1.5*Math.min(1,(i-5)/5,(q.len-6-i)/5);t.C[X(q.a+i)]=c}}
 if(def.arena)t.W=blur(t.W.map((_,i)=>{let m=99;for(let j=-6;j<=6;j++)m=Math.min(m,t.W[X(i+j)]);return m}),6).map(w=>Math.max(ROAD,w));
 t.plain=i=>{i=X(i);return!t.sp[i]&&t.W[i]===ROAD&&!t.B[i]};return t}
// The widest road that still fits here: not into the next stretch, not inside a tight bend, and normal at jumps
const arenaW=(t,i)=>{if(t.gaps.some(g=>{const d=(i-g.g+t.n)%t.n;return d<26||d>t.n-14}))return ROAD;let m=1e9;const p=t.P[i];for(let j=0;j<t.n;j+=2){const d=Math.min((j-i+t.n)%t.n,(i-j+t.n)%t.n);if(d<24||Math.abs(t.H[i]-t.H[j])>5)continue;m=Math.min(m,Math.hypot(t.P[j].x-p.x,t.P[j].z-p.z))}return clamp(Math.min(BOSS.wide,m/2-1.7,.92/Math.max(.001,Math.abs(t.K[i]))-1),ROAD,BOSS.wide)};
// Offsets are written for the normal width. This stretches or squeezes them where the road is wider or narrower.
const wo=(k,o)=>{const w=T.W[k];if(w===ROAD)return o;const a=Math.abs(o),s=Math.sign(o);return s*(a>=ROAD-1.5?a+w-ROAD:a*w/ROAD)};
const tideAt=t=>.5-.5*Math.cos(t/SHAPE.tide*Math.PI*2);const clock=()=>mode==='menu'?performance.now()/1000:time;
const trainX=t=>-230+(t*SHAPE.train+(T.def.seed||0)*37)%SHAPE.trainEvery,trainOn=(x,t)=>{const p=trainX(t);return x<p+9.5&&x>p-83};
const trainSoon=(x,s)=>{const t=clock();for(let a=0;a<=s;a+=.25)if(trainOn(x,t+a))return true;return false};
// Other drivers wait at a level crossing when the train would be there
function trainWait(c){if(!T.cross.length)return 99;const sp=Math.hypot(c.vx,c.vz);for(const q of T.cross){const to=(q.k-c.k+T.n)%T.n;if(to<4||to>20)continue;const d=to*2-9,e=(d+9)/Math.max(9,sp),t=clock();let hit=false;for(let a=e-.35;a<e+1.1;a+=.2)if(trainOn(q.x,t+Math.max(0,a)))hit=true;if(hit){c.stuck=0;return Math.sqrt(2*22*Math.max(0,d))}}return 99}
// Which way round a fork, for anyone who is not you
const forkLane=(i,side)=>{const c=T.F[i],w=T.W[i];return side>0?(c+1.5+w)/2:(c-1.5-w)/2};
function islandHit(c){const m=T.M[c.k];if(m<.25)return;const e=c.d-T.C[c.k],a=Math.abs(e),lim=m+1.05;if(a>=lim||c.y>T.H[c.k]+1.4)return;const s=Math.sign(e)||1,p=lim-a,rx=-T.D[c.k][1]*s,rz=T.D[c.k][0]*s,vn=-(c.vx*rx+c.vz*rz);c.x+=rx*p;c.z+=rz*p;c.d+=s*p;if(vn>0){c.vx=(c.vx+rx*vn*1.25)*.94;c.vz=(c.vz+rz*vn*1.25)*.94;if(c.human&&!sim&&vn>3)bump(vn)}}

// ── Drawing. Called at the end of building a world.
function drawPieces(add,Hy){const n=T.n,X=i=>(i%n+n)%n,is=c=>i=>T.sp[i].includes(c),over=(m,z)=>Object.assign(m,{polygonOffset:true,polygonOffsetFactor:-z,polygonOffsetUnits:-z}),night=W.dark;T.belts=[];T.water=null;T.lights=[];
 const any=c=>T.secs.some(q=>q.c===c);
 if(any('i')){const t=canvasTex(256,256,x=>{x.fillStyle='#6fb8dc';x.fillRect(0,0,256,256);for(let i=0;i<90;i++){x.strokeStyle=rnd()>.5?'#e8f8ffb0':'#2f7fb055';x.lineWidth=1+rnd()*2;x.beginPath();const a=rnd()*256,b=rnd()*256;x.moveTo(a,b);x.lineTo(a+rnd()*60-30,b+rnd()*110-20);x.stroke()}});add(ribbon(-ROAD+.05,Hy(.03),ROAD-.05,Hy(.03),is('i'),null,16),over(new THREE.MeshStandardMaterial({map:t,color:night?0x8fa8c8:0xffffff,roughness:.14,metalness:.05,envMap:env,envMapIntensity:night?.4:.7,side:2}),2))}
 if(any('f')){const t=canvasTex(256,256,x=>{x.fillStyle='#3fb3c4';x.fillRect(0,0,256,256);for(let i=0;i<40;i++){x.strokeStyle='#ffffff70';x.lineWidth=2+rnd()*3;const a=rnd()*256,b=rnd()*256;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+20,b-12,a+40,b+12,a+64,b);x.stroke()}});T.water=add(ribbon(-ROAD+.02,Hy(0),ROAD-.02,Hy(0),is('f'),null,16),over(new THREE.MeshStandardMaterial({map:t,transparent:true,opacity:.75,roughness:.1,envMap:env,envMapIntensity:.6,side:2,depthWrite:false}),3));T.water.renderOrder=2}
 if(any('v'))for(const s of[1,-1]){const go=s>0,t=canvasTex(128,128,x=>{x.fillStyle=go?'#4a3a10':'#3d1428';x.fillRect(0,0,128,128);x.fillStyle=go?'#ffc93c':'#ff3f8a';for(const y of[0,64]){const f=v=>go?v:64-v;x.beginPath();x.moveTo(22,y+f(46));x.lineTo(64,y+f(12));x.lineTo(106,y+f(46));x.lineTo(106,y+f(60));x.lineTo(64,y+f(28));x.lineTo(22,y+f(60));x.closePath();x.fill()}});
   add(ribbon(s*.15,Hy(.03),s*(ROAD-.6),Hy(.03),is('v'),null,8),over(new THREE.MeshBasicMaterial({map:t,color:night?0xffffff:0xe8e8e8,side:2}),2));T.belts.push([t,go?-1:1]);add(ribbon(s*(ROAD-.6),Hy(.04),s*ROAD,Hy(.28),i=>is('v')(i)&&0x8a9299,true),lam(0xffffff,{vertexColors:true,side:2}))}
 if(any('s')){const m=i=>T.M[i]>.05||T.M[X(i+1)]>.05,y=h=>k=>T.H[k]+(T.M[k]>.05?h:0),E1=s=>k=>T.C[k]+s*T.M[k]||T.F[k],col=i=>m(i)&&((i>>1)&1?LOOKS[T.def.look].kerb[0]:LOOKS[T.def.look].kerb[1]);
  for(const s of[-1,1])add(ribbon(E1(s),y(0),E1(s),y(.85),col,true),lam(0xffffff,{vertexColors:true,side:2}),true);add(ribbon(E1(-1),y(.85),E1(1),y(.85),i=>m(i)&&0x6f8f4a,true),lam(0xffffff,{vertexColors:true,side:2}),true);}
 if(any('t')){const l=[],b=[];for(const q of T.secs)if(q.c==='t')for(let i=0;i<=q.len;i+=5){const k=X(q.a+i),r=Math.atan2(T.D[k][0],T.D[k][1]);l.push({x:T.P[k].x,y:T.H[k]-.2,z:T.P[k].z,r,c:0xffffff});b.push({x:T.P[k].x,y:T.H[k]-.2,z:T.P[k].z,r,c:(i/5)&1?0xffc93c:0xffffff})}inst(new THREE.TorusGeometry(ROAD+1.2,.42,6,22,Math.PI).scale(1,.86,1),lam(LOOKS[T.def.look].wallTop||0xb4b7ba),l,true);inst(new THREE.TorusGeometry(ROAD+.72,.12,5,22,Math.PI).scale(1,.86,1),new THREE.MeshBasicMaterial({color:0xffffff}),b)}
 for(const q of T.box){const t=canvasTex(256,256,x=>{x.clearRect(0,0,256,256);x.strokeStyle='#ffc93ce0';x.lineWidth=7;x.strokeRect(5,5,246,246);x.lineWidth=5;for(let i=-256;i<256;i+=42){x.beginPath();x.moveTo(i,0);x.lineTo(i+256,256);x.moveTo(i+256,0);x.lineTo(i,256);x.stroke()}});T.paint(t,q.j,0,12.6,12.6)}
 // level crossings: posts with lamps on both sides, and planks between the rails
 for(const q of T.cross)for(const[e,s]of[[-5,1],[-5,-1],[5,1],[5,-1]]){const p=roadAt(q.k+e,0),D=T.D[X(q.k+e)],o=s*(ROAD+1.5),g=new THREE.Group(),lm=[0,1].map(()=>new THREE.MeshBasicMaterial({color:0x40101c}));g.add(mesh(new THREE.CylinderGeometry(.16,.2,4.6,6),lam(0xe8eaec),0,2.3,0),mesh(new THREE.BoxGeometry(2.3,.36,.14),lam(0xffffff),0,4.3,0),mesh(new THREE.SphereGeometry(.42,10,8),lm[0],-.75,3.4,0,false),mesh(new THREE.SphereGeometry(.42,10,8),lm[1],.75,3.4,0,false),mesh(new THREE.BoxGeometry(2.4,.9,.12),lam(0x1c1f22),0,3.4,-.2*Math.sign(-e)));g.position.set(p.x-D[1]*o,p.y,p.z+D[0]*o);g.rotation.y=p.a+(e<0?Math.PI:0);world.add(g);T.lights.push([q,lm])}
 // painted signs before each piece
 const plate=c=>canvasTex(128,128,x=>{x.save();x.translate(64,64);x.rotate(Math.PI/4);x.fillStyle=PIECE[c].tone==='bad'?'#ff3f8a':'#ffc93c';x.strokeStyle='#10303a';x.lineWidth=6;x.fillRect(-41,-41,82,82);x.strokeRect(-41,-41,82,82);x.restore();x.translate(35,35);x.scale(2.42,2.42);x.strokeStyle='#10303a';x.lineWidth=2.4;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(PIECE[c].d))}),done=[];
 for(const q of T.secs){if(q.c==='w')continue;const k=X(q.a-13);if(T.ty[k]==='g'||T.ty[k]==='d'||done.some(d=>Math.abs(d-k)<8)||T.gaps.some(J=>(J.g-k+n)%n<8||(k-J.g+n)%n<14))continue;done.push(k);T.paint(plate(q.c),k,0,6,6)}
 // what a co-driver would call out, in order round the lap
 T.notes=[...T.secs.filter(q=>q.len>5&&!(q.c==='w'&&T.sp[q.a]!=='w')).map(q=>({k:q.a,c:q.c})),...T.gaps.map(J=>({k:J.g,c:'j'})),...(T.haz||[]).map(h=>({k:h.k,c:'h',text:HAZ[T.def.look][1]}))];
 for(let i=0;i<n;i++){const v=Math.abs(T.K[i]);if(v<.058)continue;let l=0,s=T.K[i];while(l<60&&Math.abs(T.K[X(i+l)])>.045&&T.K[X(i+l)]*s>0)l++;if(l>6&&!T.notes.some(q=>Math.abs(q.k-i)<8))T.notes.push({k:i,c:s>0?'L':'R'});i+=l+4}
 T.notes.sort((a,b)=>a.k-b.k)}
function pieceDraw(){if(!T||!T.belts)return;const t=clock();for(const[m,s]of T.belts)m.offset.y=(s*t*SHAPE.belt/8)%1;
 if(T.water){const d=tideAt(t);T.water.position.y=lerp(-.12,.62,d);T.water.material.opacity=lerp(.3,.8,d);T.water.material.map.offset.x=t*.03}
 for(const[q,lm]of T.lights){const on=trainSoon(q.x,3.2),f=t*3%1<.5;lm[0].color.setHex(on&&f?0xff3f8a:0x40101c);lm[1].color.setHex(on&&!f?0xff3f8a:0x40101c)}
 if(mode==='race'||mode==='count')for(const q of T.cross)if(trainSoon(q.x,3.2)){if(!q.hn&&dist2({x:T.P[q.k].x,z:T.P[q.k].z},me)<8000){q.hn=1;setTimeout(()=>{q.hn=0},6000);sfx('horn',T.P[q.k])}const b=t*3%1<.5?.8:.4;for(const e of[-6,-5]){const a=roadAt(q.k+e,-ROAD+.3),c=roadAt(q.k+e,ROAD-.3),d=roadAt(q.k+e+.5,-ROAD+.3),f=roadAt(q.k+e+.5,ROAD-.3);quad(a,c,d,f,0xff3f8a,b,.12)}}}
// Trains do not stop
function pieceStep(dt){if(T.cross.length&&mode==='race'){const p=trainX(time);for(const c of cars){if(c.dead||c.blink>0||c.y>5)continue;for(const q of T.cross)if(Math.abs(c.z-T.def.rail)<2.7&&Math.abs(c.x-q.x)<16&&c.x<p+8.4&&c.x>p-82){boom(c,3);if(c.human){flash('Train!',1);hurtMe(16,'hazard');sfx('crunch');if(!calm)shake=1}respawn(c);const k=(q.k-13+T.n)%T.n,b=roadAt(k,0);if((c.k-q.k+T.n)%T.n<40)c.lap+=q.k<13&&c.k<40?-1:0;c.k=k;c.x=c.px=b.x;c.z=c.pz=b.z;c.y=c.py=b.y+1;c.a=c.pa=b.a;c.vx=c.vz=0;locate(c);break}}}
 if(T.water&&tideAt(time)>.25)for(const c of cars)if(!c.dead&&!c.air&&T.sp[c.k].includes('f')&&c.vf>12&&Math.random()<.5)puffAt(c,1,0xdff6ff)}

// The narrow side of a fork gets boost pads
function drawForkPads(){for(const q of T.secs)if(q.c==='s'){const m=(q.a+(q.len>>1))%T.n,mid=(T.C[m]+1.5*q.side+T.W[m]*q.side)/2;for(let i=11;i<q.len-12;i+=14)T.strips.push({k:(q.a+i)%T.n,off:mid})}}

// ── Symbols for a track, in menus
const tagCache={};
function trackTags(t){const id=typeof t==='object'?'g'+t.gen:t;if(tagCache[id])return tagCache[id];const k=makeTrack(typeof t==='object'?genTrack(t.gen,t.look):trackById(t)),l=[];if(k.gaps.length)l.push('j');for(const c of'sxrkvfitnw')if(k.secs.some(q=>q.c===c))l.push(c);for(const c of'db')if(k.ty.includes(c))l.push(c);return tagCache[id]=l}
const tagRow=(t,words)=>`<span class="pcs">${trackTags(t).slice(0,words?9:6).map(c=>`<span title="${PIECE[c].name}">${pieceIcon(c)}${words?PIECE[c].name:''}</span>`).join('')}</span>`;
