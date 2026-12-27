"""Pictures of every theme from above and while driving. Saved to /tmp/skid."""
import os,sys
from harness import game
os.makedirs('/tmp/skid',exist_ok=True)
TOP='''()=>{cam.clearViewOffset();$('ui').hidden=true;$('hud').hidden=true;for(const c of cars)c.m.visible=true;scene.fog=null;cam.fov=34;cam.updateProjectionMatrix();cam.position.set(0,300,235);cam.lookAt(0,0,8);sun.target.position.set(0,0,0);sun.position.set(126,230,80);Object.assign(sun.shadow.camera,{left:-175,right:175,top:175,bottom:-175,far:560});sun.shadow.camera.updateProjectionMatrix();R.render(scene,cam);sun.shadow.camera.right=1}'''
DRIVE='''([t,w,k,ev,parts,guns,dp])=>{const d=typeof t==='number'?genTrack(t,w[1]):trackById(t);startEvent({type:ev,track:d,wx:w[0],depth:dp||2,quickStart:1,boss:w[2]},newPlayer({car:meta.carNow,parts:parts||{},guns:guns||[]}),()=>{});botOn();P.S.maxhp=P.hp=9999;let n=0;while(n++<k&&mode!=='menu'){tick(DT);if(n>k-60){snap=n===k-59;draw(1,DT)}}hudT=0;hud(.01);draw(1,DT)}'''
if __name__=='__main__':
    with game() as pg:
        ids=pg.evaluate("TRACKS.map(t=>t.id)")
        for i in ids:
            pg.evaluate("t=>{E=null;mode='menu';buildWorld(trackById(t),LOOKS[trackById(t).look].skies[0]);spawnCars()}",i); pg.evaluate(TOP); pg.screenshot(path=f'/tmp/skid/top_{i}.png')
        for n,(sd,l) in enumerate([(7919,'neon'),(424242,'toy'),(99,'palm'),(5150,'haunt'),(77,'birch'),(1234,'lava')]):
            print(pg.evaluate("([s,l])=>{const d=genTrack(s,l);buildWorld(d,0);spawnCars();return d.name+' tries '+d.tries}",[sd,l])); pg.evaluate(TOP); pg.screenshot(path=f'/tmp/skid/top_gen{n}.png')
        print(pg.errors)
