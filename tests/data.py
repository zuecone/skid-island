"""Play data is recorded for events, runs and choices, saves to the page's database, and star rules match the stars given."""
import json
from harness import game
DB="window.__log=1;window.saved={};window.claude={use:async n=>n==='db'?{doc:p=>({set:async d=>{saved[p]=d}})}:null}"
with game(save=DB) as pg:
    pg.evaluate("botOn();newRun('scout',0);1")
    pg.evaluate("()=>{let g=0;while(run&&g++<30){if(run.offer){ACT.take(0);continue}if(run.won===1){ACT.claim();break}ACT.go(0);play()}}"); pg.wait_for_timeout(400)
    r=pg.evaluate("Object.values(saved)"); kinds={}
    for o in r: kinds[o['kind']]=kinds.get(o['kind'],0)+1
    print('saved',kinds,'unsent',pg.evaluate("log.filter(o=>!o.sent).length"),'largest',max(len(json.dumps(o)) for o in r),'bytes')
    e=[o for o in r if o['kind']=='event'][-1]; print({k:e[k] for k in('type','result','stars','hurtBy','damageBy','boosts','jumps','avgSpeed','fps','lastHit')})
    for t in pg.evaluate("Object.keys(EVENTS)"):
        print(t.ljust(9),pg.evaluate("t=>{save.quick.ev=t;quickGo();ACT.begin();botOn();let q=null;const a=E.after;E.after=(r,e)=>{q=r;a(r,e)};play();return [q.stars,q.mine,q.rules.join(' / ')].join(' | ')}",t))
    print('errors',pg.errors)
