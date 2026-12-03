import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
let n=0; const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m); if(!c)n++;};
const U='file:///tmp/cq/dist/shell-test/index.html';
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')||'{}'));
const tryIt=async(txt)=>{await p.goto(U+'?dev=1&ch=OBS-01'); await p.evaluate(()=>localStorage.clear()); await p.goto(U+'?dev=1&ch=OBS-01'); if(txt!==null) await p.fill('#ans',txt); if(txt&&txt.length>30&&await p.locator('.tg').count()) { const ta=await p.locator('.tg').count(); await p.locator('.tg').first().click(); await p.fill('#ans',txt); } await p.click('[data-submit]'); await p.waitForTimeout(150); const s=await st(); return {xp:s.xp||0, done:Object.keys(s.done||{}).length, msg:await p.locator('.submsg').count(), rew:await p.locator('[data-rclose]').count(), fb:await p.locator('.fb').count()};};
for (const [name,t] of [['empty',''],['spaces','     '],['short','تمام'],['gibberish','ااااااااااااااااااااااااااااااااااااا'],['two words','كلمتين طويلتين']]) { const r=await tryIt(t); ok(r.xp===0&&r.done===0&&r.msg===1&&r.rew===0&&r.fb===0, name+' blocked '+JSON.stringify(r)); }
await p.screenshot({path:'/downloads/shots/e_empty_submit.png'});
let r=await tryIt('ده رد حقيقي فيه كلام كفاية عن الموقف'); ok(r.done===0&&r.xp===0&&await p.locator('[data-confirm]').count()===1,'real answer -> review stage, no XP yet '+JSON.stringify(r));
await p.click('[data-confirm]'); ok((await st()).xp===0&&await p.locator('.submsg').count()===1,'confirm without ratings blocked');
for (const s of await p.locator('[data-rate]').all()) await s.selectOption('1'); await p.click('[data-confirm]'); await p.waitForTimeout(100); let s2=await st(); ok(s2.xp===20&&Object.keys(s2.done).length===1,'after self-review: XP once');
await p.reload(); ok(Object.keys((await st()).done).length===1,'save survives reload');
// struct level without selections
const sid=process.argv[2];
await p.goto(U+'?dev=1&ch='+sid); await p.evaluate(()=>localStorage.clear()); await p.goto(U+'?dev=1&ch='+sid); await p.click('[data-submit]'); await p.waitForTimeout(150);
let s=await st(); ok((s.xp||0)===0&&Object.keys(s.done||{}).length===0&&await p.locator('.submsg').count()===1,'struct level: no selection blocked');
for (const sel of await p.locator('[data-sel]').all()) await sel.selectOption({index:1}); await p.click('[data-submit]'); await p.waitForTimeout(100); s=await st(); ok((s.xp||0)===0&&await p.locator('.nom,.fbk').count()>0,'struct wrong answers: no XP, specific marks');
await p.goto(U+'?dev=1&boss=OBS-05'); await p.evaluate(()=>localStorage.clear()); await p.goto(U+'?dev=1&boss=OBS-05');
for (const t of ['','   ','ok','ااااااااااااااااااااااااااااااا']) { await p.fill('#bans',t); await p.click('[data-bossgo]'); }
s=await st(); const bs=Object.values(s.bosses||{})[0]||{}; ok((s.xp||0)===0&&(bs.stage||0)===0&&!bs.won,'boss: 4 trivial answers give no progress/xp '+JSON.stringify({xp:s.xp,hearts:s.hearts,bs}));
await p.screenshot({path:'/downloads/shots/e_boss_empty.png'});
await b.close(); console.log('fails',n);
