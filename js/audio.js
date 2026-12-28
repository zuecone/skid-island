'use strict';
// ───────────── Sound: every effect, engine and song is made on the spot, no files ─────────────
let AC=null,snd=null,shake=0;
const hz=m=>440*Math.pow(2,(m-69)/12),rnd1=(a=.06)=>1+(Math.random()*2-1)*a;
// The mixer: effects, engine, surroundings and music each have a level, share one echo, and go through one limiter
function mixer(c){const G=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g},F=(t,f,q,to)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q||.7;if(to)b.connect(to);return b};
 const out=G(1,c.destination),lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.16;const pre=G(.8,lim);lim.connect(out);
 const len=c.sampleRate*2.1|0,ir=c.createBuffer(2,len,c.sampleRate);for(let h=0;h<2;h++){const d=ir.getChannelData(h);let y=0;for(let i=0;i<len;i++){const t=i/len;y+=(Math.random()*2-1-y)*(.75-.6*t);d[i]=y*Math.pow(1-t,3.2)*(i<c.sampleRate*.012?i/(c.sampleRate*.012):1)}}
 const cv=c.createConvolver();cv.buffer=ir;cv.connect(G(.9,pre));const sfx=G(1,pre),sfxR=G(1,cv),mv=G(1,pre),mvR=G(1,cv),duck=G(1,mv),lp=F('lowpass',18000,.6,duck),mus=G(1,lp),musR=G(1,mvR);
 const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const curve=k=>{const a=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;a[i]=Math.tanh(x*k)/Math.tanh(k)}return a},dist=c.createWaveShaper();dist.curve=curve(6);dist.connect(G(.5,lp));
 return{c,out,sfx,sfxR,mus,musR,mv,mvR,duck,lp,noise:nb,dist,G,F,curve}}
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});snd=mixer(AC);loops();muted()}catch(e){AC=null}}
const VOL=[0,.35,.65,1],VOLN=['off','quiet','medium','loud'];
function muted(){$('mute').textContent=save.mute?'Muted':'Sound';if(save.mvol===undefined)save.mvol=save.music===false?0:2;if(save.svol===undefined)save.svol=3;if(!snd)return;const m=VOL[save.mvol],s=VOL[save.svol];snd.out.gain.value=save.mute?0:.95;snd.mv.gain.value=m*.46;snd.mvR.gain.value=m*.3;snd.sfx.gain.value=s;snd.sfxR.gain.value=s*.6}
// Where a sound is, compared with the middle of the screen
let SP={p:0,g:1};
const place3=p=>{if(!p||!T)return{p:0,g:1};const dx=p.x-ct.x,dz=p.z-ct.z,yaw=save.view===0?Math.PI:camYaw;return{p:clamp((-dx*Math.cos(yaw)+dz*Math.sin(yaw))/42,-.85,.85),g:1/(1+(dx*dx+dz*dz)/1500)}};
// One voice: up to a few wave shapes together, a volume curve, a filter that can sweep
function voice(t,f,l,o={}){const c=snd.c,g=c.createGain(),v=(o.v||.2)*(o.bus?1:SP.g),a=o.a||.003,e=t+a+l+(o.r||0);let last=g;if(v<.002)return;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.s){g.gain.setTargetAtTime(v*o.s,t+a,(o.d||.12));g.gain.setTargetAtTime(0,t+a+l,(o.r||.08)/3)}else g.gain.exponentialRampToValueAtTime(.0008,t+a+l);
 let into=g;if(o.lp){const b=snd.F(o.ft||'lowpass',o.lp,o.q||.8,g);b.frequency.setValueAtTime(o.lp,t);if(o.lpTo)b.frequency.exponentialRampToValueAtTime(o.lpTo,t+(o.lpT||l));into=b}
 for(const[w,det,m]of o.w||[[o.type||'sine',0,1]]){const s=c.createOscillator();s.type=w;s.frequency.setValueAtTime(f*(m||1),t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to*(m||1),t+(o.toT||l));s.detune.value=det||0;if(o.vib){const q=c.createOscillator(),qg=c.createGain();q.frequency.value=o.vibF||5.5;qg.gain.setValueAtTime(0,t);qg.gain.linearRampToValueAtTime(o.vib,t+.25);q.connect(qg);qg.connect(s.detune);q.start(t);q.stop(e+.1)}s.connect(into);s.start(t);s.stop(e+.12)}
 send(last,o)}
function send(g,o){const c=snd.c,p=o.pan!==undefined?o.pan:o.bus?0:SP.p;let n=g;if(p&&c.createStereoPanner){const q=c.createStereoPanner();q.pan.value=p;g.connect(q);n=q}n.connect(o.bus||snd.sfx);if(o.rv){const r=c.createGain();r.gain.value=o.rv;n.connect(r);r.connect(o.bus?snd.musR:snd.sfxR)}}
function hush(t,l,o={}){const c=snd.c,s=c.createBufferSource(),g=c.createGain(),v=(o.v||.2)*(o.bus?1:SP.g),a=o.a||.002;if(v<.002)return;const b=snd.F(o.ft||'lowpass',o.f||2000,o.q||.7,g);b.frequency.setValueAtTime(o.f||2000,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+a+l);s.buffer=snd.noise;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+l);s.connect(b);send(g,o);s.start(t,Math.random()*1.9);s.stop(t+a+l+.05)}
const thump=(t,f,to,l,v,rv)=>voice(t,f,l,{to,toT:l*.7,v,rv}),ring=(t,fs,l,v,o)=>fs.forEach((f,i)=>voice(t,f,l*(1-i*.13),{v:v/(1+i*.5),...o}));
// Big moments push the music down for an instant
function duckBy(k,l){if(!snd||!snd.duck)return;const g=snd.duck.gain,t=snd.c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.012);g.setTargetAtTime(1,t+l*.35,l*.45)}

