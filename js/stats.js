'use strict';
// ───────────── Play data: what happened, so we can tune the game from facts ─────────────
// Every event, run and choice becomes one small record. They stay in this browser, and on the
// game's own Claude page they are also saved with the page, where only its owner can read them.
let log=[];try{log=JSON.parse(localStorage.getItem('skid-island-log')||'[]')}catch(e){}
let logDb=null,logBusy=false;const r1=v=>Math.round(v*10)/10,tidy=o=>{const q={};for(const k in o)if(o[k]>0)q[k]=r1(o[k]);return q};
const keepLog=()=>{if(log.length>700)log=log.slice(-700);try{localStorage.setItem('skid-island-log',JSON.stringify(log))}catch(e){log=log.slice(-250)}};
function note(o){if(save.stats===false||sim||window.__hold&&!window.__log)return;const at=Date.now();log.push({id:at.toString(36)+Math.random().toString(36).slice(2,6),at:new Date(at).toISOString(),build:BUILD,v:VERSION,...o});keepLog();syncLog()}
async function syncLog(){if(!logDb||logBusy)return;logBusy=true;try{for(;;){const o=log.find(x=>!x.sent);if(!o)break;const{sent,...body}=o;await logDb.doc('plays/'+o.id).set(body);o.sent=1;keepLog()}}catch(e){/* not allowed or offline: the record stays here and is tried again later */}logBusy=false}
if(window.claude&&window.claude.use)window.claude.use('db').then(d=>{logDb=d;syncLog()}).catch(()=>{});
const newLog=()=>({in:{},out:{},last:'',jumps:0,bad:0,boosts:0,walls:0,falls:0,tips:[],t:0,frames:0,ms:new Uint16Array(101),slow:0,dist:0,shield:0,armedAt:0,strips:0,locks:0,lockT:0,aimT:0,plate:0,hp0:P?Math.round(P.hp):0});
let by=''; // which weapon is doing the damage right now
const addTo=(o,k,n)=>{o[k]=(o[k]||0)+n};
const trackTag=()=>T.def.gen?'gen:'+T.def.look+':'+T.def.gen:T.def.id;
function noteEvent(end){const L=E.log;note({kind:'event',run:run&&E.after===afterEvent?run.id||'':'',mode:E.quick?'quick':run&&run.daily?'daily':'run',type:E.type,boss:E.boss||'',track:trackTag(),wx:W.id,twist:E.twist||'',danger:!!E.danger,stage:E.depth,diff:E.diff,heat:E.heat,car:P.car,carLevel:carLevel(P.car),level:meta.level,
 guns:Object.fromEntries(P.guns.map(g=>[g.id,g.l+(g.evo?10:0)])),parts:{...P.parts},result:end,stars:E.res?E.res.stars:0,text:E.res?E.res.text:'',secs:r1(L.t),hpStart:L.hp0,hpEnd:Math.round(P.hp),hpMax:P.S.maxhp,hurtBy:tidy(L.in),lastHit:L.last,damageBy:tidy(L.out),kills:E.kills,ramKills:E.ramKills,specials:E.specials,scrap:Math.round(E.scrap),
 aimed:Math.round(L.aimT/Math.max(1,L.t)*100),lockedPct:Math.round(L.lockT/Math.max(1,L.t)*100),locks:L.locks,armedAt:L.armedAt,strips:L.strips,shieldSecs:r1(L.shield),plateMax:P.S.plate,plateUsed:Math.round(L.plate),marks:Object.fromEntries(P.guns.map(g=>[g.id,gunMark(g.id)])),
 drift:r1(E.drift),boosts:L.boosts,jumps:L.jumps,tricks:E.tricks,badLandings:L.bad,air:r1(E.air),walls:L.walls,falls:L.falls,avgSpeed:Math.round(L.dist/Math.max(1,L.t)*4.6),bestLap:me&&me.best?r1(me.best):0,tips:L.tips,fps:Math.round(L.frames/Math.max(.1,L.t2||.1)),fpsLow:lowFps(L.ms),quality:QL,px:Math.round(R.getPixelRatio()*100)/100,screenHz:HZ,slowFrames:Math.round(L.slow/Math.max(1,L.frames)*100),gfx:GFX,bossHits:L.bossHits||0,bossPart:boss?boss.phase+1:0,input:lastIn,view:save.view,screen:innerWidth+'x'+innerHeight})}
