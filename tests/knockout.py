"""Knockout: how long it lasts, one car out each time the clock runs out, always the last one, and pictures of the clock."""
from harness import game
from PIL import Image
START="([t,d])=>{let q=null;window.KR=null;startEvent({type:'knockout',track:t,wx:LOOKS[trackById(t).look].skies[0],depth:2,diff:d,quickStart:1},newPlayer({car:'scout',parts:{engine:1},guns:[]}),(r,e)=>{KR=[r.text,r.stars]});botOn()}"
with game() as pg:
    for d in (0,1,2):
        for t in ('palm','neon','cork','goat'):
            pg.evaluate(START,[t,d]); r=pg.evaluate("()=>{const outs=[];let n=0,was=8,bad=0,last=null;while(mode!=='menu'&&n++<60*200){if(mode==='race')last=koLast();tick(DT);const k=koLeft().length;if(k<was&&mode!=='menu'){outs.push(Math.round(time));if(!last.out)bad++;was=k}}return[outs.join(' '),bad,Math.round(time),...KR]}")
            print(['Relaxed','Normal','Brutal'][d].ljust(8),t.ljust(6),'cars out at',r[0],'| wrong car',r[1],'| lasted',r[2],'s |',r[3],r[4])
    print('errors',pg.errors)
ims=[]
for w,h,m in ((1280,720,0),(844,390,1),(390,780,1)):
    with game(w,h,bool(m)) as pg:
        for who in ('other','me'):
            pg.evaluate(START,['palm',1]); pg.evaluate("who=>{for(let i=0;i<60*23.6;i++)tick(DT);if(who==='me'){const l=koLeft(),s=l.map(c=>c.lap);cars.filter(c=>c!==me).forEach(c=>c.lap+=1)}coach.said={};tipOff();$('keys').hidden=true;hudT=0;hud(.01);snap=true;draw(1,DT)}",who); pg.screenshot(path='/tmp/skid/ko.png'); i=Image.open('/tmp/skid/ko.png').convert('RGB'); ims.append(i.resize((int(i.width*620/i.height),620)))
        if pg.errors: print(pg.errors)
W=Image.new('RGB',(2210,1880)); x=y=0
for i in ims:
    if x+i.width>2210: x=0;y+=630
    W.paste(i,(x,y)); x+=i.width+6
W.save('/tmp/skid/ko.png')
