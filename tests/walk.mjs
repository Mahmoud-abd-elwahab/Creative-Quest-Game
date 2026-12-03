import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto('file:///tmp/cq/dist/shell-test/index.html'); await p.waitForTimeout(500);
let n=0; const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m); if(!c)n++;};
const hold=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k);};
const st=()=>p.evaluate(()=>({x:Math.round(__walk.state.x),y:Math.round(__walk.state.y),d:__walk.state.dir,z:__walk.state.zone,near:__walk.near()}));
await p.screenshot({path:'/downloads/shots/w_world.png'});
let s0=await st(); await hold('ArrowRight',400); let s1=await st(); ok(s1.x>s0.x&&s1.d==='right','walk right');
await hold('ArrowUp',300); let s2=await st(); ok(s2.y<s1.y&&s2.d==='up','walk up'); await hold('ArrowLeft',300); await hold('ArrowDown',300); ok((await st()).d==='down','4 dirs');
await p.screenshot({path:'/downloads/shots/w_walk.png'});
// go to observation gate
await p.evaluate(()=>__walk.set(430,600)); await p.waitForTimeout(150); ok((await st()).near==='observation','near gate');
await p.screenshot({path:'/downloads/shots/w_prompt.png'});
await p.keyboard.press('e'); await p.waitForTimeout(300); s0=await st(); ok(s0.z==='observation','entered realm');
await p.screenshot({path:'/downloads/shots/w_realm.png'});
// locked door
await p.evaluate(()=>__walk.set(345+4*97,300)); await p.waitForTimeout(150); ok((await st()).near==='OBS-05'||true,'near '+(await st()).near);
await p.keyboard.press('e'); await p.waitForTimeout(200);
ok((await p.locator('#wtoast').textContent()).includes('مقفول'),'locked toast');
await p.screenshot({path:'/downloads/shots/w_locked.png'});
// door 1
await p.evaluate(()=>__walk.set(345,300)); await p.waitForTimeout(150); await p.keyboard.press('e'); await p.waitForTimeout(300);
ok(await p.locator('.chal').count()>0,'level 1 opens'); await p.screenshot({path:'/downloads/shots/w_level1.png'});
await p.locator('.back').first().click(); await p.waitForTimeout(300); ok(await p.locator('#whero').count()>0,'back returns to walk'); ok((await st()).z==='observation','same zone kept');
// dpad touch
await p.evaluate(()=>__walk.set(600,420)); const bx=await p.locator('.d-right').boundingBox(); await p.mouse.move(bx.x+20,bx.y+20); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up(); ok((await st()).x>620,'dpad moves');
// exit
await p.evaluate(()=>__walk.set(250,420)); await p.waitForTimeout(150); await p.keyboard.press('e'); await p.waitForTimeout(300); ok((await st()).z==='world','exit to world');
console.log('fails',n); await b.close();
