// Covers the QA-fix pass: boss gating, self-review floor, no reference notice, hearts refill, once-per-realm disclaimer, prod build has no dev bypass.
import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push(String(e)));
const T = 'file:///tmp/cq/dist/shell-test/index.html', P = 'file:///tmp/cq/dist/shell/index.html';
let fail = 0; const ok = (n, c) => { if (!c) fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('creative-quest-shell-save-v2') || '{}'));
const txt = 'ده نص إجابة طويل كفاية عشان يعدي فحص الطول والكلمات المختلفة هنا';
const prep = async () => { if (await p.locator('.tg').count()) await p.locator('.tg').first().click(); const mf = await p.locator('[data-mf]').all(); for (let i = 0; i < mf.length; i++) { if ((await mf[i].evaluate(e => e.tagName)) === 'SELECT') await mf[i].selectOption({ index: Math.min(i + 1, (await mf[i].evaluate(e => e.options.length)) - 1) }); else await mf[i].fill('كلمتين كفاية'); } };
// (1) boss finish gating
await p.goto(T + '?dev=1&boss=OBS-05'); await p.evaluate(() => localStorage.clear()); await p.goto(T + '?dev=1&boss=OBS-05');
let guard = 0; while (await p.locator('[data-bossgo]').count() && guard++ < 12) { await p.fill('#bans', txt + ' ' + guard + ' كلمة جديدة تماما ' + 'x'.repeat(guard)); await p.click('[data-bossgo]'); await p.waitForTimeout(60); }
const fin = p.locator('[data-bossfinish]'); const boxes = p.locator('[data-bchk]'); const n = await boxes.count();
ok('boss: review stage reached with rubric boxes', n > 0);
ok('boss: finish disabled with 0 ticked', await fin.isDisabled());
await fin.click({ force: true }).catch(() => {}); ok('boss: forced click does not win', !(await save()).bosses?.['OBS-05']?.won);
for (let i = 0; i < n - 1; i++) await boxes.nth(i).check(); ok('boss: still disabled with all but one ticked', await fin.isDisabled());
await boxes.nth(n - 1).check(); ok('boss: enabled when all ticked', await fin.isEnabled());
await boxes.nth(0).uncheck(); ok('boss: disabled again after unticking', await fin.isDisabled()); await boxes.nth(0).check();
await fin.click(); await p.waitForTimeout(100); ok('boss: won after all ticked', (await save()).bosses['OBS-05'].won === true);
// (2) self-review all lowest
await p.goto(T + '?dev=1&ch=OBS-01'); await p.evaluate(() => localStorage.clear()); await p.goto(T + '?dev=1&ch=OBS-01');
await p.fill('#ans', txt); await prep(); await p.click('[data-submit]'); await p.waitForTimeout(80);
const sel = p.locator('[data-rate]'); const k = await sel.count(); for (let i = 0; i < k; i++) await sel.nth(i).selectOption('0');
await p.click('[data-confirm]'); await p.waitForTimeout(80);
let s = await save(); ok('selfreview: all-lowest does not complete', !s.done?.['OBS-01'] && !(s.xp > 0));
ok('selfreview: retry nudge shown, review still open', (await p.locator('.submsg').count()) === 1 && await p.locator('[data-confirm]').count() === 1);
ok('selfreview: mistake journal entry', JSON.stringify(await p.evaluate(() => Object.entries(localStorage).map(e => e[1]))).includes('selfreview'));
await sel.nth(0).selectOption('1'); await p.click('[data-confirm]'); await p.waitForTimeout(80); s = await save(); ok('selfreview: one partial completes', !!s.done['OBS-01']);
// (5) levels without reference
const order = await p.evaluate(() => window.__cq.order());
const open = order.filter(l => l.kind === 'open' && !l.boss); const none = [];
for (const l of open) { await p.goto(T + '?dev=1&ch=' + l.k); await p.waitForTimeout(30); if (!(await p.locator('#ans').count())) continue; await p.fill('#ans', txt); await prep(); await p.click('[data-submit]'); await p.waitForTimeout(40); const hasRef = (await p.locator('.fb.rv h4').allTextContents()).some(t => t.includes('مرجعية')); const note = await p.locator('.noref').count(); if (!hasRef) none.push(l.k); ok('noref: ' + l.k + ' shows ' + (hasRef ? 'reference' : 'plain no-reference note'), hasRef ? note === 0 : note === 1); }
console.log('open levels without reference:', none.length, none.join(','));
ok('noref: 24 open levels (items 01-04 of 6 packs) lack a reference', none.length === 24);
// bosses without a reference show the plain note
const bossNo = [];
for (const l of order.filter(x => x.boss)) { await p.goto(T + '?dev=1&boss=' + l.k); await p.evaluate(() => localStorage.clear()); await p.goto(T + '?dev=1&boss=' + l.k); let g = 0; while (await p.locator('[data-bossgo]').count() && g++ < 12) { await p.fill('#bans', txt + ' ' + g + ' كلمة جديدة تماما ' + 'y'.repeat(g)); await p.click('[data-bossgo]'); await p.waitForTimeout(40); }
  const hasRef = (await p.locator('.qbox.rev h4').allTextContents()).some(t => t.includes('مرجعية')); const nn = await p.locator('.qbox.rev .noref').count(); if (!hasRef) bossNo.push(l.k); ok('boss noref: ' + l.k + (hasRef ? ' has reference' : ' plain note'), hasRef ? nn === 0 : nn === 1); }
