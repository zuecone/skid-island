"""Every menu, at several window sizes: the background must cover all the text, and all of it must be reachable by scrolling."""
from harness import game
from screens import SAVE,RUN
JS='''name=>{const u=$('ui'),p=u.querySelector('.panel'),bad=[],pr=p.getBoundingClientRect();let low=0,right=0;for(const e of p.querySelectorAll('*')){if(e.closest('svg')&&e.tagName!=='svg'||e.closest('details:not([open])')&&!e.closest('summary')&&!e.matches('details'))continue;const r=e.getBoundingClientRect();if(!r.width||e.closest('.tabs,.scroll')&&!e.matches('.tabs,.scroll'))continue;low=Math.max(low,r.bottom);right=Math.max(right,r.right)}
 if(low>pr.bottom+1)bad.push('text '+Math.round(low-pr.bottom)+'px below background');if(right>innerWidth+1)bad.push('too wide by '+Math.round(right-innerWidth));
 for(const b of u.querySelectorAll('button')){if(!b.offsetWidth)continue;const q=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(b);const m=[...g.getClientRects()].filter(t=>t.width>1&&t.height>1);if(!b.querySelector('img,svg')&&m.some(t=>t.left<q.left-1||t.right>q.right+1||t.top<q.top-2||t.bottom>q.bottom+2)){bad.push('text spills out of the button '+b.textContent.trim().slice(0,30));break}}for(const g of u.querySelectorAll('.gl>svg')){const a=g.getBoundingClientRect(),b=g.parentElement.getBoundingClientRect();if(b.width&&(Math.abs(a.left+a.width/2-b.left-b.width/2)>1.5||Math.abs(a.top+a.height/2-b.top-b.height/2)>1.5)){bad.push('icon off centre in '+(g.closest('button,li,div')||{}).className);break}}u.scrollTop=0;const top=(u.querySelector('h1')||p).getBoundingClientRect().top;if(top<-1)bad.push('top cut off by '+Math.round(-top));u.scrollTop=1e6;const b=p.getBoundingClientRect().bottom;if(b>innerHeight+1)bad.push('bottom out of reach by '+Math.round(b-innerHeight));u.scrollTop=0;return bad.join(', ')}'''
SCREENS=[('home',"ACT.home()"),('garage',"ACT.car('brute','run')"),*[('progress '+t,f"ACT.prog('{t}')") for t in('level','tracks','goals','shop','stats')],('quick',"ACT.quick()"),*[('how '+t,f"ACT.how('{t}')") for t in('basics','events','words')],('options',"ACT.options()"),('armoury',"ACT.armoury('ray')"),('armoury owned',"ACT.armoury('pepper')"),('route',RUN+"screens.route()"),
 ('result',"markGoals();meta.xp+=30;meta.stats.races=(meta.stats.races||0)+1;meta.news=[['Driver level 5','Now turning up in runs',giftPics(5)],['New track: Cork','Canyon',['track:cork']]];run.offer=[{k:'gun',id:'pepper',evo:1},{k:'part',id:'oil'},{k:'part',id:'spare'}];run.result={ok:true,stars:3,text:'You win',got:56,note:'A note about the car.',rules:starRules({type:'getaway',diff:1,hpMax:104}),mine:'you lost 76 health',kills:12,xp:29};screens.result()"),
 ('salvage',"run.offer=[{k:'gun',id:'pepper',evo:1},{k:'part',id:'oil'},{k:'part',id:'spare'}];screens.salvage()"),('briefing',"run.cards[0]={type:'getaway',track:'palm',wx:0,twist:'crowd',danger:true,reward:'rare'};run.offer=null;goEvent(0)"),('pause',"ACT.begin();mode='race';pause(true)"),('run over',"ACT.quit()")]
bad=0
for w,h,m in [(1280,720,0),(734,635,0),(900,420,0),(1920,1080,0),(390,780,1),(360,600,1),(844,390,1)]:
    with game(w,h,bool(m),save=SAVE) as pg:
        for n,j in SCREENS:
            pg.evaluate(j+';1'); r=pg.evaluate(JS,n)
            if r: bad+=1; print(f'{w}x{h}',n,':',r)
        if pg.errors: bad+=1
        if (w,h)==(734,635): pg.evaluate("ACT.home();ACT.prog('goals');draw(1,.016);$('ui').scrollTop=700"); pg.screenshot(path='/tmp/skid/goals.png')
print('problems',bad)
