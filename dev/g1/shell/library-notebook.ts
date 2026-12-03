// OBS-01: verified selections, not a claim to grade arbitrary creative writing.
export const LIBRARY_NOTEBOOK_ID = 'OBS-01';

const items = [
  {
    label: '١. إيه الملاحظة اللي السجل بيثبتها عن توقيت الإرجاع؟',
    options: ['كل الـ20 كتاب رجعوا قبل معادهم.', '12 من 20 كتاب رجعوا قبل معادهم.', 'الـ12 كتاب رجعوا بعد معادهم.'],
    correct: 1,
  },
  {
    label: '٢. إيه الملاحظة اللي السجل بيثبتها عن علامات القراءة؟',
    options: ['8 من الكتب اللي رجعت بدري فيها علامة عند أول ربع.', 'كل اللي رجّع كتاب بدري وقف قراءة عند أول ربع.', 'الـ8 علامات كانت عند آخر ربع.'],
    correct: 0,
  },
  {
    label: '٣. أنهي تفسير محتمل، من غير ما نعامله كحقيقة؟',
    options: ['علامة القراءة دليل كافي إن القارئ ما كمّلش.', 'الموظف أثبت إن الناس مبقتش تحب القراية.', 'ممكن بعض القرّاء ما كانش عندهم وقت يكمّلوا، بس السجل لوحده ما يثبتش ده.'],
    correct: 2,
  },
  {
    label: '٤. إيه المعلومة اللي تساعد نختبر تفسير ضيق الوقت؟',
    options: ['نعرف لون علامات القراءة في الكتب الـ8.', 'نسأل اللي رجّعوا بدري: كملتم القراءة؟ ولو لأ، كان بسبب ضيق الوقت ولا سبب تاني؟', 'نسأل الموظف مرة تانية لو شايف إن الناس بتحب القراءة.'],
    correct: 1,
  },
];
export const libraryNotebookAssessment = {
  items: items.map(({ label, options }) => ({ label, options })),
  options: [], // Other structured challenges still use their own shared options.
  key: items.map(({ options, correct }) => options[correct]),
};

export function isLibraryNotebookCorrect(candidate: unknown): boolean {
  const { key } = libraryNotebookAssessment;
  return Array.isArray(candidate) && candidate.length === key.length && key.every((option, i) => candidate[i] === option);
}
