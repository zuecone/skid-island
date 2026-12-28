'use strict';
// ───────────── Menus that fit the screen ─────────────
// A list marked class="pg" is cut into pages when the menu would run past the window. The number of rows follows the window, so there are no fixed page sizes.
const pageAt={};let pageKey='',pageN=1;
function fitUi(){const u=$('ui');if(u.hidden)return;const old=u.querySelector('.pager'),had=old&&old.contains(document.activeElement)?document.activeElement.dataset.a:'';if(old)old.remove();const g=u.querySelector('.pg');if(!g||!g.offsetParent)return;const kids=[...g.children];g.style.minHeight='';for(const k of kids)k.hidden=false;
 const over=u.scrollHeight-u.clientHeight;if(over<=2)return;const room=g.offsetHeight-over-54,rows=[];
 for(const k of kids){const t=k.offsetTop,b=t+k.offsetHeight,r=rows[rows.length-1];if(r&&Math.abs(r.t-t)<4){r.b=Math.max(r.b,b);r.k.push(k)}else rows.push({t,b,k:[k]})}
 if(rows.length<2||room<Math.min(130,rows[0].b-rows[0].t+2))return; // too little room for pages to help, so scroll
 const pages=[];let top=0;for(const r of rows){const p=pages[pages.length-1];if(p&&r.b-top<=room)p.push(...r.k);else{pages.push([...r.k]);top=r.t}}
 pageKey=u.className+[...u.querySelectorAll('h2,.tabs [aria-pressed=true]')].map(e=>e.textContent.replace(/\d+/g,'')).join();pageN=pages.length;if(pageN<2)return;if(pageAt[pageKey]===undefined)pageAt[pageKey]=Math.max(0,pages.findIndex(p=>p.some(k=>k.matches('[aria-pressed=true]'))));const at=pageAt[pageKey]=clamp(pageAt[pageKey],0,pageN-1);
 pages.forEach((p,i)=>{for(const k of p)k.hidden=i!==at});g.style.minHeight=Math.floor(room)+'px';
 g.insertAdjacentHTML('afterend',`<div class="pager">${btn('page:-1','Previous')}<span>${at+1} of ${pageN}</span>${btn('page:1','Next')}</div>`);if(had){const b=u.querySelector(`.pager [data-a="${had}"]`);if(b)b.focus()}}
let fitT=0;const fitSoon=()=>{clearTimeout(fitT);fitT=setTimeout(fitUi,60)};
addEventListener('resize',fitSoon);$('ui').addEventListener('load',fitSoon,true);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSoon);
// swipe sideways to turn a page
let swX=0,swY=0;$('ui').addEventListener('touchstart',e=>{swX=e.touches[0].clientX;swY=e.touches[0].clientY},{passive:true});
$('ui').addEventListener('touchend',e=>{if(!$('ui').querySelector('.pager')||e.target.closest('.tabs,.scroll'))return;const t=e.changedTouches[0],dx=t.clientX-swX;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(t.clientY-swY))ACT.page(dx<0?1:-1)},{passive:true});
const kit=(title,html)=>`<details class="fold"><summary>${title}</summary>${html}</details>`,sections=h=>h.split('<h3>').filter(s=>s.trim()).map((s,i)=>`<section>${i||h.trim().startsWith('<h3>')?'<h3>':''}${s}</section>`).join('');
