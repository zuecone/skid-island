'use strict';
// ───────────── Tracks ─────────────
// Each point is [x, z, height, kind]. Kind applies from that point to the next:
// nothing = tarmac on the ground, 'b' = bridge, 'd' = dirt lined with tyres, 'g' = a gap to jump.
const spiral=()=>{const o=[];for(let a=170;a<=800;a+=30){const f=(a-170)/630,r=76-49*f,t=a*Math.PI/180;o.push([r*Math.cos(t),r*Math.sin(t),3+27*f])}
 const L=(l,y,k)=>[4.7-.985*l,26.6+.174*l,y,k];return o.concat([L(14,30,'g'),L(35,24.6,'b'),L(60,24,'b'),L(95,22,'b')])};
const TRACKS=[
 {id:'palm',name:'Palm Cove',look:'palm',seed:77,p:[[-10,84,2.6],[-52,82,2.6],[-98,64,2.8],[-102,22,3,'b'],[-68,6,3,'b'],[-40,32,3.4],[0,40,4],[32,26,5],[24,-6,6],[-20,-14,7],[-70,-22,9],[-106,-50,11],[-82,-88,12.5],[-42,-84,13],[-12,-81,13,'g'],[10,-80,8.6],[38,-79,8],[72,-76,7],[108,-56,5.5,'b'],[112,-18,4,'b'],[80,2,2.6,'d'],[66,28,2.4,'d'],[88,46,2.4,'d'],[108,50,2.5],[119,56,2.5],[123,67,2.6],[118,79,2.6],[106,84.5,2.6],[78,85.5,2.6],[40,85,2.6]]},
 {id:'birch',name:'Birchwood',look:'birch',seed:103,rail:-49,p:[[-10,92,3],[-52,90,3],[-104,70,3.5],[-112,28,4,'d'],[-78,0,4.5,'d'],[-34,-4,4,'d'],[0,0,3.4],[44,8,4],[76,14,5.6],[91,-6,6.8],[92,-24,7.4],[92,-40,7.6,'g'],[92,-58,4.6],[92,-88,5],[80,-122,6],[40,-130,8],[8,-104,10],[4,-62,11.5,'b'],[4,0,11.5,'b'],[8,34,9.5,'b'],[34,56,7],[74,50,5],[112,52,4],[124,76,3],[96,93,3],[60,93,3],[30,93,3]]},
 {id:'cork',name:'Corkscrew',look:'canyon',seed:90,p:[[-14,91,2.4],[-44,88,2.5],[-72,62,2.8],...spiral(),[-122,56,18,'b'],[-128,92,14,'b'],[-100,122,10],[-50,126,7.5,'d'],[10,124,5.5,'d'],[60,126,4],[98,126,3.2],[111,121,2.9],[117,108.5,2.6],[111,96,2.4],[98,91,2.4],[62,91,2.4],[26,91,2.4]]},
 {id:'neon',name:'Neon Heights',look:'neon',seed:311,p:[[0,90,2],[-56,90,2],[-90,82,2],[-104,56,2.4],[-104,14,4],[-92,-12,6.5],[-64,-20,8.6,'b'],[-24,-20,9.6,'b'],[24,-20,10,'b'],[58,-24,10,'b'],[74,-48,9],[60,-76,7.6],[22,-84,6.4],[-10,-76,4.6],[-24,-52,3.2],[-24,-18,2.6],[-22,16,3],[-6,40,3.6],[22,46,4.4],[40,47,5,'g'],[56,48,2.2],[84,50,2],[106,58,2],[113,73,2],[104,86,2],[80,90,2],[40,90,2]]},
 {id:'pumpkin',name:'Pumpkin Hollow',look:'haunt',seed:666,p:[[10,88,3],[-40,90,3],[-84,80,3.4],[-98,52,4],[-78,30,5,'d'],[-44,34,5.5,'d'],[-14,44,5.5,'d'],[12,30,5.5,'d'],[6,2,6],[-22,-10,7],[-66,-8,8],[-98,-26,9],[-94,-62,10],[-60,-76,10.6],[-30,-77,11],[-8,-77,11.2,'g'],[11,-77,7.2],[44,-76,7],[82,-70,6],[102,-44,5,'b'],[86,-16,4.5,'b'],[58,2,4],[54,28,3.6],[78,44,3.2],[104,52,3],[114,68,3],[104,84,3],[80,88,3],[46,88,3]]},
 {id:'toy',name:'Toy Table',look:'toy',seed:42,p:[[0,86,3],[-50,86,3],[-92,74,3.2],[-102,44,3.6],[-74,26,4],[-40,30,5],[-18,6,6],[-36,-20,7],[-76,-24,8],[-104,-48,9],[-88,-78,10],[-50,-85,11],[-20,-84,11.4,'g'],[-1,-83,7.4],[34,-80,7],[62,-62,7],[62,-32,8,'b'],[34,-12,8,'b'],[24,14,7],[46,34,5.5],[80,30,4.5],[108,42,3.6],[112,66,3],[96,84,3],[60,87,3],[30,87,3]]},
 {id:'cinder',name:'Cinder Peak',look:'lava',seed:911,p:[[10,92,3],[-40,92,3],[-86,80,4],[-108,44,6],[-108,0,8.5],[-94,-44,11],[-60,-78,14],[-12,-90,17],[36,-80,20],[64,-50,22],[68,-14,23.6],[46,10,25],[16,14,25.6],[-6,14,26,'g'],[-25,14,20.4,'b'],[-60,14,19.4,'b'],[-100,16,18,'b'],[-136,28,16,'b'],[-148,62,13,'b'],[-136,102,9],[-102,124,7],[-56,128,6,'d'],[0,126,5,'d'],[60,126,4],[98,126,3.6],[112,118,3.3],[116,107,3.1],[108,95,3],[90,92,3],[50,92,3]]},
 {id:'moon',name:'Crater Base',look:'moon',seed:1969,p:[[0,92,4],[-50,92,4],[-96,78,5],[-110,38,6],[-84,6,8],[-50,-4,9],[-26,-30,10],[-42,-62,11],[-82,-74,12],[-106,-98,13],[-82,-124,14],[-40,-124,14.6],[-16,-122,15.2,'g'],[20,-119,9.6],[66,-114,9.4],[102,-92,9],[108,-54,8],[78,-30,7,'b'],[42,-16,7,'b'],[30,12,6.5],[52,36,6],[92,40,5],[116,58,4.4],[106,84,4],[72,92,4],[36,92,4]]},
 {id:'hop',name:'Island Hop',look:'palm',seed:58,p:[[10,90,2.6],[-45,90,2.6],[-90,80,2.8],[-108,52,3.6],[-109,32,5],[-109,14,6.4,'g'],[-109,-6,2.6],[-108,-36,2.6],[-94,-70,3.5],[-62,-85,5],[-34,-86,6],[-12,-86,6.8,'g'],[9,-86,2.7],[38,-85,2.8],[72,-70,3.5],[78,-40,4.6],[50,-20,5.2],[12,-16,5.6],[-24,-4,5.8],[-34,24,5.4],[-4,43,5],[34,40,5.4],[56,38,6],[74,38,6.8,'g'],[95,38,2.7],[118,42,2.6],[134,62,2.6],[122,84,2.6],[90,91,2.6],[50,91,2.6]]},
 {id:'knot',name:'Spaghetti Junction',look:'neon',seed:404,p:[[20,96,2],[-40,96,2],[-88,82,2],[-104,48,2.6],[-84,16,4.5],[-42,8,7.4,'b'],[0,8,8.2,'b'],[44,8,9.6,'b'],[84,0,12,'b'],[104,-32,14.5,'b'],[86,-68,16,'b'],[46,-80,17,'b'],[14,-68,18,'b'],[2,-40,18.6,'b'],[0,-22,19,'b'],[0,-5,19.8,'g'],[0,21,14.8,'b'],[2,42,11.6,'b'],[18,62,8,'b'],[52,66,5],[80,46,3.6],[112,44,3],[130,66,2.4],[114,92,2],[84,97,2],[50,96,2]]},
 {id:'goat',name:'Goat Steps',look:'birch',seed:222,p:[[0,100,3],[-60,100,3],[-108,90,3.6],[-130,52,7],[-132,0,12],[-126,-50,17],[-102,-88,21],[-60,-100,22.6],[-10,-100,23.4],[40,-100,23.4],[70,-100,23.1],[89,-95,22.8],[97,-81,22.4],[89,-67,22],[70,-62,21.7],[42,-62,21.4],[8,-62,21],[-10,-62,21.2,'g'],[-31,-62,16.4],[-62,-62,15.6],[-82,-56,15.1],[-89,-43,14.8],[-82,-30,14.4],[-62,-24,14],[-36,-23,13.6],[4,-24,13.2],[26,-24,13.4,'g'],[47,-24,8.8],[72,-24,8.4],[90,-18,8],[97,-5,7.6],[90,9,7.2],[72,15,6.9],[40,15,6.6],[0,15,6.2],[-40,16,5.6,'d'],[-70,22,5,'d'],[-83,42,4.6,'d'],[-66,60,4.2],[-20,60,3.8],[30,60,3.6],[84,60,3.4],[112,72,3.2],[108,94,3],[70,100,3],[30,100,3]]},
 {id:'marble',name:'Marble Run',look:'toy',seed:88,p:[[0,90,4],[-50,90,4],[-96,76,8],[-110,40,14],[-86,8,19],[-44,-2,21,'b'],[0,-2,19,'b'],[44,-6,15.5,'b'],[84,-22,11.5],[102,-56,9],[76,-88,12],[38,-94,16],[16,-94,17.4],[-4,-94,18,'g'],[-25,-94,13.4],[-60,-90,10],[-92,-70,7],[-84,-42,5.6],[-48,-38,4.8],[-22,-28,4.2],[-12,-4,4],[-6,22,5],[12,44,8],[40,50,11.5],[60,50,13.4],[76,50,14,'g'],[97,50,9.6],[120,55,7.6],[131,74,5.6],[112,91,4.6],[80,92,4],[40,90,4]]}];
