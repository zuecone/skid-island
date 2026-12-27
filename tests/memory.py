"""Building the same track again must not leave pictures or shapes behind on the graphics card."""
from harness import game
with game() as pg:
    print(pg.evaluate("""()=>{const o=[];for(const t of TRACKS){const n=[];for(let r=0;r<4;r++){startEvent({type:'sprint',track:t.id,wx:LOOKS[t.look].skies[0],depth:0,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});tick(DT);draw(1,DT);n.push(R.info.memory.textures)}const d=(n[3]-n[1])/2;if(d>0)o.push('LEFT BEHIND '+t.id+' '+d+' each time')}return o.join('\\n')||'nothing left behind on any track'}""")); print('errors',pg.errors)
