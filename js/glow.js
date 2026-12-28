'use strict';
// ───────────── Light: tracers, muzzle flashes, hits and fireballs ─────────────
// Soft pieces of light that add up where they overlap. A streak has a bright head and a fading tail, a dot is round. Both always face the camera.
const GLOWS=900,gwP=new Float32Array(GLOWS*12),gwC=new Float32Array(GLOWS*12),gwU=new Float32Array(GLOWS*8),gwG=new THREE.BufferGeometry();
{const ix=new Uint16Array(GLOWS*6);for(let i=0;i<GLOWS;i++)ix.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);gwG.setIndex(new THREE.BufferAttribute(ix,1));for(const[n,a,k]of[['position',gwP,3],['color',gwC,3],['uv',gwU,2]])gwG.setAttribute(n,new THREE.BufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage))}
const gwT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),d=x.createImageData(256,128);for(let j=0;j<128;j++)for(let i=0;i<256;i++){const v=(j-63.5)/63.5;let a;if(i<128){const u=(i+.5)/128,w=.25+.75*u;a=Math.max(0,1-(v/w)**2)**2*Math.pow(u,1.7)*Math.min(1,(1-u)*9)}else{const u=(i-191.5)/63.5,r=Math.hypot(u,v);a=Math.max(0,1-r)**2.1}const q=(j*256+i)*4;d.data[q]=d.data[q+1]=d.data[q+2]=Math.round(255*Math.min(1,a));d.data[q+3]=255}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t})();
const gwM=new THREE.Mesh(gwG,new THREE.MeshBasicMaterial({map:gwT,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));gwM.frustumCulled=false;gwM.renderOrder=6;scene.add(gwM);let gwN=0;const gwc=new THREE.Color(),gwV=new THREE.Vector3(),gwR=new THREE.Vector3(),gwY=new THREE.Vector3();
function gwPut(x0,y0,z0,x1,y1,z1,sx,sy,sz,u0,u1,col,a){if(gwN>=GLOWS||a<=.01)return;const p=gwN*12,q=gwN*8;gwP.set([x0-sx,y0-sy,z0-sz,x1-sx,y1-sy,z1-sz,x1+sx,y1+sy,z1+sz,x0+sx,y0+sy,z0+sz],p);gwU.set([u0,0,u1,0,u1,1,u0,1],q);gwc.set(col);for(let i=0;i<4;i++){gwC[p+i*3]=gwc.r*a;gwC[p+i*3+1]=gwc.g*a;gwC[p+i*3+2]=gwc.b*a}gwN++}
// head at x,y,z, tail behind it along the way it flies
function streak(x,y,z,dx,dy,dz,len,w,col,a){gwV.set(cam.position.x-x,cam.position.y-y,cam.position.z-z).normalize();let sx=dy*gwV.z-dz*gwV.y,sy=dz*gwV.x-dx*gwV.z,sz=dx*gwV.y-dy*gwV.x;const l=Math.hypot(sx,sy,sz)||1,k=w/2/l;gwPut(x-dx*len,y-dy*len,z-dz*len,x,y,z,sx*k,sy*k,sz*k,.004,.496,col,a)}
function dot3(x,y,z,s,col,a){gwR.setFromMatrixColumn(cam.matrixWorld,0).multiplyScalar(s/2);gwY.setFromMatrixColumn(cam.matrixWorld,1).multiplyScalar(s/2);gwPut(x-gwR.x,y-gwR.y,z-gwR.z,x+gwR.x,y+gwR.y,z+gwR.z,gwY.x,gwY.y,gwY.z,.504,.996,col,a)}
function glowEnd(){gwG.setDrawRange(0,gwN*6);for(const k of['position','color','uv'])gwG.attributes[k].needsUpdate=true;gwM.visible=gwN>0;gwN=0}
// flashes and balls of fire that live for a moment
const flashes=[],embers=[];const glowClear=()=>{flashes.length=embers.length=0};
function flashAt(x,y,z,s,col){if(flashes.length<40)flashes.push({x,y,z,s,col,t:1,r:Math.random()*3})}
function fireball(p,r){if(sim)return;flashAt(p.x,p.y+1,p.z,r*3.2,0xffc27a);const n=Math.min(12,4+r*1.6|0);for(let i=0;i<n&&embers.length<90;i++){const a=Math.random()*6.28,v=r*(.8+Math.random()*2.2);embers.push({x:p.x,y:p.y+.8+Math.random()*r*.3,z:p.z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:1.5+Math.random()*3,s:r*(.55+Math.random()*.55),t:1,l:.38+Math.random()*.4,q:Math.random()*6})}}
function glowDraw(dt){for(const f of flashes){f.t-=dt*(f.s>4?4.4:7);if(f.t<=0)continue;const k=f.t,g=1-k;dot3(f.x,f.y,f.z,f.s*(.8+g*.9),f.col,k);dot3(f.x,f.y,f.z,f.s*.5*k,0xffffff,k);for(let i=0;i<5;i++){const a=f.r+i*1.257,S=Math.sin(a),C=Math.cos(a),l=f.s*(.45+g*.75);streak(f.x+S*l,f.y+.1,f.z+C*l,S,0,C,l*.8,f.s*.16,f.col,k)}}
 for(let i=flashes.length-1;i>=0;i--)if(flashes[i].t<=0)flashes.splice(i,1);
 for(const e of embers){e.t-=dt/e.l;if(e.t<=0)continue;const m=Math.exp(-4*dt);e.vx*=m;e.vz*=m;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;const k=e.t,g=1-k,s=e.s*(1+g*1.5);if(k>.35){const h=(k-.35)/.65;cloud(e.x,e.y,e.z,s*1.5,1,.32+.45*h,.06+.3*h*h,.85,e.q,1);dot3(e.x,e.y,e.z,s*1.3,0xff7a1c,h*.55)}else cloud(e.x,e.y,e.z,s*1.7,.2,.19,.19,k*1.7,e.q,0)}
 for(let i=embers.length-1;i>=0;i--)if(embers[i].t<=0)embers.splice(i,1)}
function drawShot(s,spin){const v=Math.hypot(s.vx,s.vy,s.vz)||1,dx=s.vx/v,dy=s.vy/v,dz=s.vz/v,a=Math.atan2(s.vx,s.vz),{x,y,z}=s;
 if(s.k==='rocket'){pl.rocket.put(x,y,z,0,a,0,1.2,1.2,1.2,s.col);streak(x-dx*.6,y,z-dz*.6,dx,dy,dz,3.4+Math.random()*1.2,1.1,0xff8a2a,1);dot3(x-dx*.9,y,z-dz*.9,1.5,0xffd27a,.9);if(Math.random()<.4&&!paused)puff(x-dx,y,z-dz,0,0,.4,0xb8b4ae)}
 else if(s.k==='disc'){pl.blade.put(x,y,z,0,spin*3,0,1.1,1.6,1.1,0xdfe6ea);streak(x,y,z,dx,dy,dz,3.2,1.5,0x9fd8ff,.5)}
 else if(s.team){const q=s.r/.55*(1+.1*Math.sin(spin*3+x));dot3(x,y,z,s.r*5.6,s.col,.75);streak(x,y,z,dx,dy,dz,2.6,s.r*2,s.col,.7);pl.foeShot.put(x,y,z,0,a,0,q,q,q,s.col);pl.foeCore.put(x,y+.25,z,0,a,0,q,q,q,0xffffff)}
 else if(s.k==='bee'){pl.shot.put(x,y,z,0,a,0,.9,.9,1.3,s.col);dot3(x,y,z,1.5,s.col,.6);streak(x,y,z,dx,dy,dz,1.6,.5,s.col,.6)}
 else if(s.k==='shell'){pl.shot.put(x,y,z,0,a,0,2.2,2.2,3.2,0x2b2f34);streak(x,y,z,dx,dy,dz,7,2.6,0xff8a2a,1);dot3(x,y,z,4.6,0xffb45a,.8);if(!paused)puff(x,y,z,0,0,.7,0xc9c4bc)}
 else{const b=s.big||1;streak(x,y,z,dx,dy,dz,3.6+b*2,.75*b,s.col,.95);streak(x,y,z,dx,dy,dz,2+b,.3*b,0xffffff,1);dot3(x,y,z,1.5*b,s.col,.7)}}
