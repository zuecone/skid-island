'use strict';
const $=i=>document.getElementById(i), hex=c=>'#'+c.toString(16).padStart(6,'0');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, touch=matchMedia('(pointer:coarse)').matches;
let seed=1;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
// ───────────── Your own artwork (PNG from Procreate or any paint app) ─────────────
const SLOTS=[['wrap','Car wrap','512 x 1024, nose at the top',512,1024],['tree','Trees','One tree, transparent background',512,512],['ground','Ground','A square that repeats',512,512],['decal','Road stickers','Any drawing, transparent background',512,512]],ART={};
const artKey=k=>'skid-island-art-'+k;
function toCanvas(img,w,h,cover){const c=document.createElement('canvas');c.width=w;c.height=h;const s=(cover?Math.max:Math.min)(w/img.width,h/img.height),a=img.width*s,b=img.height*s;c.getContext('2d').drawImage(img,(w-a)/2,(cover?(h-b)/2:h-b),a,b);return c}
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
function artTex(k,rep){const t=new THREE.CanvasTexture(ART[k]);t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}

// ───────────── Renderer ─────────────
let R=null;try{R=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}catch(e){document.body.textContent='This game needs 3D graphics (WebGL), which this browser has turned off.';throw e}
R.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.75:2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,1,1100);
const hemi=new THREE.HemisphereLight(0xffffff,0x8a8f70,.7),sun=new THREE.DirectionalLight(0xffffff,.8);
sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:10,far:220});sun.shadow.bias=-.002;
const beam=new THREE.SpotLight(0xfff0c0,0,75,.5,.6,1);scene.add(hemi,sun,sun.target,beam,beam.target);
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?44:34;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const flat=g=>{const n=g.index?g.toNonIndexed():g;n.computeVertexNormals();return n};
