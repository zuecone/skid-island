'use strict';
// ───────────── Keyboard, touch and gamepad ─────────────
const keys={},pad={L:0,R:0,B:0,D:0,S:0},playing=()=>mode==='race'||mode==='count'||mode==='done';
addEventListener('keydown',e=>{if(e.target.matches&&e.target.matches('input,textarea'))return;if(e.code.startsWith('Arrow')||e.code==='Space'){if(playing()&&!paused)e.preventDefault()}if(e.repeat)return;keys[e.code]=1;
 if((e.code==='Escape'||e.code==='KeyP')&&(mode==='race'||mode==='count'))pause(!paused);if(e.code==='KeyC'&&playing())swapCam();if(e.code==='KeyR'&&mode==='race'&&!paused)respawn(me);if((e.code==='KeyE'||e.code==='KeyX'||e.code==='Enter')&&mode==='race'&&!paused)special()});
addEventListener('keyup',e=>keys[e.code]=0);
// one finger can slide between the two steering buttons
const pts=new Map();function pads(){const was=pad.S;for(const k in pad)pad[k]=0;for(const v of pts.values())if(v)pad[v]=1;for(const k in pad)$('p'+k).classList.toggle('on',!!pad[k]);if(pad.S&&!was)special()}
const hit=e=>{for(const k of['L','R','B','D','S']){const r=$('p'+k).getBoundingClientRect();if(!r.width)continue;const m=k==='L'||k==='R'?12:5;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+(k==='B'||k==='S'?4:30))return k}return null};
$('pads').addEventListener('pointerdown',e=>{e.preventDefault();pts.set(e.pointerId,hit(e));pads()});
addEventListener('pointermove',e=>{if(pts.has(e.pointerId)){const h=hit(e);pts.set(e.pointerId,h==='S'?pts.get(e.pointerId):h||pts.get(e.pointerId));pads()}});
const drop=e=>{if(pts.delete(e.pointerId))pads()};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;pts.clear();pads()});addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(mode==='race'||mode==='count'))pause(true)});
let showPads=touch;addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!showPads){showPads=true;$('pads').hidden=!playing()}});
let gpS=0,gpP=0;
function input(c){let st=(keys.ArrowRight||keys.KeyD||pad.R?1:0)-(keys.ArrowLeft||keys.KeyA||pad.L?1:0),br=keys.ArrowDown||keys.KeyS||pad.B?1:0,gas=keys.ArrowUp||keys.KeyW||(showPads&&!br)?1:0,h=keys.Space||keys.ShiftLeft||pad.D?1:0;
 let gp=null;try{gp=[...navigator.getGamepads()].find(Boolean)}catch(e){}if(gp){const x=gp.axes[0]||0,b=i=>gp.buttons[i]?gp.buttons[i].value:0;if(Math.abs(x)>.4||b(7)>.3||b(0)||b(2)||b(5))lastIn='pad';if(Math.abs(x)>.15)st=x;if(b(7)>.1||b(0))gas=Math.max(gas,b(7),b(0));if(b(6)>.1||b(1))br=1;if(b(2)||b(5))h=1;if(b(14))st=-1;if(b(15))st=1;if(b(3)&&!gpS)special();gpS=b(3);if(b(9)&&!gpP)pause(true);gpP=b(9)}
 c.st=st;c.steer+=(clamp(st,-1,1)-c.steer)*(st?.16:.3);c.gas=gas;c.brk=br;c.hand=h}
