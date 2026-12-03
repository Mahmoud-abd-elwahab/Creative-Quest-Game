import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('FAIL ' + r.url()));
const U = 'file:///tmp/cq/dist/shell-test/index.html';
let pass = 0, fail = 0; const bad = []; const ok = (n, c) => { c ? pass++ : (fail++, bad.push(n)); console.log(c ? 'PASS' : 'FAIL', n); };
const S = n => p.screenshot({ path: `/downloads/shots/${n}.png` });
const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('creative-quest-shell-save-v2') || '{}'));
await p.goto(U); await p.waitForSelector('.walkv');
// --- gating on a fresh save
await p.goto(U+'?view=realms'); await p.locator('.go[data-realmgo=observation]').click();
const tiles = await p.$$eval('.lvb', els => els.map(e => ({ k: e.dataset.lv, lk: e.classList.contains('lk'), boss: e.classList.contains('boss') })));
ok('only first level unlocked at start', tiles.filter(t => !t.lk).length === 1 && !tiles[0].lk);
await S('g_levels_locked');
const bossTile = tiles.find(t => t.boss); await p.locator(`[data-lv="${bossTile.k}"]`).click({ force: true });
ok('clicking locked boss tile stays on levels + notice', (await p.locator('.lkn').textContent()).includes('مقفول') && await p.locator('.bhud').count() === 0); await S('g_locked_notice');
await p.locator(`[data-lv="${tiles[3].k}"]`).click({ force: true }); ok('clicking locked level 4 blocked', await p.locator('#ans, [data-sel]').count() === 0);
await p.goto(U + '?boss=OBS-05'); await p.waitForTimeout(300); ok('?boss= url param ignored without dev flag', await p.locator('.bhud').count() === 0);
ok('map has no boss shortcut', await p.locator('[data-boss]').count() === 0);
// --- full ordered playthrough via UI
const realms = ['observation', 'insight', 'strategy', 'ideation', 'execution'];
let wrongTested = false, openN = 0; let played = 0, bosses = 0, drafts = 0, heartsTested = false;
for (const r of realms) {
  for (let guard = 0; guard < 30; guard++) {
    await p.goto(U+'?view=realms'); await p.locator(`.go[data-realmgo=${r}]`).click();
    const ts = await p.$$eval('.lvb', els => els.map(e => ({ k: e.dataset.lv, lk: e.classList.contains('lk'), dn: e.classList.contains('dn'), boss: e.classList.contains('boss') })));
    const next = ts.find(t => !t.dn); if (!next) break;
    ok(r + ' next open tile unlocked ' + next.k, !next.lk);
    const later = ts.filter(t => !t.dn && t !== next); ok(r + ' later tiles locked after ' + next.k, later.every(t => t.lk));
    await p.locator(`[data-lv="${next.k}"]`).click();
    if (next.boss) {
      if (!heartsTested) { heartsTested = true;
        for (let i = 0; i < 4; i++) { await p.fill('#bans', 'قصير'); await p.click('[data-bossgo]'); }
        const sv = await save(); ok('0 hearts: hearts refilled to 4', sv.hearts === 4); ok('0 hearts: same boss, stage 1', (await p.locator('.stg').textContent()).includes('1') && await p.locator('.bhud').count() === 1);
        ok('0 hearts message mentions same level', (await p.locator('.bmsg, .qbox').allTextContents()).join(' ').includes('نفس المستوى')); await S('g_boss_zero_hearts'); }
      for (let i = 0; i < 12; i++) { if (await p.locator('[data-bossfinish]').count()) break; if (!(await p.locator('#bans').count())) break; await p.fill('#bans', 'إجابة مفصلة بالدليل من السيناريو: ' + i + ' فيها تفكير كفاية'); await p.click('[data-bossgo]'); }
      ok('boss finish disabled until rubric ticked', await p.locator('[data-bossfinish]').isDisabled()); for (const bx of await p.locator('[data-bchk]').all()) await bx.check(); await p.click('[data-bossfinish]'); if (await p.locator('[data-rclose]').count()) await p.click('[data-rclose]'); bosses++;
    } else {
      const info = (await p.evaluate(() => __cq.order())).find(x => x.k === next.k);
      if (info.kind === 'written') {
        const sample = ['12 كتاب رجعوا قبل معادهم.', '8 منهم فيهم علامة قراءة عند أول ربع.', 'ممكن ماكانش عندهم وقت يكملوا القراءة.', 'نسأل المستعيرين هل سبب الإرجاع ضيق الوقت.'];
        for (let i = 0; i < sample.length; i++) await p.locator('[data-written]').nth(i).fill(sample[i]);
        await p.click('[data-submit]');
      } else if (info.kind === 'select') {
        const sels = await p.locator('[data-sel]').all();
        if (!wrongTested) { wrongTested = true; for (const s of sels) await s.selectOption({ index: 1 }); await p.click('[data-submit]'); }
        for (let i = 0; i < sels.length; i++) await sels[i].selectOption({ label: info.key[i] });
        await p.click('[data-submit]');
      } else if (info.kind === 'multi') { for (const k of info.key) await p.locator('label.mo', { hasText: k }).locator('input').check(); await p.click('[data-submit]'); }
      else { if (await p.locator('.tg').count()) await p.locator('.tg').first().click(); { const mf = await p.locator('[data-mf]').all(); for (let i = 0; i < mf.length; i++) { if ((await mf[i].evaluate(e => e.tagName)) === 'SELECT') await mf[i].selectOption({ index: Math.min(i + 1, (await mf[i].evaluate(e => e.options.length)) - 1) }); else await mf[i].fill('كلمتين كفاية'); } } await p.fill('#ans', 'إجابة اختبار آلي فيها كلام كفاية وتفكير'); await p.click('[data-submit]'); for (const s of await p.locator('[data-rate]').all()) await s.selectOption('2'); await p.click('[data-confirm]'); openN++; }
      if (await p.locator('[data-rclose]').count()) await p.click('[data-rclose]');
      ok('done ' + next.k, !!(await save()).done[next.k]);
    }
    played++;
  }
  if (r === 'observation') await S('g_after_realm1');
}
const sv = await save(); console.log('played', played, 'bosses', bosses, 'open', openN, 'done', Object.keys(sv.done).filter(k => !k.includes('#') && !k.startsWith('idea:')).length, 'xp', sv.xp);
ok('played all 100 in order', played === 100); ok('7 or more bosses', bosses >= 7);
await p.goto(U+'?view=realms'); await p.locator('.go[data-realmgo=execution]').click(); await S('g_all_done');
for (const v of ['skills', 'elements', 'profile', 'gallery']) { await p.goto(U + '?view=' + v); await p.waitForTimeout(100); ok('view ' + v, await p.locator('.view').count() > 0); await S('g_' + v); }
console.log('PASS', pass, 'FAIL', fail, bad); console.log('errors', errs.slice(0, 8)); await b.close();