const itemTag=i=>i.k==='gun'?'gun:'+i.id+(i.evo?'+':''):'part:'+i.id;

// ── Turning records into answers
const evs=f=>log.filter(o=>o.kind==='event'&&(!f||f(o))),pct=(a,b)=>b?Math.round(a/b*100)+'%':'',avg=(l,f)=>l.length?l.reduce((a,x)=>a+f(x),0)/l.length:0;
const HURT={touch:'Hit by enemies',shot:'Shots',blast:'Explosions and mines',wave:'Shockwaves',wall:'Walls',hazard:'Road dangers',fall:'Falls and bad landings',crush:'Road roller'};
const sumMaps=(l,f)=>{const s={};for(const o of l)for(const k in f(o)||{})addTo(s,k,f(o)[k]);return Object.entries(s).sort((a,b)=>b[1]-a[1])};
const table=(h,rows)=>rows.length?`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p>Nothing to show yet.</p>';
const bars=l=>{const t=l.reduce((a,x)=>a+x[1],0),m=l.length?l[0][1]:1;return l.length?`<ul class="bars">${l.slice(0,10).map(x=>`<li><span>${esc(x[0])}</span><div><i style="width:${x[1]/m*100}%"></i></div><b>${pct(x[1],t)}</b></li>`).join('')}</ul>`:'<p>Nothing to show yet.</p>'};
function statsPage(){const e=evs(),runs=log.filter(o=>o.kind==='run'),picks=log.filter(o=>o.kind==='pick'),done=e.filter(o=>o.result!=='quit');
 if(!e.length)return'<p>Finish an event and the numbers appear here: what you pass, what hurts you, and which weapons do the work.</p>';
 const types=[...new Set(done.map(o=>o.type))].map(t=>{const l=done.filter(o=>o.type===t);return[EVENTS[t].name,l.length,pct(l.filter(o=>o.result==='pass').length,l.length),avg(l,o=>o.stars).toFixed(1),Math.round(avg(l,o=>o.hpStart-o.hpEnd)),Math.round(avg(l,o=>o.secs))+' s']}).sort((a,b)=>b[1]-a[1]);
 const off={},got={};for(const p of picks){for(const i of p.offered||[])addTo(off,i,1);if(p.took)addTo(got,p.took,1)}
 const nm=i=>{const[k,id]=i.replace('+','').split(':');return k==='gun'?WEAPONS[id].name:PART[id]?PART[id].name:i},pr=Object.keys(off).map(i=>[nm(i),off[i],got[i]||0,pct(got[i]||0,off[i])]).sort((a,b)=>b[1]-a[1]).slice(0,14);
 const ends=sumMaps(runs.filter(o=>!o.won),o=>({['Event '+(o.stage+1)+(o.lastType?', '+EVENTS[o.lastType].name:'')]:1}));
 return`<div class="kpis">${[[runs.length,'runs finished'],[pct(runs.filter(o=>o.won).length,runs.length)||'0%','runs won'],[runs.length?avg(runs,o=>o.stage+1).toFixed(1):'0','average event reached'],[Math.round(avg(done,o=>o.fps||60)),'frames a second']].map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
 <h3>Events</h3>${table(['Type','Played','Passed','Stars','Health lost','Time'],types)}
 <h3>What hurts you</h3>${bars(sumMaps(e,o=>o.hurtBy).map(x=>[HURT[x[0]]||x[0],x[1]]))}
 <h3>What does your damage</h3>${bars(sumMaps(e,o=>o.damageBy).map(x=>[WEAPONS[x[0]]?WEAPONS[x[0]].name:{ram:'Ramming',special:'Specials',parts:'Parts'}[x[0]]||x[0],x[1]]))}
 <h3>Where runs end</h3>${bars(ends)}<h3>Weapons and parts you take</h3>${table(['Name','Offered','Taken','Rate'],pr)}
 <h3>Jumps</h3><p>${e.reduce((a,o)=>a+(o.jumps||0),0)} jumps, ${e.reduce((a,o)=>a+(o.tricks||0),0)} tricks, ${e.reduce((a,o)=>a+(o.badLandings||0),0)} bad landings.</p>
 <div class="go">${btn('copyLog','Copy all the data')}${btn('statsOn',save.stats===false?'Recording is off':'Recording is on')}</div><p id="logMsg" role="status">${logDb?'Saved with this page, so Claude can read it when you ask for a balance check.':'Kept in this browser. Copy it and paste it to Claude for a balance check.'}</p>`}
