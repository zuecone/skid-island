"""boss.py [difficulty] [fights each]. Every boss at stages 4 and 8, driven by someone who reads the marks and someone who ignores them, plus the rules every move must keep."""
import sys
from harness import game
D=int(sys.argv[1]) if len(sys.argv)>1 else 1; N=int(sys.argv[2]) if len(sys.argv)>2 else 4
J='''([b,depth,dodge,diff,k])=>{const guns=depth<5?[{id:'pepper',l:3}]:[{id:'pepper',l:4},{id:'rocket',l:3},{id:'arc',l:2}],parts=depth<5?{armour:1,charger:1}:{armour:2,charger:1,trigger:2,bigshot:1};startEvent({type:'boss',boss:b,track:['palm','birch','toy','neon','bowl','pumpkin','cork','moon'][k%8],wx:0,depth,diff,quickStart:1},newPlayer({car:'scout',parts,guns,tough:depth*5}),()=>{});botOn();
 window.__dodge=dodge;let n=0,at=0;while(mode!=='done'&&n++<60*140){tick(DT);if(boss&&boss.beat&&boss.beat.t===boss.beat.t0-DT)at++}return[E.res&&E.res.ok?1:0,Math.round(E.log.t),E.log.bossHits||0,Math.round(P.taken),boss?boss.phase+1:0]}'''
with game() as pg:
    print(pg.evaluate("""()=>{const o=[],ok=(n,v)=>o.push((v?'ok    ':'WRONG ')+n);let safe=1,rest=1,names=1;for(const b in BOSS_PLAN){if(BOSS_PLAN[b].length!==3)rest=0;for(const ph of BOSS_PLAN[b])for(const[n,k,l]of ph){if(k==='lane'&&(!l.includes('.')||!l.includes('X')))safe=0;if(k==='wall'&&l.split('.').length!==2)safe=0;if(k==='sweep'&&[...l].sort().join('')!=='123')safe=0;if(!MOVE_HELP[k])names=0}}
      ok('every move leaves a way out',safe);ok('every boss has three parts',rest);ok('every kind of move is explained',names);
      const order=()=>{startEvent({type:'boss',boss:'heli',track:'palm',wx:0,depth:3,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});botOn();let l=[],was=null;for(let i=0;i<60*40;i++){P.hp=P.S.maxhp;tick(DT);if(boss&&boss.beat&&boss.beat!==was){was=boss.beat;l.push(was.name+was.lanes)}}return l};const a=order(),b=order(),n=BOSS_PLAN.heli[0].length;ok('the same order every time: '+a.slice(0,n).join(', '),a.length>n&&a.slice(0,8).join()===b.slice(0,8).join()&&a[0]===a[n]);
      let wide=0;startEvent({type:'boss',boss:'rig',track:'palm',wx:0,depth:3,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});ok('the road is wider: '+(T.W.filter(w=>w>8.6).length/T.n*100|0)+'% of it is three full lanes',T.W.filter(w=>w>8.6).length>T.n*.35);
      return o.join('\\n')}"""))
    print('won, seconds, times hit by a move, health lost, part reached')
    for depth in (3,7):
        for b in ('rig','heli','crab'):
            for dodge in (1,0):
                r=[pg.evaluate(J,[b,depth,dodge,D,k]) for k in range(N)]; print('stage',depth+1,b.ljust(4),'reads the marks' if dodge else 'ignores them   ',[round(sum(x[i] for x in r)/N,1) for i in range(5)],'won in',[x[1] for x in r if x[0]])
    print('a very strong car takes',pg.evaluate("""()=>['rig','heli','crab'].map(b=>{startEvent({type:'boss',boss:b,track:'palm',wx:0,depth:3,diff:1,quickStart:1},newPlayer({car:'scout',guns:[{id:'pepper',l:4},{id:'saw',l:2},{id:'arc',l:1}],parts:{trigger:1,bigshot:2,thump:1,ghost:1,vamp:1}}),()=>{});botOn();window.__dodge=1;let n=0;while(mode!=='done'&&n++<60*140)tick(DT);return b+' '+Math.round(E.log.t)+' s'}).join(', ')"""))
    print('errors',pg.errors)
