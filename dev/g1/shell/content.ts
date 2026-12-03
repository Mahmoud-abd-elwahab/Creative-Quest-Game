// Adapter: draft content pack (Schema A old-30, Schema B new-12) -> one display model.
// Content text is NOT edited here. Status of everything: draft, not approved, not playtested.
import oldPack from '../../../src/content/pack/01-existing-30-draft.json';
import newPack from '../../../src/content/pack/02-new-12-candidates.json';
import type { RealmId } from './data';
import { LIBRARY_NOTEBOOK_ID, libraryNotebookAssessment } from './library-notebook';

export interface Challenge {
  id: string; world: string; realm: RealmId; title: string; sector: string; difficulty: number;
  scenario: string; task: string; criteria: string[]; boss: boolean; schema: 'A' | 'B';
  reference?: string; traps: string[]; struct?: { items: { label: string; options?: string[] }[]; options: string[]; key: string[] };
  status: 'draft' | 'candidate'; author?: 'assistant'; src?: 'new58'; kind?: 'select' | 'multi' | 'open'; hint?: string; feedback?: { weak: string; partial: string; strong: string }; stageData?: { id: string; action: string; criterion: string }[]; multi?: { options: string[]; key: string[]; count: number }; mode?: 'deterministic' | 'review';
}
const WORLD_TO_REALM: Record<string, RealmId> = { observe: 'observation', people: 'insight', strategy: 'strategy', ideas: 'ideation', visual: 'execution', campaign: 'execution' };
// Hand-authored option data for the only two items whose keys are clean (answer_shape in the pack).
const STRUCT: Record<string, Challenge['struct']> = {
  'CQ-N31': { items: [{ label: '1) عميل #104 طلب تغيير اليوم' }, { label: '2) كل العملاء متضايقين من التأخير' }, { label: '3) فاتورة #104 تسليمها الأصلي الخميس' }], options: ['A', 'B', 'C', 'Unverified'], key: ['B', 'Unverified', 'A'] },
  'CQ-N32': { items: [{ label: '(A) عدد المشتريات زاد من 4 لـ8' }, { label: '(B) الإعلان الجديد هو السبب المؤكد لزيادة البيع' }, { label: '(C) ممكن يكون مصدر الزيارات مختلف' }, { label: '(D) نسبة الضغط على الشحن زادت' }], options: ['Fact', 'Possible Interpretation', 'Unsupported'], key: ['Fact', 'Unsupported', 'Possible Interpretation', 'Unsupported'] },
};
type Q = Record<string, any>;
export const CHALLENGES: Challenge[] = [
  ...(oldPack.quests as Q[]).map((q): Challenge => ({
    id: q.id, world: q.world, realm: WORLD_TO_REALM[q.world], title: q.title, sector: q.sector, difficulty: q.difficulty, scenario: q.scenario, task: q.question,
    criteria: q.criteria, boss: String(q.verb).startsWith('Boss'), schema: 'A', traps: q.trap ? [q.trap] : [], status: 'draft',
    ...(q.id === LIBRARY_NOTEBOOK_ID ? {
      task: 'اختار ملاحظتين من السجل، وتفسير محتمل، ومعلومة تساعدك تتحقق منه. لازم الأربع اختيارات يبقوا صح.',
      struct: libraryNotebookAssessment,
      kind: 'select' as const,
      mode: 'deterministic' as const,
      hint: 'خلّي الرقم اللي السجل كاتبه منفصل عن السبب اللي لسه محتاج دليل.',
      feedback: {
        weak: 'ارجع للسجل وراجع الفرق بين الرقم اللي اتسجّل والسبب اللي بنفترضه.',
        partial: 'راجع كل اختيار على ضوء البيانات.',
        strong: 'بالضبط. الإرجاع المبكر ومكان العلامة ملاحظتين. إن القارئ ما كملش أو إن وقته كان ضيق دي احتمالات محتاجة تحقق.',
      },
    } : {}),

  })),
  ...(newPack.quests as Q[]).map((q): Challenge => ({
    id: q.id, world: q.world, realm: WORLD_TO_REALM[q.world], title: q.title, sector: q.sector, difficulty: q.difficulty, scenario: q.scenario, task: q.task,
    criteria: (q.rubric as { criterion: string; points: number }[]).map(r => `${r.criterion} (${r.points})`), boss: q.mode === 'boss-transfer', schema: 'B',
    reference: q.reviewer_reference, traps: Object.values(q.feedback_on_errors ?? {}) as string[], struct: STRUCT[q.id], status: 'candidate',
  })),
];
export const byRealm = (r: RealmId) => CHALLENGES.filter(c => c.realm === r);
