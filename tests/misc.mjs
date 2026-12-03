import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let n=0; const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m); if(!c)n++;};
const U='file:///tmp/cq/dist/shell-test/index.html'; const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('dialog',d=>d.accept());
await p.goto(U+'?dev=1&ch=OBS-02'); await p.fill('#ans','<img src=x onerror=window.__x=1> نص فيه كلام كفاية للاختبار هنا'); await p.click('[data-submit]'); await p.waitForTimeout(150);
ok(await p.evaluate(()=>window.__x)!==1 && await p.locator('#ans img').count()===0,'XSS text stays text');
ok(await p.locator('.side [data-soon], .side button').count()===5 && await p.locator('[data-soon]').count()===0,'no dead menu buttons (5 side buttons, no data-soon)');
await p.click('.gear'); await p.waitForTimeout(100); ok(await p.locator('[data-export]').count()===1,'settings opens');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-export]')]); const path=await dl.path(); ok(!!path,'export downloads');
await p.setInputFiles('#impf',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"v":1}')}); await p.waitForTimeout(150); ok((await p.locator('#setmsg').textContent()).includes('مش صالح'),'invalid import rejected');
await p.setInputFiles('#impf',path); await p.waitForTimeout(200); ok((await p.locator('#setmsg').textContent()).includes('اتستورد'),'valid import accepted');
// mobile portrait
const m=await b.newPage({viewport:{width:390,height:844}}); await m.goto(U+'?dev=1&ch=CQ-NEW-W01-05'); await m.waitForTimeout(300); await m.screenshot({path:'/downloads/shots/m_challenge_multi.png'});
await m.goto(U+'?dev=1&boss=CQ-NEW-W01-10'); await m.waitForTimeout(300); await m.screenshot({path:'/downloads/shots/m_boss.png'});
await p.goto(U+'?dev=1&ch=CQ-NEW-W01-05'); await p.waitForTimeout(200); await p.screenshot({path:'/downloads/shots/n_multi.png'});
await p.goto(U+'?dev=1&boss=CQ-NEW-W01-10'); await p.waitForTimeout(200); await p.screenshot({path:'/downloads/shots/n_boss.png'});
console.log('fails',n,'errors',errs); await b.close();
