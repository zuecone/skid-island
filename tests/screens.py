"""Pictures of every screen and of fights in each theme. Saved to /tmp/skid."""
import sys
from harness import game
from look import DRIVE
def sheet(names,out,w,h,cols):
    from PIL import Image
    W=Image.new('RGB',(w*cols,h*((len(names)+cols-1)//cols)))
    for i,n in enumerate(names): W.paste(Image.open(f'/tmp/skid/{n}.png').resize((w,h)),(i%cols*w,i//cols*h))
    W.save(f'/tmp/skid/{out}.png')
SAVE="localStorage.setItem('skid-island-progress',JSON.stringify({v:1,bolts:310,xp:60,level:9,cars:{scout:1,needle:1,mule:1},carXp:{scout:500},carNow:'scout',perks:{hull:2,guns:1},stats:{races:31,wins:12,kills:640,bosses:3,swarms:4,drift:300,air:41,getaways:2,runsWon:1,bestStage:8,scrap:900},done:{c1:1},stars:{palm:3,birch:1},heat:1,heatMax:1,news:[]}))"
RUN="Math.random=(()=>{let s=4;return()=>(s=s*16807%2147483647)/2147483647})();newRun('scout',0);run.stage=2;run.hp=71;run.scrap=128;run.guns=[{id:'pepper',l:4},{id:'saw',l:2},{id:'arc',l:1}];run.parts={trigger:1,bigshot:2,thump:1,ghost:1,vamp:1};deal();"
def shots(pg,pre):
    s=lambda n:(pg.evaluate("for(let i=0;i<40;i++)tick(DT);draw(1,DT)"),pg.screenshot(path=f'/tmp/skid/{pre}{n}.png'))
    s('home')
    for n,j in [('garage',"ACT.car('brute','run')"),('prog',"ACT.prog('level')"),('tracks',"ACT.prog('tracks')"),('goals',"ACT.prog('goals')"),('shop',"ACT.prog('shop')"),('stats',"window.__log=1;for(let i=0;i<14;i++){save.quick.ev=Object.keys(EVENTS)[i%10];quickGo();ACT.begin();botOn();play()};ACT.home();ACT.prog('stats')"),('quick',"ACT.quick()"),('route',RUN+"screens.route()"),('result',"run.offer=[{k:'gun',id:'pepper',evo:1},{k:'part',id:'oil'},{k:'part',id:'spare'}];run.result={ok:true,stars:3,text:'You win',got:56,note:'',kills:12,xp:29,rules:starRules({type:'getaway',diff:1,hpMax:104}),mine:'you lost 14 health'};screens.result()"),('over',"run.kills=211;run.bosses=1;run.stage=6;endRun(false,{text:'Your car was wrecked'})")]:
        pg.evaluate(j+';1'); s(n)
if __name__=='__main__':
    names=['home','garage','prog','tracks','goals','shop','stats','quick','route','result','over']
    if 'ui' in sys.argv or len(sys.argv)<2:
        with game(save=SAVE) as pg: shots(pg,'d_'); print(pg.errors)
        sheet(['d_'+n for n in names],'ui',960,540,2)
        with game(390,780,True,save=SAVE) as pg: shots(pg,'m_'); print(pg.errors)
        sheet(['m_'+n for n in names],'uim',390,780,5)
    if 'fight' in sys.argv or len(sys.argv)<2:
        with game(save=SAVE) as pg:
            G=[['pepper',4],['saw',2],['rocket',2]]
            for n,a in {'f1':['neon',[0],1500,'swarm',{'oil':1},G,5],'f2':['cork',[0],900,'brawl',{},[['arc',3],['flame',2],['mines',2]],4],'f3':['toy',[0,0,'rig'],700,'boss',{},G,1],'f4':['cinder',[0,0,'crab'],620,'boss',{},[['scatter',1]],1],'f5':['moon',[0,0,'heli'],500,'boss',{},[['bees',2]],1],'f6':['pumpkin',[0],800,'getaway',{},[['hubcap',2],['rail',2]],3],'f7':['palm',[0],900,'outrun',{},[],2],'f8':[7919,[0,'haunt'],1000,'hunt',{'hot':1},[['rail',2],['rocket',3]],3]}.items():
                a[5]=[{'id':x[0],'l':x[1]} for x in a[5]]; pg.evaluate(DRIVE,a); pg.screenshot(path=f'/tmp/skid/{n}.png')
            print(pg.errors)
        sheet([f'f{i}' for i in range(1,9)],'fights',960,540,2)
