'use strict';
// ───────────── Settings and permanent progress ─────────────
let save={view:0,zoom:1,car:0,lv:1,mute:false,music:true,brief:'new',keys:'auto',best:{},quick:{track:'palm',wx:0,ev:'sprint'}};
try{const o=JSON.parse(localStorage.getItem('skid-island')||'{}');Object.assign(save,o);save.quick={track:'palm',wx:0,ev:'sprint',...(o.quick||{})}}catch(e){}
const store=()=>{try{localStorage.setItem('skid-island',JSON.stringify(save))}catch(e){}};
const META0={v:1,bolts:0,xp:0,level:1,cars:{scout:1},carXp:{},carNow:'scout',perks:{},votes:{},guns:{},load:'',goal:'',stats:{},done:{},stars:{},heat:0,heatMax:0,diff:1,all:false,run:null,daily:null,news:[],learn:{}};
let meta=JSON.parse(JSON.stringify(META0));
try{const o=JSON.parse(localStorage.getItem('skid-island-progress')||'null');if(o&&o.v===1)meta={...meta,...o}}catch(e){}
const keep=()=>{try{localStorage.setItem('skid-island-progress',JSON.stringify(meta))}catch(e){}};
const stat=k=>k==='level'?meta.level:k==='carsOwned'?CARS.filter(ownsCar).length:k==='stars'?Object.values(meta.stars).reduce((a,b)=>a+[1,2,4].filter(x=>b&x).length,0):meta.stats[k]||0;
const bumpStat=(k,n=1)=>{meta.stats[k]=(meta.stats[k]||0)+n};
const maxStat=(k,n)=>{meta.stats[k]=Math.max(meta.stats[k]||0,n)};
const ownsCar=c=>meta.all||!!meta.cars[c.id]||(!!c.need&&(meta.stats[c.need[0]]||0)>=c.need[1]);
const trackOpen=id=>{const l=TRACK_LOCK[id];return meta.all||!l||stat(l[0])>=l[1]};
const openTracks=()=>TRACKS.filter(t=>trackOpen(t.id));
const keptTracks=()=>Object.keys(meta.votes).filter(k=>meta.votes[k]>0&&/^g\d/.test(k)).map(trackById);
const partOpen=p=>meta.all||p.lv<=meta.level, gunOpen=id=>meta.all||(WEAPONS[id].legend?!!(meta.guns&&meta.guns[id]):WEAPONS[id].lv<=meta.level);
const perk=id=>meta.perks[id]||0;
const carLevel=id=>{const x=meta.carXp[id]||0;return Math.min(5,Math.floor(Math.sqrt(x/40)))};
const levelGifts=l=>[...Object.values(WEAPONS).filter(w=>w.lv===l&&!w.legend).map(w=>w.name),...PARTS.filter(p=>p.lv===l).map(p=>p.name)];
// Call around anything that can unlock things; it collects the good news
function progress(fn){const was=TRACKS.map(t=>trackOpen(t.id)).concat(trackOpen('gen')),cars=CARS.map(ownsCar);fn();
 let need;while(meta.xp>=(need=levelNeed(meta.level))&&meta.level<30){meta.xp-=need;meta.level++;meta.bolts+=10;const g=levelGifts(meta.level);meta.news.push(['Driver level '+meta.level,g.length?'Now turning up in runs: '+g.join(', ')+'. And 10 bolts':'10 bolts',giftPics(meta.level)])}
 for(const c of CHALLENGES)if(!meta.done[c[0]]&&stat(c[3])>=c[4]){meta.done[c[0]]=1;meta.bolts+=c[5];meta.news.push(['Challenge: '+c[1],c[2]+'. '+c[5]+' bolts',['glyph:medal','glyph:bolts']])}
 TRACKS.forEach((t,i)=>{if(!was[i]&&trackOpen(t.id))meta.news.push(['New track: '+t.name,LOOKS[t.look].name,['track:'+t.id]])});if(!was[TRACKS.length]&&trackOpen('gen'))meta.news.push(['Uncharted tracks','New tracks nobody has driven before now turn up in runs',['glyph:road']]);
 CARS.forEach((c,i)=>{if(!cars[i]&&ownsCar(c))meta.news.push(['New car: '+c.name,c.text,['car:'+c.id]])});keep()}

// ───────────── Stat sheet: car + permanent upgrades + parts ─────────────
function makeStats(carId,parts,opt={}){
 const c=carById(carId),m=c.m,S={...TUNE,maxhp:100,plate:10,heal:0,armour:1,regen:0,dmg:1,rate:1,range:1,crit:.05,pierce:0,ram:1,magnet:6,scrap:1,luck:0,wet:0,dirt:0,slots:3,multi:0,splash:1,revive:0,oil:0,hot:0,thump:0,thorns:0,ghost:0,vamp:0,rage:0,over:.6,spRate:1,nitroStart:0,draft:0,shop:1,slow:1,size:1};
 for(const k of['top','accel','turn','grip','boostTime','chargeRate','gravity','dmg','rate','ram','scrap'])if(m[k])S[k]*=m[k];
 S.maxhp+=m.hp||0;S.plate+=m.plate||0;S.dirt=m.dirt||0;S.thump+=m.thump||0;S.size=m.size||1;
 const L=carLevel(carId);S.dmg*=1+.04*L;S.maxhp+=4*L;
 if(!opt.bare)for(const p of PERKS)if(perk(p.id))p.fn(S,perk(p.id));
 for(const id in parts)for(let i=0;i<parts[id];i++)PART[id].fn&&PART[id].fn(S);
 S.maxhp+=opt.tough||0;if((opt.heat||0)>=8)S.maxhp-=20;S.maxhp=Math.max(20,Math.round(S.maxhp));return S}
