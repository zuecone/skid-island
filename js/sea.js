'use strict';
// ───────────── The sea: waves roll towards the shore, break into foam and run up the beach ─────────────
// Every island gets a map of how far each spot of water is from the shore. The waves are lines of equal distance that travel inwards.
const SEA={reach:46,wave:9,period:3.6,tide:.2}; // how far out waves are drawn, distance between waves, seconds between waves, how far the water line moves
const seaNoise=(()=>{let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647,n=128,d=new Uint8Array(n*n*4),g=[8,16,32].map(m=>({m,v:Array.from({length:m*m},()=>[r(),r()])}));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=[0,0];let a=.55;for(const{m,v}of g){const fx=x/n*m,fy=y/n*m,ix=fx|0,iy=fy|0,u=fx-ix,w=fy-iy,U=u*u*(3-2*u),V=w*w*(3-2*w),q=(i,j,k)=>v[(j%m)*m+i%m][k];for(let k=0;k<2;k++)o[k]+=a*lerp(lerp(q(ix,iy,k),q(ix+1,iy,k),U),lerp(q(ix,iy+1,k),q(ix+1,iy+1,k),U),V);a*=.5}const i=(y*n+x)*4;d[i]=o[0]*265;d[i+1]=o[1]*265;d[i+2]=0;d[i+3]=255}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
let shore=[]; // places where waves hit something steep, for spray
function waveSea(hgt,w,G0,GS,GN){const D=new Float32Array(w*w).fill(1e3),r2=Math.SQRT2;for(let j=1;j<w-1;j++)for(let i=1;i<w-1;i++){const o=j*w+i,y=hgt[o];if(y>=0){D[o]=0;continue}for(const q of[o-1,o+1,o-w,o+w])if(hgt[q]>=0)D[o]=Math.min(D[o],-y/(hgt[q]-y))}
 for(let j=1;j<w;j++)for(let i=1;i<w-1;i++){const o=j*w+i;D[o]=Math.min(D[o],D[o-1]+1,D[o-w]+1,D[o-w-1]+r2,D[o-w+1]+r2)}for(let j=w-2;j>=0;j--)for(let i=w-2;i>0;i--){const o=j*w+i;D[o]=Math.min(D[o],D[o+1]+1,D[o+w]+1,D[o+w+1]+r2,D[o+w-1]+r2)}
 const px=new Uint8Array(w*w*4);shore=[];for(let j=0;j<w;j++)for(let i=0;i<w;i++){const o=j*w+i,edge=i<1||j<1||i>=w-1||j>=w-1,d=edge?1e3:D[o]*GS;px[o*4]=Math.min(255,d/SEA.reach*255);px[o*4+1]=clamp((hgt[o]+7)/9*255,0,255);px[o*4+3]=255;if(!edge&&hgt[o]<0&&D[o]<=1.05){const s=Math.max(hgt[o-1],hgt[o+1],hgt[o-w],hgt[o+w])-hgt[o];if(s>1.7)shore.push([G0+i*GS,G0+j*GS,s])}}
 const tx=new THREE.DataTexture(px,w,w,THREE.RGBAFormat);tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true;
 const night=W.dark,sea=new THREE.Color(W.sea),deep=sea.clone().multiplyScalar(night?.62:.6),shal=sea.clone().lerp(new THREE.Color(night?0x3f7f9a:0x7fe6d8),night?.25:.55),sky=new THREE.Color(W.sky||0xbfe6f2);
 const m=new THREE.ShaderMaterial({transparent:true,fog:true,depthWrite:false,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},lo:{value:new THREE.Vector2(G0-GS/2,1/(w*GS))},deep:{value:deep},shal:{value:shal},sky:{value:sky},foam:{value:new THREE.Color(night?0x9fb4cc:0xffffff)},sun:{value:new THREE.Vector3(.55,.8,.35).normalize()},glint:{value:night?.25:1},reach:{value:SEA.reach},wave:{value:SEA.wave},period:{value:SEA.period},map0:{value:null},nz:{value:null}}]),
  vertexShader:`varying vec3 wp;\n#include <fog_pars_vertex>\nvoid main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`uniform float t,glint,reach,wave,period;uniform vec2 lo;uniform vec3 deep,shal,sky,foam,sun;uniform sampler2D map0,nz;varying vec3 wp;\n#include <fog_pars_fragment>
