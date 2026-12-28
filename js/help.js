'use strict';
// ───────────── Explaining the game: briefings, on-screen controls and hints ─────────────
if(!meta.learn)meta.learn={};
const learned=k=>meta.learn[k]||0,learn=k=>{meta.learn[k]=learned(k)+1};
let lastIn=touch?'touch':'keys'; // what the player is using right now, so hints name the right button
addEventListener('keydown',()=>{lastIn='keys'},true);addEventListener('pointerdown',e=>{if(e.pointerType==='touch')lastIn='touch'},true);
const CTL={ // [what it does, keyboard, touch, gamepad, keys to light up, touch button to light up]
 gas:['Drive','↑ or W','','RT',['ArrowUp','KeyW'],''],steer:['Steer','← →  or  A D','◀ ▶','Left stick',['ArrowLeft','ArrowRight','KeyA','KeyD'],'L'],
 drift:['Drift, let go to boost','Space','Drift','X',['Space','ShiftLeft'],'D'],brake:['Brake','↓ or S','Brake','LT',['ArrowDown','KeyS'],'B'],special:['Special, when full','E','Special','Y',['KeyE','KeyX'],'S']};
const col=()=>lastIn==='touch'||(showPads&&lastIn!=='pad')?2:lastIn==='pad'?3:1;
const ctl=k=>`<kbd>${CTL[k][col()]}</kbd>`;
const controlsList=()=>`<ul class="ctl">${Object.keys(CTL).filter(k=>CTL[k][col()]).map(k=>`<li>${ctl(k)}<span>${CTL[k][0]}</span></li>`).join('')}${col()===2?'<li><kbd>Auto</kbd><span>The car drives forward by itself</span></li>':''}</ul>`;

// What to do in each event. Numbers come from the event itself, so they are always right.
const lapsN=t=>E&&mode!=='menu'&&E.laps<99?E.laps:t||'3 to 5';
const GUIDE={
 sprint:{do:()=>[`Race ${lapsN()} laps against seven rivals.`,`Drift through the bends, then let go for a boost. That is how you pass people.`],lose:d=>`You finish below ${nth(DIFF[d].need)}.`},
 brawl:{do:()=>[`Race ${lapsN()} laps. Everyone is armed, including you.`,'Point your car at a rival and your guns fire. Hold them there to lock on for more damage.','Wrecked rivals come back after a few seconds.'],lose:d=>`You finish below ${nth(DIFF[d].need)}, or run out of health.`},
 knockout:{do:()=>['When the clock at the top reaches zero, the car in last place is out. Then it starts again.','A pink cross floats over the car that would go next. Stay ahead of it.','The first wait is the longest. After that they get shorter.'],lose:d=>`You go out before the last ${DIFF[d].need}.`},
 swarm:{do:()=>['Keep driving until the timer reaches zero.','Enemies come from the front. Point the car at them and your guns fire.','While you boost, you smash through small enemies without getting hurt.'],lose:'You run out of health.'},
 hunt:{do:()=>['Chase the black cars ahead. They are dark dots on the map.','Get close and your guns do the work. Ramming helps too.','Watch out for the mines they drop.'],lose:'Too many targets are left when the timer ends.'},
 getaway:{do:()=>[`Drive ${lapsN('2 to 4')} laps. You do not have to wreck anyone.`,'The police try to ram you. Stay fast, and boost to get away.','Police come from behind. Weapons that work all round are best here, or brake and line one up.'],lose:'You run out of health.'},
 drift:{do:()=>[`Hold ${ctl('drift')} and steer through the bends to score points.`,'The longer you keep drifting, the more each second is worth.'],lose:'Your score is too low when the timer ends.'},
 outrun:{do:()=>['Stay ahead of the road roller until the timer ends.','The top left shows how far behind you it is.','Steer around the slow cars.'],lose:'You run out of health. Being caught costs a lot of it.'},
 trial:{do:()=>[`Drive ${lapsN('3 or 4')} laps on your own.`,'Only your best lap counts, so use the first one to learn the bends.'],lose:'All your laps are too slow.'},
 boss:{do:()=>[...((E&&BOSS_TIPS[E.boss])||['Point the car at the boss and your guns fire.','Red circles on the road are about to explode. Drive out of them.'])],lose:'It gets away when the timer ends, or you run out of health.'}};
