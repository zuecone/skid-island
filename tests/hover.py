"""Points at every button on the main screens and checks that its text can still be read against its background."""
from harness import game
from screens import SAVE,RUN
JS='''()=>{const L=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},P=s=>(s.match(/[\\d.]+/g)||[]).map(Number);
 const b=document.querySelector('[data-test]'),bg=e=>{for(;e;e=e.parentElement){const s=getComputedStyle(e),c=P(s.backgroundColor);if(s.backgroundImage!=='none'&&s.backgroundImage.includes('gradient')&&!e.matches('.panel')){const m=s.backgroundImage.match(/(?:rgb|color)\\([^)]*\\)/g);if(m){const q=P(m[m.length-1]);return m[m.length-1].startsWith('color')?q.slice(-3).map(x=>x*255):q.slice(0,3)}}if(c.length&&(c[3]===undefined||c[3]>.5))return c.slice(0,3)}return[255,244,220]};
 let w=99,t='';for(const e of[b,...b.querySelectorAll('b,span,small,i,em')]){if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const a=L(P(getComputedStyle(e).color).slice(0,3)),k=L(bg(e)),r=(Math.max(a,k)+.05)/(Math.min(a,k)+.05);if(r<w){w=r;t=e.textContent.trim().slice(0,40)}}return[w,t]}'''
OFFER="run.offer=[{k:'gun',id:'rocket'},{k:'gun',id:'pepper',evo:1},{k:'part',id:'oil'}];run.result={ok:true,stars:3,text:'You win',got:56,note:'',xp:29,rules:starRules({type:'sprint',diff:1}),mine:'you finished 1st'};screens.salvage()"
bad=0
with game(save=SAVE) as pg:
    for n,j in [('home','ACT.home()'),('armoury',"ACT.armoury('ray')"),('garage',"ACT.garage('run')"),('workshop',"ACT.prog('shop')"),('prize',RUN+OFFER),('route',RUN+'screens.route()')]:
        pg.evaluate(j+';1'); k=pg.locator('#ui button:not(:disabled)')
        for i in range(k.count()):
            b=k.nth(i)
            if not b.is_visible(): continue
            b.hover(); pg.evaluate("document.querySelectorAll('[data-test]').forEach(e=>e.removeAttribute('data-test'))"); b.evaluate("e=>e.setAttribute('data-test','')"); pg.wait_for_timeout(150)
            w,t=pg.evaluate(JS)
            if w<2.9: bad+=1; print(n,repr(t),round(w,2))
        if n=='prize': pg.locator('.item.gun').first.hover(); pg.wait_for_timeout(200); pg.evaluate("draw(1,.016)"); pg.screenshot(path='/tmp/skid/prize.png',full_page=False); pg.evaluate("$('ui').scrollTop=9e3"); pg.locator('.item.gun').first.hover(); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/skid/prize2.png')
    print('hard to read',bad,'errors',pg.errors)