// ── The effects. t: when, q: small random pitch change, x: an extra number some of them use
let gemN=0,gemT=0;const songKey=()=>{const s=SONG[songNow()]||SONG.menu;return s.key+shiftNow},inKey=(i,o=2)=>{const s=SONG[songNow()]||SONG.menu,m=MODE[s.mode];return hz(songKey()+o*12+m[(i%7+7)%7]+12*Math.floor(i/7))};
const SFX={
 pew(t,q){hush(t,.012,{ft:'highpass',f:3800,v:.5});hush(t,.085,{ft:'bandpass',f:1700*q,to:420,q:.8,v:.6});voice(t,430*q,.07,{to:95,type:'triangle',v:.34});thump(t,170*q,55,.09,.4)},
 gat(t,q){hush(t,.01,{ft:'highpass',f:4200,v:.42});hush(t,.055,{ft:'bandpass',f:2100*q,to:600,v:.5});thump(t,210*q,70,.055,.36)},
 blam(t,q){hush(t,.02,{ft:'highpass',f:2500,v:.8});hush(t,.32,{f:3400,to:260,v:.95,rv:.3});thump(t,165*q,40,.26,.95);hush(t+.24,.03,{ft:'bandpass',f:2300,q:3,v:.2});hush(t+.33,.04,{ft:'bandpass',f:1500,q:3,v:.24});duckBy(.8,.2)},
 cannon(t,q){hush(t,.03,{ft:'highpass',f:1800,v:.9});hush(t,.9,{f:2400,to:90,v:1.1,rv:.6});thump(t,105*q,25,.8,1.2);voice(t,62*q,.5,{w:[['sawtooth',0]],to:30,lp:420,lpTo:80,v:.6});for(let i=0;i<6;i++)hush(t+.12+Math.random()*.5,.03,{ft:'bandpass',f:500+Math.random()*1800,v:.14});duckBy(.45,.7)},
 rail(t,q){voice(t,3100*q,.24,{to:130,w:[['sawtooth',0],['sawtooth',14]],lp:7000,lpTo:500,v:.3});hush(t,.28,{ft:'bandpass',f:5200,to:900,v:.42,rv:.4});thump(t,130,32,.36,.8);ring(t+.02,[1870*q,2793*q,4120*q],.55,.09,{rv:.5});duckBy(.65,.35)},
 ray(t){voice(t,110,1.3,{w:[['sawtooth',-9],['sawtooth',9],['square',0,2]],to:220,lp:900,lpTo:5200,v:.32,s:.9,r:.2,vib:28,vibF:19,rv:.3});hush(t,1.4,{ft:'bandpass',f:1400,to:5200,q:1.4,v:.26,rv:.3});duckBy(.55,1.3)},
 zap(t,q){for(let i=0;i<7;i++){const f=500+Math.random()*2600;voice(t+i*.016,f,.02,{type:'sawtooth',v:.22,to:f*.5})}hush(t,.16,{ft:'highpass',f:3000,v:.3,rv:.25});thump(t,140,60,.08,.25)},
 whoosh(t,q){hush(t,.42,{ft:'bandpass',f:420*q,to:2300,q:1.1,a:.05,v:.55,rv:.2});thump(t,120,50,.14,.35);hush(t,.05,{f:1500,v:.4})},
 hit(t,q){voice(t,1750*q,.05,{type:'triangle',v:.16});voice(t,2690*q,.035,{v:.1});hush(t,.02,{ft:'highpass',f:4800,v:.22})},
 pop(t,q){hush(t,.13,{ft:'bandpass',f:1300*q,to:300,v:.6});voice(t,560*q,.13,{to:110,type:'triangle',v:.34});voice(t+.03,1200*q,.06,{to:2000*q,v:.07})},
 boom(t,q){hush(t,.02,{ft:'highpass',f:2200,v:.55});hush(t,.75,{f:2600*q,to:85,v:.9,rv:.45});thump(t,125*q,29,.55,.95);for(let i=0;i<5;i++)hush(t+.08+Math.random()*.4,.025,{ft:'bandpass',f:700+Math.random()*2400,q:2,v:.16});duckBy(.62,.45)},
 strike(t,q,x){hush(t,.9,{f:3600,to:80,v:.85,rv:.6,pan:x||0});thump(t,96*q,24,.7,1.1);voice(t,49,.5,{w:[['sawtooth',0],['sawtooth',12]],lp:500,lpTo:70,v:.45});duckBy(.5,.5)},
 crunch(t,q){hush(t,.03,{ft:'highpass',f:2600,v:.6});hush(t,.34,{ft:'bandpass',f:900*q,to:220,q:.6,v:.95,rv:.25});thump(t,105*q,34,.32,.8);ring(t,[217*q,349*q,521*q,887*q],.3,.13,{type:'square',lp:2400});for(let i=0;i<7;i++)voice(t+.04+Math.random()*.32,2600+Math.random()*4200,.05,{v:.035});duckBy(.65,.35)},
 bang(t,q,x){const k=clamp((x||5)/12,.15,1);hush(t,.05+.12*k,{ft:'bandpass',f:1100*q,to:300,v:.5*k});thump(t,120*q,46,.1+.12*k,.6*k);if(k>.45)ring(t,[263*q,417*q],.14,.07*k,{type:'square',lp:1800})},
 hurt(t,q){hush(t,.12,{ft:'bandpass',f:700*q,to:240,v:.45});voice(t,196*q,.16,{type:'sawtooth',to:82,lp:1400,v:.3})},
 lost(t){hush(t,.3,{ft:'highpass',f:2400,v:.35,rv:.3});for(let i=0;i<9;i++)voice(t+i*.025+Math.random()*.02,1500+Math.random()*3200,.09,{type:'triangle',v:.07,rv:.3});SFX.crunch(t,.9)},
 gem(t){gemN=t-gemT<.7?Math.min(14,gemN+1):0;gemT=t;const f=inKey([0,2,4,7,9,11,14][gemN%7]+(gemN>6?7:0),3);voice(t,f,.16,{type:'triangle',v:.13,rv:.2});voice(t,f*2,.09,{v:.06})},
 boost(t,q){hush(t,.65,{ft:'bandpass',f:260,to:3200,q:.8,a:.02,v:.62,rv:.2});thump(t,72,44,.4,.85);voice(t,110*q,.5,{w:[['sawtooth',-8],['sawtooth',8]],to:330,lp:500,lpTo:3200,v:.24});hush(t+.02,.05,{f:900,v:.55})},
 charge(t,q,x){const f=inKey([0,2,4][x-1]||0,3);voice(t,f,.12,{type:'triangle',v:.2,rv:.25});voice(t+.05,f*1.5,.14,{type:'triangle',v:.14,rv:.25})},
 special(t){hush(t,.5,{ft:'bandpass',f:300,to:5000,q:1,a:.08,v:.5,rv:.5});thump(t+.06,90,28,.7,1);ring(t+.06,[0,2,4].map(i=>inKey(i,2)),.7,.17,{w:[['sawtooth',-7],['sawtooth',7]],lp:3800,lpTo:400,rv:.6});duckBy(.55,.6)},
 lock(t){voice(t,1320,.05,{type:'square',lp:3500,v:.09});voice(t+.06,1980,.08,{type:'square',lp:4500,v:.09})},
 live(t){[0,4,7].forEach((i,j)=>voice(t+j*.06,inKey(i,3),.12,{type:'square',lp:3200,v:.12,rv:.3}));hush(t+.12,.06,{ft:'bandpass',f:2400,q:3,v:.35})},
 jump(t,q){hush(t,.4,{ft:'bandpass',f:380,to:1500,q:1.3,a:.06,v:.3});voice(t,150*q,.26,{to:300,v:.12})},
 land(t,q,x){const k=clamp((x||6)/16,.25,1);thump(t,95*q,38,.18,.85*k);hush(t,.1,{f:900,to:200,v:.6*k});voice(t+.03,410*q,.07,{to:300,type:'triangle',v:.06*k});voice(t+.11,330*q,.07,{to:390,type:'triangle',v:.04*k})},
 trick(t){[0,2,4,7].forEach((i,j)=>voice(t+j*.055,inKey(i,3),.2,{w:[['triangle',0],['square',0]],lp:4000,v:.13,rv:.35}));SFX.cheer(t,1,.5)},
 cheer(t,q,x){const k=x||1,l=1.1+k;for(const[f,p]of[[900,-.5],[1350,.5],[2100,0]])hush(t,l,{ft:'bandpass',f,to:f*.8,q:.9,a:.18,v:.17*k,pan:p,rv:.4});for(let i=0;i<5*k;i++){const f=700+Math.random()*700;voice(t+.1+Math.random()*l*.5,f,.22,{to:f*1.5,type:'triangle',lp:2200,a:.04,v:.025*k,pan:Math.random()*1.4-.7,rv:.5})}},
 count(t,q,x){thump(t,130,62,.22,.7);voice(t,inKey(0,2),.2,{w:[['sawtooth',-6],['sawtooth',6]],lp:1500,lpTo:400,v:.24,rv:.35});hush(t,.04,{ft:'highpass',f:3000,v:.16})},
 go(t){thump(t,110,34,.5,1);ring(t,[0,2,4,7].map(i=>inKey(i,2)),.75,.17,{w:[['sawtooth',-8],['sawtooth',8]],lp:5000,lpTo:900,rv:.5});hush(t,.9,{ft:'highpass',f:3200,v:.24,rv:.4});SFX.cheer(t,1,1)},
 tick(t,q,x){voice(t,x<=3?1180:880,.06,{type:'square',lp:3200,v:.17});thump(t,x<=3?110:90,60,.1,.5)},
 lap(t){[4,7].forEach((i,j)=>{const f=inKey(i,3);voice(t+j*.1,f,.6,{v:.17,rv:.4});voice(t+j*.1,f*2.76,.25,{v:.05})})},
 last(t){[0,0,4,7].forEach((i,j)=>voice(t+[0,.12,.24,.4][j],inKey(i,2),j===3?.6:.1,{w:[['sawtooth',-8],['sawtooth',8]],lp:3600,lpTo:900,v:.24,rv:.45}));thump(t+.4,120,40,.4,.8);SFX.cheer(t+.3,1,.9)},
 up(t){voice(t,inKey(4,3),.07,{type:'triangle',v:.12});voice(t+.06,inKey(7,3),.1,{type:'triangle',v:.12,rv:.2})},
 down(t){voice(t,inKey(2,2),.08,{type:'triangle',v:.12});voice(t+.07,inKey(0,2),.12,{type:'triangle',v:.12})},
 out(t){SFX.boom(t,1);voice(t+.15,220,.5,{w:[['sawtooth',-10],['sawtooth',10]],to:98,lp:1500,lpTo:300,v:.26,rv:.4})},
 horn(t){ring(t,[311,370,466,554],1.2,.13,{w:[['sawtooth',-5],['square',5]],lp:1700,s:.9,r:.4,a:.05,rv:.7});ring(t+1.45,[311,370,466,554],.8,.11,{w:[['sawtooth',-5],['square',5]],lp:1700,s:.9,r:.4,a:.05,rv:.7})},
 splash(t,q){hush(t,.45,{ft:'bandpass',f:1500*q,to:500,q:.6,v:.5,rv:.2});hush(t+.05,.5,{ft:'highpass',f:4500,v:.12})},
 // bosses: every kind of move has its own sound, so you can learn them by ear. x is how long until it lands
 wlane(t,q,x){let u=0;for(const f of[0,.34,.6,.78,.9]){const at=t+x*f;voice(at,inKey(u++,3),.07,{type:'square',lp:2600,v:.15,rv:.15})}voice(t,55,x,{w:[['sawtooth',-6],['sawtooth',6]],to:110,lp:160,lpTo:1300,a:x*.6,v:.3})},
 wsweep(t,q,x){for(let i=0;i<3;i++){voice(t+i*.16,inKey([0,2,4][i],2),.12,{w:[['sawtooth',0],['square',0]],lp:2400,v:.17,pan:(i-1)*.7,rv:.2});thump(t+i*.16,150+i*40,70,.12,.4)}voice(t,82,x,{type:'sawtooth',to:165,lp:180,lpTo:1500,a:x*.6,v:.26})},
 wwall(t,q,x){voice(t,1750,x+.7,{w:[['triangle',0],['sine',7]],to:420,v:.17,a:.05,rv:.35});thump(t+x,120,48,.24,.7);hush(t+x,.3,{ft:'bandpass',f:700,to:2200,v:.4})},
 wquake(t,q,x){voice(t,33,x+1,{w:[['sawtooth',-10],['sawtooth',10],['sine',0,2]],to:66,lp:110,lpTo:900,a:x*.8,v:.7});hush(t,x+.4,{f:120,to:1500,a:x,v:.5,rv:.4});ring(t,[inKey(7,3),inKey(11,3)],.2,.1,{type:'triangle'})},
 shieldup(t){voice(t,130,.9,{w:[['sawtooth',-12],['sawtooth',12]],to:520,lp:400,lpTo:4200,v:.28,rv:.6});ring(t+.3,[784,1175,1568],.8,.08,{rv:.7});duckBy(.4,.9)},
 shielddown(t){SFX.lost(t);thump(t,140,26,.8,1);duckBy(.35,.8)},
 open(t){[0,4,7,9].forEach((i,j)=>voice(t+j*.07,inKey(i,3),.34,{w:[['sawtooth',-6],['sawtooth',6]],lp:4600,lpTo:1400,v:.15,rv:.4}));thump(t,130,40,.3,.8)},
 bossin(t){voice(t,41,1.9,{w:[['sawtooth',-14],['sawtooth',14],['square',0,.5]],to:36,lp:900,lpTo:120,a:.03,v:.75,rv:.7});thump(t,90,24,1.2,1.2);hush(t,1.6,{f:1800,to:60,v:.7,rv:.8});duckBy(.3,1.4)},
 bossdead(t){for(let i=0;i<6;i++)SFX.boom(t+i*.17+Math.random()*.06,.8+Math.random()*.3);SFX.cannon(t+1.05,.8);[0,2,4,7,9,11,14].forEach((i,j)=>voice(t+1.2+j*.075,inKey(i,2),.9,{w:[['sawtooth',-7],['sawtooth',7]],lp:4200,lpTo:900,v:.15,rv:.6}))},
 good(t,q,x){const n=x||3;[0,2,4,7,9,11].slice(0,3+n).forEach((i,j)=>{voice(t+j*.09,inKey(i,2),j===2+n?.9:.24,{w:[['sawtooth',-6],['sawtooth',6],['triangle',0,2]],lp:3800,lpTo:1200,v:.17,rv:.45});if(j===0||j===2+n)thump(t+j*.09,120,45,.3,.7)});SFX.cheer(t+.2,1,.5+n*.35)},
 bad(t){[4,2,1,0].forEach((i,j)=>voice(t+j*.2,inKey(i,1),j===3?.8:.2,{w:[['sawtooth',-8],['sawtooth',8]],lp:1100,lpTo:260,v:.26,vib:j===3?35:0,rv:.35}));thump(t+.6,80,30,.6,.7)},
 start(t){[0,4,7,11].forEach((i,j)=>voice(t+j*.07,inKey(i,2),.28,{w:[['sawtooth',-6],['sawtooth',6]],lp:3400,lpTo:900,v:.15,rv:.4}));SFX.whoosh(t+.1,1)},
 unlock(t){thump(t,98,38,.8,.9);hush(t,.8,{ft:'highpass',f:2600,a:.3,v:.2,rv:.5});[0,2,4,7,9,11,14].forEach((i,j)=>voice(t+.15+j*.065,inKey(i,3),.5,{v:.13,type:'triangle',rv:.6}));ring(t+.65,[0,4,7].map(i=>inKey(i,2)),1,.15,{w:[['sawtooth',-7],['sawtooth',7]],lp:3000,lpTo:700,rv:.6})},
 buy(t,q){voice(t,1568*q,.09,{type:'triangle',v:.16});voice(t+.07,2093*q,.28,{type:'triangle',v:.16,rv:.3});for(let i=0;i<4;i++)hush(t+.02+i*.03,.02,{ft:'highpass',f:5500,v:.12})},
 click(t,q){voice(t,880*q,.035,{type:'triangle',to:620,v:.17});hush(t,.012,{ft:'bandpass',f:2600,q:2,v:.16})},
 heart(t){thump(t,62,38,.13,.75);thump(t+.17,56,34,.16,.55)}};
