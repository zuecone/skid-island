'use strict';
// ───────────── Icons, and the view of everything on your car ─────────────
// Drawn on a 24 by 24 grid. Parts are lines; a part that starts with * is filled in.
const GLYPH={
 // parts
 trigger:'M4 7h13v4H9l-1 7H4zM11 11v3h3|*M19 5l3-1-1 3zM19 11l3 1-3 1z',bigshot:'M3 9h9v6H3zM12 7h5v10h-5z|*M19 11h3v2h-3z',armour:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z|*M11 8h2v3h3v2h-3v3h-2v-3H8v-2h3z',tank:'M3 9h18v7H3zM6 16v3M18 16v3|*M7 11h3v3H7zM14 11h3v3h-3z',
 engine:'M5 9h3l2-3h5v3h3v3h3v5h-3v2H8l-3-3zM2 10v6|*M10 11h5v2h-5z',tyres:'M12 3a9 9 0 100 18 9 9 0 000-18z|*M12 8a4 4 0 100 8 4 4 0 000-8z',charger:'M4 20c9 0 5-13 14-13|*M14 2l7 5-7 5z',magnet:'M6 4v8a6 6 0 0012 0V4M6 4h4v8a2 2 0 004 0V4h4M6 8h4M14 8h4',
 spikes:'M12 7a5 5 0 100 10 5 5 0 000-10z|*M12 1l2 5h-4zM12 23l-2-5h4zM1 12l5-2v4zM23 12l-5 2v-4zM4 4l5 2-3 3zM20 20l-5-2 3-3zM20 4l-2 5-3-3zM4 20l2-5 3 3z',gears:'M6 4v16M12 4v16M18 4v8M6 12h12|*M6 1.500a2 2 0 100 4 2 2 0 000-4zM18 11a2 2 0 100 4 2 2 0 000-4z',rack:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 14v7M10 12H3M14 12h7|*M12 9a3 3 0 100 6 3 3 0 000-6z',flask:'M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4zM16 10h2a2.500 2.500 0 010 5h-2M8 6c0-2 2-1 2-3M12 6c0-2 2-1 2-3',
 scope:'M12 5a7 7 0 100 14 7 7 0 000-14zM12 1v7M12 16v7M1 12h7M16 12h7',nitro:'M8 8h8v11a2 2 0 01-2 2h-4a2 2 0 01-2-2zM10 8V4h4v4M14 4h4|*M12 10l3 4h-2v4l-3-5h2z',fuse:'M10 9a6 6 0 100 12 6 6 0 000-12zM14 10l2-3c1-2 3-1 4-3|*M20 1l1 2 2 0-1 2 1 2-2-1-2 1 0-2-1-2 2 0z',oil:'M4 18h16M7 21h10|*M12 2c3 5 5 7 5 10a5 5 0 01-10 0c0-3 2-5 5-10z',
 hot:'M12 21c-4 0-7-3-7-7 0-3 2-4 3-7 2 1 3 3 3 4 2-2 2-5 1-8 4 2 7 6 7 11 0 4-3 7-7 7z|*M12 19a3 3 0 01-3-3c0-2 2-2 3-4 1 2 3 2 3 4a3 3 0 01-3 3z',thump:'M4 20h16M2 15l3 2M22 15l-3 2|*M12 17l-6-7h4V3h4v7h4z',start:'M4 21V3M4 4h7v5H4zM11 4h7v5h-7|*M12 12l9 4.500-9 4.500z',draft:'M2 7h10a3 3 0 10-3-3M2 12h16a3 3 0 11-3 3M2 17h7a2.500 2.500 0 11-2.500 2.500',
 crit:'M4 8l8-5 8 5v9l-8 5-8-5zM4 8l8 5 8-5M12 13v9|*M12 6.500a1.500 1 0 100 2 1.500 1 0 000-2zM8 14a1 1.500 0 100 3 1 1.500 0 000-3zM16 14a1 1.500 0 100 3 1 1.500 0 000-3z',pierce:'M2 12h13M9 4v16|*M14 6l9 6-9 6z',thorns:'M3 18h18M5 18c0-6 3-9 7-9s7 3 7 9|*M6 11L3 5l6 4zM12 8V1l3 7zM18 11l4-5-7 3z',ice:'M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 3l3 3 3-3M9 21l3-3 3 3',
 feather:'M4 21C6 11 11 4 20 3c1 8-4 14-12 14M8 13h6M11 9h6',bulk:'M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4zM15 7v2M15 11v2M15 15v2|*M6 10h5v4H6z',twin:'M4 17V9M12 17V9|*M4 2l2.500 6h-5zM12 2l2.500 6h-5zM18 11h2v3h3v2h-3v3h-2v-3h-3v-2h3z',ghost:'M5 21V10a7 7 0 0114 0v11l-3-2-2 2-2-2-2 2-2-2z|*M9 9a1.500 2 0 100 4 1.500 2 0 000-4zM15 9a1.500 2 0 100 4 1.500 2 0 000-4z',
 vamp:'M3 6h18c0 6-3 12-9 12S3 12 3 6z|*M6 7h4l-2 7zM14 7h4l-2 7z',rage:'M12 21C5 16 2 12 2 8a5 5 0 0110-1 5 5 0 0110 1c0 4-3 8-10 13z|*M13 6l-5 7h3l-1 5 5-7h-3z',overdrive:'M3 18a9.500 9.500 0 1118 0M6 14l-2-1M12 8V5M18 14l2-1|*M11 18L18 8l-4 11a1.800 1.800 0 01-3-1z',fourth:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z|*M16.500 13.500h2v3h3v2h-3v3h-2v-3h-3v-2h3z',
 special:'M3 19h18M5 19v-3h14v3|*M6 14a6 6 0 0112 0z',spare:'M3 16l2-6h14l2 6v3H3zM7 10V6h7l3 4|*M7 16a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM17 16a2.500 2.500 0 100 5 2.500 2.500 0 000-5z',glass:'M7 3h10l-1 8a4 4 0 01-8 0zM12 15v5M8 21h8|*M13 4l-3 4h2l-2 5 5-6h-2z',time:'M12 6a8 8 0 100 16 8 8 0 000-16zM12 14V9M12 14h4M9 2h6M12 2v4',
 gold:'M15 3a6 6 0 00-6 8l-6 6a2.500 2.500 0 004 4l6-6a6 6 0 008-7l-4 3-3-1-1-3z',chaos:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9|*M7 13c2-1 3 1 1.500 2v1h-1.500zM7 17h1.500v1.500H7z',
 // workshop
 hull:'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6',plate:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',guns:'M3 9h12v5H8l-1 5H3zM15 10h6v3h-6',tune:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',purse:'M5 9h14l2 10a2 2 0 01-2 2H5a2 2 0 01-2-2zM8 9c0-6 8-6 8 0',reroll:'M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5',choice:'M3 9h18v11H3zM8 9V5h8v4M3 14h18M12 12v4',luck:'M12 12c-7 2-8-8-2-7 1-5 10-2 2 7zM12 12c2-7 12-6 7 0 5 5-4 8-7 0zM12 12c1 8-9 7-7 2-4-3 1-8 7-2M12 12l3 10',patch:'M4 8l4-4 12 12-4 4zM9 9l6 6M12 9v0M9 12v0M15 12v0M12 15v0',maps:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',bolts:'M8 3h8l4 7-4 7H8l-4-7zM12 7a3 3 0 100 6 3 3 0 000-6z',
 // specials and the rest
 nova:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',barrage:'M5 21v-8M12 21v-8M19 21v-8|*M5 5l3 7H2zM12 3l3 9H9zM19 5l3 7h-6z',shield:'M12 2a10 10 0 100 20 10 10 0 000-20zM7 9c1-2 2-3 4-3',ram:'M3 8v8M7 6v12|*M10 7l12 5-12 5z',swap:'M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4zM16 10h2a2.500 2.500 0 010 5h-2M8 6c0-2 2-1 2-3',repair:'M15 3a6 6 0 00-6 8l-6 6a2.500 2.500 0 004 4l6-6a6 6 0 008-7l-4 3-3-1-1-3z',slot:'M12 6v12M6 12h12'};
const glyph=(k,col,size)=>`<span class="gl" style="--r:${col}${size?';--z:'+size+'px':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${(GLYPH[k]||GLYPH.slot).split('|').map(d=>d[0]==='*'?`<path class="f" d="${d.slice(1)}"/>`:`<path d="${d}"/>`).join('')}</svg></span>`;
const partCol=id=>RARITY[PART[id].rar][1];

// ── What is on the car
// Each gun wants one part: own both, with the gun at level 4, and it can be supercharged.
const partner=id=>PART[WEAPONS[id].evo[0]];
const wantedBy=(id,guns)=>guns.filter(g=>!g.evo&&WEAPONS[g.id].evo[0]===id);
let kitNow={guns:[],parts:{}};
function peekText(key){const[k,id]=key.split('.'),{guns,parts,car}=kitNow;if(k==='gun'){const g=guns.find(x=>x.id===id),w=WEAPONS[id],p=partner(id);if(!g)return'';return`<b>${g.evo?w.evo[1]:w.name}</b><span>${w.text} ${aims(id)}. ${g.evo?'Supercharged.':`Level ${g.l} of 4. Supercharge it with ${p.name}${parts[p.id]?', which you have':''}${g.l<4?', at level 4':''}.`}</span>`}
 if(k==='part'){const p=PART[id],n=parts[id]||0,w=wantedBy(id,guns);return`<b>${p.name}${n>1?' x'+n:''}</b><span>${p.text}${w.length?` Supercharges your ${WEAPONS[w[0].id].name}.`:''}</span>`}
 if(k==='sp'){const s=SPECIALS[id];return`<b>${s[0]}</b><span>${s[1]} It fills up as you drift and wreck things.</span>`}
 return'<b>Empty</b><span>A new weapon goes here.</span>'}
function loadout(guns,parts,car,S){kitNow={guns,parts,car};const slots=Math.max(guns.length,S?S.slots:0),sp=car&&carById(car).sp,pk=Object.keys(parts).sort((a,b)=>PART[b].rar-PART[a].rar),up=v=>(v>=1?'+':'')+Math.round((v-1)*100)+'%';
 const cell=(key,cls,inner,label)=>`<button data-a="peek:${key}" class="kit ${cls}" aria-label="${label}">${inner}</button>`;
 return`<div class="load"><div class="kits big3">${guns.map(g=>{const w=WEAPONS[g.id],p=partner(g.id),has=parts[p.id];return cell('gun.'+g.id,'gun',`${gunImg(g.id,g.evo)}<b>${g.evo?w.evo[1]:w.name}</b><span class="lv">${g.evo?'Supercharged':`<span class="pips">${[1,2,3,4].map(i=>`<i class="${i<=g.l?'on':''}"></i>`).join('')}</span><span class="want${has?' has':''}">${glyph(p.id,partCol(p.id),20)}</span>`}</span>`,`${w.name}, level ${g.l}`)}).join('')}${Array.from({length:slots-guns.length},()=>cell('slot.0','none',glyph('slot','transparent',34)+'<b>Empty slot</b>','Empty weapon slot')).join('')}${sp?cell('sp.'+sp,'sp',glyph(sp,'#2f9bff',46)+`<b>${SPECIALS[sp][0]}</b><span class="lv">Special</span>`,SPECIALS[sp][0]):''}</div>
 ${pk.length?`<div class="kits">${pk.map(id=>cell('part.'+id,'part'+(wantedBy(id,guns).length?' fit':''),glyph(id,partCol(id),44)+(parts[id]>1?`<em>${parts[id]}</em>`:''),PART[id].name+(parts[id]>1?', '+parts[id]:''))).join('')}</div>`:'<p>No parts yet. You get them as prizes and at pit stops.</p>'}
 <p class="peek" id="peek" role="status">Point at or press anything to see what it does.</p>
 ${S?`<div class="sums">${[['Health',Math.round(S.maxhp)],['Armour',Math.round(S.plate)],['Damage',up(S.dmg)],['Fire rate',up(S.rate)],['Range',up(S.range)],['Top speed',up(S.top/TUNE.top)]].map(x=>`<span>${x[0]} <b>${x[1]}</b></span>`).join('')}</div>`:''}</div>`}
ACT.peek=k=>{const p=$('peek');if(p)p.innerHTML=peekText(k)};
for(const ev of['pointerover','focusin'])$('ui').addEventListener(ev,e=>{const b=e.target.closest&&e.target.closest('.kit');if(b)ACT.peek(b.dataset.a.slice(5))});

// ── The strip of weapons shown while you drive
let stripKey='';
function strip(){const el=$('strip');if(!E||!E.def.fight||!P.guns.length){el.hidden=true;return}el.hidden=false;const key=P.guns.map(g=>g.id+g.l+(g.evo?'e':'')).join();
 if(key!==stripKey){stripKey=key;el.innerHTML=P.guns.map(g=>`<span class="sg">${gunImg(g.id,g.evo)}<span class="pips">${[1,2,3,4].map(i=>`<i class="${g.evo||i<=g.l?'on':''}"></i>`).join('')}</span></span>`).join('')}
 el.classList.toggle('off',E.arm>0);P.guns.forEach((g,i)=>{const s=el.children[i];if(s)s.classList.toggle('hot',!!WEAPONS[g.id].front&&locked()&&!(E.arm>0))})}
