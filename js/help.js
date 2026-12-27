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
const GUIDE={
 sprint:{do:()=>['Race two laps against seven rivals.',`Drift through the bends, then let go for a boost. That is how you pass people.`],lose:'You finish 6th or lower.',best:()=>'Win the race.'},
 brawl:{do:()=>['Race two laps. Everyone is armed, including you.','Get close to a rival and your guns fire by themselves.','Wrecked rivals come back after a few seconds.'],lose:'You finish 6th or lower, or run out of health.',best:()=>'Win the race.'},
 knockout:{do:()=>['Every few seconds, the car in last place is removed.','Watch the countdown in the top left, and keep at least one car behind you.'],lose:'You go out before the last five.',best:()=>'Be the last car left.'},
 swarm:{do:()=>['Keep driving until the timer reaches zero.','Enemies come from the front. Your guns fire by themselves.','While you boost, you smash through small enemies without getting hurt.'],lose:'You run out of health.',best:()=>E?`Wreck ${E.target} enemies.`:'Wreck enough enemies.'},
 hunt:{do:()=>['Chase the black cars ahead. They are dark dots on the map.','Get close and your guns do the work. Ramming helps too.','Watch out for the mines they drop.'],lose:'Too many targets are left when the timer ends.',best:()=>'Wreck them all with 12 seconds to spare.'},
 getaway:{do:()=>['Drive two laps. You do not have to wreck anyone.','The police try to ram you. Stay fast, and boost to get away.','Your guns fire at any car that comes close.'],lose:'You run out of health.',best:()=>'Finish with most of your health left.'},
 drift:{do:()=>[`Hold ${ctl('drift')} and steer through the bends to score points.`,'The longer you keep drifting, the more each second is worth.'],lose:'Your score is too low when the timer ends.',best:()=>E?`Score ${E.target} points.`:'Reach the target score.'},
 outrun:{do:()=>['Stay ahead of the road roller until the timer ends.','The top left shows how far behind you it is.','Steer around the slow cars.'],lose:'You run out of health. Being caught costs a lot of it.',best:()=>'Never get caught.'},
 trial:{do:()=>['Drive two laps on your own.','Only your best lap counts, so use the first one to learn the bends.'],lose:'Both laps are too slow.',best:()=>E&&E.gold?`Drive a lap in ${fmt(E.gold)} or less.`:'Beat the target lap.'},
 boss:{do:()=>[...((E&&BOSS_TIPS[E.boss])||['Stay close and your guns fire by themselves.','Red circles on the road are about to explode. Drive out of them.'])],lose:'It gets away when the timer ends, or you run out of health.',best:()=>'Wreck it with 30 seconds to spare.'}};
const BOSS_TIPS={rig:['Catch the truck and stay close. Your guns fire by themselves.','Red circles on the road are about to explode. Drive out of them.','Steer around the mines it drops.'],
 heli:['Keep driving. It stays near you, and your guns fire by themselves.','Red circles on the road are about to explode. Drive out of them.','Slip between the pink shots.'],
 crab:['Stay close behind the crab. Your guns fire by themselves.','When a claw slams down, a ring races along the road. Be boosting when it reaches you and it cannot hurt you.','Its blue shots always leave a gap.']};
const guideHtml=t=>{const g=GUIDE[t];return`<ol class="todo">${g.do().map(x=>`<li>${x}</li>`).join('')}</ol><dl class="rules"><dt>You fail if</dt><dd>${g.lose}</dd><dt>3 stars</dt><dd>${g.best()}</dd></dl>`};
const gunLine=t=>EVENTS[t].fight?'<span class="tag hot">Shooting: your guns aim and fire by themselves</span>':'<span class="tag">Driving only: no shooting in this one</span>';

