// Walkable overworld: the hero walks in 4 directions (px_up/down/left/right strips, 8 frames of 330x360).
// World zone = realm gates + mentor. Realm zone = 2 lanes of level doors (10 each) + exit. Locks come from lockInfo.
import { REALMS, type RealmId } from './data';
import { levelsOf } from './levels';
import { lockInfo, nextOpen } from './levels';
import { getSave } from './save';
import { asset, WORLD_AR, WORLD_NAMES } from './assets';
import { icon, island, peak } from './art';
import { depthBackdrop, sandstoneRoute, realmTerrace } from './depth-map';
import { TRAIL, TRAIL_ROOMS, trailGround, trailDesk, trailGate } from './rpg-trail';

type Dir = 'up' | 'down' | 'left' | 'right';
interface Spot { id: string; x: number; y: number; r: number; label: string; kind: 'realm' | 'peak' | 'npc' | 'exit' | 'door' | 'trail-gate'; key?: string }
export interface WalkCtx { openLevel(key: string): void; render(): void; dev: boolean; openPeak(): void; peakLeft(): number }

const POS: Record<string, [number, number, number]> = {
  observation: [430, 515, .78], insight: [430, 270, .78], ideation: [730, 405, .86], strategy: [1030, 270, .78], execution: [1030, 515, .78], peak: [740, 120, .8],
};
const FW = 82.5, FH = 90; // frame display size (330x360 * .25)
const BOUNDS = TRAIL ? { x0: 240, x1: 1208, y0: 204, y1: 651 } : { x0: 215, x1: 1245, y0: 150, y1: 700 };
let trailIndex = 0;
if (TRAIL && getSave().done['OBS-01']) {
  try { trailIndex = sessionStorage.getItem('cq-rpg-scene') === 'coffee' ? 1 : 0; } catch { /* blocked storage: restart at scene one */ }
}
export const walk = { zone: 'world' as 'world' | RealmId, x: TRAIL ? TRAIL_ROOMS[trailIndex].spawnX : 640, y: TRAIL ? TRAIL_ROOMS[trailIndex].spawnY : 640, dir: 'down' as Dir };
let toast = ''; let toastT = 0;

function spots(): Spot[] {
  const sv = getSave();
  if (TRAIL) {
    const r=TRAIL_ROOMS[trailIndex];
    return [
      { id:r.challenge, key:r.challenge, x:r.x, y:r.y, r:111, kind:'door', label:r.quest },
      { id:'trail-gate',x:r.gateX,y:r.gateY,r:103,kind:'trail-gate',label:trailIndex===0 ? 'بوابة ساحة القهوة' : 'بوابة الرجوع للمكتبة' },
    ];
  }
  if (walk.zone === 'world') {
    const s: Spot[] = REALMS.map(r => ({ id: r.id, x: POS[r.id][0], y: POS[r.id][1] + 60, r: 95, label: `ادخل ${r.ar}`, kind: 'realm' as const }));
    s.push({ id: 'peak', x: POS.peak[0], y: POS.peak[1] + 70, r: 80, label: 'قمة الإبداع', kind: 'peak' });
    s.push({ id: 'npc', x: 300, y: 620, r: 80, label: 'كلّم المرشد', kind: 'npc' });
    return s;
  }
  const r = REALMS.find(x => x.id === walk.zone)!;
  const out: Spot[] = [{ id: 'exit', x: 250, y: 420, r: 70, label: 'اخرج للخريطة', kind: 'exit' }];
  r.worlds.forEach((w, wi) => levelsOf(w).forEach((L, i) => {
    out.push({ id: L.key, key: L.key, x: 345 + i * 97, y: wi === 0 ? 300 : 540, r: 46, label: `${L.boss ? 'بوس' : 'مستوى'} ${L.n} · ${WORLD_AR[w]}`, kind: 'door' });
  }));
  void sv; return out;
}
const state = (key: string, dev: boolean): 'done' | 'locked' | 'next' | 'open' => {
  const done = getSave().done; if (done[key]) return 'done'; if (!dev && lockInfo(key, done).locked) return 'locked';
  return nextOpen(done)?.key === key ? 'next' : 'open';
};

