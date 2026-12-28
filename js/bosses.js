'use strict';
// ───────────── Boss fights: every attack is marked, always leaves a way out, and always comes in the same order ─────────────
// The road has three lanes: 0 left, 1 middle, 2 right, as you drive. The moves are in BOSS_PLAN (data.js) and the timing in BOSS (config.js).
const laneMid=(k,l)=>(l-1)*T.W[k]*2/3,laneHalf=k=>T.W[k]/3,laneOf=c=>clamp(Math.floor((c.d+T.W[c.k])/(T.W[c.k]*2/3)),0,2);
// Near misses go your way: the edge of a bad lane does not count
const inLane=l=>Math.abs(me.d-laneMid(me.k,l))<laneHalf(me.k)-BOSS.near||l!==1&&laneOf(me)===l&&Math.abs(me.d)>laneHalf(me.k)+BOSS.near;
let bz=[]; // attacks on the road right now, kept relative to you, so braking or speeding up never helps: changing lane does
const planOf=b=>BOSS_PLAN[b.type][b.phase];
// Where the boss drives: over the lane it is about to hit, and closer while it is open
function follow(b,dt,far,close){const ms=absS(me),m=b.beat||b.last;b.ph+=dt;b.hitT=Math.max(0,b.hitT-dt);b.gap=lerp(b.gap,b.open>0?close:far,Math.min(1,dt*1.6));b.s=dt?Math.max(b.s-dt*4,lerp(b.s,ms+b.gap,Math.min(1,dt*5))):ms+b.gap;
 let want=Math.sin(b.ph*.8)*2;if(b.open>0)want=0;else if(m&&m.kind==='lane'){const i=m.lanes.indexOf('X');want=m.lanes==='X.X'?Math.sin(b.ph*7)*2.4:laneMid(me.k,i)}else if(m&&m.kind==='wall')want=laneMid(me.k,m.lanes.indexOf('.'))*.6;else if(m&&m.kind==='sweep')want=laneMid(me.k,(+m.lanes[Math.min(2,m.done||0)])-1);
 b.off=lerp(b.off,want,Math.min(1,dt*3.4));b.trail.unshift(b.off);b.trail.length=Math.min(b.trail.length,40)}
function bossPlan(b,dt){if(E.arm>0||mode!=='race')return;const ph=SHIELD.at.length-b.gates.length;if(ph!==b.phase){b.phase=ph;b.seen=false;b.at=0;b.beat=b.last=null;b.open=0;b.wait=1.5;bz=[]}
 const F=BOSS.warn[b.phase]/Math.min(1.25,.85+b.rate*.15);bossHits(b,dt);
 if(b.open>0){if((b.open-=dt)<=0){b.wait=.5}return}
 if(b.beat){const m=b.beat;m.t-=dt;if(m.t<=0){strike(b,m);b.last=m;b.beat=null}return}
 if(bz.some(z=>z.k!=='lane'&&z.rel>1.5||z.k==='lane'))return;if((b.wait-=dt)>0)return;
 const pl0=planOf(b);if(b.at>=pl0.length){b.at=0;b.last=null;b.seen=true;b.open=BOSS.open[b.phase];flash('It is open, hit it',1.1);sfx('good');return}
 const[name,kind,lanes]=pl0[b.at++],t=kind==='wall'||kind==='quake'?F*.62:F;b.beat={name,kind,lanes,t,t0:t};beep(kind==='lane'?330:kind==='sweep'?392:262,.12);
 if(kind==='lane')[...lanes].forEach((c,l)=>{if(c==='X')bz.push({k:'lane',l,t:F,t0:F})});if(kind==='sweep')[...lanes].forEach((c,i)=>bz.push({k:'lane',l:c-1,t:F+i*BOSS.sweep,t0:F+i*BOSS.sweep,n:i+1}))}
