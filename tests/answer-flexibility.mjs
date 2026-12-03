import assert from 'node:assert/strict';
import { hasPracticeText, parseRate, noticesForRates, ANSWER_REVIEWS } from '../dev/g1/shell/answer-review.ts';
import { gradeLibraryNotebook } from '../dev/g1/shell/library-notebook.ts';

const formats = ['٤٠٪', '40 %', '۴۰٪', '40 بالمئة', '٤٠ في المائة', '٠٫٤', '.40', '0,40', '٢/٥', '40/100', '٤٠ من أصل ١٠٠'];
for (const text of formats) assert.equal(parseRate(text), 0.4, text);
for (const text of ['', '40', '-40%', '40% تقريبًا', '4/0', '4/3', '140%', '1.4', '٤٠ من أصل ١٠٠ أو ٥٪', '٤٠+١٠٪']) assert.equal(parseRate(text), null, text);
assert.deepEqual(noticesForRates(['2/5', '٥٠٪', '٠٫٣']), Array(3).fill('النسبة صحيحة.'));
assert.match(noticesForRates(['40%', '30%', '50%'])[1], /راجع/);
for (const text of ['السبب مجهول', 'الجمعة أطول', '• الجمعة: ١١ دقيقة', '• A: أعلى\n• B: أقل', 'No evidence']) assert.equal(hasPracticeText(text), true, text);
for (const text of ['', '123456', '  \n', '؟؟؟ 24', 'تمام تمام', 'سسسسسس سسسسسسس معاد', 'ق']) assert.equal(hasPracticeText(text), false, text);
assert.equal(Object.values(ANSWER_REVIEWS).filter(x=>x.examples).length, 12);
const good = [
  'عادوا بالمجلدات قبل الموعد: اتناش مجلد من أصل عشرين.',
  'في ٨ من دول مؤشر قراءة في الربع الأول.',
  'وارد إن المستعير كان عايز يقرا فصل معين بس.',
  'نسأل المستعيرين عن الفصل اللي كانوا محتاجين يقروه.',
];
assert.deepEqual(gradeLibraryNotebook(good), {passed:true,notes:[null,null,null,null]});
const variants = [
  [0,'تم الرد المبكر لـ١٢ كتابًا من إجمالي ٢٠.'],
  [1,'في تمانية من الكتب دي مؤشر قراءة بالربع الأول.'],
  [2,'ربما استعار القارئ الكتاب لقراءة جزء محدد.'],
  [3,'نستفسر من المستعيرين هل الجزء اللي اختاروه كان فصل واحد.'],
];
for(const [i,v] of variants){
  const answer=good.slice();answer[i]=v;
  assert.equal(gradeLibraryNotebook(answer).passed,true,v);
}
const notEquivalent = [
  [0, 'عادوا بالمجلدات قبل الموعد: اتناش مجلد من أصل تسعتاشر.'],
  [1, 'في ٨ من دول مؤشر قراءة في الربع التاني.'],
  [2, 'من المؤكد إن المستعير كان عايز يقرا فصل معين بس.'],
  [3, 'نسأل المستعيرين عن الوقت المتاح عندهم للقراءة.'],
];
for(const [i,v] of notEquivalent){
  const answer=good.slice();answer[i]=v;
  assert.equal(gradeLibraryNotebook(answer).passed,false,v);
}
console.log('PASS answer variants, contrast cases, numerical equivalence and practice format');
