// Unit test of the answer plausibility check (node tests/textcheck.mjs). Vocabulary = game content packs, as in the build.
import { readFileSync } from 'node:fs';
import { addVocabDeep, checkText, okShort, vocabSize } from '../dev/g1/shell/textcheck.mjs';
for (const f of ['01-existing-30-draft', '02-new-12-candidates']) addVocabDeep(JSON.parse(readFileSync(new URL(`../src/content/pack/${f}.json`, import.meta.url))));
let fails = 0; const t = (name, got, want) => { const ok = got === want; if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', name); };
console.log('vocab size', vocabSize());
const BAD = {
  'ar mash 1 (his, long no-space)': 'انا مين انا مينيتيتيتيتينينيبمكيكتكبزيويو يويزيزنرمسملميظرزرزلزرزرميحيخينيويزخرنرنيزرزرزرزب',
  'ar mash 2 long no-space x2': 'مينيتيتيتيتينينيبمكيكتكبزيويو يويزيزنرمسملميظرزرزلزرزرميحيخينيويزخرنرنيزرزرزرزب',
  'ar row mash spaced': 'ضصثق فغعه خحجد شسيب لاتنم كطئء ؤرلا ىةوز',
  'ar asdf': 'سشيبلا سيبسيبسيب شسيبشسيب لبيلبيلب ببببب ييييي',
  'ar repeated char': 'ااااااااااااااااااااااااااااااااااااا',
  'ar repeated word': 'جميل جميل جميل جميل جميل جميل جميل جميل',
  'ar repeated phrase': 'العميل مهم العميل مهم العميل مهم العميل مهم العميل مهم',
  'ar pseudo-words': 'كفتبر سلمنح بطخوث ضرفقل مزحجد لتبنهر وغصثم',
  'en qwerty': 'asdfghjkl qwertyuiop zxcvbnm asdfghjkl qwerty poiuytre',
  'en mash nospace': 'asdkjhaskdjhaskjdhaskjdhaskjdhasdkjhasdkjhasd',
  'en low entropy': 'aaaa bbbb aaaa bbbb aaaa bbbb aaaa bbbb',
  'en nonsense words': 'blorf quizzat mnemptok flarbigon wuzzle krepnat dorb',
  'long word 20': 'انا بحب العميل عشان كده كتبت كلمةطويلةجداجداجداجدا هنا',
  'digits': '123456789012345678901234567890 123 456 789 0123',
  'mixed mash': 'okkk ؤؤؤؤ ksdjf شسيشسي lkjhg ضضضض qwer asdf',
};
for (const [k, v] of Object.entries(BAD)) { const r = checkText(v); t('reject: ' + k + ' [' + r.reason + ']', r.ok, false); }
const GOOD = {
  'obs: library': 'اللي لاحظته إن الناس بترجع الكتب بدري عشان مش لاقيين وقت، فمش دقيق أقول إنهم مش بيحبوا القراية. محتاج أشوف بيانات تانية.',
  'obs: mixed': 'الـ Observation الأول إن 8 من 12 كتاب فيهم Bookmarks، والـ interpretation مش مؤكد. هراجع الـ data قبل ما أقول حاجة.',
  'obs: short': 'ده رد حقيقي فيه كلام كفاية عن الموقف',
  'people: persona': 'العميل ده بيقارن الأسعار كتير قبل الشراء، فالـ insight إنه محتاج دليل ثقة مش خصم أكبر.',
  'people: en': 'The audience seems price sensitive, so my insight is that proof matters more than a bigger discount here.',
  'strategy': 'الـ positioning المقترح إننا نركز على سرعة التوصيل لأن ده الفرق الحقيقي عن المنافسين، وهنقيس بالـ conversion rate بعد أسبوعين.',
  'ideas': 'الفكرة إننا نعرض المنتج في موقف يومي بسيط ونوعد بتوفير الوقت، والـ hook هو أول 3 ثواني في الفيديو.',
  'visual': 'الـ hierarchy بتبدأ بالرسالة الأول وبعدها المنتج وبعدين الدليل، والـ contrast العالي في الـ CTA يخلي العين تروح عليه.',
  'campaign': 'هقترح تعديل على الـ budget: نقلل الـ reach ونزود الـ retargeting عشان الـ CPA يقل من غير ما نغير الرسالة.',
  'boss stage': 'أولاً أحدد الفرضية اللي اتحطت من غير دليل، وبعدين أطلب بيانات توضح الفرق بين اللي حصل فعلاً واللي اتفسر.',
  'short fact with english': 'الكاميرا بتصور بجودة 4K وعليها ضمان سنتين',
};
for (const [k, v] of Object.entries(GOOD)) { const r = checkText(v); t('accept: ' + k + (r.ok ? '' : ' [' + r.reason + ']'), r.ok, true); }
const prompt = 'في مكتبة خيالية سجلات 20 استعارة بتوضح إن 12 كتاب اترجع قبل موعده ومنهم 8 كتب فيها Bookmarks عند أول ربع';
t('reject: copy of prompt', checkText('في مكتبة خيالية سجلات 20 استعارة بتوضح إن 12 كتاب اترجع قبل موعده ومنهم 8 كتب فيها Bookmarks', { prompt }).ok, false);
t('accept: own words about prompt', checkText('اللي شفته إن 12 كتاب اترجعوا بدري، لكن ده لوحده مش بيثبت إن الناس مش بتحب القراية.', { prompt }).ok, true);
for (const g of ['تمام كده', 'السعر عالي', 'Fact from the product', 'الوعد: توفير وقت', 'Mixed KPI idea']) t('short field accept: ' + g, okShort(g), true);
for (const g of ['ضصثق فغعه', 'asdf qwer', 'ااااا ببببب', 'مينيتيتيتيتينينيبمكيكتك يويزيزنرمسملميظرزرز', 'سشيبلا سيبسيب']) t('short field reject: ' + g, okShort(g), false);
console.log('fails', fails); process.exit(fails ? 1 : 0);
