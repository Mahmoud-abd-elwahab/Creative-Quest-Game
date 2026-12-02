// Presentation data for the shell. Level content stays in src/content/levels JSON (IDs, not Arabic titles).
export type RealmId = 'observation' | 'insight' | 'ideation' | 'strategy' | 'execution';
export interface Realm {
  id: RealmId; ar: string; en: string; from: number; to: number; color: string; glow: string;
  worlds: string[]; state: 'done' | 'current' | 'open' | 'locked'; icon: string;
}
// 10 worlds / 100 levels grouped as 5 realms x 2 worlds x 10 levels.
export const REALMS: Realm[] = [
  { id: 'observation', ar: 'عالم الملاحظة', en: 'Observation Realm', from: 1, to: 20, color: '#4ade80', glow: '#86efac', worlds: ['w01', 'w02'], state: 'done', icon: 'eye' },
  { id: 'insight', ar: 'عالم الجمهور والتوتر', en: 'Audience & Tension Realm', from: 21, to: 40, color: '#c084fc', glow: '#e9d5ff', worlds: ['w03', 'w04'], state: 'open', icon: 'brain' },
  { id: 'strategy', ar: 'عالم الإنسايت والاستراتيجية', en: 'Insight & Strategy Realm', from: 41, to: 60, color: '#f87171', glow: '#fecaca', worlds: ['w05', 'w06'], state: 'current', icon: 'target' },
  { id: 'ideation', ar: 'عالم الفكرة', en: 'Ideation Realm', from: 61, to: 80, color: '#fbbf24', glow: '#fde68a', worlds: ['w07', 'w08'], state: 'open', icon: 'bulb' },
  { id: 'execution', ar: 'عالم التنفيذ', en: 'Execution Realm', from: 81, to: 100, color: '#38bdf8', glow: '#bae6fd', worlds: ['w09', 'w10'], state: 'open', icon: 'clap' },
];
export const PLAYER = { name: 'Mahmoud', level: 27, xp: 12850, xpMax: 14000, energy: 120, energyMax: 120, coins: 8450, gems: 320 };
export const STATS = [
  { ar: 'الملاحظة', en: 'Observation', v: 68, color: '#4ade80', icon: 'eye' },
  { ar: 'التفكير الإبداعي', en: 'Ideation', v: 72, color: '#fbbf24', icon: 'bulb' },
  { ar: 'بناء الأفكار', en: 'Concepting', v: 64, color: '#a78bfa', icon: 'cube' },
  { ar: 'الاستراتيجية', en: 'Strategy', v: 58, color: '#f87171', icon: 'target' },
  { ar: 'التنفيذ البصري', en: 'Execution', v: 70, color: '#38bdf8', icon: 'image' },
];
export const ELEMENTS = [
  { ar: 'الملاحظة', en: 'Observation', lv: 1, color: '#4ade80', icon: 'eye' },
  { ar: 'الجمهور والتوتر', en: 'Audience & Tension', lv: 1, color: '#c084fc', icon: 'brain' },
  { ar: 'الإنسايت والاستراتيجية', en: 'Insight & Strategy', lv: 1, color: '#f87171', icon: 'target' },
  { ar: 'الفكرة', en: 'Ideation', lv: 1, color: '#fbbf24', icon: 'bulb' },
  { ar: 'التنفيذ', en: 'Execution', lv: 1, color: '#38bdf8', icon: 'image' },
  { ar: 'بطاقات الأفكار', en: 'Idea Cards', lv: 1, color: '#a78bfa', icon: 'cube' },
];
// Skill tree nodes in a 0..100 grid. unlocked flag only for UI; real unlocks come from the save adapter later.
export const SKILLS = [
  { id: 'core', x: 50, y: 14, icon: 'eye', on: true, ar: 'الملاحظة الأساسية' },
  { id: 'n1', x: 30, y: 38, icon: 'bulb', on: true, ar: 'ربط الأدلة' },
  { id: 'n2', x: 50, y: 38, icon: 'brain', on: true, ar: 'استخراج الإنسايت' },
  { id: 'n3', x: 70, y: 38, icon: 'people', on: true, ar: 'فهم الجمهور' },
  { id: 'n4', x: 18, y: 66, icon: 'lock', on: false, ar: 'تفكيك الكليشيه' },
  { id: 'n5', x: 40, y: 66, icon: 'lock', on: false, ar: 'مزج العناصر' },
  { id: 'n6', x: 62, y: 66, icon: 'lock', on: false, ar: 'صياغة الاستراتيجية' },
  { id: 'n7', x: 82, y: 66, icon: 'lock', on: false, ar: 'توجيه الصورة' },
  { id: 'n8', x: 50, y: 90, icon: 'target', on: false, ar: 'قمة الإبداع' },
];
export const EDGES: [string, string][] = [['core', 'n1'], ['core', 'n2'], ['core', 'n3'], ['n1', 'n4'], ['n1', 'n5'], ['n2', 'n5'], ['n2', 'n6'], ['n3', 'n6'], ['n3', 'n7'], ['n5', 'n8'], ['n6', 'n8']];
