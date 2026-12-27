"""Checks that the hints appear for a player who needs them, and stay quiet for one who does not."""
from harness import game,BOT
from screens import sheet
WATCH="window.L=[];const ot=tip;tip=(k,h,l,s)=>{const r=ot(k,h,l,s);if(r&&L[L.length-1]!==k)L.push(k);return r};window.go=(n)=>{for(let i=0;i<n&&mode!=='menu';i++){tick(DT);hud(DT)}};1"
def shot(pg,n): pg.evaluate("hudT=0;hud(.001);draw(1,DT)"); pg.screenshot(path=f'/tmp/skid/{n}.png')
if __name__=='__main__':
    for mob in (False,True):
        a='m' if mob else 'd'
        with game(*((390,780) if mob else (1280,720)),mobile=mob) as pg:
            pg.evaluate(WATCH); pg.evaluate("newRun('scout',0);run.cards[0]={type:'swarm',track:'palm',wx:0,twist:'fog',reward:'gun'};screens.route()"); pg.evaluate("draw(1,DT)"); pg.screenshot(path=f'/tmp/skid/{a}h0.png')
            pg.click('.card >> nth=0'); print(a,'brief',pg.evaluate("mode")); shot(pg,a+'h1')
            pg.click('text=Start >> nth=0') if mob else pg.keyboard.press('Enter'); print(' after start',pg.evaluate("mode")); pg.evaluate("go(60)"); shot(pg,a+'h2')
            pg.evaluate("go(60*5)"); shot(pg,a+'h3'); print(' did nothing:',pg.evaluate("L.join()"))
            pg.evaluate("L=[];P.hp=P.S.maxhp=9999;input=c=>{const i=(c.k+9)%T.n,e=wrap(Math.atan2(T.P[i].x-c.x,T.P[i].z-c.z)-c.a);c.steer=clamp(-e*3,-1,1);c.gas=1;c.brk=c.hand=0};E.limit=99;go(60*30)"); print(' never drifts or uses special:',pg.evaluate("L.join()")); 
            pg.evaluate("tipOff();coach.noDrift=99;let n=0;while(tipK!=='drift'&&n++<900)go(1)"); shot(pg,a+'h4')
            pg.evaluate("ACT.pause()"); pg.evaluate("draw(1,DT)"); pg.screenshot(path=f'/tmp/skid/{a}h5.png'); pg.evaluate("ACT.unpause()")
            pg.evaluate("E.end(true,3,'x');go(400);meta.learn={boost:40,special:9,tip_guns:1,tip_gems:1,tip_bomb:1,tip_mine:1,tip_jump:1,tip_dirt:1};meta.stats.races=30;L=[];botOn();save.quick.ev='sprint';quickGo();ACT.begin();go(60*70)"); print(' good player in a sprint:',pg.evaluate("L.join()||'quiet'"),pg.evaluate("$('keys').hidden"))
            pg.evaluate("ACT.home();ACT.how('events')"); pg.screenshot(path=f'/tmp/skid/{a}h6.png'); pg.evaluate("ACT.home();draw(1,DT)"); pg.screenshot(path=f'/tmp/skid/{a}h7.png'); print(' errors',pg.errors)
    sheet([f'dh{i}' for i in range(8)],'help_d',960,540,2); sheet([f'mh{i}' for i in range(8)],'help_m',390,780,4)
