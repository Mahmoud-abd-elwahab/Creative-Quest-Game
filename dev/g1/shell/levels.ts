// 10 worlds x 10 levels. Slots are filled from the 42 pack items; the rest are clearly marked placeholders.
import { CHALLENGES, type Challenge } from './content';
import { REALMS, type RealmId } from './data';
import { DRAFT_SLOTS } from './drafts';

export interface Level { key: string; world: string; n: number; ch?: Challenge; boss: boolean; placeholder: boolean }
const nonBoss = (r: RealmId) => CHALLENGES.filter(c => c.realm === r && !c.boss).sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id));
const bossesOf = (r: RealmId) => CHALLENGES.filter(c => c.realm === r && c.boss).sort((a, b) => a.id.localeCompare(b.id));
const WORLD_LEVELS: Record<string, Level[]> = {};

for (const r of REALMS) {
  const items = nonBoss(r.id), bosses = bossesOf(r.id);
  let [a, b]: Challenge[][] = [[], []];
  if (r.id === 'execution') { a = items.filter(c => c.world === 'visual'); b = items.filter(c => c.world === 'campaign'); }
  else { a = items.slice(0, Math.ceil(items.length / 2)); b = items.slice(Math.ceil(items.length / 2)); }
  const bossA = r.id === 'execution' ? bosses.find(c => c.world === 'visual') : undefined;
  const bossB = r.id === 'execution' ? bosses.filter(c => c.world === 'campaign') : bosses;
  [[r.worlds[0], a, bossA ? [bossA] : []], [r.worlds[1], b, bossB]].forEach(([w, list, bs]) => {
    const ws = w as string; const L: Level[] = [];
    for (let n = 1; n <= 10; n++) L.push({ key: `${ws}-${n}`, world: ws, n, boss: n === 10, placeholder: true });
    (list as Challenge[]).forEach((c, i) => { L[i] = { key: c.id, world: ws, n: i + 1, ch: c, boss: false, placeholder: false }; });
    (DRAFT_SLOTS[ws] ?? []).forEach(d => { const idx = Number(d.id.slice(-2)) - 1; if (L[idx]?.placeholder) L[idx] = { key: d.id, world: ws, n: idx + 1, ch: d, boss: false, placeholder: false }; });
    const bl = bs as Challenge[];
    if (bl.length) { const last = bl[bl.length - 1]; L[9] = { key: last.id, world: ws, n: 10, ch: last, boss: true, placeholder: false }; if (bl.length > 1) L[8] = { key: bl[0].id, world: ws, n: 9, ch: bl[0], boss: true, placeholder: false }; }
    WORLD_LEVELS[ws] = L;
  });
}
export const levelsOf = (world: string): Level[] => WORLD_LEVELS[world];
export const allLevels = (): Level[] => Object.values(WORLD_LEVELS).flat();
export const stats = () => { const all = allLevels(); return { total: all.length, real: all.filter(l => !l.placeholder).length, placeholders: all.filter(l => l.placeholder).length }; };

// Progression: levels are played in order (w01 slot 1 ... w10 slot 10). A level is unlocked only when every earlier level is done.
export const ORDER: Level[] = Object.keys(WORLD_LEVELS).sort().flatMap(w => WORLD_LEVELS[w]);
export function lockInfo(key: string, done: Record<string, number>): { locked: boolean; need?: Level } {
  const i = ORDER.findIndex(l => l.key === key); if (i < 0) return { locked: false };
  for (let j = 0; j < i; j++) if (!done[ORDER[j].key]) return { locked: true, need: ORDER[j] };
  return { locked: false };
}
export const nextOpen = (done: Record<string, number>): Level | undefined => ORDER.find(l => !done[l.key]);
