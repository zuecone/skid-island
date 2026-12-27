"""boss.py [difficulty]. How long each boss lasts at stages 4 and 8: a driver who drifts, and one who only follows and shoots."""
import sys
from harness import game
D=int(sys.argv[1]) if len(sys.argv)>1 else 1
J='''([b,depth,lazy,diff,k])=>{const guns=depth<5?[{id:'pepper',l:3}]:[{id:'pepper',l:4},{id:'rocket',l:3},{id:'arc',l:2}],parts=depth<5?{armour:1,charger:1}:{armour:2,charger:1,trigger:2,bigshot:1};startEvent({type:'boss',boss:b,track:TRACKS[k%8].id,wx:0,depth,diff,quickStart:1},newPlayer({car:'scout',parts,guns}),()=>{});botOn();
 if(lazy)window.__lazy=1;else window.__lazy=0;let n=0,sh=0;while(mode!=='done'&&n++<60*140){if(lazy){me.charge=0;P.over=0}tick(DT)}return[E.res&&E.res.ok?1:0,Math.round(E.log.t),Math.round(E.log.shield),Math.round(P.taken),E.log.boosts]}'''
with game() as pg:
    pg.evaluate("meta.all=true;1")
    print('won, seconds, seconds with shield up, health lost, boosts')
    for depth in (3,7):
        for b in ('rig','heli','crab'):
            for lazy in (0,1):
                r=[pg.evaluate(J,[b,depth,lazy,D,k]) for k in range(5)]; print('stage',depth+1,b.ljust(4),'follows' if lazy else 'drifts ',[round(sum(x[i] for x in r)/5,1) for i in range(5)],[x[1] for x in r if x[0]])
    print('errors',pg.errors)