SFX.big=SFX.special;
const lastS={},GAP={gem:.05,pew:.04,gat:.035,hit:.05,boom:.06,bang:.07,crunch:.12};
// p: where in the world it happens (leave out for things that happen to you)
function sfx(n,p,x){if(!AC||!snd||sim||save.mute||!save.svol&&n!=='')return;const t=AC.currentTime;if(t-(lastS[n]||0)<(GAP[n]||.08))return;lastS[n]=t;SP=place3(p);if(SP.g>.03)SFX[n](t+.001,rnd1(),x);SP={p:0,g:1}}
function bump(v){if(!calm)shake=Math.min(1,shake+v*.04);if(v>3)sfx('bang',null,v)}

// ── Engine, tyres, wind, sea and the nearest rival: sounds that never stop, only change
// pitch, burble (how uneven it runs), growl (how much it is overdriven)
const ENG=[[1,.35,2.2],[1.35,.15,3],[.66,.75,3.4],[.72,.6,2.6],[1.08,.5,2.4],[.6,.45,1.8],[1.55,.3,2],[1.25,.2,3.6],[.58,.95,3.2]];let EN=null,rev=0,gearN=0,cutT=0,lastPl=0,heartT=0,chLv=0;
function loops(){const c=AC,{G,F}=snd,N=(b,to)=>{const s=c.createBufferSource();s.buffer=snd.noise;s.loop=true;s.connect(to);s.start(0,Math.random());return s},O=(ty,f,to)=>{const o=c.createOscillator();if(typeof ty==='string')o.type=ty;else o.setPeriodicWave(ty);o.frequency.value=f;o.connect(to);o.start();return o};
 const wave=b=>{const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=(i%2?b*.8:1)*(i%4===0?1.25:1)/Math.pow(i,.95);return c.createPeriodicWave(re,im)};
 const eg=G(0,snd.sfx),elp=F('lowpass',600,1.1,eg),pk=F('peaking',900,1.2,elp);pk.gain.value=5;const sh=c.createWaveShaper();sh.curve=snd.curve(2.4);sh.connect(pk);const ed=G(.5,sh),e1=O('sawtooth',50,ed),e2=O('sawtooth',50,ed),es=O('sine',25,G(.5,elp)),ig=G(0,eg),ib=F('bandpass',900,.9,ig);N(0,ib);
 const kg=G(0,snd.sfx),k1=F('bandpass',980,5,kg),k2=F('bandpass',1530,7,kg);N(0,k1);N(0,k2);const wg=G(0,snd.sfx),wb=F('bandpass',500,.5,wg);N(0,wb);const dg=G(0,snd.sfx),db=F('lowpass',300,.8,dg);N(0,db);
 const cg=G(0,snd.sfx),co=O('triangle',400,cg),ag=G(0,snd.sfx),ab=F('lowpass',700,.4,ag);N(0,ab);
 const rp=c.createStereoPanner?c.createStereoPanner():G(1);rp.connect(snd.sfx);const rg=G(0,rp),rl=F('lowpass',900,.8,rg),ro=O('sawtooth',60,rl),r2=O('square',30,G(.4,rl));
 EN={eg,elp,e1,e2,es,ig,ib,kg,k1,k2,wg,wb,dg,db,cg,co,ag,ab,rp,rg,rl,ro,r2,sh,wave,body:-1}}
