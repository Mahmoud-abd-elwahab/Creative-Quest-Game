// Campaign uses stable world/level IDs from the existing game, never copies challenge content.
import { WORLD_AR } from './assets';
import { levelsOf, ORDER, type Level } from './levels';

export type Point = [number, number];
export type Landmark = 'library' | 'coffee' | 'market' | 'ravine' | 'crystals' | 'citadel' | 'forge' | 'islands' | 'gallery' | 'summit';
export type Palette = [sky: string, haze: string, ridge: string, floor: string, shadow: string, road: string, light: string];
type Theme = [id: string, title: string, landmark: Landmark, palette: Palette];
const themes: Theme[] = [
  ['library','أطلال المكتبة','library',['#193947','#99ae9a','#446965','#42665b','#253f3c','#c7ae79','#fae2a4']],
  ['coffee','ساحة القهوة','coffee',['#1c224c','#927889','#514968','#514750','#2a2b44','#b88d79','#ffe0aa']],
  ['market','سوق الأصوات','market',['#4a2844','#d59d89','#734968','#704e66','#3c304e','#ca997b','#ffe1b2']],
  ['ravine','وادي التوتر','ravine',['#4b2c3c','#d38263','#843f49','#71423f','#3d2b3d','#cc8b61','#ffd194']],
  ['crystal','كهف الإنسايت','crystals',['#151e52','#7c7cc8','#414b89','#444d86','#27315e','#a2a7d3','#dbd8ff']],
  ['citadel','حصن الاستراتيجية','citadel',['#17364d','#86a5bb','#455d77','#435974','#2a394c','#9aabbd','#d5f5ff']],
  ['forge','ورشة المسارات','forge',['#392541','#f4a062','#795258','#684854','#382b49','#b38673','#ffe2ad']],
  ['islands','جزر الكونسبت','islands',['#163d57','#8bcbbf','#467b89','#437c80','#244d5c','#a0c9a8','#deffe2']],
  ['gallery','رواق الألوان','gallery',['#322c56','#c28fbb','#6e547f','#6d4c79','#3d3158','#bd9bbd','#ffe3ee']],
  ['summit','ساحة الحملة','summit',['#20344e','#8fbed1','#4a6d91','#47728e','#263e62','#9eb6cd','#f4fbff']],
];

const levelsByWorld = [...new Set(ORDER.map(l => l.world))];
export const TRAIL_ROOMS = themes.map(([id, name, landmark, palette], i) => {
  const world = levelsByWorld[i];
  const left = 408, right = 1100;
  const flip = i % 2 === 1;
  const point = (x: number, y: number): Point => [flip ? left + right - x : x, y];
  // Each lane continues from the preceding one. The player approaches checkpoints from below or either side.
  const positions: Point[] = [
    point(408,548), point(624,548), point(846,548), point(1100,548),
    point(1100,412), point(866,412), point(636,412), point(408,412),
    point(478,278), point(739,278),
  ];
  return {
    id, world, name, subject: WORLD_AR[world], landmark, palette,
    spawn: flip ? point(440,636) : point(351,636), gate: point(1030,279),
    stages: levelsOf(world).map((level, j): { level: Level; p: Point } => ({ level, p: positions[j] })),
  };
});
export type TrailRoom = (typeof TRAIL_ROOMS)[number];
export const trailRemaining = (room: TrailRoom, done: Record<string, number>) =>
  room.stages.filter(({level}) => !done[level.key]).length;

export function furthestTrailRoom(done: Record<string, number>) {
  const first = TRAIL_ROOMS.findIndex(room => trailRemaining(room, done) > 0);
  return first < 0 ? TRAIL_ROOMS.length - 1 : first;
}
