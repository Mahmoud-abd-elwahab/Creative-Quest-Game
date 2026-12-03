// OBS-01 is deliberately bounded to four checkable claims about one scenario.
// This is not an AI evaluator and does not claim to recognize arbitrary prose.
export const LIBRARY_NOTEBOOK_ID = 'OBS-01';

export const LIBRARY_NOTEBOOK_FIELDS = [
  '١. اكتب ملاحظة من السجل عن موعد إرجاع الكتب.',
  '٢. اكتب ملاحظة تانية عن علامات القراءة ومكانها.',
  '٣. اكتب تفسير محتمل من عندك، ووضح إنه مش مؤكد.',
  '٤. اكتب هتجمع أنهي معلومة بالضبط عشان تختبر تفسيرك.',
];

const BOOK = /كتاب|كتب|استعار/;
const RETURN = /رجع|رجوع|يرجع|ردوا|ردت|اعاد|اعيد|معاد[هة]|ارجاع|يرد|رد الكتاب|مرتجع/;
const EARLY = /بدر[يى]|مبكر|قبل (?:حلول )?(?:ال)?(?:موعد|ميعاد|معاد|اجل|تاريخ|وقت|مده)|قبل (?:انتهاء|نهايه)/;
const LATE = /بعد (?:ال)?(?:موعد|ميعاد|معاد|اجل|تاريخ|وقت)|متاخر|اتاخرت|تاخر/;
const MARK = /علام(?:ه|ات)|فاصل|فواصل|اشار(?:ه|ات) القراءه|bookmark/;
const FIRST_QUARTER = /(?:اول|الاول)(?:\s+ال)?\s*ربع|الربع\s+الاول|(?:اول|عند|حدود)\s+25\s*(?:%|بالمئه|في المئه|من)|بدايه الربع|عند ربع الكتاب/;
const NOT_FIRST = /اخر ربع|الربع (?:الاخير|الثاني|الثالث|الرابع)|نص الكتاب|منتصف الكتاب|نهايه الكتاب/;
const MODAL = /(?:^|\s)(?:(?:[وفب])?ممكن|ربما|احتمال|يحتمل|قد|لعل|فرضيه|افترض|نفترض|يمكن|وارد|جايز)(?=\s|$)/;
const ASSERTION = /السجل (?:يثبت|اثبت|اكد)|مؤكد|اكيد|دليل قاطع|دليل كافي|النسبه تثبت|كل الناس|كل القراء/;
const REASONING = /تحب القراءه|بيحبوا القراءه|بيحبو(?:ا)? القرايه|بيكره|كرهوا|لا يحب|رفضوا القراءه|السبب|عشان|علشان|بسبب|لان|بالتاكيد|تعني/;
const STOPPED = /وقفوا|توقفوا|بطلوا|مكملوش|ما كملوش|ما كم?لوا|لم ي(?:كملوا|نهوا|تموا)|يعني ما|معناها ما|دليل علي|لم يقراوا/;
const NEGATED_FACT = /(?:^|\s)(?:لا|لم|لن|مش|مفيش|مافيش|بدون|موش|ولا)\s+(?:في|[0-9]+|منهم|حصل|كان|فيه|فيها|فيهم|يوجد|توجد|اترد|اترجع|رجع|علام|اتسجل|كل|اتعاد|كانوا|(?:ات)?(?:راجع|رد|رجع|عاد|اعاد|اعيد))[^ ]*(?=\s|$)|(?:^|\s)ما\s*(?:رجع|اترجع|اترد|اتعاد|اعيد)[^ ]*ش(?=\s|$)/;
const ARABIC_WORD = /[\u0621-\u064a]/;
const VERIFY_ACTION = /اسال|نسال|سوال|سالت|سالنا|استفتي|استبيان|استطلاع|مقابل|نقابل|اتواصل|نتواصل|اجمع|نجمع|اسجل|نسجل|نرصد|نراقب|نقارن|اقارن|اضيف|نضيف|اطلب|نطلب|نستطلع|استطلع|نستفسر|استفسر|نراجع|اراجع|اقيس|نقيس|اختبر|نتحقق|اتحقق/;
const VERIFY_TARGET = /القراء|القرا|المستعير|استعاروا|اللي رجع|الذين ارجع|الذين اعاد|اللي ارجع|الناس اللي|الاعادات|بيانات الارجاع|الرجوع|الكتب (?:اللي رجعت|المرتجعه)|اصحاب الكتب/;
const VERIFY_GENERAL = /سبب|دافع|ليه |لماذا|ايه اللي|هل |اذا |ان كانوا|قد ايه|مده|وقت|امتي|امتى|متي|الوقت|لو (?:لا|لأ)|كمل|انه|اتم|خلص|كانوا|عدد|نسبه|افاد|قال/;
const IRRELEVANT = /لون (?:العلام|الفاصل)|عدد (?:الرفوف|الكراسي)|ر(?:ا|أ)ي الموظف|نسال الموظف|اسال الموظف|نسال العامل|لون الغلاف/;

