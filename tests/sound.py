"""Renders every effect and song without speakers and measures them. Writes wav files and pictures to /tmp/skid/snd."""
import base64,os,sys,wave
import numpy as np
from harness import game
OUT='/tmp/skid/snd'; os.makedirs(OUT,exist_ok=True); SR=44100
JS="""async([kind,n,x,dur])=>{const keep=[AC,snd,save.mute];const c=new OfflineAudioContext(2,Math.ceil(%d*dur),%d);snd=mixer(c);save.mute=false;save.mvol=2;save.svol=3;muted();SP={p:0,g:1};
 if(kind==='fx')SFX[n](.05,1,x);else{const S=SONG[n];bpmNow=S.bpm;const st=60/S.bpm/4;for(let b=0;b*st<dur-1.2;b++)step16(S,b+32,.05+b*st,x,0)}
 const b=await c.startRendering(),a=new Int16Array(b.length*2);let pk=0;for(let h=0;h<2;h++){const d=b.getChannelData(h);for(let i=0;i<d.length;i++){const v=d[i];if(Math.abs(v)>pk)pk=Math.abs(v);a[i*2+h]=Math.max(-1,Math.min(1,v))*32767}}[AC,snd,save.mute]=keep;const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return[pk,btoa(s)]}"""%(SR,SR)
def measure(name,pk,b64):
    d=np.frombuffer(base64.b64decode(b64),dtype='<i2').reshape(-1,2).astype(np.float32)/32768
    w=wave.open(f'{OUT}/{name}.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((d*32767).astype('<i2').tobytes()); w.close()
    m=d.mean(1); n=SR//20; r=np.sqrt(np.array([(m[i:i+n]**2).mean() for i in range(0,len(m)-n,n)])+1e-12); db=20*np.log10(r)
    loud=db.max(); L=np.where(db>loud-30)[0]; F=np.abs(np.fft.rfft(m*np.hanning(len(m))))**2; f=np.fft.rfftfreq(len(m),1/SR); c=(F*f).sum()/F.sum(); low=F[f<150].sum()/F.sum()
    return pk,loud,(L[-1]-L[0]+1)*.05,c,low,20*np.log10(np.sqrt((m**2).mean())+1e-9),d
if __name__=='__main__':
    bad=0
    with game() as pg:
        X=dict(tick=2,good=3,land=12,bang=10,wlane=1.5,wsweep=1.5,wwall=.95,wquake=.95,charge=3)
        print('effect'.ljust(12),'peak  loudest dB  seconds  brightness Hz  bass share')
        for n in pg.evaluate("Object.keys(SFX).filter(k=>k!=='big')"):
            pk,b=pg.evaluate(JS,['fx',n,X.get(n),3.6]); p,l,s,c,lo,_,_=measure('fx_'+n,pk,b); w=p>1 or l<-34 or l>-5; bad+=w
            print(n.ljust(12),f'{p:.2f}  {l:6.1f}     {s:5.2f}    {c:6.0f}        {lo:.2f}','  <-- check' if w else '')
        print('song'.ljust(12),'average dB when calm, racing, close, flat out / highest peak')
        for n in pg.evaluate("Object.keys(SONG)"):
            r=[]
            for h in (.6,1.7,2.8,4): pk,b=pg.evaluate(JS,['song',n,h,9.5]); r.append(measure(f'song_{n}_{h}',pk,b))
            a=[x[5] for x in r]; w=max(x[0] for x in r)>1 or not(a[0]<a[2] and a[1]<a[3]+.5); bad+=w; print(n.ljust(12),' '.join(f'{x:6.1f}' for x in a),f' / {max(x[0] for x in r):.2f}','  <-- check' if w else '')
        print('problems',bad,'errors',pg.errors)
