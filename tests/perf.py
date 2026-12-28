"""The 60 frame guard steps down when slow, back up when it can, and gives up when drawing less does not help. Then how long the game's own code takes per frame (without the graphics card)."""
from harness import game
with game() as pg:
    print(pg.evaluate("""()=>{const o=[],ok=(n,v,x='')=>o.push((v?'ok    ':'WRONG ')+n+' '+x);
     startEvent({type:'sprint',track:'palm',wx:0,depth:0,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});mode='race';save.auto=true;const run=(f,s)=>{let t=0;while(t<s*1000){const m=f();perf(m);t+=m}};const reset=()=>{setQuality(0);qCap=0;qOverReset()};window.qOverReset=()=>{pfOver=qGood=pfSum=0;pfWin.length=0;for(const k in qUp)delete qUp[k]};
     reset();run(()=>8.3,12);ok('fast machine keeps the full picture',QL===0);
     reset();run(()=>[24,20,17,15,14][QL],75);ok('slow drawing steps down until it holds 60',QL>=2&&[24,20,17,15,14][QL]<=17.8,'step '+QL);
     reset();run(()=>30,60);ok('gives the picture back when that is not the reason',QL===0&&qCap===1);
     reset();run(()=>[22,15,14,13,12][QL],12);const a=QL;run(()=>[12,11,10,9,9][QL],40);ok('steps back up when the slow part is over',a===1&&QL===0);
     ok('worst moments are measured',lowFps(Object.assign(new Uint16Array(101),{16:990,50:10}))===20);reset();return o.join('\\n')}"""))
    print('time per frame in milliseconds, 60 a second leaves 16.7:')
    for ty,tr,guns in (('sprint','palm','[]'),('swarm','town','[]'),('boss','neon',"[{id:'pepper',l:4},{id:'rocket',l:3},{id:'arc',l:2}]")):
        tr={'town':'alley'}.get(tr,tr)
        print(' ',ty,pg.evaluate("""([ty,tr,g])=>{startEvent({type:ty,boss:'rig',track:tr,wx:LOOKS[trackById(tr).look].skies[0],depth:3,quickStart:1},newPlayer({car:'scout',guns:eval(g)}),()=>{});botOn();for(let i=0;i<60*8;i++)tick(DT);const rr=R.render;R.render=()=>{};let a=performance.now();for(let i=0;i<300;i++)tick(DT);const t=(performance.now()-a)/300;a=performance.now();for(let i=0;i<200;i++)draw(1,DT);const d=(performance.now()-a)/200;a=performance.now();for(let i=0;i<60;i++){hudT=0;hud(1)}const h=(performance.now()-a)/60/5;R.render=rr;return'rules '+t.toFixed(2)+', effects '+d.toFixed(2)+', display '+h.toFixed(2)}""",[ty,tr,guns]))
    print('errors',pg.errors)
