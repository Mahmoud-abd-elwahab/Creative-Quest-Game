import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = ['--no-sandbox','--disable-dev-shm-usage'];
const b = await chromium.launch({args,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
const base = process.env.CQ_PLAY_URL ?? pathToFileURL(resolve('dist/shell/index.html')).href;
const url = new URL(base);
url.searchParams.set('rpg','1');
const saveKey = 'creative-quest-shell-save-v2';
const cacheKey = 'cq-rpg-scene';
const { slots } = JSON.parse(readFileSync(new URL('../dev/g1/shell/data/slotmap.json', import.meta.url),'utf8'));
const worlds = [...new Set(slots.map(s=>s.worldId))].sort();
const keys = w => slots.filter(s=>s.worldId===w).sort((a,b)=>a.level-b.level).map(s=>s.challengeId);
assert.equal(worlds.length,10);
assert.equal(new Set(worlds.flatMap(keys)).size,100);

async function run(mobile){
  const c=await b.newContext(mobile?{...devices['Pixel 7'],viewport:{width:390,height:844}}:{viewport:{width:1280,height:720}});
  const p=await c.newPage();p.setDefaultTimeout(8500);const err=[];p.on('pageerror',e=>err.push(String(e)));
  const touch=mobile?await c.newCDPSession(p):null;
  const click=loc=>mobile?loc.tap():loc.click();
  const position=()=>p.locator('#whero').evaluate(e=>({x:parseFloat(e.style.left)+parseFloat(e.style.width)/2,y:parseFloat(e.style.top)+parseFloat(e.style.height)}));
  async function axis(a,target){
    const v=await position();if(Math.abs(v[a]-target)<12)return;
    const sign=Math.sign(target-v[a]);const d=a==='x'?(sign>0?'right':'left'):(sign>0?'down':'up');
    const key={right:'ArrowRight',left:'ArrowLeft',down:'ArrowDown',up:'ArrowUp'}[d];
    if(touch){
      const q=await p.locator('.d-'+d).boundingBox();
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x+q.width/2,y:q.y+q.height/2}]});
    }else await p.keyboard.down(key);
    try{
      await p.waitForFunction(({a,target,sign})=>{const s=document.getElementById('whero').style;const v=a==='x'?parseFloat(s.left)+parseFloat(s.width)/2:parseFloat(s.top)+parseFloat(s.height);return sign*(target-v)<7},{a,target,sign});
    }finally{if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up(key);}
  }
  const act=()=>mobile?click(p.locator('[data-wact]')):p.keyboard.press('e');
  const world=async i=>{
    await p.locator(`[data-trail-world="${worlds[i]}"]`).waitFor();
    await p.waitForFunction(()=>Boolean(document.getElementById('whero')?.style.left));
    const stageList=await p.locator('[data-trail-stage]').evaluateAll(entries=>entries.map(e=>e.dataset.trailStage));
    assert.deepEqual(stageList,keys(worlds[i]),'world shows canonical slots in order');
  };
  const gateWalk=async()=>{
    const {x,y}=await p.locator('.trail-gate-label').evaluate(e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top)-17}));
    // Corridor below the gate is unobstructed, so approach it from below.
    await axis('y',621);await axis('x',x);await axis('y',y+42);
    await p.locator('#wprompt').filter({hasText:'بوابة'}).waitFor();
  };
  const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}'),saveKey);
  const seed=async (done, scene)=>{
    // Browser fixture only: preload historical normal saves, not game-side flags or dev mode.
    await p.evaluate(({done,scene,saveKey,cacheKey})=>{
      const old=JSON.parse(localStorage.getItem(saveKey)||'{}');
      localStorage.setItem(saveKey,JSON.stringify({...old,done:Object.fromEntries(done.map(id=>[id,old.done?.[id]??1]))}));
      if(scene)sessionStorage.setItem(cacheKey,scene);
    },{done,scene,saveKey,cacheKey});
    await p.reload();
  };
  try{
    await p.goto(url.href);
    await world(0);
    assert.match(await p.locator('.wtitle').innerText(),/أطلال المكتبة/);
    assert.equal(await p.locator('[data-stage-state=next]').count(),1);
    assert.equal(await p.locator('[data-stage-state=locked]').count(),9);
    if(process.env.CQ_SHOTS) await p.screenshot({path:`${process.env.CQ_SHOTS}/${mobile?'mobile':'desktop'}-library.png`});
    await gateWalk();await act();
    await p.locator('#wtoast').filter({hasText:'مقفولة'}).waitFor();
    await world(0);
    await axis('y',625);await axis('x',408);await axis('y',575);await act();
    await p.locator('[data-written]').first().waitFor();
    assert.equal(await p.locator('[data-sel]').count(),0,'answer is written, not a choice');
    assert.equal((await save()).done?.['OBS-01'],undefined);
    const evidence = [
      'رجع ١٢ كتاب من أصل ٢٠ قبل معادهم.',
      '٨ منهم فيهم علامة قراءة عند أول ربع.',
      'ممكن بعض القراء ما كانش عندهم وقت يكملوا القراءة.',
      'نسأل اللي رجعوا الكتب بدري إذا كانوا كملوا القراءة ولو لأ هل السبب ضيق الوقت.',
    ];
    for(let i=0;i<evidence.length;i++) await p.locator(`[data-written="${i}"]`).fill(evidence[i]);
    await click(p.locator('[data-submit]'));
    const firstCompletion = (await save()).done?.['OBS-01'];
    assert.ok(firstCompletion,'first stage completed with a written answer');
    const close=p.locator('[data-rclose]');if(await close.count())await click(close);
    await click(p.locator('[data-go="wback"]'));await world(0);
    await seed(keys(worlds[0]).slice(0,9));
    await world(0);
    assert.equal(await p.locator('[data-trail-gate]').getAttribute('data-trail-gate'),'locked','boss is required');
    assert.equal(await p.locator('.trail-boss').getAttribute('data-stage-state'),'next');
    if(!mobile){
      await axis('y',621);await axis('x',739);await axis('y',311);await act();
      await p.locator('[data-go="wback"]').first().waitFor();
      assert.equal(await p.locator('[data-trail-world]').count(),0,'physical boss marker enters encounter');
      await click(p.locator('[data-go="wback"]').first());await world(0);
    }
    await seed(keys(worlds[0])); await world(0);
    assert.equal(await p.locator('[data-trail-gate]').getAttribute('data-trail-gate'),'open');
    await gateWalk();await act();await world(1);
    await p.reload();await world(1);
    assert.equal((await save()).done['OBS-01'],firstCompletion);
    if(process.env.CQ_SHOTS) await p.screenshot({path:`${process.env.CQ_SHOTS}/${mobile?'mobile':'desktop'}-coffee.png`});
    if(!mobile) {
      const scenes = ['library','coffee','market','ravine','crystal','citadel','forge','islands','gallery','summit'];
      for(let i=1;i<worlds.length-1;i++){
        await seed(worlds.slice(0,i+1).flatMap(keys));await world(i);
        // Other campaign gates use the same handler; shortcut locomotion for fixtures only.
        const {x,y}=await p.locator('.trail-gate-label').evaluate(e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top)}));
        await p.evaluate(({x,y})=>window.__walk.set(x,y),{x,y});await act();await world(i+1);
      }
      const all=worlds.flatMap(keys);
      await seed(all.slice(0,99),scenes[9]);await world(9);
      assert.equal(await p.locator('[data-trail-gate]').getAttribute('data-trail-gate'),'locked','last boss required');
      await seed(all,scenes[9]);await world(9);
      await gateWalk();await act();await p.locator('#peakans').waitFor();
      await p.locator('#peakans').fill('أقوى إجابة كانت في المكتبة، لأنها فرّقت بين اللي شفته واللي خمنته، وهستخدم مقابلات عشان أختبر السبب في مشروع حقيقي.');
      await click(p.locator('[data-peak]'));
      await p.getByText('وصلت القمة. اتسجلت مراجعتك الختامية.').waitFor();
      assert.ok((await save()).done.peak,'capstone recorded');
      await seed(['OBS-01',all[99]],scenes[9]);await world(0);
      assert.equal((await save()).done[all[99]],1,'invalid saved scene clamps without deleting legacy progress');
      await p.goto(base);
      assert.equal(await p.locator('[data-trail-world]').count(),0);
      assert.equal(await p.locator('[data-map-depth]').count(),1,'original map is still available');
    }
    assert.deepEqual(err,[]);
    console.log('PASS',mobile?'Android touch portrait: physical movement, first node, locked gate, first transition and reload':'Desktop keyboard: all 100 canonical slots, all 10 worlds, gates, capstone, historic save and legacy route');
  } finally {await c.close();}
}
try{await run(false);await run(true);}finally{await b.close();}
