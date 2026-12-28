'use strict';
// ───────────── Frame rate: measure it, show it, and keep it at 60 or more ─────────────
// Quality steps, best first. res: share of the full resolution. sh: shadow detail. half: shadows drawn every second frame.
const QUALITY=[{res:1,sh:1,half:0},{res:.88,sh:1,half:1},{res:.76,sh:.5,half:1},{res:.64,sh:.5,half:1},{res:.52,sh:.25,half:1}],PIX=4.6e6; // most pixels drawn at the top step
let QL=0,HZ=0,qCap=0,qTry=0,qGood=0,pfN=0,pfSum=0,pfOver=0,pfWorst=0,shN=0,shF=1,pfShow=0;const pfWin=[];
const fullRes=()=>Math.min(devicePixelRatio||1,touch?1.75:2,Math.sqrt(PIX/Math.max(1,innerWidth*innerHeight)));
function setQuality(q){q=clamp(q,0,QUALITY.length-1);const old=QL;QL=q;const s=QUALITY[q];R.setPixelRatio(Math.max(.6,fullRes()*s.res));const full=GFX?4096:touch?1024:2048,m=full*s.sh;if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.setScalar(m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}shN=0}return old!==q}
// Shadows need not be redrawn for every frame on a fast screen
function shadowTurn(){const half=QUALITY[QL].half||HZ>90;R.shadowMap.autoUpdate=!half;if(half){R.shadowMap.needsUpdate=mode!=='race'||snap||(shN++&1)===0}}
const lowFps=ms=>{if(!ms)return 0;let n=0,c=0;for(const v of ms)n+=v;for(let i=100;i>0;i--){c+=ms[i];if(c>=n*.01)return Math.round(1000/i)}return 0};
const mid=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
function perf(ms){if(ms<=0||ms>400||document.hidden)return;if(mode==='race'&&!paused&&E&&E.log.ms)E.log.ms[Math.min(100,Math.round(ms))]++;pfWin.push(ms);if(pfWin.length>90){pfWin.shift()}
 pfShow+=ms;pfWorst=Math.max(pfWorst,ms);pfN++;if(pfShow>500){const el=$('fps');el.hidden=!save.fps;if(save.fps){const f=Math.round(1000*pfN/pfShow);el.className=f>=58?'ok':f>=45?'mid':'low';el.innerHTML=`<b>${f}</b> frames a second<small>slowest ${Math.round(1000/pfWorst)}${QL?', picture eased '+QL:''}</small>`}pfShow=pfN=pfWorst=0}
 if(pfWin.length<90)return;const m=mid(pfWin);if(!HZ||m<1000/HZ*.93)HZ=Math.round(1000/m);if(mode!=='race'||paused||save.auto===false)return;
 pfSum+=ms;if(pfSum<1500)return;pfSum=0;
 if(m>1000/56){qGood=0;if(++pfOver<2)return;pfOver=0;if(qCap)return;if(QL===0)qTry=m;if(QL>=2&&m>qTry*.93){qCap=1;setQuality(0);pfWin.length=0;return} // drawing less does not help here, so give the full picture back
  if(setQuality(QL+1)){pfWin.length=0}}
 else{pfOver=0;if(QL&&++qGood>16&&!qUp[QL-1]){qGood=0;qUp[QL-1]=1;setQuality(QL-1);pfWin.length=0}}}
const qUp={}; // each step back up is tried once
addEventListener('resize',()=>setQuality(QL));setQuality(0);
