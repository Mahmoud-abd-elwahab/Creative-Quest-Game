import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const u=pathToFileURL(resolve('dist/shell-test/index.html')).href;
const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
const msg='ده تحليل مكتوب فيه تفاصيل واضحة عن الموقف ودليل على الملاحظة';
async function run(mobile) {
  const context=await browser.newContext(mobile?{...devices['Pixel 7'],viewport:{width:390,height:844}}:{viewport:{width:1280,height:800}});
  try{
    const p=await context.newPage();
    p.setDefaultTimeout(7000);
    const click=el=>mobile?el.tap():el.click();
    const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')??'{}'));
    await p.goto(u+'?dev=1&ch=OBS-02');
    await click(p.locator('.tg').first());
    await p.locator('#ans').fill(msg);
    await click(p.locator('[data-submit]'));
    for (const i of await p.locator('[data-rate]').all()) await i.selectOption('2');
    await click(p.locator('[data-confirm]'));
    assert.match(await p.locator('.fb h4').first().innerText(),/التمرين اتحفظ/);
    let s=await save(); assert.equal(s.practice['OBS-02'],true); assert.ok(s.done['OBS-02']);
    assert.equal(s.xp,0);assert.equal(s.coins,0);assert.equal(await p.locator('[data-rclose]').count(),0);

    await p.goto(u+'?dev=1&boss=OBS-05');
    for(let i=0; i<8 && await p.locator('[data-bossgo]').count();i++){
      await p.locator('#bans').fill(msg+' محطة رقم '+(i+10));
      await click(p.locator('[data-bossgo]'));
    }
    assert.equal((await save()).xp,0);
    for(const b of await p.locator('[data-bchk]').all()) await b.check();
    await click(p.locator('[data-bossfinish]'));
    s=await save(); assert.equal(s.practice['OBS-05'],true);assert.ok(s.done['OBS-05']);
    assert.equal(s.xp,0);assert.equal(s.coins,0);assert.equal(await p.locator('[data-rclose]').count(),0);
    assert.match(await p.locator('.qbox').innerText(),/تم تسجيل تدريب الحارس/);

    await p.goto(u+'?dev=1&ch=CQ-N31');
    const verified=['B','Unverified','A'];
    const fields=await p.locator('[data-sel]').all();assert.equal(fields.length,verified.length);
    for(let i=0;i<fields.length;i++)await fields[i].selectOption({label:verified[i]});
    await click(p.locator('[data-submit]'));
    s=await save();assert.ok(s.done['CQ-N31']);assert.equal(s.practice['CQ-N31'],undefined);
    assert.equal(s.xp,20);assert.equal(s.coins,5);
    console.log('PASS', mobile?'Android touch':'desktop','free text and boss practice: zero reward; verified exercise still grants XP once');
  } finally{await context.close();}
}
try{await run(false);await run(true);}finally{await browser.close();}
