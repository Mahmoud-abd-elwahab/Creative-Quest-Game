import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs=[]; p.on('pageerror',e=>errs.push(String(e))); let n=0; const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m); if(!c)n++;};
const U='file:///tmp/cq/dist/shell-test/index.html'; const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')||'{}'));
await p.goto(U); await p.evaluate(()=>localStorage.clear());
// peak locked
await p.goto(U+'?view=peak'); ok((await p.locator('.cardx').textContent()).includes('مقفولة')||(await p.locator('.cardx').textContent()).includes('فاضل'),'peak locked on fresh save');
// hint ladder + journal on a struct level
await p.goto(U+'?dev=1&ch=CQ-NEW-W01-04'); await p.locator('[data-sel]').first().selectOption({index:1}); await p.locator('[data-sel]').first().selectOption({index:3});
await p.click('[data-submit]'); await p.waitForTimeout(100); let s=await st(); ok((s.journal||[]).length>=1&&(s.xp||0)===0,'wrong answer logged, no xp');
ok(await p.locator('.hnt').count()>=1,'hint appears after a miss');
await p.goto(U+'?dev=1&ch=CQ-NEW-W01-08'); await p.click('[data-hint]'); ok(await p.locator('.hnt').count()===1,'hint 1 shown'); await p.click('[data-hint]'); ok((await p.locator('.hnt').count())===2,'hint 2 (criteria) shown'); 
await p.goto(U+'?view=journal'); ok((await p.locator('.jrn li').count())>=2,'journal lists entries');
await p.screenshot({path:'/downloads/shots/j_journal.png'});
// peak after finishing everything: fake save with all done
await p.evaluate(async()=>{const ks=__cq.order().map(l=>l.k); const sv=JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')); sv.done={}; sv.libraryNotebookWrittenVersion=1; sv.answers['OBS-01']=['12 كتاب رجعوا قبل معادهم.', '8 منهم فيهم علامة قراءة عند أول ربع.', 'ممكن ماكانش عندهم وقت يكملوا القراءة.', 'نسأل المستعيرين هل سبب الإرجاع ضيق الوقت.']; ks.forEach(k=>sv.done[k]=1); localStorage.setItem('creative-quest-shell-save-v2',JSON.stringify(sv));});
await p.goto(U+'?view=peak'); ok(await p.locator('#peakans').count()===1,'peak opens when all done');
await p.fill('#peakans','قصير'); await p.click('[data-peak]'); s=await st(); ok(!s.done.peak,'trivial capstone blocked');
await p.fill('#peakans','أقوى إجابة كتبتها كانت في مستوى الملاحظة لأنها فصلت بين الدليل والافتراض بوضوح، والمعيار الضعيف عندي هو حدود المصدر وهراجعه بتجربة صغيرة في مشروع حقيقي'); await p.click('[data-peak]'); await p.waitForTimeout(100); s=await st(); ok(!!s.done.peak&&s.xp>=150,'capstone completes once with xp');
await p.screenshot({path:'/downloads/shots/j_peak.png'});
// walk: peak spot message
await p.goto(U); await p.evaluate(()=>{__walk.set(740,190)}); await p.waitForTimeout(150); ok((await p.evaluate(()=>__walk.near()))==='peak','near peak');
await p.goto(U+'?dev=1&ch=OBS-02'); await p.evaluate(()=>localStorage.clear()); await p.goto(U+'?dev=1&ch=OBS-02'); ok(await p.locator('.tg').count()>=2,'evidence tray shown in w01');
await p.fill('#ans','ده رد حقيقي فيه كلام كفاية عن الموقف ده'); await p.click('[data-submit]'); ok(await p.locator('.submsg').count()===1&&await p.locator('[data-confirm]').count()===0,'no evidence tag -> blocked');
await p.locator('.tg').first().click(); await p.click('[data-submit]'); ok(await p.locator('[data-confirm]').count()===1,'with evidence tag -> goes to self-review');
await p.screenshot({path:'/downloads/shots/j_tray.png'});
for (const [w,ch] of [['w03','CQ-NEW-W03-05'],['w04','CQ-NEW-W04-04'],['w05','CQ-NEW-W05-05'],['w07','CQ-NEW-W07-04'],['w08','CQ-NEW-W08-04'],['w09','CQ-NEW-W09-04'],['w10','CQ-NEW-W10-06']]) {
  await p.goto(U+'?dev=1&ch='+ch); const has=await p.locator('[data-mf]').count(); if(!has){ console.log('skip',w,ch,'no mech (struct/missing)'); continue; }
  await p.fill('#ans','ده رد حقيقي فيه كلام كفاية عن الموقف ده'); await p.click('[data-submit]'); ok(await p.locator('.submsg').count()===1&&await p.locator('[data-confirm]').count()===0,w+' mechanic required before submit');
  const mf=await p.locator('[data-mf]').all(); for (let i=0;i<mf.length;i++){ if((await mf[i].evaluate(e=>e.tagName))==='SELECT') await mf[i].selectOption({index:Math.min(i+1,(await mf[i].evaluate(e=>e.options.length))-1)}); else await mf[i].fill('كلمتين كفاية'); }
  await p.click('[data-submit]'); ok(await p.locator('[data-confirm]').count()===1,w+' mechanic filled -> self-review');
}
console.log('fails',n,errs); await b.close();