function strike(b,m){b.hitT=.35;b.wait=BOSS.pause[b.phase];if(m.kind==='wall'||m.kind==='quake')bz.push({k:m.kind,lanes:m.lanes,rel:Math.max(12,b.s-absS(me)-(b.type==='rig'?8.8:1)),v:BOSS.wall[b.phase],pad:m.kind==='quake'?1:-1})}
function struck(kind){if((P.bossT||0)>time||me.dead)return;P.bossT=time+BOSS.safe;hurtMe(BOSS.dmg,kind);E.log.bossHits=(E.log.bossHits||0)+1}
function bossHits(b,dt){for(const z of bz){
  if(z.k==='lane'){z.t-=dt;if(z.t<=0&&!z.on){z.on=1;if(b.last&&b.last.kind==='sweep')b.last.done=z.n;if(!calm)shake=Math.min(1,shake+.4);sfx('boom');for(let i=1;i<14;i+=3){const p=roadAt(absS(me)+i,laneMid((me.k+i)%T.n,z.l));if(!sim)fireball(p,1.7)}}
   if(z.on&&z.t>-.12&&inLane(z.l)&&!(me.air&&me.y-roadY(me)>1.4))struck('blast');continue}
  const was=z.rel;z.rel-=z.v*dt;if(z.pad>=0&&was-3.6>0&&z.rel-3.6<=0&&Math.abs(me.d-laneMid(me.k,z.pad))<laneHalf(me.k)+.6&&!me.air){me.boost=Math.max(me.boost,1.1);sfx('boost');puffAt(me,12,0xffc93c)}
  if(was>0&&z.rel<=0&&!(me.air&&me.y-roadY(me)>1.6)){if(z.k==='quake'){if(!(me.boost>0||P.ramT>0))struck('wave')}else if(Math.abs(me.d-laneMid(me.k,z.lanes.indexOf('.')))>laneHalf(me.k)+BOSS.near)struck('shot')}}
 bz=bz.filter(z=>z.k==='lane'?z.t>-.3:z.rel>-6)}
// A lane that will not be hit next. Used by the simulated driver in the tests.
function bossSafe(){const l=bz.filter(z=>z.k==='lane').sort((a,b)=>a.t-b.t),w=bz.find(z=>z.k!=='lane'&&z.rel>0),m=boss&&boss.beat;if(w)return w.k==='quake'?1:w.lanes.indexOf('.');if(l.length){if(l[0].n&&l.length===3)return l[2].l;if(l[0].n)return[0,1,2].find(i=>!l.some(z=>z.l===i))??l[l.length-1].l;const s=[0,1,2].filter(i=>!l.some(z=>z.l===i));return s.sort((a,b)=>Math.abs(a-laneOf(me))-Math.abs(b-laneOf(me)))[0]}if(m)return m.kind==='quake'?1:m.lanes.indexOf('.');return null}

// ── Drawing the marks on the road
function laneStrip(l,a,b,col,al,up,in0=.12){const s0=absS(me);for(let i=a;i<b;i++){const k=((Math.floor(s0+i)%T.n)+T.n)%T.n;if(T.ty[k]==='g'||T.ty[(k+1)%T.n]==='g')continue;const m=laneMid(k,l),h=laneHalf(k)-in0,f=al*Math.min(1,(i-a+1)/2,(b-i)/3);quad(roadAt(s0+i,m-h),roadAt(s0+i,m+h),roadAt(s0+i+1,m-h),roadAt(s0+i+1,m+h),col,f,up)}}
function arrowAt(rel,l,col,al){const s=absS(me)+rel,k=((Math.floor(s)%T.n)+T.n)%T.n;if(T.ty[k]==='g')return;const m=laneMid(k,l),w=Math.min(2.1,laneHalf(k)*.7),P4=(u,v)=>roadAt(s+u,m+v);quad(P4(0,-w),P4(1.1,0),P4(-.55,-w),P4(.55,0),col,al,.16);quad(P4(0,w),P4(1.1,0),P4(-.55,w),P4(.55,0),col,al,.16)}
function bossDraw(){if(!boss||boss.hp<=0||mode==='menu'){bz=[];return}const t=performance.now()/1000,ln=bz.filter(z=>z.k==='lane');
 for(const z of ln){const f=clamp(1-z.t/z.t0,0,1),last=z.t<.3&&z.t>0&&Math.sin(t*45)>0;if(z.t>0){laneStrip(z.l,-3,16,last?0xffffff:0xff3f8a,last?.6:.2+.42*f,.1);laneStrip(z.l,16-19*f,16-19*f+2,0xffffff,.8,.13)}else laneStrip(z.l,-3,16,0xffe0a0,.85*clamp(1+z.t*3.4,0,1),.14)}
 if(ln.length&&ln[0].t>0){const sw=ln.some(z=>z.n);for(let l=0;l<3;l++)if(!ln.some(z=>z.l===l&&z.t>0)||sw&&ln.length===3&&ln[2].l===l&&ln[0].t>0)for(let i=0;i<3;i++)arrowAt(3+i*3.4+(t*6)%3.4,l,0xffc93c,.95)}
 for(const z of bz)if(z.k!=='lane'){const s=absS(me)+z.rel,k=((Math.floor(s)%T.n)+T.n)%T.n;if(z.k==='wall'){for(let l=0;l<3;l++){if(z.lanes[l]!=='X'){for(let i=0;i<2;i++)arrowAt(z.rel-4+i*2.6,l,0xffc93c,.95);continue}const m=laneMid(k,l),h=laneHalf(k)-.5;for(let i=0;i<4;i++){const p=roadAt(s,m-h+i/3*2*h),y=p.y+1.2+Math.sin(t*9+i+l*2)*.22;dot3(p.x,y,p.z,4,0xff3f8a,.7);pl.foeShot.put(p.x,y,p.z,0,t*3,0,1.7,1.7,1.7,0xff3f8a);pl.foeCore.put(p.x,y+.4,p.z,0,0,0,1.6,1.6,1.6,0xffffff)}
    const A=roadAt(s-.5,m-h-.4),B=roadAt(s-.5,m+h+.4),C=roadAt(s+.5,m-h-.4),D=roadAt(s+.5,m+h+.4);quad(A,B,C,D,0xff3f8a,.55,.12)}}
  else{for(let i=-8;i<=8;i++){const p=roadAt(s,i/8*T.W[k]);dot3(p.x,p.y+.9,p.z,3.4,0xff5a3a,.75);cloud(p.x,p.y+.7+Math.abs(Math.sin(t*11+i*1.7))*.8,p.z,2.6,1,.62,.45,.8,i,.4)}for(const o of[-.6,.6]){const A=roadAt(s+o,-T.W[k]),B=roadAt(s+o,T.W[k]),C=roadAt(s+o+.5,-T.W[k]),D=roadAt(s+o+.5,T.W[k]);quad(A,B,C,D,0xff3f8a,.8,.14)}if(z.rel>3.6){laneStrip(1,z.rel-5.5,z.rel-1.5,0xffc93c,1,.13,.4);arrowAt(z.rel-4.4,1,0x10303a,1);arrowAt(z.rel-3.2,1,0x10303a,1)}}}
 if(boss.open>0){const f=.6+.4*Math.sin(t*10);for(const q of boss.pts)pl.ring.put(q.x,q.y-1,q.z,0,0,0,q.r*(1.25+f*.2),1,q.r*(1.25+f*.2),0xffc93c)}}

