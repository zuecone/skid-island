'use strict';
// ───────────── Skid marks, smoke, weather ─────────────
const SN=touch?6000:12000,sg=new THREE.BufferGeometry(),sp3=new Float32Array(SN*18);let si=0;sg.setAttribute('position',new THREE.BufferAttribute(sp3,3).setUsage(THREE.DynamicDrawUsage));
const skid=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0x12161a,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:2}));skid.frustumCulled=false;scene.add(skid);
function skidReset(){sp3.fill(0);sg.attributes.position.needsUpdate=true;skid.material.opacity=W.id===2?.2:W.dark?.6:.42}
function marks(c){const on=!c.air&&(c.slip>4.2||c.brk&&c.vf>14);const s=Math.sin(c.a),k=Math.cos(c.a),now=[];
 for(const q of[-1,1]){const x=c.x-s*1.35-k*q,z=c.z-k*1.35+s*q;now.push([x-k*.17,z+s*.17,x+k*.17,z-s*.17])}
 if(on&&c.mk){const y0=c.my+.1,y1=c.y+.1;for(let i=0;i<2;i++){const a=c.mk[i],b=now[i];sp3.set([a[0],y0,a[1],a[2],y0,a[3],b[0],y1,b[1],a[2],y0,a[3],b[2],y1,b[3],b[0],y1,b[1]],si*18);si=(si+1)%SN}sg.attributes.position.needsUpdate=true}
 c.mk=on?now:null;c.my=c.y}
const PN=touch?150:260,puffs=[],pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),lam(0xffffff,{transparent:true,opacity:.55,depthWrite:false}),PN);pm.frustumCulled=false;scene.add(pm);
let pi=0;for(let i=0;i<PN;i++){puffs.push({t:0});pm.setColorAt(i,new THREE.Color(1,1,1))}
const pc=new THREE.Color(),po=new THREE.Object3D();
function puff(x,y,z,vx,vz,s,col){const p=puffs[pi];Object.assign(p,{x,y,z,vx,vz,s,t:1,r:Math.random()*6});pm.setColorAt(pi,pc.set(col));pm.instanceColor.needsUpdate=true;pi=(pi+1)%PN}
function puffAt(c,n,col){if(sim)return;for(let i=0;i<n;i++)puff(c.x+Math.random()*3-1.5,c.y+.4,c.z+Math.random()*3-1.5,Math.random()*8-4,Math.random()*8-4,1.1,col||0xeeeeee)}
function smoke(c){const grass=rough(c);if(c.air)return;if(c.slip>5.5||(grass&&c.vf>9)||(c.boost>0)){if(Math.random()<.55){const q=Math.random()<.5?-1:1,s=Math.sin(c.a),k=Math.cos(c.a);
 puff(c.x-s*1.6-k*q,c.y+.3,c.z-k*1.6+s*q,c.vx*.15+Math.random()*2-1,c.vz*.15+Math.random()*2-1,c.boost>0?.6:.85,c.boost>0?0xff9a3c:grass?(W.id===2?0xffffff:0xb79a68):c.charge>.45&&c.human?0xffe08a:W.id===1?0xbfd4dc:0xf2f2f2)}}}