// ── The briefing. Shown the first two times you meet an event, or always if you ask for it in Options.
const briefKey=()=>'ev_'+E.type+(E.type==='boss'?'_'+E.boss:'');
const wantBrief=()=>save.brief==='always'||(save.brief!=='never'&&learned(briefKey())<2)||(E.twist&&!learned('tw_'+E.twist));
screens.brief=()=>{const inRun=E.after===afterEvent;ui(`<div class="panel"><h2>${icon(E.type)}${E.type==='boss'?BOSSES[E.boss].name:E.def.name}</h2>${gunLine(E.type)}${guideHtml(E.type)}
 ${E.twist?`<p class="note"><b>${TWISTS[E.twist][0]}:</b> ${TWISTS[E.twist][1]}</p>`:''}${E.danger?'<p class="note"><b>Danger:</b> tougher enemies, but a rare part if you make it.</p>':''}
 <h3>Controls</h3>${controlsList()}${inRun&&learned('hpnote')<2?'<p class="note"><b>Your health carries over</b> to the next event. If the car is wrecked, the run ends.</p>':''}
 <div class="go">${btn('begin',lastIn==='keys'&&!showPads?'Start (Enter)':'Start','red')}${btn('unbegin','Back')}</div></div>`,'brief')};
ACT.begin=()=>{if(mode!=='brief')return;learn(briefKey());if(E.twist)learn('tw_'+E.twist);if(E.after===afterEvent)learn('hpnote');keep();mode='count';ui(null);$('hud').hidden=false;$('pads').hidden=!showPads;sfx('click')};
ACT.unbegin=()=>{if(mode!=='brief')return;const r=E.after===afterEvent;if(E.def.stop)E.def.stop();clearFight();mode='menu';$('hud').hidden=$('pads').hidden=true;backdrop();r?screens.route():screens.quick()};
function openBrief(){if(!wantBrief())return;mode='brief';$('hud').hidden=$('pads').hidden=true;screens.brief()}
addEventListener('keydown',e=>{if(mode==='brief'&&(e.code==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();ACT.begin()}},true);

// ── The coach: one hint at a time, only when it looks like you need it
let tipT=0,tipK='',coach={};
function tip(k,html,light,secs){if(tipT>0&&tipK!==k&&k!=='wrong')return false;$('tip').innerHTML=html;$('tip').hidden=false;tipK=k;tipT=secs||3.5;lightUp(light);return true}
function lightUp(k){for(const q of['L','R','B','D','S'])$('p'+q).classList.toggle('hint',!!k&&(CTL[k][5]===q||(k==='steer'&&q==='R')));for(const el of $('keys').children)el.classList.toggle('hint',el.dataset.k===k)}
function tipOff(){tipT=0;tipK='';$('tip').hidden=true;lightUp('')}
function coachReset(){coach={t:0,slow:0,wall:0,back:0,full:0,held:0,noDrift:0,said:{}};tipOff();$('goal').textContent=(E.type==='boss'?BOSSES[E.boss].name+': ':'')+E.def.goal;drawKeys()}
function drawKeys(){$('keys').innerHTML=Object.keys(CTL).map(k=>`<div data-k="${k}">${ctl(k)}<span>${{gas:'Drive',steer:'Steer',drift:'Drift, then let go',brake:'Brake',special:'Special'}[k]}</span></div>`).join('');coach.col=col()}
function coachStep(dt){ // called while driving, in real time
 $('goal').hidden=!(mode==='count'||(mode==='race'&&E.t<2.5&&E.type!=='knockout')||(mode==='race'&&coach.t<2.5));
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
 c.wall=Math.abs(me.d)>ROAD-1.2&&sp>6?c.wall+dt:Math.max(0,c.wall-dt*.6);if(c.wall>1.7){c.wall=0;tip('steer',`Steer with ${ctl('steer')}. Scraping the wall slows you down`,'steer',3)}
 // drifting and boosting are the heart of the game
 const need=E.type==='drift'?5:learned('boost')<3?9:learned('boost')<12?26:1e9,bend=Math.abs(T0.K[(me.k+7)%T0.n])>.032;
 if(c.noDrift>need&&bend&&sp>14&&!me.air){c.noDrift=need*.35;tip('drift',`Hold ${ctl('drift')} while you turn to drift`,'drift',3)}
 c.held=me.charge>=.98?c.held+dt:0;if(c.held>.7&&learned('boost')<8)tip('drift',`Now let go of ${ctl('drift')} to boost`,'drift',1.4);
 if(P.sp>=1&&!$('spw').hidden||P.sp>=1&&!$('pS').hidden){c.full+=dt;if(c.full>(learned('special')<3?2.5:14)){c.full=-16;tip('special',`${SPECIALS[carById(P.car).sp][0]} is ready. Press ${ctl('special')}`,'special',4)}}else c.full=0;
 // first time you meet something
 if(E.def.fight&&c.t>3.5)once('guns','Your guns aim and fire by themselves. Just drive close to enemies','',5);
 if(gems.length&&E.after===afterEvent)once('gems','Drive over the yellow gems. They are scrap, which buys repairs and parts','',5);
 if(zones.some(z=>z.team&&z.k==='bomb'))once('bomb','Red circles are about to explode. Drive out of them','',4);
 if(zones.some(z=>z.team&&z.k==='mine'&&dist2(z,me)<900))once('mine','Red mines on the road. Steer around them','',4);
 if(T0.gap>=0&&(T0.gap-me.k+T0.n)%T0.n<22&&sp>10)once('jump','Jump ahead. Go in straight and keep your speed up','',3.5);
 if(rough(me)&&!P.S.dirt)once('dirt','Dirt is slippery, so turn in early','',3.5);
 if(P.hp<P.S.maxhp*.3&&!c.said.hp&&tip('hp',E.after===afterEvent?'Health is low. Take it easy and repair at the pit stop afterwards':'Health is low. Keep away from enemies','',3.5))c.said.hp=1}

// ── How to play
let howTab='basics';
screens.how=t=>{howTab=t||howTab;const tabs=[['basics','Basics'],['events','Event types'],['words','What things mean']];let h='';
 if(howTab==='basics')h=`<h3>Controls</h3>${controlsList()}<h3>Drifting is everything</h3><ol class="todo"><li>Hold ${ctl('drift')} while you steer into a bend.</li><li>The bar by your speed fills up. Yellow means it is ready.</li><li>Let go, and the car shoots forward.</li></ol><p>A charged drift also makes your guns fire faster, and boosting smashes through small enemies.</p>
  <h3>How a run works</h3><ol class="todo"><li>Pick one of the event cards.</li><li>Finish it to earn scrap and a new weapon or part.</li><li>Repair and shop at the pit stop, then pick the next event.</li><li>There are 8 events. The 4th and the last are bosses.</li></ol><p>Your health carries over between events. If the car is wrecked, the run ends, but you keep your bolts, levels and unlocks.</p>`;
 if(howTab==='events')h=Object.entries(EVENTS).map(([k,e])=>`<section class="ev"><h3>${icon(k)}${e.name}</h3>${gunLine(k)}${guideHtml(k)}</section>`).join('');
 if(howTab==='words')h=`<dl class="rules words">${[['Scrap','Money for this run only. Spend it at pit stops.'],['Bolts','Money you keep. Buy cars in the Garage and upgrades in Progress, Workshop.'],['Parts','Upgrades for this run, such as more speed or armour.'],['Weapons','Aim and fire by themselves. Finding the same one again makes it stronger, up to level 4.'],['Supercharge','A level 4 weapon can become far stronger if you also own the part that matches it.'],['Special','Your car’s own trick. It fills up as you drift and wreck things.'],['Stars','How well you did, from 0 to 3. More stars means more scrap and better parts to choose from.'],['Danger','A red card. Harder, but always gives a rare part.'],['Twist','An extra rule for one event, such as fog or low gravity.'],['Heat','Makes runs harder once you have won one. You earn more bolts.'],['Daily run','The same run for everyone, new each day.']].map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl><h3>Weapons</h3><ul class="rows">${Object.values(WEAPONS).map(w=>`<li><b>${w.name}</b><span>${w.text}<br>Supercharged by ${PART[w.evo[0]].name}${w.lv>meta.level&&!meta.all?'. Unlocks at level '+w.lv:''}</span></li>`).join('')}</ul>`;
 ui(`<div class="panel"><div class="head"><h2>How to play</h2>${btn('home','Back')}</div><div class="tabs">${tabs.map(x=>`<button data-a="how:${x[0]}" aria-pressed="${x[0]===howTab}">${x[1]}</button>`).join('')}</div>${h}</div>`,'full')};
Object.assign(ACT,{how(t){screens.how(t)},brief(){save.brief={always:'never',never:'new'}[save.brief]||'always';store();screens.options()},keys(){save.keys={always:'off',off:'auto'}[save.keys]||'always';store();screens.options()},unstick(){pause(false);respawn(me)}});