console.log('bosses without reference:', bossNo.length, bossNo.join(','));
ok('24 open levels + ' + bossNo.length + ' bosses = 30 without reference', none.length + bossNo.length === 30);

// (4) hearts refill on boss entry
await p.goto(T + '?view=realms'); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')); s.hearts = 1; localStorage.setItem('creative-quest-shell-save-v2', JSON.stringify(s)); });
await p.goto(T); await p.waitForSelector('.walkv'); await p.evaluate(() => { document.querySelector('[data-go=idea]'); });
// enter via demo nav boss button if present (dev) else via level tile
await p.goto(T + '?dev=1&realm=observation&view=levels'); const bt = p.locator('.lvb.boss').first(); await bt.click(); await p.waitForTimeout(100);
s = await save(); ok('hearts: refilled to 4 on boss entry', s.hearts === 4 && await p.locator('.bhud').count() === 1);
// disclaimer once per realm
await p.goto(T + '?dev=1'); await p.evaluate(() => localStorage.clear()); await p.goto(T + '?view=levels&realm=insight');
ok('disclaimer: shown on first visit to realm', await p.locator('.dis').count() === 1);
await p.goto(T + '?view=levels&realm=insight'); ok('disclaimer: hidden on later visit (same realm)', await p.locator('.dis').count() === 0);
await p.goto(T + '?view=levels&realm=strategy'); ok('disclaimer: shown once for another realm', await p.locator('.dis').count() === 1);
// (3) prod has no dev bypass
await p.goto(P + '?dev=1&boss=OBS-05'); await p.evaluate(() => localStorage.clear()); await p.goto(P + '?dev=1&boss=OBS-05'); await p.waitForTimeout(200);
ok('prod: ?dev=1&boss ignored', await p.locator('.bhud').count() === 0);
await p.goto(P + '?dev=1&ch=OBS-03'); await p.waitForTimeout(200); ok('prod: ?dev=1&ch ignored', await p.locator('#ans, [data-sel]').count() === 0);
await p.goto(P + '?dev=1&view=levels&realm=observation'); ok('prod: ?dev=1 keeps locks', (await p.locator('.lvb:not(.lk)').count()) === 1);
ok('no page errors', errs.length === 0); console.log(errs.slice(0, 3)); console.log(fail ? 'FAILS ' + fail : 'ALL PASS'); await b.close();