function hum(dt){if(!EN||!me)return;const on=(mode==='race'||mode==='count')&&!paused&&!me.dead,t=AC.currentTime,S=(p,v,k=.05)=>p.setTargetAtTime(v,t,k),b=clamp(carById(P&&P.car||'scout').body,0,ENG.length-1);if(EN.body!==b){EN.body=b;const w=EN.wave(ENG[b][1]);EN.e1.setPeriodicWave(w);EN.e2.setPeriodicWave(EN.wave(ENG[b][1]*.6));EN.sh.curve=snd.curve(ENG[b][2])}
 const v=Math.abs(me.vf||0),tops=[0,9,17,26,36,99],g0=gearN;while(gearN<4&&v>tops[gearN+1]*.98)gearN++;while(gearN>0&&v<tops[gearN]*.84)gearN--;if(gearN>g0&&on)cutT=.1;cutT-=.016;const lo=tops[gearN]*.62,hi=gearN>3?50:tops[gearN+1],load=me.gas>0?1:.35,r=mode==='count'?.25+.35*Math.max(0,Math.sin(time*9+performance.now()/190)):clamp((v-lo)/(hi-lo),0,1.1)*.8+.2+(me.air?.25:0)+(me.boost>0?.12:0)+(me.slip>6?.08:0);rev=lerp(rev,r,cutT>0?.4:.14);
 const f=ENG[b][0]*(34+rev*92+gearN*5),cut=cutT>0?.35:1;S(EN.e1.frequency,f,.025);S(EN.e2.frequency,f*1.006+.4,.025);S(EN.es.frequency,f*.5,.025);S(EN.elp.frequency,260+rev*1500*load+(me.boost>0?1400:0),.04);S(EN.eg.gain,on?(.15+.1*load*rev)*cut:0,.03);S(EN.ib.frequency,500+rev*2200,.04);S(EN.ig.gain,on?.12*rev*load+(me.boost>0?.55:0):0,.05);
 const g=T&&rough(me),ice=T&&T.sp[me.k].includes('i'),wet=T&&T.sp[me.k].includes('f'),sl=on&&!me.air?me.slip:0,q=clamp((sl-3)/14,0,1);S(EN.k1.frequency,ice?2600:820+q*380+Math.sin(t*31)*40,.03);S(EN.k2.frequency,ice?3900:1420+q*420+Math.sin(t*23)*60,.03);S(EN.kg.gain,g?0:q*(ice?.3:W.id===1?.35:1.15),.03);S(EN.dg.gain,on&&!me.air&&(g||wet)&&v>5?.4+q*.4:0,.05);S(EN.db.frequency,wet?1400:260+v*9,.05);S(EN.wg.gain,on?Math.pow(v/45,2)*.13+(me.air?.16:0):0,.08);S(EN.wb.frequency,350+v*22,.08);
 // the drift charge climbs in pitch, so you can hear when it is worth letting go
 const ch=on&&me.charge>0?me.charge:0;S(EN.cg.gain,ch?.035:0,.03);S(EN.co.frequency,300+ch*520,.04);const cl=ch>=1?2:ch>.45?1:0;if(cl>chLv)sfx('charge',null,cl===2?3:1);chLv=cl;
 // sea and wind around the island
 const quiet=mode==='menu'||mode==='brief',sea=T&&!LOOKS[T.def.look].solidSea;S(EN.ag.gain,save.svol&&sea?(quiet?.09:.035)*(1+.7*Math.sin(t*1.75)):0,.3);S(EN.ab.frequency,520+260*Math.sin(t*1.75),.3);
 // the closest other car, with its pitch bending as it comes and goes
 let o=null,od=900;if(on)for(const c of cars)if(c!==me&&!c.dead){const d=dist2(c,me);if(d<od){od=d;o=c}}if(o){const d=Math.sqrt(od),dx=(o.x-me.x)/(d||1),dz=(o.z-me.z)/(d||1),vr=(o.vx-me.vx)*dx+(o.vz-me.vz)*dz,rf=ENG[clamp(o.body||0,0,ENG.length-1)][0]*(40+Math.min(1,Math.hypot(o.vx,o.vz)/40)*85)*(1-vr/190);S(EN.ro.frequency,rf,.05);S(EN.r2.frequency,rf/2,.05);S(EN.rp.pan?EN.rp.pan:EN.rg.gain,EN.rp.pan?place3(o).p:0,.05);S(EN.rg.gain,.13*(1-d/30),.06)}else S(EN.rg.gain,0,.08);
 if(on&&mode==='race'){const pl=place();if(['sprint','brawl'].includes(E.type)){if(lastPl&&pl!==lastPl&&time>2)sfx(pl<lastPl?'up':'down');lastPl=pl}if(P.hp<P.S.maxhp*.25&&t>heartT){heartT=t+.85;sfx('heart')}}else lastPl=0}

