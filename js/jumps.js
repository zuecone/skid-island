'use strict';
// ───────────── Jumps: extra ramps, tricks in the air, and landings ─────────────
const KL=4,KH=2.4,KW=2.5; // ramp length in samples, height, half width
function placeKicks(){ // up to four small ramps on the straights, on one side of the road so you can choose
 const n=T.n,out=[],calmAt=i=>{for(let k=-6;k<=26;k++){const j=(i+k+n)%n;if(Math.abs(T.K[j])>.027||!T.plain(j)||T.ty[j]==='g'||T.ty[j]==='d')return false}return true};
 for(let i=34;i<n-30;i++){if(T.gaps.some(J=>i>J.g-46&&i<J.l+22))continue;if(out.length&&i-out[out.length-1].k<62)continue;if(calmAt(i))out.push({k:i,off:out.length&1?-3.3:3.3})}
 T.kicks=out.slice(0,4);
 const top=canvasTex(64,128,x=>{x.fillStyle='#f59a23';x.fillRect(0,0,64,128);x.fillStyle='#23262b';for(let i=0;i<4;i++){x.beginPath();x.moveTo(6,30+i*32);x.lineTo(32,8+i*32);x.lineTo(58,30+i*32);x.lineTo(58,40+i*32);x.lineTo(32,18+i*32);x.lineTo(6,40+i*32);x.fill()}});
 for(const q of T.kicks){const a=roadAt(q.k,q.off-KW),b=roadAt(q.k,q.off+KW),c=roadAt(q.k+KL,q.off-KW),d=roadAt(q.k+KL,q.off+KW),v=(p,h)=>[p.x,p.y+h,p.z],g=new THREE.BufferGeometry();
  const A=v(a,.05),B=v(b,.05),C=v(c,KH),D=v(d,KH),E0=v(c,-.1),F=v(d,-.1),tri=(...t)=>t.flat();
  g.setAttribute('position',new THREE.Float32BufferAttribute(tri(A,B,C,B,D,C, C,D,E0,D,F,E0, A,C,E0, B,F,D),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,0,1,1,0,1,...Array(24).fill(0).map((_,i)=>i&1?.98:.5)],2));g.computeVertexNormals();
  const m=new THREE.Mesh(g,lam(W.dark?0xdfe6ff:0xffffff,{map:top,side:2}));m.castShadow=m.receiveShadow=true;world.add(m)}}
// Height added by a ramp. You have to drive on from the low end.
function kickY(c){for(const q of T.kicks||[]){const r=c.s-q.k;if(r>=0&&r<=KL&&Math.abs(c.d-q.off)<KW+.3){if(r<1.3||c.kk===q){c.kk=q;return KH*r/KL}}}c.kk=null;return 0}
// Scrap floats over every jump. You can only grab it from the air.
function jumpGems(){const put=(s,off,h)=>{const p=roadAt(s,off);gems.push({x:p.x,y:p.y+h,z:p.z,vx:0,vz:0,t:1e4,air:1})};
 for(const q of T.kicks)for(let i=0;i<4;i++)put(q.k+6+i*2.2,q.off,[3.4,4,4,3.2][i]);
 for(const J of T.gaps){const g=(J.l-J.g+T.n)%T.n;for(let i=0;i<6;i++){const f=i/5;put(J.g+1+f*(g+3),(i&1?1:-1)*1.2,lerp(4.6,3.6,f)+Math.sin(f*3.1)*2)}}}
const TURN=Math.PI*2;
function takeoff(c){if(c.human&&!sim&&E&&E.log)E.log.jumps++;c.tr=c.human&&!sim?{a:0,f:0,spin:0,flip:0,ps:Math.sign(Math.round(c.st||0)),ph:!!c.hand}:null}
function trickStep(c,dt){const t=c.tr;if(!t||mode!=='race'||c.st===undefined)return;
 // only a fresh press in the air starts a trick, so holding a turn into the jump is safe
 const s=Math.abs(c.st)>.5?Math.sign(c.st):0,h=!!c.hand;if(s!==t.ps){t.spin=s;t.ps=s}if(h!==t.ph){t.flip=h?1:0;t.ph=h}
 const ease=(v,on,rate)=>on?v+on*rate*dt:v+clamp(Math.round(v/TURN)*TURN-v,-rate*1.5*dt,rate*1.5*dt);
 t.a=ease(t.a,-t.spin,9.6);t.f=ease(t.f,t.flip,8.8)}
function landTrick(c){const t=c.tr;c.tr=null;if(!t||mode!=='race')return;
 const off=v=>Math.abs(v-Math.round(v/TURN)*TURN),spins=Math.abs(Math.round(t.a/TURN)),flips=Math.abs(Math.round(t.f/TURN)),n=spins+flips*1.5;
 if(off(t.a)>.95||off(t.f)>.95){flash('Bad landing',1);E.log.bad++;c.spinT=.45;c.vx*=.7;c.vz*=.7;hurtMe(4,'fall');return}
 if(n){const words=[flips?['','Backflip','Double flip','Triple flip'][Math.min(3,flips)]:'',spins?spins*360:''].filter(Boolean).join(' + ');c.boost=Math.min(2.4,Math.max(0,c.boost)+.55*n);P.sp=Math.min(1,P.sp+.16*n);E.scrap+=3*n;E.tricks+=spins+flips;if(E.type==='drift')E.pts+=350*n;flash(words+'!',1.1);sfx('trick');learn('trick');onBoost()}
 else if(c.airT>.55)c.boost=Math.max(c.boost,.35)}
