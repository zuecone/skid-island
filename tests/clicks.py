"""Clicks through the real buttons like a new player would, including closing and reopening the game mid-run."""
from harness import game,BOT
def turn(pg,sel): # find something on another page of a list, the way a player would
    for _ in range(9):
        if pg.is_visible(sel): break
        pg.click('[data-a="page:1"]')
    pg.click(sel)
with game() as pg:
    rack=lambda n:turn(pg,'.rack >> text='+n); pg.evaluate("botOn()"); s=lambda:pg.evaluate("[mode,uiOn,document.querySelector('#ui h2')?.textContent||'',run?run.stage:-1].join(' | ')")
    print('first',s(),pg.evaluate("openTracks().map(t=>t.id)+' cars '+CARS.filter(ownsCar).map(c=>c.id)"))
    pg.click('text=Start a run'); pg.click('.cars >> text=Brute'); print('locked car button:',pg.inner_text('.go')); pg.evaluate("for(let i=0;i<30;i++)tick(DT);draw(1,DT)"); pg.screenshot(path='/tmp/skid/garage.png')
    pg.click('text=Back'); print('car after back',pg.evaluate("meta.carNow")); pg.click('text=Start a run'); pg.click('text=Start the run'); print(s())
    pg.click('.card >> nth=0'); print('briefing',s()); pg.click('text=Start'); print('in event',s(),pg.evaluate("E.type")); pg.evaluate("for(let i=0;i<300;i++)tick(DT);hud(1);draw(1,DT)")
    pg.click('#pause'); print('paused',pg.evaluate('paused'),s()); pg.click('text=Resume'); pg.evaluate("play()"); print('after',s())
    if pg.locator('[data-a^=take]').count(): pg.click('[data-a="take:0"]')
    elif pg.locator('.go >> text=Next').count(): pg.click('.go >> text=Next')
    print('next',s()); pg.reload(); pg.wait_for_timeout(500); pg.evaluate(BOT); print('reopened',s(),pg.inner_text('.hero').replace('\n',' '))
    if pg.locator('text=Continue run').count(): pg.click('text=Continue run'); print('resumed',s())
    pg.evaluate("ACT.home()")
    for t in ['Garage','Progress','Options']: pg.click(f'.tile >> text={t}'); print(t,s()); pg.click('text=Back')
    pg.click('text=Your art'); print('art',pg.is_visible('#artP')); pg.click('#artOK'); pg.click('text=Quick race'); pg.click('.evs >> text=Swarm'); pg.click('[data-a=goQuick]'); pg.evaluate("botOn();play()"); print('quick done',s())
    pg.evaluate("ACT.home();ACT.options()"); pg.click('text=Unlock everything'); print('all',pg.evaluate("openTracks().length+' '+CARS.filter(ownsCar).length"))
    pg.evaluate("run=null;meta.run=null;meta.all=false;meta.bolts=700;meta.guns={};meta.load='';ACT.home()"); pg.click('.tile >> text=Armoury'); rack('Big Bertha'); pg.click('text=Save up for this'); pg.click('text=Back'); print('goal',pg.inner_text('.goal').replace('\n',' ')); pg.click('.goal'); rack('Popcorn gatling'); pg.click('text=Buy for'); print('bought',pg.inner_text('.mk').replace('\n',' '),pg.evaluate('[meta.bolts,meta.load]')); pg.click('text=Back'); pg.click('.hero'); pg.click('text=Start the run'); print('run starts with',pg.evaluate('run.guns[0].id'))
    pg.evaluate("endRun(false,{text:'Your car was wrecked'})"); pg.click('.go >> text=Armoury'); print('from run over',s()); pg.click('text=Back'); print('back at',s()); pg.click('text=Go again'); print('again',s()); pg.click('text=Back'); print('hero after a lost run:',pg.inner_text('.hero').replace('\n',' ')); print('errors',pg.errors)
