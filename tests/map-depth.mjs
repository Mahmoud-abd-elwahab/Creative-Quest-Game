import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const base = process.env.CQ_PLAY_URL ?? pathToFileURL(resolve('dist/shell/index.html')).href;
const b = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
for (const mobile of [false, true]) {
  const c = await b.newContext(mobile ? { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } : { viewport: { width: 1280, height: 720 } });
  try {
    const p = await c.newPage();
    p.setDefaultTimeout(7000);
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(base);
    await p.locator('[data-map-depth]').waitFor();
    const hero = p.locator('#whero');
    const readHero = () => hero.evaluate(el => ({ x: Number.parseFloat(el.style.left), y: Number.parseFloat(el.style.top), scale: getComputedStyle(el).transform }));
    await p.waitForFunction(() => !!document.getElementById('whero')?.style.left);
    assert.notEqual(await hero.evaluate(el => getComputedStyle(el).transform), 'none');
    assert.match(await p.locator('#wfeet').evaluate(el => el.style.transform), /translate/);
    if (process.env.CQ_SHOTS) await p.screenshot({ path: `${process.env.CQ_SHOTS}/${mobile ? 'mobile' : 'desktop'}-map.png` });

    const x = (await readHero()).x;
    const tap = async (loc) => mobile ? loc.tap() : loc.click();
    let touch;
    if (mobile) {
      const q = await c.newCDPSession(p);
      touch = async (sel, ms) => {
        const r = await p.locator(sel).boundingBox();
        await q.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x+r.width/2, y: r.y+r.height/2 }] });
        await p.waitForTimeout(ms);
        await q.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      };
      await touch('.d-left', 690);
    } else {
      await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(690); await p.keyboard.up('ArrowLeft');
    }
    assert.ok((await readHero()).x < x - 110);
    let stopped = (await readHero()).x;
    await p.waitForTimeout(120);
    assert.ok(Math.abs((await readHero()).x - stopped) < 2, 'release stops movement');
    await tap(p.locator('[data-wact]'));
    await p.locator('.door.next').waitFor();
    assert.equal(await p.locator('.door.locked').count(), 19);
    if (process.env.CQ_SHOTS) await p.screenshot({ path: `${process.env.CQ_SHOTS}/${mobile ? 'mobile' : 'desktop'}-doors.png` });
    await tap(p.getByText('قائمة المستويات', { exact: true }));
    await tap(p.locator('[data-lv="OBS-01"]'));
    assert.equal(await p.locator('[data-written]').count(), 4);
    await tap(p.locator('[data-submit]'));
    assert.match(await p.locator('.submsg').innerText(), /لسه ما اتقبلتش/);
    assert.deepEqual(errs, []);
    console.log(`PASS ${mobile ? 'Android portrait emulation and touch' : 'desktop keyboard'}: map, contact shadow, controls, doors, OBS-01 validation`);
  } finally { await c.close(); }
}
await b.close();