// A kept uncharted track has an id made of its number and theme, such as g123-palm
const keptDefs={},trackById=id=>TRACKS.find(t=>t.id===id)||(/^g\d+-/.test(id)?keptDefs[id]=keptDefs[id]||{...genTrack(+id.slice(1).split('-')[0],id.split('-')[1]),id}:undefined);
const trackKey=t=>typeof t==='object'?'g'+t.gen+'-'+t.look:t;

// Endless tracks: a loop from a number. The same number always gives the same track.
function genTrack(sd,look){
 let q=sd>>>0||1;const rr=()=>{q=q+0x6D2B79F5>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const fits=(def,min)=>{const t=makeTrack(def),N=t.n;if(N<325||N>660||Math.max(...t.K.map(Math.abs))>1/min||Math.min(...t.H)<1.9)return false;
  for(let i=0;i<N;i+=2)for(let j=i+20;j<i+N-20;j+=2){const b=t.P[j%N],d=(t.P[i].x-b.x)**2+(t.P[i].z-b.z)**2;if(d<400&&Math.abs(t.H[i]-t.H[j%N])<5.6||d<100&&Math.abs(t.H[i]-t.H[j%N])<5.6)return false}return true};
 // three times out of four: turn, flip and reshape one of the handmade layouts
 if(rr()<.76){const base=TRACKS[rr()*TRACKS.length|0].p,n=base.length,gs=base.map((q,i)=>q[3]==='g'?i:-9).filter(i=>i>=0),turn=rr()*4|0,flip=rr()<.5,up=(.75+rr()*.5-1)*(gs.length>1?0:1)+1;
  for(let tries=0;tries<60;tries++){const amp=13*(1-tries/70),p=base.map((q,i)=>{let[x,z,y,k]=q;const calm=i<2||i>n-4||gs.some(g=>Math.abs(i-g)<3||i===g+3);if(!calm){x+=(rr()-.5)*2*amp;z+=(rr()-.5)*2*amp}if(flip)x=-x;for(let r=0;r<turn;r++)[x,z]=[-z,x];return[x,z,2.4+(y-2.4)*(base.some(b=>b[3]==='b')?1:up),k]});
   const def={id:'gen',gen:sd,look,seed:sd%99991+1,p,name:genName(sd),tries};if(fits(def,9.6))return def}}
 const lerpA=(a,b,f)=>(a+(b-a)*f)*Math.PI/180;
 for(let tries=0;tries<700;tries++){
  // a start straight along the south, sometimes a jump straight along the north, and wild sides
  const z0=84+rr()*18,z1=-(72+rr()*34),jump=rr()<.72,hill=2+rr()*13,h1=rr()*6,flip=rr()<.5,p=[[-24,z0],[-48,z0-1]];
  const side=(a,b)=>{const n=3+(rr()*2.4|0),odd=rr()<.62;for(let i=0;i<n;i++){const A=lerpA(a,b,(i+.5+(rr()-.5)*.4)/n),r=((i&1)===(odd?1:0)?44+rr()*40:104+rr()*28);p.push([Math.cos(A)*r*1.08,Math.sin(A)*r])}};
  side(126,240);const jx=-14+rr()*20;if(jump)p.push([jx-44,z1+2],[jx-20,z1],[jx,z1,0,'g'],[jx+19,z1],[jx+62,z1+2]);else p.push([-20,z1+rr()*50],[30,z1+rr()*30]);side(300,412);p.push([56,z0],[14,z0]);
  const n=p.length,ji=p.findIndex(q=>q[3]);p.forEach((q,i)=>{const f=i/n;q[2]=3+hill*Math.sin(f*Math.PI)**2*(.75+.25*Math.sin(f*9+h1))});
  if(ji>=0){const y=p[ji][2]+1.5;p[ji-2][2]=y-1;p[ji-1][2]=y-.3;p[ji][2]=y;p[ji+1][2]=y-4;p[ji+2][2]=y-4.4}
  if(rr()<.75){const a=ji>=0&&rr()<.6?ji+3:3;for(let i=a;i<a+2&&i<n-3;i++)if(!p[i][3])p[i][3]='d'}
  if(rr()<.4)for(let i=n-6;i<n-4;i++)if(!p[i][3]&&p[i][2]>4)p[i][3]='b';
  if(flip)for(const q of p)q[0]=-q[0];
  const def={id:'gen',gen:sd,look,seed:sd%99991+1,p,name:genName(sd)};if(!fits(def,10))continue;
  def.tries=tries;return def}
 return trackById('palm')}
const genName=s=>{const A=['Lost','Crooked','Salty','Rusty','Whispering','Thunder','Lucky','Broken','Velvet','Dizzy','Hungry','Golden'],B=['Loop','Bend','Shore','Pass','Hollow','Circuit','Reach','Bay','Mile','Ridge','Tangle','Run'];return A[s%12]+' '+B[(s/12|0)%12]};

// ───────────── Themes ─────────────
const boxG=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x||0,y||0,z||0);return g},cylG=(a,b,h,n,x,y,z)=>{const g=new THREE.CylinderGeometry(a,b,h,n);g.translate(x||0,y||0,z||0);return g};
const list=(o,tries,max,min,far,gap,f)=>{const l=[];o.spot(tries,max,min,far,(x,y,z,i)=>{const t=f(x,y,z,i);if(t)l.push(t)},gap);return l};
const LOOKS={
 palm:{name:'Lost islands',wx:null,skies:[0,1,2,3],kerb:[0xd8262c,0xf4f2ec],rock:0x8f8878,homes:5,foes:['Gulls',0xffffff]},
 canyon:{name:'Red canyon',skies:[0,1,2,3],kerb:[0xd8262c,0xf4f2ec],rock:0xd8743a,homes:5,foes:['Buzzards',0xffb04a]},
 birch:{name:'Deep woods',skies:[0,1,2,3],kerb:[0xd8262c,0xf4f2ec],rock:0x837c74,homes:9,foes:['Hornets',0xffd23c]},
 neon:{name:'Neon city',skies:[0,1],neon:1,bare:1,kerb:[0xff2f9a,0x25e0ff],rock:0x3a3c58,wall:0x3b3f5e,wallTop:0x565b84,sand:0x32354e,foam:0x25507a,dry:0x343752,road:'#171923',greens:[0x7a4bd0,0xd04b9a,0x3f7ad0],words:['NO SLEEP','TURNIP 4 MAYOR','DRIFT','WHEEE','OLD SALT'],foes:['Drones',0x53f0ff],
  base:{sky:0x1a1540,sea:0x123a60,grass:0x3c3f62,sun:.4,amb:.78,sunC:0xc0a0ff,dark:1},
  hill:(x,z,no)=>3+no*.5,
  props(o){const sizes=[[7,9],[8,15],[9,24]],T0=T;
   sizes.forEach(([w,h],si)=>{const l=list(o,6000,[44,34,22][si],12+w*.6,60,w*.62,(x,y,z)=>{for(const p of T0.P)if(Math.abs(p.x-x)<w+4&&p.z<z&&z-p.z<h*.82+10)return null;return{x,y:y+h/2-1,z,c:[0x4a4f78,0x5a4a80,0x3f5a80,0x6a4a6a][o.rnd()*4|0]}});
    const tx=canvasTex(64,128,c=>{c.fillStyle='#000';c.fillRect(0,0,64,128);for(let i=0;i<6;i++)for(let j=0;j<12;j++)if(o.rnd()<.5){c.fillStyle=['#ffd98a','#7fe8ff','#ff8ad0','#ffe9c0'][o.rnd()*4|0];c.fillRect(4+i*10,4+j*10,6,6)}});
    o.inst(boxG(w,h,w),lam(0xffffff,{emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.95}),l,true);
    o.inst(boxG(w*.9,.5,w*.9),new THREE.MeshBasicMaterial({color:0xffffff}),l.map(t=>({x:t.x,y:t.y+h/2+.2,z:t.z,c:[0xff2f9a,0x25e0ff,0xb06cf0,0xffc93c][o.rnd()*4|0]})))});
   const s=list(o,3000,60,10.5,20,2,(x,y,z)=>({x,y:y+3,z,r:o.rnd()*3,c:[0xff2f9a,0x25e0ff,0xffc93c,0x7dff6a][o.rnd()*4|0]}));o.inst(boxG(2.6,1.5,.25,0,2.6,0),new THREE.MeshBasicMaterial({color:0xffffff}),s);o.inst(cylG(.12,.12,6,6),lam(0x555a78),s.map(t=>({...t,c:0xffffff})),true)},
  mix:['bush','leaf','bush']},
 haunt:{name:'Haunted harvest',skies:[0,1],kerb:[0xf08a1c,0x3a2850],rock:0x5a5064,wall:0x5d5668,wallTop:0x7a7288,foam:0x6f8a80,sand:0x6a5c48,dry:0x6b5a2a,road:'#262129',greens:[0x7a5a2a,0x8a3f22,0x5a5a2a],words:['BOO','TURN BACK','GO TURNIP','WHO?','OOOH'],foes:['Bats',0xb06cf0],
  base:{sky:0x4a3468,sea:0x3a6060,grass:0x7a7440,sun:.55,amb:.74,sunC:0xffb070,dark:1,fog:120},
  hill:(x,z,no)=>4.4+no*3,homes:6,
  props(o){const g=new THREE.SphereGeometry(1,14,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.09*Math.abs(Math.sin(a*4));p.setXYZ(i,p.getX(i)*f,p.getY(i)*.74+.6,p.getZ(i)*f)}g.computeVertexNormals();
   const l=list(o,8000,touch?120:210,9.8,32,1.2,(x,y,z)=>({x,y,z,s:.6+o.rnd()*1.1,r:o.rnd()*6,c:[0xf08a1c,0xe8751a,0xf7a83a][o.rnd()*3|0]}));o.inst(g,lam(0xffffff,{emissive:0x7a2c00,emissiveIntensity:.7}),l,true);o.inst(cylG(.1,.16,.5,5,0,1.5,0),lam(0x5a7a3a),l.map(t=>({...t,c:0xffffff})));
   const gr=list(o,4000,70,10.5,26,1.6,(x,y,z)=>({x,y,z,r:(o.rnd()-.5)*.8,c:[0x8f8a9a,0x77728a][o.rnd()*2|0]}));const top=new THREE.CylinderGeometry(.6,.6,.34,14);top.rotateX(Math.PI/2);top.translate(0,1.5,0);o.inst(merge([boxG(1.2,1.6,.34,0,.7,0),top]),lam(0xffffff),gr,true);
   deadTrees(o,60,0x4a3c44)},
  mix:['bush','pine','rock','bush']},
 toy:{name:'Toy room',skies:[0,3],bare:1,solidSea:1,kerb:[0x2f9bff,0xffc93c],rock:0xb07a42,wall:0xe8574a,wallTop:0xff8a7a,sand:0xd9a566,foam:0xb98448,dry:0xc58f50,road:'#3a4150',greens:[0x4faa3c],words:['1 2 3','VROOM','TIDY UP!'],foes:['Paper planes',0xffffff],
  base:{},wx:{0:{sky:0xf6dfb4,sea:0x4a76b8,grass:0xd9a566,sun:.55,amb:.56,sunC:0xfff0d0},3:{sky:0x1a1c38,sea:0x24406e,grass:0x9a744a,sun:.34,amb:.5}},
  hill:(x,z,no)=>3+no*.35,
  props(o){const C=[0xf2543d,0xffc93c,0x2f9bff,0x3ecf8e,0xb06cf0,0xff8fc0],pk=()=>C[o.rnd()*6|0];
   const b=list(o,6000,90,12,44,2.6,(x,y,z)=>({x,y:y+1.5,z,s:.8+o.rnd()*.7,r:o.rnd()*3,c:pk()}));o.inst(boxG(3,3,3),lam(0xffffff),b,true);const up=b.filter(()=>o.rnd()<.45).map(t=>({...t,y:t.y+3*t.s,r:t.r+.5,s:t.s*.8,c:pk()}));o.inst(boxG(3,3,3),lam(0xffffff),up,true);
   const st=[];for(const x of[-1.5,-.5,.5,1.5])for(const z of[-.5,.5])st.push(cylG(.3,.3,.4,10,x,1.8,z));o.inst(merge([boxG(4,1.6,2,0,.8,0),...st]),lam(0xffffff),list(o,5000,80,11,40,2.4,(x,y,z)=>({x,y,z,r:o.rnd()*6,s:.9+o.rnd()*.8,c:pk()})),true);
   const pe=new THREE.CylinderGeometry(.6,.6,15,6);pe.rotateZ(Math.PI/2);const tip=new THREE.ConeGeometry(.6,2,6);tip.rotateZ(-Math.PI/2);tip.translate(8.5,0,0);const pl=list(o,3000,16,17,44,8,(x,y,z)=>({x,y:y+.6,z,r:o.rnd()*6,c:pk()}));o.inst(pe,lam(0xffffff),pl,true);o.inst(tip,lam(0xf0d2a0),pl.map(t=>({...t,c:0xffffff})),true);
   o.inst(new THREE.SphereGeometry(1.9,18,12),new THREE.MeshPhongMaterial({color:0xffffff,shininess:80}),list(o,3000,26,13,44,2.6,(x,y,z)=>({x,y:y+1.8,z,s:.6+o.rnd()*.9,c:pk()})),true)},
  mix:[]},
 lava:{name:'Cinder isles',skies:[0,3],bare:1,glow:1,kerb:[0xff7a1c,0x2a2226],rock:0x4a3c40,wall:0x55474a,wallTop:0x76656a,sand:0x5a3a30,foam:0xffd04a,dry:0x5a4038,road:'#1d1a1e',greens:[0x6a3a2a],words:['HOT HOT HOT','GO TURNIP','OW','FLOOR = LAVA'],foes:['Embers',0xff7a1c],
  base:{sky:0x5a2416,sea:0xff6a1c,grass:0x6a5250,sun:.62,amb:.74,sunC:0xffb080,dark:1,fog:170},
  hill:(x,z,no)=>Math.max(5+no*3,4+20*clamp(1-Math.hypot(x+10,z+34)/74,0,1)),
  props(o){const g=new THREE.ConeGeometry(1.1,4.6,5);g.translate(0,1.8,0);o.inst(flat(g),std(0x2c262c,.25,.4),list(o,7000,150,10.5,44,1.8,(x,y,z)=>({x,y,z,s:.6+o.rnd()*1.2,r:o.rnd()*6,rx:(o.rnd()-.5)*.7,c:0xffffff})),true);
   const v=list(o,3000,34,12,40,2.6,(x,y,z)=>({x,y:y-.2,z,s:.8+o.rnd()*.8,c:0xffffff}));o.inst(cylG(.9,2.1,1.8,8,0,.7,0),lam(0x3a2c2c),v,true);o.inst(cylG(.8,.8,.12,10,0,1.62,0),new THREE.MeshBasicMaterial({color:0xffa02c}),v);deadTrees(o,46,0x231c1e)},
  mix:['rock']},
 moon:{name:'Moon colony',skies:[0],bare:1,solidSea:1,gravity:.5,kerb:[0xffc93c,0x2c3040],rock:0x74767f,wall:0xa9adb8,wallTop:0xd5d8e0,sand:0x7f818a,foam:0x565862,dry:0x85878f,road:'#33363f',greens:[0x7a7c86],words:['MOO','ONE SMALL SKID','WHEEE','NO AIR'],foes:['Probes',0x9ad0ff],
  base:{sky:0x05060f,sea:0x0a0c16,grass:0xa3a5ae,sun:.8,amb:.36,sunC:0xffffff},
  hill(x,z,no){let y=5+no*2;for(const[a,b,r]of[[40,60,20],[-60,-36,16],[30,-60,24],[-140,60,22],[150,-20,26],[-20,140,24]]){const d=Math.hypot(x-a,z-b)/r;if(d<1.4)y+=d<1?-3.4*(1-d*d)+1.6*d*d:1.6*(1.4-d)/.4}return y},
  props(o){const d=new THREE.SphereGeometry(4,18,8,0,Math.PI*2,0,Math.PI/2);const l=list(o,3000,12,19,46,6,(x,y,z)=>({x,y:y-.3,z,s:.8+o.rnd()*.6,c:0xffffff}));o.inst(d,std(0xcfe6ff,.12,.3,{transparent:true,opacity:.75}),l,true);o.inst(cylG(4.3,4.5,1,20,0,.3,0),lam(0xf0f2f6),l,true);o.inst(new THREE.SphereGeometry(1.2,10,8),new THREE.MeshBasicMaterial({color:0xffd873}),l.map(t=>({...t,y:t.y+1.2})));
   const c=new THREE.OctahedronGeometry(.8,0);c.scale(1,2.3,1);c.translate(0,1.4,0);o.inst(c,lam(0xffffff,{emissive:0x2a5a8a}),list(o,5000,80,10.5,36,1.4,(x,y,z)=>({x,y,z,s:.5+o.rnd()*1.2,r:o.rnd()*3,rx:(o.rnd()-.5)*.8,c:[0x7ad8ff,0xb08cff,0x8affd0][o.rnd()*3|0]})),true)},
  mix:['rock','rock']}};
LOOKS.birch.homes=9;
function deadTrees(o,n,col){const br=[bend(.12,.42,6,1)];for(const[y,a,l]of[[2.6,.4,2.4],[3.6,2.5,2.2],[4.4,4.3,1.8],[5,1.4,1.4]]){const g=new THREE.CylinderGeometry(.04,.14,l,5);g.translate(0,l/2,0);g.rotateZ(-.95);g.rotateY(a);g.translate((y/6)**2,y,0);br.push(g)}
 o.inst(merge(br),lam(col),list(o,5000,n,11.5,44,2,(x,y,z)=>({x,y:y-.1,z,s:.8+o.rnd()*.7,r:o.rnd()*6})),true)}