function puffStep(dt){for(let i=0;i<PN;i++){const p=puffs[i];if(p.t>0){p.t-=dt*1.25;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=dt*1.6;po.position.set(p.x,p.y,p.z);po.rotation.set(p.r,p.r+p.t,0);po.scale.setScalar(Math.max(.001,p.s*Math.sin(Math.max(0,p.t)*Math.PI)**.6*(1.7-p.t*.8)))}else{po.scale.setScalar(.0001);po.position.set(0,-50,0)}po.updateMatrix();pm.setMatrixAt(i,po.matrix)}pm.instanceMatrix.needsUpdate=true}
const DN=700,dp=new Float32Array(DN*6),dg=new THREE.BufferGeometry(),drops=[];dg.setAttribute('position',new THREE.BufferAttribute(dp,3));for(let i=0;i<DN;i++)drops.push([Math.random()*110-55,Math.random()*40,Math.random()*110-55]);
const rain=new THREE.LineSegments(dg,new THREE.LineBasicMaterial({color:0xd4ecf5,transparent:true,opacity:.5}));const fg=new THREE.BufferGeometry(),fp=new Float32Array(DN*3);fg.setAttribute('position',new THREE.BufferAttribute(fp,3));
const flakes=new THREE.Points(fg,new THREE.PointsMaterial({color:0xffffff,size:.55}));rain.frustumCulled=flakes.frustumCulled=false;scene.add(rain,flakes);
function weather(dt,cx,cy,cz){const r=W.id===1,s=W.id===2;rain.visible=r;flakes.visible=s;if(!r&&!s)return;const m=(v,c)=>((v-c+55)%110+110)%110-55+c;
 drops.forEach((d,i)=>{d[1]-=dt*(r?62:9);if(s)d[0]+=Math.sin(d[1]+i)*dt*2;if(d[1]<0)d[1]+=40;const x=m(d[0],cx),z=m(d[2],cz),y=cy+d[1];if(r)dp.set([x,y,z,x+.25,y+1.7,z],i*6);else fp.set([x,y,z],i*3)});(r?dg:fg).attributes.position.needsUpdate=true}

// ───────────── Patches on the road ─────────────
// Oil, warning circles and mine glows follow the slope and bends of the road, and stop at its edges.
const RIM=26,patchMax=9000,patchG=new THREE.BufferGeometry(),patchP=new Float32Array(patchMax*3),patchC=new Float32Array(patchMax*4);
patchG.setAttribute('position',new THREE.BufferAttribute(patchP,3).setUsage(THREE.DynamicDrawUsage));patchG.setAttribute('color',new THREE.BufferAttribute(patchC,4).setUsage(THREE.DynamicDrawUsage));
const patchM=new THREE.Mesh(patchG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));patchM.frustumCulled=false;patchM.renderOrder=1;scene.add(patchM);
let patchN=0;const patchCol=new THREE.Color();
// The outline of a round patch, worked out once: a point in the middle and points around it, all on the road
function patchShape(z,r,wobble){if(z.rim&&z.rimT===T)return z.rim;let k=0,b=1e9;for(let i=0;i<T.n;i++){const d=(T.P[i].x-z.x)**2+(T.P[i].z-z.z)**2+(T.H[i]-z.y)**2*4;if(d<b){b=d;k=i}}
 const D=T.D[k],dx=z.x-T.P[k].x,dz=z.z-T.P[k].z,s0=k+(dx*D[0]+dz*D[1])/2,d0=-dx*D[1]+dz*D[0],edge=T.W[k]-.15,at=(u,v)=>{let s=s0+u/2;const q=(Math.floor(s)%T.n+T.n)%T.n,eg=Math.min(T.W[q],T.W[(q+1)%T.n])-.15,p0=roadAt(s,clamp(d0+v,-eg,eg));return T.ty[p0.k]==='g'||T.ty[(p0.k+1)%T.n]==='g'?roadAt(s0,clamp(d0,-edge,edge)):p0};
 const c=at(0,0),l=[c.x,c.y,c.z],ph=z.x*3.1+z.z*1.7;for(let i=0;i<RIM;i++){const a=i/RIM*Math.PI*2,q=r*(wobble?1+.13*Math.sin(a*3+ph)+.09*Math.sin(a*5-ph*2):1),p=at(Math.cos(a)*q,Math.sin(a)*q);l.push(p.x,p.y,p.z)}z.rimT=T;return z.rim=l}
