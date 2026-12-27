"""A simulated player tries every event type at three depths with a build that fits, and reports the result."""
from harness import game
BUILD={0:({}, [('pepper',1)]),3:({'trigger':1,'bigshot':1,'armour':1,'engine':1},[('pepper',2),('rocket',1)]),6:({'trigger':2,'bigshot':2,'armour':2,'engine':1,'tank':2,'crit':1},[('pepper',3),('rocket',2),('arc',2)])}
with game() as pg:
    pg.evaluate("botOn()")
    names=pg.evaluate("Object.keys(EVENTS)")
    jobs=[(n,None) for n in names if n!='boss']+[('boss',b) for b in pg.evaluate("Object.keys(BOSSES)")]
    for n,b in jobs:
        out=[]
        for d,(parts,guns) in BUILD.items():
            r=pg.evaluate('''([n,b,d,parts,guns])=>{const ids=TRACKS.map(t=>t.id),res=[];for(let q=0;q<3;q++){let got=null;startEvent({type:n,boss:b,track:ids[(d+q*3)%8],wx:LOOKS[trackById(ids[(d+q*3)%8]).look].skies[0],depth:d,quickStart:1},newPlayer({car:'scout',parts,guns:guns.map(g=>({id:g[0],l:g[1]})),bare:true}),(r,e)=>{got=[r.wreck?'X':r.stars,Math.round(P.taken),e.kills,Math.round(e.scrap),time|0]});play();res.push(got?got.join('/'):'STUCK')}return res.join('  ')}''',[n,b,d,parts,[list(g) for g in guns]])
            out.append(f'd{d}: {r}')
        print(f'{n}{":"+b if b else ""}'.ljust(12),' | '.join(out))
    print('errors',pg.errors)
