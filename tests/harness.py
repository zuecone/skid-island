"""Shared set-up for the tests. Needs: pip install playwright, and three@0.128.0 plus the two @fontsource fonts (see README)."""
import base64,glob,os,sys
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE=os.environ.get('THREE_JS','/home/claude/game/node_modules/three/build/three.min.js')
FONTS=os.environ.get('FONTS','/home/claude/fonts/node_modules/@fontsource/')
def _font(n):
    g=glob.glob(FONTS+n); return base64.b64encode(open(g[0],'rb').read()).decode() if g else ''
def css():
    return f"@font-face{{font-family:Bungee;src:url(data:font/woff2;base64,{_font('bungee/files/bungee-latin-400-normal.woff2')})}}@font-face{{font-family:Barlow;font-weight:500 800;src:url(data:font/woff2;base64,{_font('barlow/files/barlow-latin-700-normal.woff2')})}}"
@contextmanager
def game(w=1280,h=720,mobile=False,save=None):
    lib=open(THREE).read(); errors=[]
    def route(r):
        u=r.request.url
        if u.startswith(('file','data')): r.continue_()
        elif 'three' in u: r.fulfill(body=lib,content_type='text/javascript')
        elif 'fonts.g' in u: r.fulfill(body=css(),content_type='text/css')
        else: r.abort()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=b.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile).new_page()
        pg.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',str(e)[:300],(e.stack or '')[:400])))
        pg.on('console',lambda m:print('console',m.text[:300]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        pg.route('**/*',route); pg.add_init_script('window.__hold=1'+(';'+save if save else ''))
        pg.goto('file://'+ROOT+'/index.html'); pg.wait_for_timeout(400)
        pg.errors=errors; pg.evaluate(BOT); yield pg; b.close()
# A stand-in player: steers down the road, drifts in bends, dodges a little, uses the special
BOT='''window.botOn=()=>{input=c=>{const i=(c.k+7+(c.vf*.1|0))%T.n,vel=Math.hypot(c.vx,c.vz)>4?Math.atan2(c.vx,c.vz):c.a;let o=0;
 if(E.type==='hunt'||E.type==='boss'||E.type==='brawl'){const t=near(c,60);if(t&&t.d!==undefined)o=clamp(t.d,-4,4)}
 if(E.type==='boss'&&window.__dodge!==0){const l=bossSafe();if(l!==null&&l>=0)o=laneMid(i,l)}
 for(const z of zones)if(z.team&&(z.k==='bomb'||z.k==='mine')){const f=roadAt(absS(c)+6),dd=(z.x-f.x)**2+(z.z-f.z)**2;if(dd<200){const p=T.P[c.k],zd=-(z.x-f.x)*T.D[f.k][1]+(z.z-f.z)*T.D[f.k][0];if(Math.abs(zd-o)<3.6)o=zd>0?zd-4.6:zd+4.6}}
 o=clamp(o,-Math.min(E.type==='boss'?7:5,T.W[i]-2),Math.min(E.type==='boss'?7:5,T.W[i]-2));if(T.F[i]||T.F[c.k])o=forkLane(T.F[i]?i:c.k,1);const tx=T.P[i].x-T.D[i][1]*o,tz=T.P[i].z+T.D[i][0]*o,e=wrap(Math.atan2(tx-c.x,tz-c.z)-vel-.4*wrap(c.a-vel));const st=e>.07?-1:e<-.07?1:0;c.steer+=(st-c.steer)*(st?.16:.3);
 c.hand=Math.abs(e)>(E.type==='drift'?.12:.24)?1:0;c.brk=c.vf>32&&Math.abs(T.K[(c.k+12)%T.n])>.055&&!c.hand?1:0;if(trainWait(c)<c.vf)c.brk=1;c.gas=c.brk||trainWait(c)<4?0:1;if(P.sp>=1&&(foes.length>4||boss||P.hp<P.S.maxhp*.5))special()}};
window.play=(max=60*200)=>{if(mode==='brief')ACT.begin();let n=0;while(mode!=='menu'&&n++<max)tick(DT);return n};'''
