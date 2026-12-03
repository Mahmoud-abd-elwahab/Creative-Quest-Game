// Integrated traversal of the authored order. Repositions a test player at each node,
// but progresses by real submissions in the browser: no completed-save injection or dev unlock.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const b=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
const url=pathToFileURL(resolve('dist/shell-test/index.html')).href+'?rpg=1';
const good=[
 'اتردّ ١٢ كتاب بدري من أصل عشرين.',
 'فيه تمانية كتب من اللي رجعوا بدري عليها علامة عند أول ربع.',
 'ممكن القارئ رجع الكتاب بدري لأنه استعاره بالغلط.',
 'نسأل اللي رجع الكتاب بدري هل اختار عنوان مختلف بالغلط وهل لسه عايز العنوان الصح.',
];
const practice='أنا بفصل الدليل اللي شفته في الموقف عن افتراضي وبهتم أقترح خطوة اختبار قبل ما أستنتج السبب.';
const KEY='creative-quest-shell-save-v2';
const p=await b.newPage({viewport:{width:1280,height:800}});
p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(String(e)));
const snapshot=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}'),KEY);
const afterReward=async()=>{const close=p.locator('[data-rclose]');if(await close.count())await close.click();};
const write=async(loc,values)=>{for(let i=0;i<values.length;i++)await loc.nth(i).fill(values[i]);};
const near=async(loc,dy=0)=>{
 await p.waitForFunction(()=>Boolean(document.getElementById('whero')?.style.left));
 const pt=await loc.evaluate(e=>[parseFloat(e.style.left),parseFloat(e.style.top)]);
 await p.evaluate(([x,y])=>window.__walk.set(x,y),[pt[0],pt[1]+dy]);
 await p.keyboard.press('e');
};
try{
 await p.goto(url);
 const levels=await p.evaluate(()=>window.__cq.order());
 assert.equal(levels.length,100);
 let verified=0,ungraded=0,bosses=0;
 for(let w=1;w<=10;w++){
  await p.locator(`[data-trail-world="w${String(w).padStart(2,'0')}"]`).waitFor();
  const gate=p.locator('[data-trail-gate]');
  assert.equal(await gate.getAttribute('data-trail-gate'),'locked');
  for(let n=0;n<10;n++){
   const level=levels[(w-1)*10+n];const mark=p.locator(`[data-trail-stage="${level.k}"]`);
   assert.equal(await mark.getAttribute('data-stage-state'),'next',level.k);
   await near(mark);
   const go=p.locator('[data-submit]');
   const before=await snapshot();
   if(level.boss){
    bosses++;ungraded++;
    for(let j=0;j<12&&await p.locator('[data-bossgo]').count();j++){
     await p.locator('#bans').fill(practice+' المرحلة '+(j+1));
     await p.locator('[data-bossgo]').click();
    }
    for(const checkbox of await p.locator('[data-bchk]').all())await checkbox.check();
    await p.locator('[data-bossfinish]').click();
   } else if(level.kind==='written'){
    verified++;
    await write(p.locator('[data-written]'),good);await go.click();
   } else if(level.kind==='select'){
    verified++;
    for(let i=0;i<level.key.length;i++)await p.locator('[data-sel]').nth(i).selectOption({label:level.key[i]});
    await go.click();
   } else if(level.kind==='multi'){
    verified++;
    for(const key of level.key)await p.locator('.mo',{hasText:key}).locator('input').check();
    await go.click();
   } else {
    ungraded++;
    if(await p.locator('.tg').count())await p.locator('.tg').first().click();
    const mfs=await p.locator('[data-mf]').all();
    for(let i=0;i<mfs.length;i++){
     const isSelect=await mfs[i].evaluate(e=>e.tagName==='SELECT');
     if(isSelect) await mfs[i].selectOption({index:Math.min(i+1,await mfs[i].evaluate(e=>e.options.length-1))});
     else await mfs[i].fill('دليل واضح ومحدد');
    }
    await p.locator('#ans').fill(practice);await go.click();
    for(const l of await p.locator('[data-rate]').all())await l.selectOption('2');
    await p.locator('[data-confirm]').click();
   }
   const after=await snapshot();assert.ok(after.done?.[level.k],level.k);
   const scored=!level.boss&&['written','select','multi'].includes(level.kind);
   assert.equal(after.xp-(before.xp??0),scored?20:0,level.k);
   assert.equal(after.coins-(before.coins??0),scored?5:0,level.k);
   if(!scored)assert.equal(after.practice?.[level.k],true,level.k);
   await afterReward();
   await p.locator('[data-go="wback"]').first().click();
   await p.locator(`[data-trail-world="w${String(w).padStart(2,'0')}"]`).waitFor();
   assert.equal(await gate.getAttribute('data-trail-gate'),n===9?'open':'locked',`world ${w} stage ${n+1}`);
  }
  await near(p.locator('.trail-gate-label'),-17);
  console.log(`PASS world ${w}: 10 actual course submissions and gate`);
 }
 await p.locator('#peakans').fill('الأقوى كانت إجابتي اللي اتبنت على قراءة الأرقام في دفتر المكتبة، وهقيس وقت المشاركين قبل ما أقترح تغييرًا للمشروع القادم.');
 await p.locator('[data-peak]').click();
 const f=await snapshot();
 assert.ok(f.done.peak);
 assert.equal(f.practice.peak,true);
 assert.equal(f.xp,20*verified);
 assert.deepEqual(errs,[]);
 console.log(JSON.stringify({levels:levels.length,worlds:10,bosses,verified,ungraded,peak:true,xp:f.xp,coins:f.coins,errors:errs}));
}finally{await b.close();}