const BOSS_TIPS={rig:['Get behind the truck and point your car at it.','Its shield goes up twice. Drift or boost to charge your shots, and they will break it.','Red circles on the road are about to explode. Drive out of them.','Steer around the mines it drops.'],
 heli:['Keep driving. It stays ahead of you. Point the car at it to shoot.','Red circles on the road are about to explode. Drive out of them.','Pink shots hurt. Slip between them.'],
 crab:['Stay behind the crab and point your car at it to shoot.','When a claw slams down, a ring races along the road. Be boosting when it reaches you and it cannot hurt you.','Its shots always leave a gap.']};
const guideHtml=(t,d=E&&mode!=='menu'?E.diff:meta.diff)=>{const g=GUIDE[t],lose=typeof g.lose==='function'?g.lose(d):g.lose;return`<ol class="todo">${g.do().map(x=>`<li>${x}</li>`).join('')}</ol><dl class="rules"><dt>You fail if</dt><dd>${lose}</dd></dl>${starRows(starRules(E&&mode!=='menu'?starCtx(E):{type:t,diff:d}))}`};
const gunLine=t=>EVENTS[t].fight?'<span class="tag hot">Shooting: aim by pointing your car</span>':'<span class="tag">Driving only: no shooting in this one</span>';

// ── The briefing. Shown the first two times you meet an event, or always if you ask for it in Options.
const briefKey=()=>'ev_'+E.type+(E.type==='boss'?'_'+E.boss:'');
const wantBrief=()=>save.brief==='always'||(save.brief!=='never'&&learned(briefKey())<2)||(E.twist&&!learned('tw_'+E.twist));
screens.brief=()=>{const inRun=E.after===afterEvent;ui(`<div class="panel"><h2>${icon(E.type)}${E.type==='boss'?BOSSES[E.boss].name:E.def.name}</h2>${showEvent(E.type,E.boss)}${gunLine(E.type)}${guideHtml(E.type)}
 ${E.twist||E.danger?`<p class="note">${E.twist?`<b>${TWISTS[E.twist][0]}:</b> ${TWISTS[E.twist][1]} `:''}${E.danger?'<b>Danger:</b> tougher enemies, but a rare part if you make it.':''}</p>`:''}
 ${stat('races')<4?`<h3>Controls</h3>${controlsList()}`:kit('Controls',controlsList())}${inRun&&learned('hpnote')<2?'<p class="note"><b>Your health carries over</b> to the next event. If the car is wrecked, the run ends.</p>':''}
 <div class="go">${btn('begin',lastIn==='keys'&&!showPads?'Start (Enter)':'Start','red')}${btn('unbegin','Back')}</div></div>`,'brief')};
