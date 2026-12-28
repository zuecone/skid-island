"""Drives real races with the sound on: every event and boss picks its song, tension stays in range, and nothing breaks or piles up."""
from harness import game
bad=0
with game() as pg:
    pg.evaluate("audio();setInterval(music,60);1"); pg.evaluate("window.made=0;window.gone=0;for(const n of ['createOscillator','createBufferSource']){const f=AC[n].bind(AC);AC[n]=()=>{const o=f();made++;o.addEventListener('ended',()=>gone++);return o}}")
    print(pg.evaluate("Object.keys(LOOKS).filter(k=>!SONG[k])"),'themes without a song')
    for ty,tr,b in [('sprint','palm',''),('sprint','frost',''),('knockout','tide',''),('swarm','sweet',''),('getaway','neon',''),('drift','moon',''),('boss','palm','rig'),('boss','cork','heli'),('boss','palm','crab')]:
        pg.evaluate("""([ty,tr,b])=>{ACT.home();run=null;newRun('scout',0);run.offer=null;run.cards[0]={type:ty,boss:b||undefined,track:tr,wx:0,reward:'gun'};goEvent(0);ACT.begin();1}""",[ty,tr,b])
        pg.wait_for_timeout(500)
        r=pg.evaluate("""()=>{const o=[];mode='race';me.gas=1;for(let i=0;i<5;i++){me.vf=10*i;P.hp=P.S.maxhp*(1-i*.2)+1;hum(.016);music();o.push([songNow(),+tension().toFixed(1)])}return[o,made,gone]}""")
        pg.wait_for_timeout(2500); live=pg.evaluate("[made-gone,AC.state,mode]")
        ok=(b or None) in (None,r[0][0][0]) and all(0<=x[1]<=4 for x in r[0]) and live[0]<260; bad+=not ok
        print(ty.ljust(9),tr.ljust(6),r[0][0][0].ljust(7),[x[1] for x in r[0]],'sounding now',live,'ok' if ok else 'WRONG')
    print('problems',bad,'errors',pg.errors)
