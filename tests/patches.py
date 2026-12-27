"""Oil and warning circles stay inside the road and follow its slope, on every handmade track. Saves pictures too."""
from harness import game
from PIL import Image
J='''()=>{const out=[];for(const d of TRACKS){startEvent({type:'brawl',track:d.id,wx:0,depth:0,quickStart:1},newPlayer({car:'scout',parts:{},guns:[]}),()=>{});let wide=0,tilt=0,n=0;
 for(let s=0;s<T.n;s+=3)for(const off of[-6.9,-4,0,5,7]){if([-2,-1,0,1,2].some(q=>T.ty[(Math.floor(s)+q+T.n)%T.n]==='g'||T.sp[(Math.floor(s)+q+T.n)%T.n].includes('x')))continue;const p=roadAt(s,off),l=patchShape({x:p.x,y:p.y,z:p.z},2.3,1);n++;
  for(let i=0;i<l.length;i+=3){let b=1e9,w=0,h=0,W0=0;for(let q=-4;q<=4;q++)for(let u=0;u<1;u+=.25){const v=roadAt(s+q+u,0),e=(v.x-l[i])**2+(v.z-l[i+2])**2;if(e<b){b=e;W0=T.W[v.k];w=Math.sqrt(e);const D=T.D[v.k],o=-(l[i]-v.x)*D[1]+(l[i+2]-v.z)*D[0];h=Math.abs(roadAt(s+q+u,o).y-l[i+1])}}wide=Math.max(wide,w-W0+7.2);tilt=Math.max(tilt,h)}}
 out.push([d.id,n,+wide.toFixed(2),+tilt.toFixed(2)])}return out}'''
bad=0
with game() as pg:
    for r in pg.evaluate(J):
        ok=r[2]<=7.35 and r[3]<.25; bad+=not ok; print(r[0].ljust(8),'patches',r[1],'furthest out, as on a normal road',r[2],'of 7.2, height error',r[3],'' if ok else 'BAD')
    for i,(t,s) in enumerate([('palm',60),('cork',90),('palm',150),('cork',200)]):
        pg.evaluate('''([t,s])=>{startEvent({type:'brawl',track:t,wx:0,depth:0,quickStart:1},newPlayer({car:'scout',parts:{},guns:[]}),()=>{});for(let i=0;i<10;i++)tick(DT);while([-6,-3,0,3,6,9,12].some(q=>T.ty[(s+q)%T.n]==='g'))s+=8;const p=roadAt(s,0);for(const c of cars)c.m.visible=false;Object.assign(me,{x:p.x,y:p.y,z:p.z,px:p.x,py:p.y,pz:p.z,a:p.a,pa:p.a,k:p.k,s:s,vx:0,vz:0});me.m.visible=true;zones=[];for(const[u,o]of[[3,-6.6],[6,1],[9,6.6],[-3,6],[-5,-2]]){const q=roadAt(s+u,o);zones.push({k:'oil',x:q.x,y:q.y,z:q.z,r:2.3,t:7,team:0})}const q=roadAt(s+14,5);zones.push({k:'bomb',x:q.x,y:q.y,z:q.z,r:4.2,t:.6,t0:1.25,dmg:0,team:1});snap=true;$('goal').hidden=true;draw(1,DT)}''',[t,s]); pg.screenshot(path=f'/tmp/skid/o{i}.png')
    print('bad',bad,'errors',pg.errors)
W=Image.new('RGB',(1920,1080))
for i in range(4): W.paste(Image.open(f'/tmp/skid/o{i}.png').convert('RGB').resize((960,540)),(i%2*960,i//2*540))
W.save('/tmp/skid/oil.png')