// ── Music: a small band that plays the song of the place, and plays harder when things get tense
const INST={
 marimba:(t,f,l,v)=>{voice(t,f,.35,{v:v*1.15,bus:snd.mus,rv:.25});voice(t,f*3.98,.07,{v:v*.4,bus:snd.mus})},
 whistle:(t,f,l,v)=>{voice(t,f*2,l,{type:'sine',a:.04,s:.85,r:.12,vib:16,v:v*.75,bus:snd.mus,rv:.5});hush(t,Math.min(.2,l),{ft:'bandpass',f:f*2,q:14,v:v*.35,bus:snd.mus})},
 flute:(t,f,l,v)=>voice(t,f*2,l,{w:[['triangle',0],['sine',0,2]],a:.05,s:.8,r:.15,vib:12,lp:3800,v:v*.6,bus:snd.mus,rv:.45}),
 saw:(t,f,l,v)=>voice(t,f,l,{w:[['sawtooth',-9],['sawtooth',9],['sawtooth',0]],a:.01,s:.65,r:.14,lp:4200,lpTo:1500,v:v*.42,bus:snd.mus,rv:.4}),
 theremin:(t,f,l,v)=>voice(t,f*2,l,{w:[['sine',0],['triangle',3]],a:.09,s:.9,r:.2,vib:42,vibF:6.4,v:v*.62,bus:snd.mus,rv:.75}),
 toy:(t,f,l,v)=>{voice(t,f*2,.3,{v:v*.9,bus:snd.mus,rv:.2});voice(t,f*5.4,.1,{v:v*.3,bus:snd.mus});voice(t,f*8.9,.05,{v:v*.16,bus:snd.mus})},
 horn:(t,f,l,v)=>voice(t,f,l,{w:[['sawtooth',-7],['sawtooth',7],['square',0,.5]],a:.03,s:.8,r:.12,lp:700,lpTo:2300,lpT:.12,v:v*.55,bus:snd.mus,rv:.4}),
 bell:(t,f,l,v)=>{voice(t,f*2,.9,{v:v*.7,bus:snd.mus,rv:.7});voice(t,f*5.52,.4,{v:v*.2,bus:snd.mus,rv:.6})},
 reed:(t,f,l,v)=>voice(t,f,l,{w:[['square',-6],['sawtooth',7],['square',0,2]],a:.03,s:.85,r:.07,lp:2100,v:v*.36,bus:snd.mus,rv:.25}),
 chip:(t,f,l,v)=>voice(t,f,l*.8,{type:'square',a:.002,s:.7,r:.03,lp:6000,v:v*.36,bus:snd.mus,rv:.12}),
 pluck:(t,f,l,v)=>voice(t,f,.2,{w:[['triangle',0],['sawtooth',4]],lp:3400,lpTo:500,v:v*.75,bus:snd.mus,rv:.22}),
 twang:(t,f,l,v)=>voice(t,f,.4,{w:[['sawtooth',0],['sawtooth',8]],lp:4200,lpTo:400,q:3,v:v*.5,bus:snd.mus,rv:.45})};