type Hypothesis = 'time' | 'completed' | 'fit' | 'logistics' | 'marker';
const HYPOTHESES: Record<Hypothesis, { cause: RegExp; measurement: RegExp }> = {
  time: {
    cause: /(?:مشغول|ضيق الوقت|الوقت ضيق|مفيش وقت|مافيش وقت|وقت(?:هم)? (?:مش|ما) (?:كف|يسمح)|(?:ما كانش|ماكانش|ما بقاش|لم يكن|مش|مافيش|مفيش) (?:عندهم |عندها |عنده |عند بعضهم |لديهم |متاح |متوفر )?وقت|(?:نقص|قله|نفد|نفاذ|ما لقوش|لم يجدوا|مالقوش|يفتقرون|عدم توفر|ماكانش) (?:ال)?وقت|انشغل|اشغال|مشاغل|انشغال|مواعيد الشغل|ظروف الشغل|ضغط (?:الشغل|العمل|الدراسه|المواعيد)|وقت محدود)/,
    measurement: /وقت|ضغط|مشغول|انشغال|شغل|جدول|ساعات|فاضي|فضي|مده|ميعاد|معاد/,
  },
  completed: {
    cause: /(?:(?:كمل|خلص|انه|اتم|اكمل|انته)[^ ]*|قراوا (?:كل|الكتاب كله)).{0,56}(?:بدر[يى]|بسرعه|قبل|معاد|ميعاد|موعد|قراءه|الكتاب|فرجع|فارْجع|فاعاد|و(?:رجع|رد))|(?:سرعه|سريع) القراءه/,
    measurement: /كمل|خلص|انه|اتم|اكمل|كل الكتاب|نهايه الكتاب|عدد الصفحات|اخر صفحه|متي|امتي|امتى|قراوا كام/,
  },
  fit: {
    cause: /(?:الكتاب|الموضوع|المحتوي|المحتوى|الكتب|اللغه|المستوي|المستوى|القصه)(?:.{0,45})(?:مش مناسب|ما ناسب|غير مناسب|صعب|ممل|معجب|يعجب|توقع|ملل|مش عاجب|ملائم)|(?:ملل|توقع|اهتمام|صعوبه|اختاروا كتاب|معجبهمش|ماعجبهمش|عجبهمش|ما عجبهمش|لم يعجبهم|مناسب لذوقهم)/,
    measurement: /مناسب|عجب|اعجاب|النوع|المحتوي|المحتوى|الموضوع|توقع|مهتم|اهتمام|ملل|صعوبه|صعب|فهم|اللغه|الذوق/,
  },
  logistics: {
    cause: /سافر|السفر|رحله|مواصلات|ظروف (?:طارئه|شخصيه|عائليه)|ميعاد (?:السفر|قفل|اغلاق)|تغيير (?:خطط|جدول)|محتاجين يرجعوا|قبل ما يسافروا|المكتبه (?:قفلت|بتقفل|اغلقت)|اضطروا (?:يرجعوا|يسافروا|يمشوا)/,
    measurement: /سافر|السفر|رحله|مواصلات|ظروف|اللي حصل|جدول|خطه|موع|ميعاد|تاريخ|اضطر|الدوام|اغلاق|قفل/,
  },
  marker: {
    cause: /(?:العلامه|الفاصل|علامه القراءه|bookmark).{0,55}(?:نسي|قديم|حد تاني|شخص اخر|من قبل|صفحه مهمه|left over|ساب|مش بتاع)|(?:نسي|ساب|ترك).{0,45}(?:علامه|فاصل)/,
    measurement: /علامه|فاصل|ساب|ترك|حط|وضع|مين|من وضع|خاصه بمين|بتاعت مين/,
  },
};

function normalize(input: string): string {
  return input.toLowerCase().normalize('NFKC')
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) - (c <= '٩' ? '٠' : '۰').charCodeAt(0)))
    .replace(/[٪]/g, '%')
    .replace(/[^0-9%\u0621-\u064a\p{L}]+/gu, ' ')
    .replace(/([\u0621-\u064a])(?=\d)|(?<=\d)([\u0621-\u064a])/g, '$1 $2')
    .replace(/(^|\s)(?:اثن[اي] عشر(?:ه)?|اتناشر|اتن[اي] عشر(?:ه)?|تناشر)(?=\s|$)/g, (_, space) => space + '12')
    .replace(/(^|\s)(?:ثمان(?:يه|ي|يه)?|تمانيه|تماني|تمنيه|تم[ان]{1,3})(?=\s|$)/g, (_, space) => space + '8')
    .replace(/(^|\s)(?:العشرين|عشرين|عشرون)(?=\s|$)/g, (_, space) => space + '20')
    .trim().replace(/\s+/g, ' ');
}
const counts = (t: string): number[] => [...t.matchAll(/\b\d+\b/g)].map(m => Number(m[0]));
const countOnly = (t: string, required: number, allowed: number[]) => {
  const ns = counts(t);
  return ns.includes(required) && ns.every(n => n === required || allowed.includes(n));
};

export type LibraryNotebookGrade = { passed: boolean; notes: (string | null)[] };