export function walkView(ctx: WalkCtx): string {
  const sv = getSave(); void sv;
  const S = spots();
  let bg = '', items = '', title = '';
  if (TRAIL) {
    const r=TRAIL_ROOMS[trailIndex], open=!!sv.done['OBS-01'];
    bg=trailGround(trailIndex);
    items=trailDesk(trailIndex)+trailGate(trailIndex,open)+`
      <div class="wlab trail-marker" style="left:${r.x}px;top:${r.y+11}px;--c:#f6d896"><b>${r.quest}</b><small>${sv.done[r.challenge]?'اتحل ✓':'قرب واقرأ الدليل'}</small></div>
      <div class="wlab trail-marker" style="left:${r.gateX}px;top:${r.gateY+16}px;--c:${open?'#98ecca':'#e6b18c'}" data-trail-gate="${trailIndex===1||open?'open':'locked'}"><b>${trailIndex===1?'الرجوع للمكتبة':'بوابة العالم التاني'}</b><small>${trailIndex===1||open?'مفتوحة':'مقفولة حتى تحل التحدي'}</small></div>`;
    title=`رحلة المبدع · ${trailIndex===0 ? 'العالم الأول' : 'العالم التاني'} · ${r.name}`;
  } else if (walk.zone === 'world') {
    const node = (k: keyof typeof POS) => `${POS[k][0]},${POS[k][1] + 60}`;
    const routes = [
      [node('observation'), '560,575', '560,465', node('ideation'), '900,465', '900,575', node('execution')],
      [node('insight'), '560,330', '560,465'],
      [node('strategy'), '900,330', '900,465'],
      [node('peak'), '740,465'],
    ];
    const isl = REALMS.map(r => { const [x, y, s] = POS[r.id]; return `<g class="isl" transform="translate(${x} ${y}) scale(${s})">${island(r.id)}</g>`; }).join('');
    const [px, py, ps] = POS.peak;
    bg = `<svg viewBox="0 0 1280 720" class="bg">${depthBackdrop()}${routes.map(r => sandstoneRoute(r.join(' '))).join('')}${isl}<g class="isl" transform="translate(${px} ${py}) scale(${ps})" opacity=".92">${peak()}</g></svg>`;
    items = REALMS.map(r => { const [x, y] = POS[r.id]; const rd = r.worlds.flatMap(w => levelsOf(w)); const d = rd.filter(l => getSave().done[l.key]).length;
      return `<div class="wlab" style="left:${x}px;top:${y + 78}px;--c:${r.color}"><b>${r.ar}</b><small dir="ltr">${d} / ${rd.length}</small></div>`; }).join('')
      + `<div class="wlab lk" style="left:${POS.peak[0]}px;top:${POS.peak[1] + 80}px;--c:#c4b5fd"><b>قمة الإبداع</b><small>${ctx.peakLeft() > 0 ? 'مقفولة · فاضل ' + ctx.peakLeft() : 'مفتوحة'}</small></div>`
      + `<img class="wnpc" src="${asset('npcs/npc1.webp') ?? ''}" style="left:300px;top:${620 - 110}px" alt=""><div class="wlab" style="left:300px;top:640px;--c:#fbbf24"><b>المرشد</b></div>`;
    title = 'امشي بالبطل لأي عالم واضغط زر الفعل';
  } else {
    const r = REALMS.find(x => x.id === walk.zone)!;
    bg = `<svg viewBox="0 0 1280 720" class="bg">${depthBackdrop()}<rect x="213" y="150" width="1035" height="535" rx="22" fill="${r.color}" opacity=".12"/>
      ${[300, 540].map(realmTerrace).join('')}</svg>`;
    items = r.worlds.map((w, wi) => `<div class="wlane" style="top:${(wi === 0 ? 300 : 540) - 92}px;--c:${r.color}">${WORLD_AR[w]} · ${WORLD_NAMES[w]}</div>`).join('');
    items += S.filter(s => s.kind === 'door').map(s => { const L = levelsOf(s.key!.split('-')[0] && r.worlds.find(w => levelsOf(w).some(l => l.key === s.key))!).find(l => l.key === s.key)!; const st = state(s.key!, ctx.dev);
      return `<div class="door ${st} ${L.boss ? 'bs' : ''}" style="left:${s.x}px;top:${s.y}px;--c:${r.color};z-index:${s.y}"><i>${st === 'locked' ? icon('lock', '#e5e7eb', 22) : st === 'done' ? icon('check', '#fff', 22) : L.boss ? '★' : L.n}</i>${L.boss && st !== 'locked' && st !== 'done' ? '' : ''}<small>${L.n}</small></div>`; }).join('');
    items += `<div class="door exit" style="left:250px;top:420px;z-index:420"><i>◂</i><small>خروج</small></div>`;
    title = `${r.ar}: امشي لباب المستوى واضغط زر الفعل`;
  }
  const directionLabels: Record<Dir,string> = { up: 'فوق', left: 'شمال', down: 'تحت', right: 'يمين' };
  const dpad = `<div class="dpad" aria-label="تحكم">${(['up', 'left', 'down', 'right'] as Dir[]).map(d => `<button data-wd="${d}" class="d-${d}" aria-label="${directionLabels[d]}"><i aria-hidden="true"></i></button>`).join('')}</div><button class="abtn" data-wact="1" aria-label="فعل">فعل<br><small>E / Space</small></button>`;
  const next = nextOpen(sv.done);
  const guide = TRAIL ? `<aside class="wguide trail-guide"><div class="wgcap">نموذج رحلة RPG · العالم ${trailIndex+1} من ٢</div><b>${TRAIL_ROOMS[trailIndex].name}</b><p>${trailIndex===0 ? (sv.done['OBS-01']?'البوابة اتفتحت. امشي لها واضغط «فعل» عشان تسافر.':'اتبع الطريق الحجري لدفتر المكتبة. حل التحدي بإجابتك عشان تفتح البوابة.') : 'وصلت ساحة جديدة. تقدر تستكشفها أو ترجع من البوابة.'}</p></aside>` : `<aside class="wguide"><div class="wgcap">وجهتك الجاية</div><b>${next?.ch?.title ?? 'قمة الإبداع'}</b><span>${next ? WORLD_AR[next.world] : 'خلصت كل المستويات'}</span><p>${walk.zone === 'world' ? 'حرّك البطل لحد بوابة العالم. لما اسم البوابة يظهر، اضغط «فعل».' : 'قرب من الباب المضيء واضغط «فعل»، أو افتح قائمة المستويات.'}</p></aside>`;
  const trailLink = TRAIL ? '<a class="trail-entry" href="?">الخريطة الكاملة</a>' : walk.zone==='world' ? '<a class="trail-entry" href="?rpg=1">جرّب رحلة RPG</a>' : '';
  return `<div class="view walkv"><div class="wscene" data-map-depth="2.5d" ${TRAIL ? `data-trail-scene="${TRAIL_ROOMS[trailIndex].id}"` : ''}>${bg}${items}<div class="wfeet" id="wfeet" aria-hidden="true"></div><div class="whero" id="whero"></div><div class="wprompt" id="wprompt"></div><div class="wtoast" id="wtoast"></div></div><div class="wtitle">${title}</div>${trailLink}${walk.zone !== 'world' ? '<button class="wlist" data-go="levels">قائمة المستويات</button>' : ''}${guide}${dpad}</div>`;
}