let beat=0,nextB=0,heat=0,heatWant=0,shiftNow=0,bpmNow=0,songId='',jb=null,lastMode='';
const songNow=()=>jb?jb.id:mode==='menu'||!T||!E||mode==='setup'?'menu':E.type==='boss'?E.boss:T.def.look;
// How tense is it, 0 (calm) to 4 (everything at once)
function tension(){if(jb)return jb.i;if(mode==='menu'||mode==='setup'||mode==='brief')return mode==='brief'?1:.6;if(mode==='count')return 1.4;if(mode==='done')return .4;let x=1.6;const left=E.limit?E.limit-E.t:99;
 if(E.type==='boss'){if(!boss)return 1.5;return boss.hp<=0?.5:boss.open>0?4:boss.sh>0?2.2:2.5+boss.phase*.65}
 if(['sprint','brawl'].includes(E.type)){const pl=place();x+=clamp((me.lap||0)/Math.max(1,E.laps-1),0,1)*.9;if(Math.abs(pl-E.need)<=1)x+=.5;if(me.lap>=E.laps-1)x+=1}
 if(E.type==='knockout'){const n=koLeft().length;x+=(8-n)*.22+(koLast()===me?1.2:0);if(left<8)x+=.8}else if(left<15)x+=1.3;else if(left<30)x+=.5;
 if(E.type==='outrun')x+=.8;if(['swarm','getaway'].includes(E.type))x+=.4+Math.min(1,foes.length/16);if(P.hp<P.S.maxhp*.3)x+=.6;return clamp(x,0,4)}