export function gradeLibraryNotebook(candidate: unknown): LibraryNotebookGrade {
  const raw = Array.isArray(candidate) ? candidate : [];
  const answers = LIBRARY_NOTEBOOK_FIELDS.map((_, i) => typeof raw[i] === 'string' ? normalize(raw[i].slice(0, 460)) : '');
  const shape = (t: string) => ARABIC_WORD.test(t) && t.split(' ').length >= 4 && !/(.)\1{3,}/u.test(t);
  const notes: (string | null)[] = answers.map((value, i) => {
    if (!value) return 'الخانة فاضية. اكتب إجابتك بطريقتك.';
    if (!shape(value)) return 'مش واضح إن دي جملة مفهومة. اكتب ملاحظة أو سؤال كامل.';
    if (answers.slice(0, i).includes(value)) return 'دي نفس إجابة خانة قبلها. كل خانة ليها دور مختلف.';
    return null;
  });
  const [a, b, hypothesis, verify] = answers;
  const reject = (i: number, note: string) => { if (!notes[i]) notes[i] = note; };
  const factInterference = (t: string) => MODAL.test(t) || NEGATED_FACT.test(t) || REASONING.test(t) || STOPPED.test(t);

  if (!countOnly(a, 12, [20])) {
    reject(0, 'راجع العدد اللي السجل قال إنه رجع بدري. لو ذكرت العدد الإجمالي، تأكد إنه الإجمالي الصح.');
  } else if (!BOOK.test(a) || !RETURN.test(a) || !EARLY.test(a) || LATE.test(a) || /20 (?:كتاب[^ ]* )?من (?:اصل )?12|20[^.]{0,30}(?:رجع|اعيد|اعاد)[^.]{0,32}(?:بدري|مبكر|قبل)[^.]{0,18}(?:و|ثم) 12/.test(a) || factInterference(a) || /كل (?:ال)?(?:كتب|استعارات|20)/.test(a)) {
    reject(0, 'اكتب إيه اللي حصل للكتب بالنسبة لموعد الإرجاع. اكتفِ بالمعلومة المسجّلة من غير تفسير.');
  }

  const tiedToEarlyReturns = (RETURN.test(b) && EARLY.test(b) && !LATE.test(b)) || /(?:^|\s)(?:(?:[وفب])?منهم|من ال12|من ال 12|من 12|من نفس المجموعه)(?=\s|$)/.test(b);
  if (!countOnly(b, 8, /25\s*(?:%|بالمئه|في المئه)/.test(b) ? [12, 25] : [12])) {
    reject(1, 'راجع عدد الكتب اللي ظهر فيها علامة القراءة. ما تخلطوش بعدد كل الكتب.');
  } else if (!MARK.test(b) || !FIRST_QUARTER.test(b) || NOT_FIRST.test(b) || !tiedToEarlyReturns || factInterference(b) || /كل (?:ال)?(?:كتب|قراء|8)/.test(b)) {
    reject(1, 'وضح إن دي علامة قراءة فعلًا، وفين مكانها، وإن الكتب دي ضمن اللي رجعت بدري. مكان العلامة مش دليل على آخر حاجة القارئ قراها.');
  }

  // Don't count a modal word next to a positive claim of proof. Negated disclaimers are fine.
  const possibleClaim = hypothesis.replace(/(?:مش|ليس|غير|لم|ما|لا|مفيش)\s+(?:\S+\s+){0,2}(?:مؤكد|اكيد|يثبت|اثبت|اكد|دليل قاطع|دليل كافي)/g, '');
  const candidateCauses = (Object.keys(HYPOTHESES) as Hypothesis[]).filter(k => HYPOTHESES[k].cause.test(hypothesis));
  if (!MODAL.test(hypothesis) || ASSERTION.test(possibleClaim)) {
    reject(2, 'اكتب السبب على إنه احتمال، مش حقيقة السجل أثبتها.');
  } else if (!candidateCauses.length) {
    reject(2, 'مش قادر أتحقق من التفسير بالصياغة دي. اكتب سبب واضح ممكن يفسّر الإرجاع المبكر أو مكان العلامة.');
  }

  if (!VERIFY_ACTION.test(verify) || !VERIFY_TARGET.test(verify) || !VERIFY_GENERAL.test(verify) || IRRELEVANT.test(verify)) {
    reject(3, 'حدد هتسأل مين أو هتجيب بيانات منين، وهتسأل أو تسجل إيه تحديدًا. رأي الموظف لوحده مش تحقق.');
  } else if (!candidateCauses.some(k => HYPOTHESES[k].measurement.test(verify))) {
    reject(3, 'المعلومة لازم تختبر نفس السبب اللي اقترحته في الخانة الثالثة، مش حاجة بعيدة عنه.');
  }

  return { passed: raw.length === LIBRARY_NOTEBOOK_FIELDS.length && notes.every(note => note === null), notes };
}

export function isLibraryNotebookWrittenCorrect(candidate: unknown): boolean {
  return gradeLibraryNotebook(candidate).passed;
}
