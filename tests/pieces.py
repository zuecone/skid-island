"""Every road piece does its job, everyone finishes on the new tracks, and kept uncharted tracks have not changed shape."""
import json,os,sys
from harness import game
with game() as pg:
    print(pg.evaluate("""()=>{const o=[],ok=(n,v,x='')=>o.push((v?'ok    ':'WRONG ')+n+' '+x);
     const on=(t,c,d=0,v=24)=>{startEvent({type:'sprint',track:t,wx:LOOKS[trackById(t).look].skies[0],depth:0,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});for(let i=0;i<8;i++)tick(DT);cars.forEach(c=>{if(c!==me)c.dead=true});const q=T.secs.find(q=>q.c===c),k=(q.a+Math.min(8,q.len>>1))%T.n,p=roadAt(k,d);Object.assign(me,{k:p.k,x:p.x,px:p.x,z:p.z,pz:p.z,y:p.y,py:p.y,a:p.a,pa:p.a,vx:Math.sin(p.a)*v,vz:Math.cos(p.a)*v,w:0,air:false,vy:0,boost:0,blink:0});locate(me);input=c=>{c.steer=0;c.gas=0;c.brk=0;c.hand=0};return q};
     const go=(n)=>{for(let i=0;i<n;i++)step(me,DT)};
     on('sweet','v',3);let a=me.s;go(30);const f=me.s-a;on('sweet','v',-3);a=me.s;go(30);ok('yellow belt is faster than pink',f>me.s-a+2,f.toFixed(1)+' against '+(me.s-a).toFixed(1));
     on('tide','f');time=0;go(30);const dry=me.vf;on('tide','f');time=SHAPE.tide/2;go(30);ok('deep water slows you',me.vf<dry-3,dry.toFixed(1)+' against '+me.vf.toFixed(1));
     const turn=(t,c)=>{on(t,c,0,26);me.vx+=T.D[me.k][1]*-8;me.vz+=T.D[me.k][0]*8;go(12);return me.slip};ok('ice slides further than a tunnel',turn('frost','i')>turn('frost','t')+1);
     const q=on('tide','s',0,30);const c=(q.a+20)%T.n,p=roadAt(c,T.C[c]);Object.assign(me,{k:c,x:p.x,z:p.z,y:p.y});locate(me);go(3);ok('nobody drives through the island',Math.abs(me.d-T.C[me.k])>=T.M[me.k]+1);ok('a fork has boost pads on its narrow side',T.strips.some(s=>{const r=(s.k-q.a+T.n)%T.n;return r<q.len&&Math.sign(s.off)===q.side}));
     on('alley','n');ok('narrow is narrow',T.W[me.k]<5.2);on('alley','w');ok('wide is wide',T.W[me.k]>10);on('bowl','k',8);ok('banked bends lean',Math.abs(T.B[me.k])>.15&&Math.abs(me.y-T.H[me.k])>1);
     on('signal','r');{const x=T.cross[0],b=roadAt(x.k);time=0;while(!trainOn(x.x,time+.4))time+=.05;time+=.6;Object.assign(me,{k:b.k,x:b.x,z:b.z,y:b.y});locate(me);const h=P.hp+P.plate;P.safe=0;pieceStep(DT);ok('a train hurts and puts you back',P.hp+P.plate<h&&(x.k-me.k+T.n)%T.n<20)}
     on('eight','x');ok('the figure eight crosses once',T.box.length===1);
     for(const t of TRACKS)trackTags(t.id);ok('every new track has a sign of its own',TRACKS.slice(OLD_TRACKS).every(t=>trackTags(t.id).some(c=>'nwsifvktxr'.includes(c))));
     ok('every road piece is explained',Object.entries(PIECE).every(([k,p])=>p.d&&(p.tip||'hLR'.includes(k))));
     {let slow=[],one=[];for(const t of TRACKS){startEvent({type:'sprint',track:t.id,wx:0,depth:0,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});if(E.lapPar<18)slow.push(t.id+' '+E.lapPar.toFixed(1));if(!(T.K.some(k=>k>.02)&&T.K.some(k=>k<-.02)))one.push(t.id)}ok('no lap is too short',!slow.length,slow.join());ok('every track turns both ways',!one.length,one.join())}
     {startEvent({type:'knockout',track:'palm',wx:0,twist:'traffic',depth:2,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});ok('no traffic in a knockout',cars.length===8);botOn();let n=0,left=0;while(mode!=='menu'&&n++<60*70){tick(DT);if(n%60===0){draw(1,DT);if(cars.some(c=>c.out&&(c.m.visible||!c.dead)))left++}}ok('cars that are out are gone',!left)}
     startEvent({type:'sprint',track:'palm',wx:0,twist:'traffic',depth:2,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});ok('traffic is grey',cars.filter(c=>c.role==='traffic').length===7&&cars.every(c=>c.role!=='traffic'||c.color===TRAFFIC));
     {const b=TRACKS.filter(t=>jumpOver(makeTrack(t))).map(t=>t.id);for(let i=1;i<=40;i++)if(jumpOver(makeTrack(genTrack(1e10+i*7919,'palm'))))b.push('uncharted '+i);ok('no jump passes over another road',!b.length,b.join())}
     return o.join('\\n')}"""))
    now=pg.evaluate("[11,7919,15838,987654321,55555].map(s=>JSON.stringify(genTrack(s,'palm').p.map(q=>q.map(v=>typeof v==='number'?+v.toFixed(3):v))))")
    f=os.path.join(os.path.dirname(__file__),'uncharted.json')
    if '--save' in sys.argv: json.dump(now,open(f,'w'))
    print('ok     kept uncharted tracks are the same' if json.load(open(f))==now else 'WRONG  uncharted tracks changed shape')
    for t in pg.evaluate("TRACKS.slice(OLD_TRACKS).map(t=>t.id)"):
        print(pg.evaluate("""t=>{const o=[];for(const ty of['sprint','getaway','boss']){startEvent({type:ty,boss:'rig',track:t,wx:LOOKS[trackById(t).look].skies[1]||0,depth:3,quickStart:1},newPlayer({car:'mule',guns:[{id:'pepper',l:3}]}),()=>{});botOn();let n=0,falls=0;const f=fell;fell=c=>{falls++;f(c)};while(mode!=='menu'&&n++<60*170)tick(DT);fell=f;const slow=cars.filter(c=>c.role==='rival'&&!c.done&&c.lap<E.laps-2).length;o.push(ty+': '+(E.res?E.res.text:'NEVER ENDED')+', falls '+falls+(slow?', STUCK '+slow:''))}return trackById(t).name+' | '+o.join(' | ')}""",t))
    print('errors',pg.errors)