export function startWalk(ctx: WalkCtx): void {
  const el = document.getElementById('whero'); const feet = document.getElementById('wfeet'); const pr = document.getElementById('wprompt'); const tt = document.getElementById('wtoast');
  if (!el || !feet || !pr || !tt) return;
  const S = spots();
  const blocksFloor = (x:number,y:number) => {
    if (!TRAIL) return false;
    const r=TRAIL_ROOMS[trailIndex];
    const atDesk = Math.abs(x-r.x)<58 && y>r.y-88 && y<r.y-19;
    const atGate = Math.abs(x-r.gateX)<59 && y>r.gateY-119 && y<r.gateY-18;
    return atDesk || atGate;
  };
  const held = new Set<Dir>(); let last = performance.now(), fr = 0, ft = 0;
  const sheet = (d: Dir) => asset(`hero/px_${d}.webp`) ?? '';
  const near = (): Spot | undefined => S.filter(s => Math.hypot(walk.x - s.x, walk.y - s.y) < s.r + 10).sort((a, b) => Math.hypot(walk.x - a.x, walk.y - a.y) - Math.hypot(walk.x - b.x, walk.y - b.y))[0];
  const say = (m: string) => { toast = m; toastT = 3.2; };
  const act = () => {
    const s = near(); if (!s) return;
    if (s.kind === 'trail-gate') {
      if (trailIndex===0 && !getSave().done['OBS-01']) { say('البوابة مقفولة. اقرأ دفتر المكتبة وحل التحدي الأول.'); return; }
      trailIndex=trailIndex===0?1:0;
      const r=TRAIL_ROOMS[trailIndex];
      walk.x=r.spawnX; walk.y=r.spawnY; walk.dir='right';
      try { sessionStorage.setItem('cq-rpg-scene',r.id); } catch { /* optional session continuity only */ }
      say(`وصلت: ${r.name}`);
      ctx.render(); return;
    }
    if (s.kind === 'realm') { walk.zone = s.id as RealmId; walk.x = 330; walk.y = 420; walk.dir = 'right'; ctx.render(); }
    else if (s.kind === 'exit') { const p = POS[walk.zone]; walk.zone = 'world'; walk.x = p[0]; walk.y = p[1] + 130; walk.dir = 'down'; ctx.render(); }
    else if (s.kind === 'peak') { const left = ctx.peakLeft(); if (left > 0 && !ctx.dev) say(`قمة الإبداع مقفولة. فاضل ${left} مستوى (بما فيهم كل البوسات) عشان تتفتح.`); else ctx.openPeak(); }
    else if (s.kind === 'npc') { const n = nextOpen(getSave().done); say(n ? `الخطوة الجاية: مستوى ${n.n} في ${WORLD_AR[n.world]}. المستويات بتتفتح بالترتيب.` : 'خلصت كل المستويات. مبروك.'); }
    else if (s.key) { const done = getSave().done; if (!ctx.dev && lockInfo(s.key, done).locked) { const li = lockInfo(s.key, done); say(`مقفول. خلّص مستوى ${li.need!.n} في ${WORLD_AR[li.need!.world]} الأول.`); } else ctx.openLevel(s.key); }
  };
  const key = (e: KeyboardEvent, down: boolean) => {
    if (document.documentElement.dataset.view !== 'map') return;
    const m: Record<string, Dir> = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
    if (m[e.key]) { e.preventDefault(); down ? held.add(m[e.key]) : held.delete(m[e.key]); }
    else if (down && !e.repeat && (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); act(); }
  };
  const kd = (e: KeyboardEvent) => key(e, true), ku = (e: KeyboardEvent) => key(e, false);
  const release = () => held.clear();
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  document.querySelectorAll<HTMLElement>('[data-wd]').forEach(b => { const d = b.dataset.wd as Dir;
    b.addEventListener('pointerdown', e => { e.preventDefault(); held.add(d); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => held.delete(d))); });
  document.querySelector('[data-wact]')?.addEventListener('click', act);
  (window as unknown as { __walk: unknown }).__walk = { held, act, state: walk, near: () => near()?.id, set: (x: number, y: number) => { walk.x = x; walk.y = y; }, say };
  const loop = (t: number) => {
    if (!el.isConnected || document.documentElement.dataset.view !== 'map') { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', release); document.removeEventListener('visibilitychange', release); return; }
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    let dx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), dy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    const mv = dx || dy;
    if (mv) { const n = Math.hypot(dx, dy);
      const nx=Math.min(BOUNDS.x1,Math.max(BOUNDS.x0,walk.x+dx/n*270*dt));
      const ny=Math.min(BOUNDS.y1,Math.max(BOUNDS.y0,walk.y+dy/n*270*dt));
      if (!blocksFloor(nx,walk.y)) walk.x=nx;
      if (!blocksFloor(walk.x,ny)) walk.y=ny;
      walk.dir = dx ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); ft += dt; if (ft > .1) { ft = 0; fr = (fr + 1) % 8; } } else { fr = 0; ft = 0; }
    const scale = (TRAIL ? 1.22 : 1) * (.89 + .19 * Math.max(0, Math.min(1, (walk.y - 150) / 550)));
    feet.style.transform = `translate(${walk.x - 29}px,${walk.y - 12}px) scale(${scale})`;
    el.style.cssText = `left:${walk.x - FW / 2}px;top:${walk.y - FH}px;width:${FW}px;height:${FH}px;background:url(${sheet(walk.dir)}) ${-fr * FW}px 0/${FW * 8}px ${FH}px no-repeat;z-index:${Math.round(walk.y)};transform:scale(${scale})`;
    const s = near(); pr.textContent = s ? `[E] ${s.label}` : ''; pr.style.display = s ? 'block' : 'none'; pr.style.left = `${walk.x}px`; pr.style.top = `${walk.y - FH * scale - 34}px`;
    if (toastT > 0) { toastT -= dt; tt.textContent = toast; tt.style.display = 'block'; } else tt.style.display = 'none';
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
