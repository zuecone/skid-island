"""After an event with the fog twist, menus must show the normal view again, however you leave the event."""
from harness import game
with game() as pg:
    for how in ['finish','quit']:
        r=pg.evaluate("""how=>{meta.all=true;save.quick={ev:'sprint',track:'neon',wx:0};quickGo();E.tw.fog=1;scene.fog=new THREE.Fog(W.sky,62,112);const a=scene.fog.far;if(how==='quit'){ACT.begin();mode='race';pause(true);ACT.quit()}else{ACT.begin();botOn();play()}const b=scene.fog.far;ACT.home();return[a,b,scene.fog.far]}""",how)
        print(how,r,'ok' if r[1]>200 and r[2]>200 else 'BAD')
    print('errors',pg.errors)
