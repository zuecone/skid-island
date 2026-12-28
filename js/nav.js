'use strict';
// ───────────── Menus by keyboard and gamepad ─────────────
const navBtns=()=>[...(!$('artP').hidden?$('artP'):$('ui')).querySelectorAll('button:not(:disabled),summary')].filter(b=>b.offsetParent!==null);
function navMove(dx,dy){const l=navBtns();if(!l.length)return;const a=document.activeElement;if(!l.includes(a)){(l.find(b=>b.matches('.hero,.red,.card'))||l[0]).focus();return}
 const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let best=1e9,t=null;for(const b of l){if(b===a)continue;const q=b.getBoundingClientRect(),X=clamp(x,q.left,q.right)-x,Y=clamp(y,q.top,q.bottom)-y,along=X*dx+Y*dy;
  if(along<=1&&!(dx?q.left*dx>r.left*dx+4&&Y===0:q.top*dy>r.top*dy+4&&X===0))continue;const off=dx?Math.abs(Y):Math.abs(X),d=Math.abs(along)+off*3;if(d<best){best=d;t=b}}
 if(t){t.focus();t.scrollIntoView({block:'nearest'});sfx('click')}}
function navBack(){if(!$('artP').hidden)return $('artOK').click();if(paused)return ACT.unpause();if(mode==='brief')return ACT.unbegin();const b=[...$('ui').querySelectorAll('button')].find(q=>/^(Back|Menu|Save and leave)$/.test(q.textContent.trim()));if(b)b.click()}
addEventListener('keydown',e=>{if($('ui').hidden&&$('artP').hidden||e.target.matches&&e.target.matches('input'))return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(d){e.preventDefault();navMove(...d)}else if(e.code==='Escape'&&!e.repeat&&!(paused&&E))navBack()});
let pdT=0,pdWas=0,pdA=1,pdB=1;
function padMenu(dt){if($('ui').hidden&&$('artP').hidden){pdA=pdB=1;return}let g=null;try{g=[...navigator.getGamepads()].find(Boolean)}catch(e){}if(!g)return;const b=i=>g.buttons[i]&&g.buttons[i].pressed,ax=g.axes[0]||0,ay=g.axes[1]||0,dx=b(14)||ax<-.55?-1:b(15)||ax>.55?1:0,dy=b(12)||ay<-.55?-1:b(13)||ay>.55?1:0,k=dx*3+dy;
 pdT-=dt;if(k&&(k!==pdWas||pdT<=0)){pdT=k!==pdWas?.38:.13;lastIn='pad';dx?navMove(dx,0):navMove(0,dy)}pdWas=k;
 if(b(0)&&!pdA){lastIn='pad';const a=document.activeElement;if(navBtns().includes(a))a.click();else if(mode==='brief')ACT.begin();else navMove(0,1)}pdA=b(0);if(b(1)&&!pdB)navBack();pdB=b(1)}
