// Boss flow helpers: split a pack boss brief into stages and map art. Text is from the content pack, not edited.
export function splitStages(task: string): { stages: string[]; split: 'numbered' | 'connectors' | 'single' } {
  const numbered = task.split(/\(\d\)\s*/).map(s => s.trim()).filter(Boolean);
  const hasIntro = !/^\(\d\)/.test(task.trim());
  if (task.match(/\(\d\)/g) && task.match(/\(\d\)/g)!.length >= 2) {
    const parts = hasIntro ? numbered.slice(1) : numbered;
    return { stages: parts.map(p => p.replace(/[،,;]\s*(و)?\s*$/, '').trim()), split: 'numbered' };
  }
  const conn = task.replace(/^Boss\s*:?\s*/i, '').split(/[،,]\s*(?=(?:ثم|وبعدها|وقدم|قدّم|اختار|واذكر|اذكر|واكتب|برر)\s)/).map(s => s.trim()).filter(Boolean);
  return conn.length >= 2 ? { stages: conn, split: 'connectors' } : { stages: [task.replace(/^Boss\s*:?\s*/i, '')], split: 'single' };
}
// Art assignment is a design choice (the art pack names are not tied to pack items). User can remap.
export const BOSS_ART: Record<string, { img: string; name: string; en: string; bg?: string; pixel?: boolean }> = {
  'OBS-05': { img: 'bosses/assumption_king.webp', name: 'ملك الافتراضات', en: 'Assumption King', bg: 'levels/b01.webp' },
  'AUD-05': { img: 'bosses/projection_mage.webp', name: 'ساحر الإسقاط', en: 'Projection Mage' },
  'STR-05': { img: 'bosses/crystal_guardian.webp', name: 'حارس الكريستال', en: 'Crystal Guardian' },
  'IDE-05': { img: 'bosses/ember_golem.webp', name: 'جولم الجمر', en: 'Ember Golem' },
  'VIS-05': { img: 'enemies/monitor.webp', name: 'شاشة المراجعة', en: 'Review Monitor', pixel: true },
  'CQ-NEW-W01-10': { img: 'bosses/crystal_guardian.webp', name: 'حارس السجلات', en: 'Record Keeper (art reused)' },
  'CQ-NEW-W03-10': { img: 'bosses/projection_mage.webp', name: 'ساحر الأدوار', en: 'Role Mage (art reused)' },
  'CQ-NEW-W05-10': { img: 'bosses/assumption_king.webp', name: 'ملك الفرضيات', en: 'Hypothesis King (art reused)', bg: 'levels/b01.webp' },
  'CQ-NEW-W07-10': { img: 'bosses/ember_golem.webp', name: 'جولم المسارات', en: 'Path Golem (art reused)' },
  'CMP-05': { img: 'bosses/assumption_king_wide.webp', name: 'الملك الأخير', en: 'Final Assumption King' },
  'CQ-N42': { img: 'enemies/mage.webp', name: 'ساحر المراجعة', en: 'Review Mage', pixel: true },
};