function patchV(l,i,f,up,A){const j=patchN*3,c=patchN*4;for(let q=0;q<3;q++)patchP[j+q]=l[q]+(l[i*3+q]-l[q])*f;patchP[j+1]+=up;patchC[c]=patchCol.r;patchC[c+1]=patchCol.g;patchC[c+2]=patchCol.b;patchC[c+3]=A;patchN++}
// from and to are parts of the full size: 0 to 1 fills it, .86 to 1 draws a ring
function patch(l,from,to,col,A,up){if(patchN+RIM*6>patchMax||to<=0)return;patchCol.set(col);for(let i=0;i<RIM;i++){const a=i+1,b=(i+1)%RIM+1;patchV(l,a,from,up,A);patchV(l,a,to,up,A);patchV(l,b,to,up,A);if(from>0){patchV(l,a,from,up,A);patchV(l,b,to,up,A);patchV(l,b,from,up,A)}}}
// One four-sided piece of road colour, from four points
function quad(a,b,c,d,col,A,up){if(patchN+6>patchMax||A<=0)return;patchCol.set(col);for(const p of[a,b,c,b,d,c]){const j=patchN*3,k=patchN*4;patchP[j]=p.x;patchP[j+1]=p.y+up;patchP[j+2]=p.z;patchC[k]=patchCol.r;patchC[k+1]=patchCol.g;patchC[k+2]=patchCol.b;patchC[k+3]=A;patchN++}}
function patchEnd(){patchG.setDrawRange(0,patchN);patchG.attributes.position.needsUpdate=true;patchG.attributes.color.needsUpdate=true;patchN=0}

// ───────────── Soft clouds: steam, spray, fire and glowing dust ─────────────
// Round puffs that always face the camera, each with its own size, colour and fade, lit from above so they look solid.
const CLOUD=520,cloudG=new THREE.InstancedBufferGeometry();{const q=new THREE.PlaneGeometry(1,1);cloudG.index=q.index;cloudG.attributes.position=q.attributes.position;cloudG.attributes.uv=q.attributes.uv}
const cloudA=new Float32Array(CLOUD*4),cloudC=new Float32Array(CLOUD*4),cloudR=new Float32Array(CLOUD*2);for(const[n,a,k]of[['at',cloudA,4],['tint',cloudC,4],['look',cloudR,2]])cloudG.setAttribute(n,new THREE.InstancedBufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage));
const cloudM=new THREE.Mesh(cloudG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 at;attribute vec4 tint;attribute vec2 look;varying vec2 p;varying vec4 c;varying float g;varying float s;
 void main(){p=uv*2.-1.;c=tint;g=look.y;s=look.x;float a=look.x,k=cos(a),n=sin(a);vec2 q=mat2(k,-n,n,k)*position.xy*at.w;vec4 m=viewMatrix*vec4(at.xyz,1.);m.xy+=q;p=mat2(k,-n,n,k)*p;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying vec2 p;varying vec4 c;varying float g;varying float s;void main(){float a=atan(p.y,p.x),r=length(p)*(1.+.10*sin(a*3.+s*5.)+.07*sin(a*7.-s*3.));float d=smoothstep(1.,mix(.35,0.,g),r);if(d<.01)discard;float top=clamp(.5+p.y*.62,0.,1.);vec3 col=mix(c.rgb*mix(vec3(.60,.68,.78),vec3(1.),top),c.rgb,g);gl_FragColor=vec4(col,c.a*d);}`}));
cloudM.frustumCulled=false;cloudM.renderOrder=5;scene.add(cloudM);let cloudN=0;
// glow: 0 for a lit puff, 1 for something that shines by itself
function cloud(x,y,z,size,r,g,b,a,spin,glow){if(cloudN>=CLOUD||a<=.01)return;const i=cloudN++,j=i*4;cloudA[j]=x;cloudA[j+1]=y;cloudA[j+2]=z;cloudA[j+3]=size;cloudC[j]=r;cloudC[j+1]=g;cloudC[j+2]=b;cloudC[j+3]=a;cloudR[i*2]=spin;cloudR[i*2+1]=glow||0}
function cloudEnd(){cloudG.instanceCount=cloudN;for(const k of['at','tint','look'])cloudG.attributes[k].needsUpdate=true;cloudM.visible=cloudN>0;cloudN=0}
const hash=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)};