ACT.begin=()=>{if(mode!=='brief')return;learn(briefKey());if(E.twist)learn('tw_'+E.twist);if(E.after===afterEvent)learn('hpnote');keep();mode='count';ui(null);$('hud').hidden=false;$('pads').hidden=!showPads;sfx('click')};
ACT.unbegin=()=>{if(mode!=='brief')return;const r=E.after===afterEvent;if(E.def.stop)E.def.stop();clearFight();mode='menu';$('hud').hidden=$('pads').hidden=true;backdrop();r?screens.route():screens.quick()};
function openBrief(){if(!wantBrief())return;mode='brief';$('hud').hidden=$('pads').hidden=true;screens.brief()}
addEventListener('keydown',e=>{if(mode==='brief'&&(e.code==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();ACT.begin()}},true);

// ── The coach: one hint at a time, only when it looks like you need it
let tipT=0,tipK='',coach={};
function tip(k,html,light,secs){if(tipT>0&&tipK!==k&&k!=='wrong')return false;$('tip').innerHTML=html;$('tip').hidden=false;tipK=k;tipT=secs||3.5;if(E&&E.log&&!E.log.tips.includes(k))E.log.tips.push(k);lightUp(light);return true}
function lightUp(k){for(const q of['L','R','B','D','S'])$('p'+q).classList.toggle('hint',!!k&&(CTL[k][5]===q||(k==='steer'&&q==='R')));for(const el of $('keys').children)el.classList.toggle('hint',el.dataset.k===k)}
function tipOff(){tipT=0;tipK='';$('tip').hidden=true;lightUp('')}
function coachReset(){coach={t:0,slow:0,wall:0,back:0,full:0,held:0,noDrift:0,said:{}};tipOff();$('goal').textContent=(E.type==='boss'?BOSSES[E.boss].name+': ':'')+goalText(E.type,E.diff);drawKeys()}
function drawKeys(){$('keys').innerHTML=Object.keys(CTL).map(k=>`<div data-k="${k}">${ctl(k)}<span>${{gas:'Drive',steer:'Steer',drift:'Drift, then let go',brake:'Brake',special:'Special'}[k]}</span></div>`).join('');coach.col=col()}
function coachStep(dt){ // called while driving, in real time
 const wait=mode==='race'&&E.arm0>2&&E.arm>0;if(wait)$('goal').textContent=`Weapons live in ${Math.ceil(E.arm)}. A drift boost starts them now`;
 $('goal').hidden=!wait&&!(mode==='count'||E.arm0<=2&&(mode==='race'&&E.t<2.5&&E.type!=='knockout'));
 const auto=save.keys!=='always'&&save.keys!=='off',beginner=stat('races')<4;if(coach.col!==col())drawKeys();
 $('keys').hidden=save.keys==='off'||showPads&&lastIn!=='pad'||(auto&&!beginner&&!(tipT>0&&CTL[tipK]));$('keys').querySelector('[data-k=special]').hidden=$('spw').hidden;
 for(const el of $('keys').children)el.classList.toggle('on',CTL[el.dataset.k][4].some(c=>keys[c]));
 if(tipT>0&&(tipT-=dt)<=0)tipOff();if(mode!=='race'||paused||me.dead){if(mode==='done'&&tipT>0)tipOff();return}
 const c=coach,once=(k,html,light,secs)=>{if(!learned('tip_'+k)&&tip(k,html,light,secs||4.5)){learn('tip_'+k);keep()}},T0=T,D=T.D[me.k],along=me.vx*D[0]+me.vz*D[1],sp=Math.hypot(me.vx,me.vz);c.t+=dt;
 const drifting=me.hand&&me.slip>3.5;c.noDrift=drifting?0:c.noDrift+dt;
 // things that are plainly going wrong
 c.back=along<-4&&!me.air&&me.spinT<=0?c.back+dt:0;if(c.back>.9)tip('wrong','Wrong way. Turn around.','steer',1.2);
 c.slow=sp<4&&!me.air?c.slow+dt:0;
 if(c.slow>1.3&&!me.gas&&!me.brk&&!showPads)tip('gas',`Hold ${ctl('gas')} to drive`,'gas',1.5);
 else if(c.slow>3.2)tip('stuck',showPads?`Stuck? Hold ${ctl('brake')} to back up, or pause and choose Back on the road`:'Stuck? Press <kbd>R</kbd> to get back on the road','',2.5);
 if(tipK==='gas'&&me.gas&&sp>8)tipOff();
 c.wall=Math.abs(me.d)>T.W[me.k]-1.2&&sp>6?c.wall+dt:Math.max(0,c.wall-dt*.6);if(c.wall>1.7){c.wall=0;tip('steer',`Steer with ${ctl('steer')}. Scraping the wall slows you down`,'steer',3)}
 // drifting and boosting are the heart of the game
 const need=E.type==='drift'?5:learned('boost')<3?9:learned('boost')<12?26:1e9,bend=Math.abs(T0.K[(me.k+7)%T0.n])>.032;
 if(c.noDrift>need&&bend&&sp>14&&!me.air){c.noDrift=need*.35;tip('drift',`Hold ${ctl('drift')} while you turn to drift`,'drift',3)}
 c.held=me.charge>=.98?c.held+dt:0;if(c.held>.7&&learned('boost')<8)tip('drift',`Now let go of ${ctl('drift')} to boost`,'drift',1.4);
 if(P.sp>=1&&!$('spw').hidden||P.sp>=1&&!$('pS').hidden){c.full+=dt;if(c.full>(learned('special')<3?2.5:14)){c.full=-16;tip('special',`${SPECIALS[carById(P.car).sp][0]} is ready. Press ${ctl('special')}`,'special',4)}}else c.full=0;
 // first time you meet something
 if(boss&&boss.sh>0&&!drifting&&P.over<=0)tip('shield',`Shield up. ${ctl('drift')} to drift: charged shots break it`,'drift',2.5);
 if(E.def.fight&&E.arm<=0&&c.t>3.5)once('guns','Point your car at an enemy to shoot. Drift to aim wider and lock on faster','',5);
 if(gems.length&&E.after===afterEvent)once('gems','Drive over the yellow gems. They are scrap, which buys repairs and parts','',5);
 if(zones.some(z=>z.team&&z.k==='bomb'))once('bomb','Red circles are about to explode. Drive out of them','',4);
 if(zones.some(z=>z.team&&z.k==='mine'&&dist2(z,me)<900))once('mine','Red mines on the road. Steer around them','',4);
 for(const q of T0.notes||[])if(!'jhLR'.includes(q.c)&&(q.k-me.k+T0.n)%T0.n<20)once('pc_'+q.c,PIECE[q.c].name+'. '+PIECE[q.c].tip,'',4.5);
 if(T0.gaps.some(J=>(J.g-me.k+T0.n)%T0.n<22)&&sp>10)once('jump',`Jump ahead. In the air, tap ${ctl("steer")} to spin or hold ${ctl("drift")} to flip. Let go before you land`,'',5);
 if(learned('tip_jump')&&learned('trick')<2&&me.air&&me.airT>.1&&me.airT<.2)tip('trick',`Hold ${ctl('steer')} to spin, ${ctl('drift')} to flip, then let go`,'',1.6);
 if((T0.kicks||[]).some(q=>q.k-me.k>4&&q.k-me.k<24)&&sp>16)once('kick','Orange ramps are optional. Take one, do a trick and land it for a boost','',4.5);
 for(const h of T0.haz||[])if((h.k-me.k+T0.n)%T0.n<16)once('haz_'+T0.def.look,h.kind==='roll'?HAZ[T0.def.look][1]+' ahead. Go round the open side':HAZ[T0.def.look][1]+' ahead. A pink cross means that side is shut. Drive under the yellow arrow','',4);
 if((T0.strips||[]).some(q=>(q.k-me.k+T0.n)%T0.n<16))once('strip','Yellow arrows on the road give you a free boost','',3.5);
 if(rough(me)&&!P.S.dirt)once('dirt','Dirt is slippery, so turn in early','',3.5);
 if(P.hp<P.S.maxhp*.3&&!c.said.hp&&tip('hp',E.after===afterEvent?'Health is low. Take it easy and repair at the pit stop afterwards':'Health is low. Keep away from enemies','',3.5))c.said.hp=1}

// ── How to play
let howTab='basics';
screens.how=t=>{howTab=t||howTab;const tabs=[['basics','Basics'],['events','Event types'],['signs','Road signs'],['words','What things mean']];let h='';
 if(howTab==='basics')h=`<div class="pg basics">`+sections(`<h3>Controls</h3>${controlsList()}<h3>Drifting is everything</h3><ol class="todo"><li>Hold ${ctl('drift')} while you steer into a bend.</li><li>The bar by your speed fills up. Yellow means it is ready.</li><li>Let go, and the car shoots forward.</li></ol><p>A charged drift also makes your guns fire faster, and boosting smashes through small enemies.</p>
  <h3>Jumps and tricks</h3><ol class="todo"><li>In the air, hold ${ctl('steer')} to spin or ${ctl('drift')} to do a backflip.</li><li>Let go and the car straightens itself. Land straight for a boost, scrap and special charge.</li><li>Land in the middle of a trick and you lose speed and a little health.</li></ol><p>Landing also hurts enemies close to you, and the scrap over a jump can only be picked up in the air.</p><h3>How a run works</h3><ol class="todo"><li>Pick one of the event cards.</li><li>Finish it to earn scrap and a new weapon or part.</li><li>Repair and shop at the pit stop, then pick the next event.</li><li>There are 8 events. The 4th and the last are bosses.</li></ol><p>Your health carries over between events. If the car is wrecked, the run ends, but you keep your bolts, levels and unlocks.</p>`)+'</div>';
 if(howTab==='events')h=`<div class="hev"><div class="evs">${Object.entries(EVENTS).map(([k,e])=>`<button data-a="howev:${k}" aria-pressed="${k===howEv}">${icon(k)}${e.name}</button>`).join('')}</div><section>${showEvent(howEv)}${gunLine(howEv)}${guideHtml(howEv)}</section></div>`;
 if(howTab==='signs')h=signsPage();
 if(howTab==='words')h=`<ul class="rows words pg">${[['Scrap','Money for this run only. Spend it at pit stops.'],['Bolts','Money you keep. Buy cars in the Garage and upgrades in Progress, Workshop.'],['Parts','Upgrades for this run, such as more speed or armour.'],['Weapons','Fire by themselves when an enemy is in front of your car. Some work all round. Finding the same one again makes it stronger, up to level 4.'],['Lock on','Keep an enemy in front of you until the corners turn yellow. Your hits on it then do 60% more damage. Drifting locks twice as fast.'],['Armour','The grey bar. It takes the hits before your health does, and is refitted before every event.'],['Armoury','Buy weapons with bolts and make them stronger for good.'],['Pink arrows','At the edge of the screen in a fight. They point at enemies you cannot see yet. A number means there are several.'],['Boost strips','Yellow arrows on the road. Drive over them for a free boost.'],['Road dangers','Each kind of place has its own, such as boulders, fire jets or laser gates. Half the road is always open. Where it shuts one side at a time, a pink cross marks the shut side and a yellow arrow the open one.'],['Weapons live','Guns wait a few seconds after the start, so everyone can get going. Your first drift boost starts yours early.'],['Boss shield','The pink bubble. Normal shots barely scratch it. Shots fired in a charged drift, or just after a boost, break it.'],['Supercharge','A level 4 weapon can become far stronger if you also own the part that matches it.'],['Special','Your car’s own trick. It fills up as you drift and wreck things.'],['Stars','How well you did, from 0 to 3. One star is a pass. Each star adds scrap, and more stars make rare parts more likely. The results show what each star needed.'],['Difficulty','Choose it in the Garage before a run. It changes how hard enemies hit and the place you must finish in.'],['Danger','A red card. Harder, but always gives a rare part.'],['Twist','An extra rule for one event, such as fog or low gravity.'],['Heat','Makes runs harder once you have won one. You earn more bolts.'],['Daily run','The same run for everyone, new each day.']].map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}${Object.values(WEAPONS).map(w=>`<li><b>${w.name}</b><span>${w.text}<br>Supercharged by ${PART[w.evo[0]].name}${w.lv>meta.level&&!meta.all?'. Unlocks at level '+w.lv:''}</span></li>`).join('')}</ul>`;
 ui(`<div class="panel"><div class="head"><h2>How to play</h2>${btn('home','Back')}</div><div class="tabs">${tabs.map(x=>`<button data-a="how:${x[0]}" aria-pressed="${x[0]===howTab}">${x[1]}</button>`).join('')}</div>${h}</div>`,'full')};
let howEv='sprint';Object.assign(ACT,{how(t){screens.how(t)},howev(k){howEv=k;sfx('click');screens.how('events')},brief(){save.brief={always:'never',never:'new'}[save.brief]||'always';store();screens.options()},keys(){save.keys={always:'off',off:'auto'}[save.keys]||'always';store();screens.options()},unstick(){pause(false);respawn(me)}});

// ── Stars: what each one needs, in words, with this event's real numbers
function starRules(x){const n=DIFF[x.diff||0].need,t=x.target,hp=x.hpMax,T3=(a,b,c)=>[a,b,c];
 switch(x.type){
  case'sprint':case'brawl':return T3(`Finish in the top ${n}`,n>2?`Finish in the top ${n===5?3:2}`:'Win the race','Win the race');
  case'knockout':return T3(`Reach the last ${n}`,'Reach the last 2','Be the last car left');
  case'swarm':return T3('Survive',t?`Wreck ${Math.ceil(t*.6)} enemies`:'Wreck a good number of enemies',t?`Wreck ${t} enemies`:'Wreck even more enemies');
  case'hunt':return T3(t?`Wreck ${t-2} of the ${t} targets`:'Miss no more than 2 targets','Wreck every target','Wreck every target with 12 seconds left');
  case'getaway':return T3('Finish every lap',hp?`Lose less than ${Math.ceil(hp*.45)} health`:'Lose less than half your health',hp?`Lose less than ${Math.ceil(hp*.2)} health`:'Lose less than a fifth of your health');
  case'drift':return T3(...(t?[.35,.65,1].map(f=>`Score ${Math.ceil(t*f)} points`):['Reach a third of the target score','Reach two thirds of it','Reach the target score']));
  case'outrun':return T3('Survive','Get caught only once','Never get caught');
  case'trial':return T3(...(x.gold?[x.bronze,x.silver,x.gold].map(s=>`Best lap of ${fmt(s)} or less`):['Beat the slowest target lap','Beat the middle one','Beat the fastest one']));
  default:return T3('Wreck the boss','Wreck it with 12 seconds left','Wreck it with 30 seconds left')}}
const starCtx=e=>({type:e.type,diff:e.diff,target:e.target,gold:e.gold,silver:e.silver,bronze:e.bronze,hpMax:P?P.S.maxhp:0});
function yourResult(e){const left=Math.max(0,Math.round(timer()));switch(e.type){case'sprint':case'brawl':return'you finished '+nth(place());case'knockout':return e.res.text.toLowerCase();case'swarm':return'you wrecked '+e.kills;case'hunt':return`you wrecked ${e.target-cars.filter(c=>c.role==='flee'&&!c.dead).length} with ${left} seconds left`;
 case'getaway':return`you lost ${Math.round(P.taken)} health`;case'drift':return`you scored ${Math.round(e.pts)}`;case'outrun':return e.caught?`you were caught ${e.caught} time${e.caught>1?'s':''}`:'you were never caught';case'trial':return'your best lap was '+fmt(me.best);default:return e.bossDown?`you had ${left} seconds left`:'it got away'}}
// stars undefined: just the rules. Otherwise ticks show which ones you earned.
function starRows(rules,stars){const rows=[];rules.forEach((t,i)=>{const p=rows[rows.length-1];if(p&&p.t===t)p.n=i+1;else rows.push({t,n:i+1})});
 return`<ul class="ladder">${rows.map(r=>`<li class="${stars===undefined?'':stars>=r.n?'got':'missed'}">${starsH(r.n)}<span>${r.t}</span>${stars===undefined?'':`<b>${stars>=r.n?'Yes':'Not this time'}</b>`}</li>`).join('')}</ul>`}
