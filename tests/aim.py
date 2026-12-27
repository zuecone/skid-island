"""aim.py [events]. Compares ways of aiming on the same fights, and checks locks, armour, marks and buying weapons."""
import sys
from harness import game
N=int(sys.argv[1]) if len(sys.argv)>1 else 4
FIGHT='''([ev,gun,l,k,depth])=>{const o=openTracks();let q=null;startEvent({type:ev,track:TRACKS[k%8].id,wx:0,depth,diff:1,boss:Object.keys(BOSSES)[k%3],quickStart:1},newPlayer({car:'scout',parts:{},guns:[{id:gun,l}]}),r=>{q=r});botOn();play();const L=E.log;return[q.ok?1:0,E.kills,Math.round(Object.values(L.out).reduce((a,b)=>a+b,0)),Math.round(P.taken),Math.round(L.aimT/L.t*100),Math.round(L.lockT/L.t*100),Math.round(L.t)]}'''
with game() as pg:
    pg.evaluate("meta.all=true;window.CFG={auto:{cone:3.2,wide:3.2,dmg:1},behind:{cone:.2,wide:.2,dmg:1.6},cone:{...AIM}};1")
    print('wins, kills, damage done, health lost, % aimed, % locked, seconds')
    for ev in ['brawl','swarm','hunt','boss']:
        for c in ['auto','behind','cone']:
            pg.evaluate("c=>{Object.assign(AIM,CFG.cone,CFG[c])}",c); r=[pg.evaluate(FIGHT,[ev,'pepper',2,k,2]) for k in range(N)]
            print(ev.ljust(6),c.ljust(7),[round(sum(x[i] for x in r)/N,1) for i in range(7)])
    pg.evaluate("Object.assign(AIM,CFG.cone);1")
    for g in pg.evaluate("Object.keys(WEAPONS)"):
        r=[pg.evaluate(FIGHT,[ev,g,2,k,2]) for ev in ['brawl','swarm'] for k in range(N)]
        print(g.ljust(8),'damage a second',round(sum(x[2] for x in r)/sum(x[6] for x in r),1),'kills',round(sum(x[1] for x in r)/len(r),1),'aimed',round(sum(x[4] for x in r)/len(r)),'locked',round(sum(x[5] for x in r)/len(r)))
    print('armour first:',pg.evaluate("()=>{E=null;startEvent({type:'brawl',track:'palm',wx:0,depth:0,quickStart:1},newPlayer({car:'scout',parts:{armour:2},guns:[]}),()=>{});for(let i=0;i<20;i++)tick(DT);P.S.armour=1;E.foeDmg=1;const a=[P.plate,P.hp];P.safe=0;hurtMe(20,'shot');const b=[P.plate,P.hp];hurtMe(20,'shot');return [a,b,[P.plate,P.hp]].join(' | ')}"))
    print('buying:',pg.evaluate("()=>{meta=JSON.parse(JSON.stringify(META0));meta.bolts=5000;const o=[ownGun('corn'),gunOpen('corn')];ACT.buyGun('corn');o.push(meta.load,gunMark('corn'),gunOpen('corn'),meta.bolts);for(let i=0;i<9;i++)ACT.buyGun('corn');o.push(gunMark('corn'),meta.bolts);newRun('scout',0);o.push(JSON.stringify(run.guns));return o.join(' ')}"))
    print('errors',pg.errors)
