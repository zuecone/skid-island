"""tough.py [runs each]. Health grows in a run and is kept for good, the end of a run sells it, an early wreck pays, and how far the simulated driver gets with none, some and all of it."""
import sys,re
from harness import game
N=int(sys.argv[1]) if len(sys.argv)>1 else 0
with game(save="localStorage.clear()") as pg:
    print(pg.evaluate("""()=>{const o=[],ok=(n,v)=>o.push((v?'ok   ':'WRONG ')+n);meta.diff=1;newRun('scout',0);const m0=runStats().maxhp;
      const pass=(type,res)=>{run.now=0;run.cards=[{type,track:'palm',wx:0,reward:'scrap'}];P=newPlayer({car:run.car,parts:run.parts,guns:run.guns,hp:run.hp,heat:0,tough:run.tough});P.hp-=res.lose||0;afterEvent({ok:true,stars:1,text:'',...res},{type,scrap:0,kills:0,xp:0,def:{name:type}})};
      pass('sprint',{lose:30});ok('passing adds health and fills it',runStats().maxhp===m0+TOUGH.win&&run.hp===m0-30+TOUGH.win);
      const a=runStats().maxhp;pass('sprint',{ok:false});ok('failing adds none',runStats().maxhp===a);
      P=newPlayer({car:run.car,parts:run.parts,guns:run.guns,hp:run.hp,tough:run.tough});ok('the race uses it',P.S.maxhp===a);
      newRun('scout',0);ok('a new run starts again',runStats().maxhp===m0);
      meta.bolts=0;P.hp=0;run.now=0;afterEvent({ok:false,wreck:true,stars:0,text:'Your car was wrecked'},{type:'sprint',scrap:0,kills:0,xp:0,def:{name:''}});ok('a first race wreck pays '+meta.bolts+', enough for the first upgrade in two runs',meta.bolts*2>=perkCost(PERKS[0])&&meta.bolts>0);
      meta.bolts=40;screens.over(lastOver);return o.join('\\n')}"""))
    pg.click('[data-a="tough:hull"]'); print('bought on the run over screen:',pg.evaluate("[perk('hull'),meta.bolts,makeStats('scout',{},{}).maxhp]"))
    pg.screenshot(path='/tmp/skid/over.png'); print('errors',pg.errors)
    pg.evaluate("botOn();const og=goEvent;goEvent=i=>{og(i);count=.02};1")
    for name,h,p in (('none',0,0),('some',3,3),('all',7,6)):
        res=[]
        for k in range(N):
            res.append(pg.evaluate("""([h,p])=>{meta.perks={hull:h,plate:p};newRun('scout',0);let g=0,st=0,won=0,b=0;
              while(run&&g++<60){st=run.stage;b=run.bosses;if(run.offer){ACT.take(0);continue}if(run.won===1){won=1;ACT.claim();break}
               while(run.hp<runStats().maxhp*.7&&run.scrap>=fixCost())ACT.fix();run.shop.forEach((s,i)=>{if(!s.sold&&run.scrap>=s.cost+30)ACT.buy(i)});ACT.go(0);if(play()>=12000)break}
              return[st+1,b,won]}""",[h,p]))
        if res: print(f'{name:5} reached event',[r[0] for r in res],'average',round(sum(r[0] for r in res)/N,1),'bosses',sum(r[1] for r in res),'won',sum(r[2] for r in res))
    print('errors',pg.errors)
