"""Changing colour, finish or car keeps the car driving where it is. Loved uncharted tracks are kept and playable."""
from harness import game
from PIL import Image
with game() as pg:
    pg.evaluate("meta.all=true;ACT.home();for(let i=0;i<200;i++)tick(DT);ACT.garage('run');for(let i=0;i<60;i++)tick(DT);1")
    for a in ["ACT.col('2','run')","ACT.fin('3','run')","ACT.car('comet','run')"]:
        r=pg.evaluate("a=>{const b=[me.x,me.z,me.vf,cars.length,scene.children.length];eval(a);return[Math.hypot(me.x-b[0],me.z-b[1]),me.vf-b[2],cars.length-b[3],scene.children.length-b[4]].map(v=>+v.toFixed(3))}",a); print(a,'moved, speed, cars, leftovers:',r,'ok' if not any(r) else 'BAD')
    ims=[]
    for i in range(6):
        pg.evaluate("i=>{meta.carNow=['scout','needle','brute','hopper','comet','softie'][i];ACT.garage('run');save.car=[0,2,3,1,4,6][i];ACT.fin(i,'run');for(let k=0;k<30;k++)tick(DT);snap=true;draw(1,DT)}",i); pg.screenshot(path=f'/tmp/skid/g{i}.png'); ims.append(Image.open(f'/tmp/skid/g{i}.png').convert('RGB').crop((520,0,1280,720)))
    W=Image.new('RGB',(2280,1440))
    for i,m in enumerate(ims): W.paste(m,(i%3*760,i//3*720))
    W.save('/tmp/skid/g.png')
    print(pg.evaluate("()=>{const k='g12345-palm';ACT.home();document.querySelector('#ui').insertAdjacentHTML('beforeend',voteRow(k));ACT.vote(k,1);save.quick.track=k;save.quick.ev='sprint';ACT.quick();quickGo();ACT.begin();botOn();play();const a=E&&E.res?E.res.track:'';return[k,trackById(k).name,keptTracks().length,a,document.querySelector('.vote b')&&document.querySelector('.vote b').textContent]}"))
    print('errors',pg.errors)