void main(){vec2 p=wp.xz;vec2 mv=(p-lo.x)*lo.y;vec4 m=vec4(1.,0.,0.,1.);if(mv.x>0.&&mv.y>0.&&mv.x<1.&&mv.y<1.)m=texture2D(map0,mv);float d=m.r*reach;
 vec2 n1=texture2D(nz,p*.011+vec2(t*.008,t*.005)).rg,n2=texture2D(nz,p*.034-vec2(t*.017,-t*.011)).rg,n3=texture2D(nz,p*.09+vec2(-t*.03,t*.024)).rg;
 float near=1.-smoothstep(reach*.45,reach*.92,d);
 // travelling waves: the steep front faces the shore, foam trails behind it
 float ph=d/wave+t/period+(n1.r-.5)*1.5,c=fract(ph),grow=near*smoothstep(0.,2.5,d)*(.35+.65*(1.-smoothstep(2.,24.,d)));
 float crest=smoothstep(0.,.07,c)*(1.-smoothstep(.07,.5,c));
 float brk=(1.-smoothstep(5.,21.,d));float lace=smoothstep(.36,.62,n3.r*.6+n2.g*.5+crest*.22);
 float fo=crest*grow*mix(.16,1.,brk)*mix(1.,lace,.72);
 // water running up the beach and sliding back
 float swash=1.5+1.1*sin(t/period*6.2832+(n1.r-.5)*9.);float edge=(1.-smoothstep(swash*.55,swash+.9,d+(n3.g-.5)*1.5));fo=max(fo,edge*(.55+.45*lace));fo=max(fo,(1.-smoothstep(.0,.7,d))*.9*step(d,1.2));
 vec2 g=(n2-.5)*.9+(n3-.5)*.8+(n1-.5)*.5;vec3 N=normalize(vec3(g.x*.55,1.,g.y*.55));vec3 V=normalize(cameraPosition-wp),H=normalize(V+sun);
 float fr=.04+.55*pow(1.-max(dot(N,V),0.),4.);float sp=pow(max(dot(N,H),0.),160.)*1.5*glint;
 float k=smoothstep(0.,26.,d);vec3 col=mix(shal,deep,k);col*=.9+.22*(n2.r-.5)+.16*crest*grow;col+=shal*crest*grow*.25;col=mix(col,sky,fr);col+=vec3(1.,.96,.84)*sp;
 fo=clamp(fo,0.,1.);col=mix(col,foam,fo*.94);float a=mix(.42,.93,smoothstep(0.,16.,d));a=max(a,fo*.96);
 gl_FragColor=vec4(col,a);\n#include <fog_fragment>\n}`});
 m.uniforms.map0.value=tx;m.uniforms.nz.value=seaNoise;m.userData.tex=tx;return m}
let seaT0=0,sprayT=0;
function seaStep(dt){const s=world.userData.sea;if(!s)return;if(!paused)seaT0+=dt*(calm?.35:1);const u=s.material.uniforms;s.position.y=calm?0:Math.sin(seaT0/SEA.period*6.2832)*SEA.tide*.5;if(!u)return;u.t.value=seaT0;const d=sun.userData.dir;if(d)u.sun.value.set(d[0],1,d[2]).normalize();
 // spray where waves meet rocks and walls, near the camera only
 if(calm||paused||QL>2||!shore.length)return;sprayT-=dt;if(sprayT>0)return;sprayT=.09;for(let i=0;i<14;i++){const p=shore[Math.random()*shore.length|0],dx=p[0]-ct.x,dz=p[1]-ct.z;if(dx*dx+dz*dz>4200)continue;const h=Math.min(1.8,p[2]*.35);for(let j=0;j<4;j++)puff(p[0]+Math.random()*2-1,.3,p[1]+Math.random()*2-1,(Math.random()-.5)*2,(Math.random()-.5)*2,.35+Math.random()*.4*h,W.dark?0x9fb4cc:0xffffff);break}}