// ── The move chart: what it is doing now and what comes next, always in the same order
const cellsHtml=(k,l)=>`<span class="cel ${k}">${[0,1,2].map(i=>{if(k==='sweep')return`<i class="x">${l.indexOf(String(i+1))+1}</i>`;if(k==='open')return'<i class="ok"></i>';return`<i class="${k==='quake'&&i===1?'pad':l[i]==='X'?'x':'ok'}"></i>`}).join('')}</span>`;
let bmKey='';
function bossHud(b){const p=planOf(b),n=b.open>0?p.length:b.beat||bz.length?b.at-1:b.at,key=[b.phase,n,b.open>0,!!b.beat,bz.length>0].join();if(key===bmKey)return;bmKey=key;const seq=[...p,['Open','open','']],now=b.open>0?p.length:Math.min(n,p.length),live=b.open>0||b.beat||bz.length;
 $('bmove').className=b.open>0?'open':live?'live':'';$('bmove').innerHTML=`<b>${b.open>0?'Open: hit it now':live?p[Math.max(0,n)][0]:'Get ready'}</b><div>${seq.map((m,i)=>`<span class="mv${i===now&&live?' on':i<now?' was':''}">${cellsHtml(m[1],m[2])}</span>`).join('')}</div>`}
const movesHtml=type=>{const seen={};for(const ph of BOSS_PLAN[type])for(const[n,k,l]of ph)if(!seen[k])seen[k]=[n,l];return`<ul class="moves">${Object.entries(seen).map(([k,[n,l]])=>`<li>${cellsHtml(k,l)}<div><b>${n}</b><span>${MOVE_HELP[k]}</span></div></li>`).join('')}<li class="good">${cellsHtml('open','')}<div><b>Open</b><span>It rests. Get close: you do more than double damage.</span></div></li></ul>`};

// ── Practice: the boss that beat you, with the same car and weapons, as often as you like
let lastBoss=null;
const practise=()=>{if(!lastBoss)return;const l=lastBoss;startEvent({...l.spec,quick:1},newPlayer({car:l.car,parts:{...l.parts},guns:l.guns.map(g=>({...g})),tough:l.tough}),(r,e)=>{ui(`<div class="panel"><div class="head"><h2>${esc(r.text)}</h2><span class="purse">Practice</span></div>${starBlock(r)}<p class="prac">You were hit by ${e.log.bossHits||0} of its attacks. Its moves always come in this order.</p>${BOSS_PLAN[e.boss].map((ph,i)=>`<div class="plan"><b>Part ${i+1}</b><div>${ph.map(m=>`<span class="mv">${cellsHtml(m[1],m[2])}<small>${m[0]}</small></span>`).join('')}</div></div>`).join('')}<div class="go">${btn('practise','Practise again','yellow')}${btn('garage:run','Go again','red')}${btn('back','Back')}</div></div>`,'card1');backTo='over'})};
