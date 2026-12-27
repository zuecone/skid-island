"""Ramps exist and are safe, tricks pay off, and bad landings cost you."""
from harness import game
with game() as pg:
    print(pg.evaluate('''()=>{const o=[];for(const t of TRACKS){buildWorld(t,LOOKS[t.look].skies[0]);o.push(t.name+': '+T.kicks.length+' ramps, gap '+(T.gap>=0))}return o.join('\\n')}'''))
    pg.evaluate("botOn();window.bot=input;1")
    for t in ['palm','birch','cork','neon','pumpkin','toy','cinder','moon']:
        print(t,pg.evaluate('''t=>{const o=[];for(const [nm,act] of [['nothing',()=>{}],['spin',c=>{c.st=c.airT>.03&&Math.abs(c.tr?c.tr.a:0)<3.4&&c.airT<.5?1:0}],['flip',c=>{c.hand=c.airT>.03&&(c.tr?c.tr.f:0)<3.4&&c.airT<.5?1:0}],['greedy',c=>{c.st=c.airT>.03?1:0}]]){
          startEvent({type:'trial',track:t,wx:LOOKS[trackById(t).look].skies[0],depth:1,diff:1,quickStart:1},newPlayer({car:'scout',guns:[],bare:true}),()=>{});let air=0,mx=0,falls=0,j=0,bad=0,was=false;const ff=fell,fl=flash;fell=c=>{if(c.human)falls++;ff(c)};flash=(a,b)=>{if(a==='Bad landing')bad++;fl(a,b)};
          input=c=>{bot(c);c.st=0;const k=T.kicks.find(q=>q.k-c.k>0&&q.k-c.k<22);if(k&&!c.air){const p=roadAt(absS(c)+6,k.off),e=wrap(Math.atan2(p.x-c.x,p.z-c.z)-c.a);c.steer=clamp(-e*3,-1,1);c.hand=0}if(c.air){c.hand=0;act(c)}};let n=0;while(mode!=='menu'&&n++<60*120){tick(DT);if(me.air&&!was)j++;was=me.air;if(me.air){air+=DT;mx=Math.max(mx,me.airT)}}fell=ff;flash=fl;o.push(`${nm}: ${j} jumps, longest ${mx.toFixed(2)}s, tricks ${E.tricks}, bad ${bad}, falls ${falls}, scrap ${E.scrap|0}, lap ${me.best.toFixed(1)}`)}return '\\n   '+o.join('\\n   ')}''',t))
    print('errors',pg.errors)
