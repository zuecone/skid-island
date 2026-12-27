"""runs.py [how many] [difficulty 0-2]. Plays whole runs with simple choices, to see how far a run gets, how big builds grow and what gets unlocked."""
import json,sys
from harness import game
N=int(sys.argv[1]) if len(sys.argv)>1 else 6
D=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 1
with game(save="localStorage.clear()") as pg:
    pg.evaluate(f'meta.diff={D}')
    pg.evaluate("botOn();const og=goEvent;goEvent=i=>{og(i);count=.02};1")
    for k in range(N):
        r=pg.evaluate('''([k,all])=>{if(all)meta.all=true;const car=CARS.filter(ownsCar)[k%CARS.filter(ownsCar).length];newRun(car.id,0);const log=[];let g=0;
          while(run&&g++<60){if(run.offer){const w={gun:3,part:1};const b=run.offer.map((o,i)=>[(o.evo?9:0)+(o.k==='gun'?(gunHave(o.id)?3:run.guns.length<3?2.5:0):PART[o.id].rar+1),i]).sort((a,b)=>b[0]-a[0]);ACT.take(b[0][1]);continue}
           if(run.won===1){log.push('WON');ACT.claim();break}
           while(run.hp<runStats().maxhp*.7&&run.scrap>=fixCost())ACT.fix();run.shop.forEach((s,i)=>{if(!s.sold&&run.scrap>=s.cost+30)ACT.buy(i)});
           const c=run.cards.map((c,i)=>[c.danger&&run.hp<runStats().maxhp*.6?-1:Math.random(),i]).sort((a,b)=>b[0]-a[0])[0][1],cd=run.cards[c],h=run.hp;ACT.go(c);const n=play();log.push(cd.type+(cd.danger?'!':'')+(cd.twist?'~'+cd.twist:'')+':'+(E.res?E.res.stars:'?')+'('+(run?Math.round(run.hp)+'/'+runStats().maxhp:'dead')+')');if(n>=60*200){log.push('STUCK');break}}
          return car.name+' | '+log.join(' ')+' | lvl '+meta.level+' bolts '+meta.bolts+' tracks '+openTracks().length+' done '+Object.keys(meta.done).length}''',[k,'all' in sys.argv])
        print(r)
        pg.evaluate("for(const p of PERKS)while(perk(p.id)<p.max&&meta.bolts>=perkCost(p)&&Math.random()<.5)ACT.perk(p.id);for(const c of CARS)if(c.cost&&!ownsCar(c)&&meta.bolts>=c.cost){meta.carNow=c.id;ACT.buyCar('run')}")
    print(pg.evaluate("JSON.stringify([meta.stats,meta.perks,Object.keys(meta.cars)])")); print('errors',pg.errors)
