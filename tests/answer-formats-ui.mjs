import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const url=pathToFileURL(resolve('dist/shell-test/index.html')).href+'?dev=1&ch=';
const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
try {
  for(const mobile of [false,true]) {
    const context=await browser.newContext(mobile ? {...devices['Pixel 7'],viewport:{width:390,height:844}} : {viewport:{width:1280,height:800}});
    const page=await context.newPage(), errors=[];
    page.on('pageerror', e=>errors.push(String(e)));
    const press=locator=>mobile?locator.tap():locator.click();
    await page.goto(url+'OBS-04');
    assert.match(await page.locator('.task').innerText(), /من أعلى نسبة لأقل نسبة/);
    await page.locator('#ans').fill('زاد ثم نزل');
    const inputs=page.locator('[data-ratecalc]');
    assert.equal(await inputs.count(),3);
    const fill=async values=>{for(const [i,v] of values.entries()) await inputs.nth(i).fill(v);};
    const results=()=>page.locator('[id^=rate-result-]').allTextContents();
    await fill(['٤٠٪','1/2','٠٫٣']);
    await press(page.locator('[data-checkrates]'));
    assert.deepEqual(await results(),Array(3).fill('النسبة صحيحة.'));
    assert.equal(await page.locator('#ans').inputValue(),'زاد ثم نزل');
    await inputs.nth(0).fill('30 من 100');
    assert.equal((await results())[0],'');
    await press(page.locator('[data-checkrates]'));
    assert.match((await results())[0], /راجع/);
    await press(page.locator('.tg').first());
    await press(page.locator('[data-submit]'));
    assert.equal(await page.locator('[data-rate]').count(),3);
    assert.equal(await page.locator('#ans').inputValue(),'زاد ثم نزل');
    await press(page.locator('details.answer-examples summary'));
    assert.equal(await page.locator('details.answer-examples[open] p').count(),2);
    for(const rate of await page.locator('[data-rate]').all()) await rate.selectOption('2');
    await press(page.locator('[data-confirm]'));
    assert.match(await page.locator('.fb h4').first().innerText(),/التمرين اتحفظ/);
    const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')));
    assert.equal(state.answers['OBS-04'][0],'زاد ثم نزل');
    assert.equal(state.xp,0);
    assert.equal(state.coins,0);
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS',mobile?'Android touch emulation':'desktop','equivalent rate formats, invalid rate feedback, short answer, two examples, no automatic reward');
  }
} finally { await browser.close(); }
