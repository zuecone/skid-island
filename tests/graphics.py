"""Both graphics settings build every theme without errors, switching back and forth leaves nothing behind, and how heavy each one is."""
from harness import game
from PIL import Image
with game() as pg:
    for g in (1,0,1):
        r=pg.evaluate("""g=>{if(GFX!==g)setGfx(g);const o=[];for(const d of TRACKS){const t=performance.now();startEvent({type:'sprint',track:d.id,wx:LOOKS[d.look].skies[0],depth:0,quickStart:1},newPlayer({car:'scout',guns:[]}),()=>{});for(let i=0;i<10;i++)tick(DT);const ms=performance.now()-t;snap=true;draw(1,DT);o.push([d.id,Math.round(ms),R.info.render.calls,Math.round(R.info.render.triangles/1000)])}return[o.map(x=>x.join('/')).join('  '),R.info.memory.textures,R.info.memory.geometries]}""",g)
        print(['simple  ','detailed'][g],'track/build ms/draws/thousand triangles:',r[0],'| textures',r[1],'shapes',r[2])
    pg.evaluate("ACT.home();ACT.garage('run');for(let i=0;i<60;i++)tick(DT);snap=true;draw(1,DT)"); pg.screenshot(path='/tmp/skid/n1.png')
    pg.evaluate("ACT.armoury('bertha')"); pg.screenshot(path='/tmp/skid/n2.png')
    pg.evaluate("ACT.options()"); pg.click('text=Graphics: detailed'); print(pg.inner_text('[data-a=gfx]')); pg.evaluate("ACT.home();draw(1,DT)"); pg.click('.tile >> text=Options'); pg.click('[data-a=gfx]'); print(pg.inner_text('[data-a=gfx]')); pg.evaluate("ACT.home();for(let i=0;i<60;i++)tick(DT);draw(1,DT)"); pg.screenshot(path='/tmp/skid/n3.png')
    print('errors',pg.errors)
W=Image.new('RGB',(1280,2160))
for i in (1,2,3): W.paste(Image.open(f'/tmp/skid/n{i}.png').convert('RGB'),(0,(i-1)*720))
W.save('/tmp/skid/n.png')
