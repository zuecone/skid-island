"""Arrows for enemies out of sight: they show in every kind of fight, sit inside the screen, point the right way, and never show for something you can see."""
from harness import game
J='''([ev,t])=>{startEvent({type:ev,boss:'rig',track:t,wx:0,depth:2,diff:1,quickStart:1},newPlayer({car:'scout',parts:{},guns:[]}),()=>{});P.hp=P.S.maxhp=9e3;botOn();let n=0,shown=0,bad=0,seen=0;R.render=()=>{};
 for(let i=0;i<60*24&&mode!=='menu';i++){P.hp=9e3;tick(DT);if(i%12)continue;draw(1,DT);if(mode!=='race')continue;n++;const l=edgeEls.filter(e=>!e.hidden);if(l.length)shown++;let vis=0;eachFoe(o=>{const p=aimAt(o);ev3.set(p.x,p.y+1,p.z).project(cam);if(Math.abs(ev3.x)<.96&&Math.abs(ev3.y)<.94)vis++});if(vis)seen++;
  for(const e of l){const m=e.style.transform.match(/translate\\(([-\\d.]+)px, ?([-\\d.]+)px/),x=+m[1],y=+m[2],a=+e.firstChild.style.transform.match(/-?[\\d.]+/)[0];if(x<20||x>innerWidth-20||y<20||y>innerHeight-20||Math.cos(a-Math.atan2(y-innerHeight/2,x-innerWidth/2))<.8)bad++}}
 return[ev,t,'enemy in view',Math.round(seen/n*100)+'%','arrow showing',Math.round(shown/n*100)+'%','wrong',bad].join(' ')}'''
for w,h,m in ((1280,720,0),(390,780,1)):
    with game(w,h,bool(m)) as pg:
        for j in (('swarm','palm'),('hunt','birch'),('getaway','palm'),('brawl','cork'),('boss','toy')): print(w,pg.evaluate(J,list(j)))
        print('errors',pg.errors)
with game() as pg:
    pg.evaluate("()=>{startEvent({type:'swarm',track:'palm',wx:0,depth:2,diff:1,quickStart:1},newPlayer({car:'scout',parts:{},guns:[]}),()=>{});botOn();for(let i=0;i<200;i++)tick(DT);foes=[];const s=absS(me);for(const[u,o]of[[38,0],[40,2],[42,-2],[-26,0]])addFoe('dart',s+u,o);flashT=0;$('big').textContent='';tipOff();hud(.1);snap=true;draw(1,DT)}"); pg.screenshot(path='/tmp/skid/ar.png')
