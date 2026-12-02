// 10 worlds x 10 levels. Slots are filled from the 42 pack items; the rest are clearly marked placeholders.
import { CHALLENGES, type Challenge } from './content';
import { REALMS, type RealmId } from './data';
import { NEW58, SLOTS } from './newq';

export interface Level { key: string; world: string; n: number; ch?: Challenge; boss: boolean; placeholder: boolean }
const WORLD_LEVELS: Record<string, Level[]> = {};

for (const r of REALMS) for (const ws of r.worlds) {
  const L: Level[] = [];
  for (let n = 1; n <= 10; n++) {
    const sl = SLOTS.find(s => s.worldId === ws && s.level === n);
    const ch = sl ? (NEW58[sl.challengeId] ?? CHALLENGES.find(c => c.id === sl.challengeId)) : undefined;
    L.push(ch && sl ? { key: ch.id, world: ws, n, ch, boss: sl.boss, placeholder: false } : { key: `${ws}-${n}`, world: ws, n, boss: n === 10, placeholder: true });
  }
  WORLD_LEVELS[ws] = L;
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