function drum(t,n,v){const b=snd.mus;if(n==='k'){voice(t,145,.2,{to:42,toT:.09,v:.85*v,bus:b});hush(t,.008,{ft:'highpass',f:2500,v:.2*v,bus:b})}else if(n==='s'){hush(t,.16,{ft:'bandpass',f:1900,q:.6,v:.55*v,bus:b,rv:.28});voice(t,205,.09,{to:140,type:'triangle',v:.36*v,bus:b})}else if(n==='h')hush(t,.035,{ft:'highpass',f:7500,v:.2*v,bus:b});else if(n==='c')hush(t,.11,{ft:'highpass',f:6200,v:.12*v,bus:b,pan:.25});else if(n==='t'){voice(t,118,.36,{to:58,v:.85*v,bus:b,rv:.35});hush(t,.05,{f:700,v:.35*v,bus:b})}else if(n==='x')hush(t,1.5,{ft:'highpass',f:4200,to:2500,v:.26*v,bus:b,rv:.5})}
// Plays one sixteenth note of the band
function step16(S,b,t,h,sh){const m=MODE[S.mode],n=b%16,bar=Math.floor(b/16),bars=S.chords.length,cyc=bar%16,ch=S.chords[bar%bars],key=S.key+sh,F=(d,o)=>hz(key+o*12+m[(d%7+7)%7]+12*Math.floor(d/7)),st=60/bpmNow/4,G=GROOVE[S.g],B=snd.mus,at=t+(n&1?st*(S.g==='funk'||S.g==='march'?.16:.04):0),hit=c=>c==='x'?1:c==='o'?.45:0,fill=cyc%4===3&&n>=12&&h>=1.8;
 // drums come in one by one
 if(h>=1){let k=hit(G.k[n]);if(h<1.5&&n%8)k=0;if(k)drum(at,'k',k)}if(h>=1.5){const k=hit(G.s[n]);if(k&&!fill)drum(at,'s',k*.85)}if(h>=1.2){const k=hit(G.h[n]);if(k)drum(at,'h',k*(n%4===0?.9:.7))}if(h>=2.4){const k=hit(G.c[n]);if(k)drum(at,'c',k)}if(h>=3.2&&n%2)drum(at,'h',.45);if(fill)drum(at,n<14?'s':'t',.5+.12*(n-12));if(n===0&&cyc%8===0&&h>=1.8)drum(at,'x',1);
 if(S.boss&&h>=2){if([0,3,6,10,12].includes(n))drum(at,'t',(n?.5:.8)*(h>3?1:.75))}
 // bass
 const bp=BASS[S.b],bn=bp[h<1.1?(n%8?'x':0):n];if(bn!==undefined&&bn!=='.'&&bn!=='x'){const f=F(ch+ +bn,S.key<42?0:-1),l=st*(S.b==="drone"?(h<1?6:12):S.b==='gallop'?.9:1.7);voice(at,f,l,{w:[['sawtooth',0],['square',-5]],a:.004,s:.7,r:.05,lp:h<1?320:420+h*260,lpTo:h<1?200:260,q:2,v:(S.boss?.34:.3)*(h<1?.6:1),bus:S.boss&&h>2?snd.dist:B});voice(at,f,l,{v:h<1?.12:.26,bus:B})}
 // chords, held low in the background
 if(n===0){const l=st*15;[0,2,4].forEach((d,i)=>voice(at,F(ch+d,1),l,{w:[['sawtooth',-11],['sawtooth',11]],a:h<1?.4:.12,s:.85,r:.5,lp:500+h*420,lpTo:350+h*300,v:.052,bus:B,pan:(i-1)*.45,rv:.55}))}
 if(h>=2.7&&(n===6||n===14||S.boss&&n===3))[0,2,4].forEach(d=>voice(at,F(ch+d,1),.1,{w:[['sawtooth',-8],['square',8]],lp:2600,lpTo:700,v:.09,bus:B,rv:.3}));
 // the running notes on top
 const ap=[0,2,4,7,4,2,9,4][(n+(bar&1?3:0))%8];if(h<1?n%4===2:h>=3?true:h>=2?n%2===0:n%4===2||n%8===4)INST[S.arp](at,F(ch+ap,2),st,h<1?.1:.085+.012*h);
 // the tune: comes and goes, so it stays fresh
 const sing=h<1?cyc%8>=4:h>=3?cyc%8<6:cyc%8>=2&&cyc%8<6||cyc>=12;if(sing){const ph=Math.floor(bar/2)%2?S.B:S.A,s2=(bar%2)*16+n;for(const[s,d,l]of ph)if(s===s2){INST[S.lead](at,F(d,2),l*st*.95,h<1?.17:.25);if(h>=3.4)INST[S.lead](at,F(d+2,2),l*st*.95,.13)}}
 // a climb before each new part when it is tense
 if(h>=2.8&&cyc%8===7&&n===0)hush(t,st*16,{ft:'bandpass',f:400,to:6000,q:1.2,a:st*15,v:.2,bus:B,rv:.4})}
