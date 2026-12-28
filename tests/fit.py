"""Menus fit the window. Shows how many pixels each one runs past it. The main menus must be 0 at the first five sizes."""
from harness import game
from screens import SAVE,RUN
S=[('home',"ACT.home()"),('garage',"ACT.garage('run')"),('quick',"ACT.quick()"),('quick, track',"ACT.qstep('track')"),('armoury',"ACT.armoury('pepper')"),('options',"ACT.options()"),*[('progress '+t,f"ACT.prog('{t}')") for t in('level','tracks','goals','shop','stats')],*[('how '+t,f"ACT.how('{t}')") for t in('basics','events','signs','words')],('route',RUN+"ACT.route()"),('pit stop',"ACT.rtab('pit')"),('your car',"ACT.rtab('car')"),
 ('result',"markGoals();meta.xp+=30;run.offer=[{k:'gun',id:'pepper',evo:1},{k:'part',id:'oil'},{k:'part',id:'spare'}];run.result={ok:true,stars:3,text:'You win',got:56,note:'',rules:starRules({type:'getaway',diff:1,hpMax:104}),mine:'you lost 76 health',kills:12,xp:29};screens.result()"),('salvage',"screens.salvage()"),
 ('briefing',"run.offer=null;run.cards[0]={type:'getaway',track:'palm',wx:0,twist:'crowd',danger:true,reward:'rare'};goEvent(0)"),('boss briefing',"ACT.unbegin();run.cards[0]={type:'boss',boss:'crab',track:'palm',wx:0,reward:'boss'};goEvent(0)"),('pause',"ACT.begin();mode='race';pause(true)"),('run over',"ACT.quit()"),('after a boss',"ACT.home();"+RUN+"run.cards[0]={type:'boss',boss:'crab',track:'palm',wx:0,reward:'boss'};goEvent(0);ACT.begin();mode='menu';endRun(false,{text:'Your car was wrecked'})")]
SIZES=[(1280,720),(1440,780),(1512,860),(1000,880),(477,880),(390,844),(734,635),(844,390)]
bad=0; rows={n:[] for n,_ in S}
for w,h in SIZES:
    with game(w,h,w<400 or h<400,save=SAVE) as pg:
        for n,j in S:
            pg.evaluate(j+';1'); pg.wait_for_timeout(110); v=pg.evaluate("Math.max(0,$('ui').scrollHeight-$('ui').clientHeight)"); rows[n].append(v); bad+=v>2 and (w,h) in SIZES[:5]
            if pg.locator('.pager').count():
                r=pg.evaluate("()=>{const seen=new Set(),g=$('ui').querySelector('.pg'),n=pageN;for(let i=0;i<n;i++){[...g.children].forEach((k,q)=>{if(!k.hidden)seen.add(q)});ACT.page(1)}return seen.size===g.children.length}")
                if not r: bad+=1; print('PAGES MISS SOMETHING',n,w,h)
        if pg.errors: bad+=1; print(pg.errors)
print('menu'.ljust(16),*[f'{w}x{h}'.rjust(9) for w,h in SIZES])
for n,r in rows.items(): print(n.ljust(16),*[str(x or '.').rjust(9) for x in r])
print('problems',bad)
