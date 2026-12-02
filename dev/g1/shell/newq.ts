// Adapter: the 58 candidate challenges (02-new-58-challenges.json) become Challenge objects. Text is not edited.
// Placement comes from the explicit slot map (03-level-slot-map-100.json), never from sorting.
import type { Challenge } from './content';
import { REALMS } from './data';
import raw from './data/new58.json';
import slotMap from './data/slotmap.json';

interface Q { id: string; slotKey: string; worldId: string; level: number; title: string; primarySkill: string; difficulty: number; mechanic: string; scenario: string; task: string; assessmentMode: string; rubric: { criterion: string }[]; reviewerReference: string; hint: string; feedback: { weak: string; partial: string; strong: string }; structured?: { options: Record<string, string>; correct: string[] | Record<string, string>; items?: Record<string, string>; selection_count?: number }; stages?: { id: string; action: string; criterion: string }[] }
const realmOf = (w: string) => REALMS.find(r => r.worlds.includes(w))!.id;
function adapt(q: Q): Challenge {
  const c: Challenge = { id: q.id, world: q.worldId, realm: realmOf(q.worldId), title: q.title, sector: q.primarySkill, difficulty: q.difficulty, scenario: q.scenario, task: q.task, criteria: q.rubric.map(r => r.criterion), boss: q.mechanic === 'boss', schema: 'A', reference: q.reviewerReference, traps: [], status: 'candidate', src: 'new58', hint: q.hint, feedback: q.feedback, mode: q.assessmentMode === 'deterministic' ? 'deterministic' : 'review', kind: 'open' };
  const s = q.structured;
  if (s && q.assessmentMode === 'deterministic') {
    const o = s.options; const L = (k: string) => o[k];
    if (q.mechanic === 'multi-select') { c.kind = 'multi'; c.multi = { options: Object.values(o), key: (s.correct as string[]).map(L), count: s.selection_count ?? (s.correct as string[]).length }; }
    else if (q.mechanic === 'single-select') { c.kind = 'select'; c.struct = { items: [{ label: 'اختيارك' }], options: Object.values(o), key: [L((s.correct as string[])[0])] }; }
    else if (q.mechanic === 'order') { c.kind = 'select'; const k = s.correct as string[]; c.struct = { items: k.map((_, i) => ({ label: `الخطوة ${i + 1}` })), options: Object.values(o), key: k.map(L) }; }
    else if (q.mechanic === 'match') { c.kind = 'select'; const k = s.correct as Record<string, string>; const ks = Object.keys(k); c.struct = { items: ks.map(x => ({ label: s.items![x] })), options: Object.values(o), key: ks.map(x => L(k[x])) }; }
  }
  if (q.stages) c.stageData = q.stages;
  return c;
}
export const NEW58: Record<string, Challenge> = Object.fromEntries((raw as { questions: Q[] }).questions.map(q => [q.id, adapt(q)]));
export interface Slot { worldId: string; level: number; challengeId: string; boss: boolean; origin: string }
export const SLOTS: Slot[] = (slotMap as { slots: Slot[] }).slots;
