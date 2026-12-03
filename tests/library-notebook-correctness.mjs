import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.env.CQ_PLAY_URL ?? pathToFileURL(resolve('dist/shell/index.html')).href;
const SAVE_KEY = 'creative-quest-shell-save-v2';
const OBS = 'OBS-01';
const colloquial = [
  'رجع ١٢ كتاب من أصل ٢٠ قبل معادهم.',
  '٨ منهم فيهم علامة قراءة عند أول ربع.',
  'ممكن بعض القراء ما كانش عندهم وقت يكملوا القراءة.',
  'نسأل اللي رجعوا الكتب بدري إذا كانوا كملوا القراءة ولو لأ هل السبب ضيق الوقت.',
];
const formal = [
  'أُعيد اثنا عشر كتابًا من أصل عشرين قبل الموعد المحدد.',
  'ثمانية من هذه الكتب المُعادة مبكرًا تحمل علامات قراءة في الربع الأول.',
  'ربما أنهى بعض المستعيرين قراءة الكتب بسرعة فأعادوها قبل الموعد.',
  'نستطلع آراء المستعيرين ونستفسر هل قرؤوا الكتاب حتى النهاية ومتى انتهوا منه.',
];
const alternate = [
  'من أصل 20 استعارة، ردّوا 12 كتاب بدري.',
  'في 8 كتب من اللي رجعت بدري، فيه فواصل عند الربع الأول.',
  'جايز محتوى الكتاب مش مناسب لاهتمام شوية من المستعيرين.',
  'أسأل المستعيرين اللي رجعوا بدري هل الموضوع عجبهم وكان مناسب لاهتماماتهم ولا لأ.',
];
const formerCorrectChoices = [
  '12 من 20 كتاب رجعوا قبل معادهم.',
  '8 من الكتب اللي رجعت بدري فيها علامة عند أول ربع.',
  'ممكن بعض القرّاء ما كانش عندهم وقت يكمّلوا، بس السجل لوحده ما يثبتش ده.',
  'نسأل اللي رجّعوا بدري: كملتم القراءة؟ ولو لأ، كان بسبب ضيق الوقت ولا سبب تاني؟',
];
const fake = 'انا مين انا ميتيتتيتتنيتنيبيمككيتكزنيبو رررززززز';
const pBrowser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}),
  args: ['--no-sandbox'],
});
async function run(device, answers, legacy) {
  const context = await pBrowser.newContext(device);
  try {
    const p = await context.newPage();
    p.setDefaultTimeout(7000);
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
      await p.evaluate(({k, obs, old}) => localStorage.setItem(k, JSON.stringify({
        v: 2, xp: 20, coins: 5, hearts: 4, done: { [obs]: 42, 'CQ-N31': 19 },
        bosses: {}, ideas: [], answers: { [obs]: old },
      })), { k: SAVE_KEY, obs: OBS, old: legacy === 'choices' ? formerCorrectChoices : [fake] });
    }
    await openQuestion();
    assert.equal(await p.evaluate(() => typeof window.__cq), 'undefined');
    const fields = p.locator('[data-written]');
    const submit = p.locator('[data-submit]');
    assert.equal(await fields.count(), 4);
    assert.deepEqual(await fields.evaluateAll(els => els.map(el => el.value)), ['', '', '', '']);
    assert.equal(await p.locator('[data-sel], [data-multi], #ans, [data-confirm], [data-rate]').count(), 0);
    const baseline = legacy ? 20 : 0, coins = legacy ? 5 : 0;
    async function confirm() {
      if (device.hasTouch) await submit.tap(); else await submit.click();
    }
    async function fill(values) {
      for (let i = 0; i < 4; i++) await fields.nth(i).fill(values[i] ?? '');
    }
    async function notComplete(values, wrongField) {
      if (values) await fill(values);
      await confirm();
      const s = await save();
      assert.equal(s.done?.[OBS], undefined);
      assert.equal(s.xp ?? 0, baseline);
      assert.equal(s.coins ?? 0, coins);
      assert.equal(await p.locator('[data-rclose]').count(), 0);
      assert.equal(await p.locator('[data-confirm], [data-rate]').count(), 0);
      assert.match(await p.locator('.submsg').innerText(), /ما اتقبلتش/);
      if (wrongField !== undefined) assert.equal(await fields.nth(wrongField).getAttribute('aria-invalid'), 'true');
      if (values) assert.deepEqual(await fields.evaluateAll(els => els.map(el => el.value)), values);
    }
    await notComplete(undefined, 0);
    await notComplete([colloquial[0], '', '', ''], 1);
    await notComplete([fake, fake, fake, fake], 0);
    if (!legacy) {
      const cases = [
        [0, 'رجع 13 كتاب من أصل 20 قبل معادهم.'],
        [0, '٢٠ من ١٢ كتاب رجعوا قبل معادهم.'],
        [0, '١٢ كتاب رجعوا بعد معادهم.'],
        [0, 'رجع ١٢ كتاب قبل المعاد، والباقيين كمان رجعوا بدري.'],
        [0, 'ما رجعش 12 كتاب قبل معادهم.'],
        [0, 'رجع ١٢ كتاب من أصل ٢٠ قبل معادهم عشان الناس بطلت تقرا.'],
        [1, '٨ من الكتب اللي رجعت بدري فيها علامة عند آخر ربع.'],
        [1, '٨ من اللي رجعوا بدري وقفوا القراية أول ربع، ده دليل ثابت.'],
        [1, '٨ من الكتب فيها علامة عند أول ربع.'],
        [1, '٨ من اللي رجعوا بدري ما فيهاش أي علامة عند أول ربع.'],
        [1, colloquial[0]],
        [2, 'أكيد بعض القراء ما كانش عندهم وقت يكمّلوا، السجل أثبت ده.'],
        [2, 'ممكن تكون علامات القراءة لونها أزرق في رأي الموظف.'],
        [3, 'نسأل الموظف لو شايف إن الناس بتحب القراءة.'],
        [3, 'نسأل اللي رجعوا بدري إذا كانوا بيحبوا الشغل وقت الظهر.'],
        [3, 'نسأل المستعيرين هل نوع الكتاب عجبهم.'],
      ];
      for (const [i, value] of cases) {
        const attempt = [...colloquial]; attempt[i] = value;
        await notComplete(attempt, i);
      }
    }
    await fill(answers); await confirm();
    assert.match(await p.locator('.fb h4').first().innerText(), /إجابة صح/);
    const completed = await save();
    assert.ok(completed.done[OBS]);
    assert.equal(completed.libraryNotebookWrittenVersion, 1);
    assert.equal(completed.xp, 20);
    assert.equal(completed.coins, 5);
    assert.deepEqual(completed.answers[OBS], answers);
    if (!legacy) await p.locator('[data-rclose]').click();
    else {
      assert.equal(await p.locator('[data-rclose]').count(), 0);
      assert.equal(completed.done['CQ-N31'], 19, 'preserve other completed stages');
    }
    await p.goto(BASE + '?view=realms');
    await p.locator('.go[data-realmgo=observation]').click();
    assert.ok(await p.locator('.lvb:not(.lk)').count() >= 2);
    await p.locator('[data-lv="OBS-01"]').click();
    assert.equal(await p.locator('[data-submit]').count(), 0);
    assert.equal(await fields.nth(0).getAttribute('readonly'), '');
    assert.equal(await fields.nth(0).inputValue(), answers[0]);
    assert.equal((await save()).xp, 20);
    assert.deepEqual(errs, []);
    console.log('PASS OBS-01', legacy ?? 'fresh', device.hasTouch ? 'Android touch' : 'desktop');
  } finally {
    await context.close();
  }
}
const phone = { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } };
try {
  await run({ viewport: { width: 1280, height: 720 } }, colloquial);
  await run(phone, formal);
  await run(phone, alternate, 'self-review');
  await run(phone, colloquial, 'choices');
} finally { await pBrowser.close(); }
