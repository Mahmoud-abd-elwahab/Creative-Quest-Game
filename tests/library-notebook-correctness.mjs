import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.env.CQ_PLAY_URL ?? pathToFileURL(resolve('dist/shell/index.html')).href;
const SAVE_KEY = 'creative-quest-shell-save-v2';
const OBS = 'OBS-01';
const right = [2, 1, 3, 2]; // option indexes include the empty first item
const pBrowser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}),
  args: ['--no-sandbox'],
});
async function run(device, legacy) {
  const context = await pBrowser.newContext(device);
  try {
    const p = await context.newPage();
    p.setDefaultTimeout(6000);
    const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    const save = () => p.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}'), SAVE_KEY);
    async function openQuestion() {
      await p.goto(BASE + '?view=realms');
      await p.locator('.go[data-realmgo=observation]').click();
      assert.equal(await p.locator('.lvb:not(.lk)').count(), 1);
      await p.locator('[data-lv="OBS-01"]').click();
    }
    if (legacy) {
      await p.goto(BASE);
      await p.evaluate(({k, obs}) => localStorage.setItem(k, JSON.stringify({
        v: 2, xp: 20, coins: 5, hearts: 4, done: { [obs]: 42 },
        bosses: {}, ideas: [], answers: { [obs]: ['انا مين انا عشوائي هبد هبد رررززز'] },
      })), { k: SAVE_KEY, obs: OBS });
    }
    await openQuestion();
    assert.equal(await p.evaluate(() => typeof window.__cq), "undefined");
    const x = p.locator('[data-sel]');
    const submit = p.locator('[data-submit]');
    assert.equal(await x.count(), 4);
    assert.equal(await p.locator('#ans, [data-confirm], [data-rate]').count(), 0);
    const baseline = legacy ? 20 : 0;
    const coins = legacy ? 5 : 0;
    async function notComplete() {
      const s = await save();
      assert.equal(s.done?.[OBS], undefined);
      assert.equal(s.xp ?? 0, baseline);
      assert.equal(s.coins ?? 0, coins);
      assert.equal(await p.locator('[data-rclose]').count(), 0);
    }
    // Blank, partially right, and a plausible but wrong interpretation must not pass.
    await submit.click(); await notComplete();
    await x.nth(0).selectOption({ index: right[0] });
    await submit.click(); await notComplete();
    for (const bad of [0, 1, 2, 3]) {
      const wrong = [...right];
      wrong[bad] = right[bad] === 1 ? 2 : 1;
      for (let i = 0; i < 4; i++) await x.nth(i).selectOption({ index: wrong[i] });
      await submit.click();
      await notComplete();
      assert.match(await p.locator('.submsg').innerText(), /غلط/);
    }
    for (let i = 0; i < 4; i++) await x.nth(i).selectOption({ index: right[i] });
    if (device.hasTouch) await submit.tap(); else await submit.click();
    assert.match(await p.locator('.fb h4').first().innerText(), /إجابة صح/);
    const completed = await save();
    assert.ok(completed.done[OBS]);
    assert.equal(completed.xp, 20);
    assert.equal(completed.coins, 5);
    assert.equal(completed.answers[OBS].length, 4);
    if (!legacy) await p.locator('[data-rclose]').click();
    else assert.equal(await p.locator('[data-rclose]').count(), 0);
    await p.goto(BASE + '?view=realms');
    await p.locator('.go[data-realmgo=observation]').click();
    assert.equal(await p.locator('.lvb:not(.lk)').count(), 2);
    await p.locator('[data-lv="OBS-01"]').click();
    assert.equal(await p.locator('[data-submit]').count(), 0);
    assert.equal(await x.nth(0).isDisabled(), true);
    assert.equal((await save()).xp, 20);
    assert.deepEqual(errs, []);
    console.log('PASS OBS-01', legacy ? 'legacy save / no duplicate reward' : 'fresh save / grant once and unlock next', device.hasTouch ? 'mobile' : 'desktop');
  } finally {
    await context.close();
  }
}
try {
  await run({ viewport: { width: 1280, height: 720 } }, false);
  await run({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }, false);
  await run({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }, true);
} finally { await pBrowser.close(); }