function music(){if(!snd||save.mute||!save.mvol||document.hidden)return;const t=AC.currentTime,id=songNow(),S=SONG[id]||SONG.menu;if(songId!==id){songId=id;beat=0;heat=jb?jb.i:.6;nextB=t+.06}if(mode!==lastMode){if(mode==='race'&&lastMode==='count'){beat=0;nextB=t+.02}lastMode=mode}if(nextB<t-.3)nextB=t+.05;
 const lp=paused?620:!jb&&mode==='race'&&P&&P.hp<P.S.maxhp*.25?2600:mode==='brief'?1500:18000;snd.lp.frequency.setTargetAtTime(lp,t,.12);
 heatWant=tension();while(nextB<t+.24){if(beat%8===0){heat+=clamp(heatWant-heat,-1,1.3);const last=!jb&&mode==='race'&&['sprint','brawl'].includes(E.type)&&me.lap>=E.laps-1&&E.laps>1;shiftNow=jb?0:E&&E.type==='boss'&&boss?boss.phase:last?2:0;bpmNow=S.bpm*(last?1.06:1)*(E&&E.type==='boss'&&boss&&!jb?1+boss.phase*.035:1)}step16(S,beat,nextB,heat,shiftNow);beat++;nextB+=60/bpmNow/4}}
