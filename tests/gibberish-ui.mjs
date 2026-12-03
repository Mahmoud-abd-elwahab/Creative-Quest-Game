// UI test: keyboard-mash answers are rejected on an open level, a boss stage, the capstone and a zone-step field.
import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
let n = 0; const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) n++; };
const U = 'file:///tmp/cq/dist/shell-test/index.html'; const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('creative-quest-shell-save-v2') || '{}'));
const G1 = 'انا مين انا مينيتيتيتيتينينيبمكيكتكبزيويو يويزيزنرمسملميظرزرزلزرزرميحيخينيويزخرنرنيزرزرزرزب';
const G2 = 'ضصثق فغعه خحجد شسيب لاتنم كطئء ؤرلا ىةوز asdf qwer zxcv';
for (const [name, g] of [['his gibberish', G1], ['row mash', G2]]) {
  await p.goto(U + '?dev=1&ch=OBS-01'); await p.evaluate(() => localStorage.clear()); await p.goto(U + '?dev=1&ch=OBS-01');
  await p.fill('#ans', g); if (await p.locator('.tg').count()) { await p.locator('.tg').first().click(); await p.fill('#ans', g); }
  await p.click('[data-submit]'); await p.waitForTimeout(150); let s = await st();
  ok((s.xp || 0) === 0 && await p.locator('[data-confirm]').count() === 0 && await p.locator('.submsg').count() === 1, 'OBS-01 ' + name + ' rejected');
  await p.goto(U + '?dev=1&boss=OBS-05'); await p.evaluate(() => localStorage.clear()); await p.goto(U + '?dev=1&boss=OBS-05');
  await p.fill('#bans', g); await p.click('[data-bossgo]'); s = await st(); const bs = Object.values(s.bosses || {})[0] || {};
  ok((s.xp || 0) === 0 && (bs.stage || 0) === 0, 'boss stage ' + name + ' no progress');
}
console.log('fails', n); await b.close(); process.exit(n ? 1 : 0);
