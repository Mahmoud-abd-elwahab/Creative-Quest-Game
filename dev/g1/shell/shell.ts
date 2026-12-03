import type { RealmId } from './data';
import { REALMS, STATS, ELEMENTS, SKILLS, EDGES, type Realm } from './data';
import { CHALLENGES, byRealm } from './content';
import { ANSWER_REVIEWS, hasPracticeText, noticesForRates } from './answer-review';
import { LIBRARY_NOTEBOOK_ID, LIBRARY_NOTEBOOK_FIELDS, gradeLibraryNotebook } from './library-notebook';
import { getSave, persist, award, levelOf, XP_PER_LEVEL, MAX_HEARTS, resetAll, reconcileLibraryNotebook, recordPractice } from './save';
import { ORDER, lockInfo, nextOpen, levelsOf, stats as lvStats, type Level } from './levels';
import { splitStages, BOSS_ART } from './boss';
import { GALLERY } from './gallery';
import { asset, WORLD_NAMES, WORLD_AR } from './assets';
import { NEW58 } from './newq';
import { walkView, startWalk, type WalkCtx } from './walk';
import { icon, hero, scenery, island, peak, king, cliche } from './art';

type View = 'map' | 'realms' | 'profile' | 'skills' | 'elements' | 'idea' | 'boss' | 'run' | 'levels' | 'challenge' | 'gallery' | 'bossfight' | 'settings' | 'journal' | 'peak';
const root = document.getElementById('game')!;
const stage = document.getElementById('stage')!;
let curRealm: RealmId = 'observation';
let curId = '';
let submitted = false;
let picks: string[] = [];
let view: View = (new URLSearchParams(location.search).get('view') as View) || 'map';

let isPt = false;
function fit(): void {
  // Portrait phones: a real 720x1280 portrait stage (reflowed CSS under .pt). Landscape keeps the 1280x720 stage.
  const portrait = innerHeight > innerWidth;
  root.classList.toggle('pt', portrait);
  root.style.width = portrait ? '720px' : '1280px'; root.style.height = portrait ? '1280px' : '720px';
  const sc = portrait ? Math.min(innerWidth / 720, innerHeight / 1280) : Math.min(innerWidth / 1280, innerHeight / 720);
  root.style.transform = `translate(-50%,-50%) scale(${sc})`;
  if (portrait !== isPt) { isPt = portrait; if (typeof render === 'function' && root.firstChild) render(); }
}
addEventListener('resize', fit);

const POS: Record<string, [number, number, number]> = {
  observation: [430, 515, .78], insight: [430, 270, .78], ideation: [730, 405, .86], strategy: [1030, 270, .78], execution: [1030, 515, .78], peak: [740, 120, .8],
};
const MENU: [View, string, string, string][] = [
  ['map', 'الخريطة', 'map', ''], ['skills', 'المهارات', 'skills', ''], ['elements', 'المخزون', 'bag', ''],
  ['journal' as View, 'سجل الأخطاء', 'list', ''], ['gallery', 'المكتبة والأصول', 'book', ''],
];

const img = (p: string, w: number) => `<img class="spr" src="${asset(p) ?? ''}" width="${w}" alt="">`;
function hud(): string {
  const sv = getSave(); const lv = levelOf(sv.xp); const into = sv.xp % XP_PER_LEVEL; const bossWins = Object.values(sv.bosses).filter(b => b.won).length;
  return `<header class="hud">
    <div class="logo"><div class="logoEn">CREATIVE<br><span>QUEST</span></div><div class="logoAr">رحلة المبدع</div></div>
    <button class="avatar" data-go="profile" aria-label="الشخصية"><div class="face"><img class="bust" src="${asset('hero/px_bust.webp') ?? ''}" alt=""></div></button>
    <div class="xpbox"><div class="lv">Lv. ${lv}</div><div class="xpbar"><i style="width:${into / XP_PER_LEVEL * 100}%"></i></div><small>XP ${sv.xp} · ${into} / ${XP_PER_LEVEL}</small></div>
    <div class="res"><span class="pill hearts">${Array.from({ length: MAX_HEARTS }, (_, i) => `<i class="${i < sv.hearts ? 'f' : ''}">♥</i>`).join('')}</span>
    <span class="pill">${img('rewards/coin.webp', 22)}<b>${sv.coins}</b></span>
    <span class="pill">${img('rewards/gem.webp', 18)}<b>${bossWins}</b></span>
    <button class="gear" data-go="settings" aria-label="الإعدادات">${icon('gear', '#e5e7eb', 22)}</button></div>
  </header>`;
}
function side(): string {
  return `<nav class="side">${MENU.map(([v, label, ic, badge]) => `<button class="${v === view ? 'on' : ''}" ${['map','skills','elements','gallery','journal'].includes(v) ? `data-go="${v}"` : 'data-soon="1" title="قريبًا"'}>${icon(ic, v === view ? '#7dd3fc' : '#cbd5e1', 24)}<span>${label}</span>${badge ? `<i class="badge">${badge}</i>` : ''}</button>`).join('')}
</nav>`;
}
function realmState(r: Realm): Realm['state'] {
  const sv = getSave(); const real = r.worlds.flatMap(w => levelsOf(w)).filter(l => !l.placeholder);
  const dn = real.filter(l => sv.done[l.key]).length;
  if (real.length && dn === real.length) return 'done';
  const first = REALMS.find(x => { const rl = x.worlds.flatMap(w => levelsOf(w)).filter(l => !l.placeholder); return rl.some(l => !sv.done[l.key]); });
  return first && first.id === r.id ? 'current' : 'open';
}
function realmLabel(r0: Realm): string {
  const r = { ...r0, state: realmState(r0) };
  const [x, y] = POS[r.id];
  const mark = r.state === 'done' ? `<i class="mk ok">${icon('check', '#fff', 18)}</i>` : '';
  return `<button class="rl ${r.state}" data-realmgo="${r.id}" style="left:${x}px;top:${y + 78}px;--c:${r.color}">${mark}
    <b>${r.ar}</b><small>${r.en}</small><small class="rng" dir="ltr">(${r.from} - ${r.to})</small></button>
    <div class="badgeIc" data-realmgo="${r.id}" style="left:${x - 14}px;top:${y - 96}px;--c:${r.color}">${icon(r.icon, r.color, 30)}</div>`;
}
function mapView(): string {
  const order = ['observation', 'insight', 'strategy', 'ideation', 'execution', 'peak'];
  const pts = order.map(k => `${POS[k][0]},${POS[k][1] + 20}`).join(' ');
  const isl = REALMS.map(r => { const [x, y, s] = POS[r.id]; return `<g class="isl" transform="translate(${x} ${y}) scale(${s})">${island(r.id)}</g>`; }).join('');
  const [px, py, ps] = POS.peak;
  return `<div class="view map"><svg viewBox="0 0 1280 720" class="bg">${scenery()}
    <polyline points="${pts}" fill="none" stroke="#f5e6b8" stroke-width="7" stroke-dasharray="2 14" stroke-linecap="round" opacity=".9"/>
    ${isl}<g class="isl" transform="translate(${px} ${py}) scale(${ps})" opacity=".92">${peak()}</g></svg>
    ${REALMS.map(realmLabel).join('')}
    <button class="rl locked" style="left:${px}px;top:${py + 80}px;--c:#c4b5fd">${icon('lock', '#e9d5ff', 18)}<b>قمة الإبداع</b><small>Creative Peak</small></button>
    <div class="heroOnMap" style="left:${POS.ideation[0] - 215}px;top:${POS.ideation[1] - 60}px">${hero(.9)}</div>
    <div class="demoNav"><button data-go="idea">صناعة الفكرة</button><button data-boss="OBS-05">بوس: ملك الافتراضات</button><button data-go="run">مرحلة الملاحظة</button></div><button class="cta" data-go="realms">اختر عالمك القادم ◂</button></div>`;
}
function realmsView(): string {
  return `<div class="view panelbg"><h2>اختر عالمك القادم</h2><div class="cards">${REALMS.map(r0 => { const r = { ...r0, state: realmState(r0) }; return `
    <article class="rc ${r.state}" style="--c:${r.color};--g:${r.glow}">
      <div class="arch">${r.worlds.map(w => asset(`worlds/${w}.webp`) ? `<div class="wstrip"><img src="${asset(`worlds/${w}.webp`)}" alt=""><span>${WORLD_AR[w]} · ${WORLD_NAMES[w]}</span></div>` : '').join('') || `<svg viewBox="-130 -110 260 260"><g transform="scale(.9)">${island(r.id)}</g></svg>`}</div>
      <div class="ico">${icon(r.icon, r.color, 40)}</div><h3>${r.ar}</h3><small>${r.en}</small>
      <span class="rng" dir="ltr">${r.from} - ${r.to}</span><p>${r.worlds.length} عوالم · ${(r.to - r.from + 1)} مستوى</p>
      ${r.state === 'done' ? `<i class="mk ok">${icon('check', '#fff', 18)}</i><button class="go" data-realmgo="${r.id}">راجع</button>` : `<button class="go" data-realmgo="${r.id}">${r.state === 'current' ? 'كمّل' : 'ادخل'}</button>`}
    </article>`; }).join('')}</div></div>`;
}
function realmPct(id: RealmId): number { const sv = getSave(); const L = REALMS.find(r => r.id === id)!.worlds.flatMap(w => levelsOf(w)); return Math.round(L.filter(l => sv.done[l.key]).length / L.length * 100); }
function profileView(): string {
  const sv = getSave(); const lv = levelOf(sv.xp); const map: Record<string, RealmId> = { Observation: 'observation', Ideation: 'ideation', Concepting: 'insight', Strategy: 'strategy', Execution: 'execution' };
  return `<div class="view panelbg profile"><div class="ph"><img class="hero" style="image-rendering:auto;height:380px;width:auto" src="${asset('hero/caricature.webp') ?? ''}" alt=""></div><div class="pi"><h2>الشخصية</h2><h3>Mahmoud <em>Lv. ${lv}</em></h3>
    <div class="xpbar big"><i style="width:${(sv.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100}%"></i></div>
    ${STATS.map(st => { const v = realmPct(map[st.en]); return `<div class="stat">${icon(st.icon, st.color, 26)}<span>${st.ar}</span><div class="bar"><i style="width:${v}%;background:${st.color}"></i></div><b>${v}%</b></div>`; }).join('')}
    <p class="note2">النسبة = مراحل خلصتها في العالم ده من 20، مصححة أو تدريبية. الـXP الجديد من التحديات المصححة فقط.</p><button class="exec2" data-reset="1">مسح التقدم</button></div></div>`;
}
const realmDone = (id: RealmId): number => { const sv = getSave(); return REALMS.find(r => r.id === id)!.worlds.flatMap(w => levelsOf(w)).filter(l => sv.done[l.key]).length; };
const bossesWon = () => Object.values(getSave().bosses).filter(b => b.won).length;
// Skill unlocks = participation thresholds (levels finished in a realm). They show practice, not mastery.
interface SkillRule { id: string; need: string; have: () => number; goal: number }
const RULES: Record<string, SkillRule> = {
  core: { id: 'core', need: 'متاح من البداية', have: () => 1, goal: 1 },
  n1: { id: 'n1', need: 'خلّص 3 مستويات في عالم الملاحظة', have: () => realmDone('observation'), goal: 3 },
  n2: { id: 'n2', need: 'خلّص 3 مستويات في عالم الإنسايت والاستراتيجية', have: () => realmDone('strategy'), goal: 3 },
  n3: { id: 'n3', need: 'خلّص 3 مستويات في عالم الجمهور والتوتر', have: () => realmDone('insight'), goal: 3 },
  n4: { id: 'n4', need: 'خلّص 3 مستويات في عالم الفكرة', have: () => realmDone('ideation'), goal: 3 },
  n5: { id: 'n5', need: 'احفظ بطاقة فكرة واحدة في صناعة الفكرة', have: () => getSave().ideas.length, goal: 1 },
  n6: { id: 'n6', need: 'خلّص 6 مستويات في عالم الإنسايت والاستراتيجية', have: () => realmDone('strategy'), goal: 6 },
  n7: { id: 'n7', need: 'خلّص 3 مستويات في عالم التنفيذ', have: () => realmDone('execution'), goal: 3 },
  n8: { id: 'n8', need: 'سجّل تدريب 3 حراس', have: bossesWon, goal: 3 },
};
const skillOn = (id: string) => { const r = RULES[id]; return !!r && r.have() >= r.goal; };
function skillsView(): string {
  const byId = Object.fromEntries(SKILLS.map(s => [s.id, { ...s, on: skillOn(s.id) }]));
  const lines = EDGES.map(([a, b]) => { const A = byId[a], B = byId[b]; const on = A.on && B.on; return `<line x1="${A.x}%" y1="${A.y}%" x2="${B.x}%" y2="${B.y}%" stroke="${on ? '#fbbf24' : '#475569'}" stroke-width="4" ${on ? 'filter="url(#gl)"' : ''}/>`; }).join('');
  const nodes = Object.values(byId).map(s => { const r = RULES[s.id]; const h = Math.min(r.have(), r.goal); return `<div class="node ${s.on ? 'on' : 'off'}" style="left:${s.x}%;top:${s.y}%" title="${r.need}">${icon(s.on ? s.icon : 'lock', s.on ? '#fde68a' : '#94a3b8', 30)}<small>${s.ar}</small><em>${h}/${r.goal}</em></div>`; }).join('');
  const open = Object.values(byId).filter(s => s.on).length;
  return `<div class="view panelbg"><h2>شجرة المهارات <small>${open}/${SKILLS.length} مفتوحة · بتتفتح بالتمرين (عدد المستويات اللي خلصتها)، مش دليل إتقان</small></h2><div class="tree"><svg class="lines"><defs><filter id="gl"><feGaussianBlur stdDeviation="2"/></filter></defs>${lines}</svg>${nodes}</div>
    <ul class="needs">${Object.values(byId).filter(s => !s.on).map(s => `<li><b>${s.ar}:</b> ${RULES[s.id].need}</li>`).join('') || '<li>كل المهارات مفتوحة.</li>'}</ul></div>`;
}
const ELEMENT_SRC: Record<string, { realm?: RealmId; n: () => number; of: number; unit: string }> = {
  Observation: { realm: 'observation', n: () => realmDone('observation'), of: 20, unit: 'مستوى' },
  'Audience & Tension': { realm: 'insight', n: () => realmDone('insight'), of: 20, unit: 'مستوى' },
  'Insight & Strategy': { realm: 'strategy', n: () => realmDone('strategy'), of: 20, unit: 'مستوى' },
  Ideation: { realm: 'ideation', n: () => realmDone('ideation'), of: 20, unit: 'مستوى' },
  Execution: { realm: 'execution', n: () => realmDone('execution'), of: 20, unit: 'مستوى' },
  'Idea Cards': { n: () => getSave().ideas.length, of: 10, unit: 'بطاقة' },
};
function elementsView(): string {
  return `<div class="view panelbg"><h2>عناصر الإبداع <small>(Creative Elements) · المستوى = كل 3 تحديات خلصتهم في العالم</small></h2><div class="grid">${ELEMENTS.map(e => { const src = ELEMENT_SRC[e.en]; const n = src.n(); const lv = 1 + Math.floor(n / 3); return `
    <article class="el" style="--c:${e.color}">${icon(e.icon, e.color, 52)}<h3>${e.ar}</h3><small>${e.en}</small><span>Lv. ${lv}</span><div class="bar"><i style="width:${Math.min(100, Math.round(n / src.of * 100))}%;background:${e.color}"></i></div><small>${n}/${src.of} ${src.unit}</small></article>`; }).join('')}</div></div>`;
}

// ---------- idea crafting (fed by pack briefs) ----------
const BRIEFS = CHALLENGES.filter(c => !c.boss);
const ELEMS = [
  { id: 'obs', ar: 'ملاحظة', ic: 'eye', c: '#4ade80', hint: 'إيه الحقيقة اللي لاحظتها في الـBrief؟' },
  { id: 'aud', ar: 'جمهور', ic: 'people', c: '#38bdf8', hint: 'مين الجمهور وإيه حالته/احتياجه؟' },
  { id: 'ten', ar: 'توتر', ic: 'target', c: '#f87171', hint: 'إيه التوتر أو المشكلة الحقيقية؟' },
  { id: 'ins', ar: 'إنسايت', ic: 'brain', c: '#c084fc', hint: 'إيه الإنسايت اللي بيربط الملاحظة بالتوتر؟' },
  { id: 'tru', ar: 'حقيقة المنتج', ic: 'bag', c: '#fbbf24', hint: 'إيه الحاجة الحقيقية الوحيدة اللي المنتج بيقدمها؟' },
  { id: 'mec', ar: 'ميكانيزم', ic: 'cube', c: '#a78bfa', hint: 'إزاي الفكرة هتتنفذ بشكل ملموس؟' },
  { id: 'cta', ar: 'CTA', ic: 'bulb', c: '#fde047', hint: 'إيه الخطوة اللي هيعملها الجمهور؟' },
];
let briefIdx = Math.max(0, BRIEFS.findIndex(c => c.world === 'ideas'));
let ideaEls: string[] = ['ins', 'mec'];
let ideaLines: Record<string, string> = {};
let ideaDone = false; const ideaDrafts: Record<number, { els: string[]; lines: Record<string, string> }> = {};
function ideaView(): string {
  const b = BRIEFS[briefIdx];
  const tray = ELEMS.map(e => `<button class="tc ${ideaEls.includes(e.id) ? 'sel' : ''}" data-ielt="${e.id}" style="--c:${e.c}">${icon(e.ic, e.c, 30)}<span>${e.ar}</span></button>`).join('');
  const lines = ELEMS.filter(e => ideaEls.includes(e.id)).map(e => `<label class="il" style="--c:${e.c}"><b>${e.ar}</b><input data-iline="${e.id}" placeholder="${e.hint}" value="${esc(ideaLines[e.id] ?? '')}"></label>`).join('');
  const card = ELEMS.filter(e => ideaEls.includes(e.id) && (ideaLines[e.id] ?? '').trim()).map(e => `<p><b style="color:${e.c}">${e.ar}:</b> ${esc(ideaLines[e.id] ?? '')}</p>`).join('');
  const crit = ideaDone ? `<div class="fb"><h4>راجع فكرتك على معايير الـBrief</h4>${b.criteria.map(x => `<label><input type="checkbox"> ${x}</label>`).join('')}<p class="note">مراجعة ذاتية بدون مكافأة. بطاقة الفكرة اتحفظت (${getSave().ideas.length}).</p></div>` : '';
  return `<div class="view panelbg idea"><h2>صناعة الفكرة <small>من Brief حقيقي في حزمة المحتوى</small></h2>
    <div class="brief"><div class="bnav"><button data-bnav="-1">▸</button><small>${b.id} · ${b.sector} · ${briefIdx + 1}/${BRIEFS.length}</small><button data-bnav="1">◂</button></div><p>${b.scenario}</p></div>
    <div class="tray">${tray}</div><div class="ilines">${lines || '<span class="empty">اختار عناصر</span>'}</div>
    ${card ? `<div class="icard">${img('vfx/crystal.webp', 54)}<div><h4>بطاقة الفكرة</h4>${card}</div></div>` : ''}
    <button class="exec ${ideaEls.filter(e => (ideaLines[e] ?? '').trim().length >= 8).length >= 2 ? '' : 'dis'}" data-iexec="1">${ideaDone ? 'تم حفظ الفكرة ✓' : 'نفذ الفكرة ◂'}</button>${crit}</div>`;
}
// ---------- backgrounds, mentor, rewards, fx ----------
function bgFor(world: string, n: number): string {
  if (world === 'w01') return asset(n < 10 ? `levels/e0${n}.webp` : 'levels/b01.webp') ?? '';
  const m: Record<string, string> = { w02: 'levels/lv01.webp', w03: 'levels/lv02.webp', w04: 'levels/lv02.webp', w09: 'levels/lv03.webp', w10: 'levels/lv03.webp' };
  return asset(m[world] ?? `worlds/${world}.webp`) ?? '';
}
const lyt = (world: string, n: number) => (world === 'w01' ? `<figure class="lyt"><img src="${bgFor(world, n)}" alt=""><figcaption>Layout study (من الـArt Pack)</figcaption></figure>` : '');
const mentor = (i: number, say: string) => `<div class="mentor"><img src="${asset(`npcs/npc${(i % 5) + 1}.webp`) ?? ''}" alt=""><p>${say}</p></div>`;
let reward: { title: string; xp: number; coins: number; chest: string; gem?: boolean } | null = null;
let fx = '';
const fxHtml = () => (fx ? `<img class="fx" src="${asset(`vfx/${fx}.webp`) ?? ''}" alt="">` : '');
function rewardHtml(): string {
  if (!reward) return '';
  const r = reward;
  return `<div class="rwd"><div class="rbox"><img class="ringfx" src="${asset('vfx/ring.webp') ?? ''}" alt=""><img class="chest" src="${asset(`rewards/${r.chest}.webp`) ?? ''}" alt=""><h3>${r.title}</h3>
    <div class="rrow"><span>${img('rewards/xp.webp', 34)} +${r.xp} XP</span>${r.coins ? `<span>${img('rewards/coin.webp', 26)} +${r.coins}</span>` : ''}${r.gem ? `<span>${img('rewards/gem.webp', 22)} +1</span>` : ''}</div>
    <button class="exec2" data-rclose="1">تمام</button></div></div>`;
}
// ---------- boss fight (multi-stage, from pack boss briefs) ----------
let curBoss = 'OBS-05'; let bossMsg = ''; let showBrief = false; let bossReview = false;
function bossSave(id: string) { const sv = getSave(); return (sv.bosses[id] ??= { stage: 0, answers: [], hearts: MAX_HEARTS }); }
const bossStages = (c: { task: string; stageData?: { action: string }[] }) => c.stageData ? { stages: c.stageData.map(x => x.action), split: 'data' as const } : splitStages(c.task);
function bossView(): string {
  if (isLocked(curBoss)) { view = 'levels'; return levelsView(); }
  const c = chById(curBoss); const art = BOSS_ART[c.id]; const { stages, split } = bossStages(c); const bs = bossSave(c.id); const sv = getSave();
  const n = stages.length; const hp = bs.won ? 0 : Math.round((n - bs.stage) / n * 100);
  const bg = art.bg ? asset(art.bg) : asset(`worlds/${WORLD_OF[c.realm] ?? 'w01'}.webp`);
  const final = bs.stage >= n;
  const panel = bs.won ? `<div class="qbox"><p>تم تسجيل تدريب الحارس. الإجابات اتراجعت ذاتيًا، من غير تصحيح أو مكافأة.</p><button class="exec2" data-go="wback">رجوع</button></div>`
    : final ? `<div class="qbox rev"><h4>خلصت كل المراحل. راجع معنى إجابتك على المعايير</h4>${c.criteria.map(x => `<label><input type="checkbox" data-bchk="1"> ${x}</label>`).join('')}${c.reference ? `<h4>مثال للمقارنة، مش إجابة لازم تنقلها</h4><p>${c.reference}</p>` : `<p class="note noref">مفيش إجابة مرجعية للمستوى ده. قيّم نفسك على المعايير بس، ومفيش حاجة تقارن بيها.</p>`}${c.traps.map(t => `<p class="note">• ${t}</p>`).join('')}<button class="exec2" data-bossfinish="1" ${c.criteria.length ? 'disabled' : ''}>سجّل تدريب الحارس</button><small class="note">راجع كل المعايير الأول. التسجيل تدريب، مش اجتياز مصحّح.</small></div>`
    : `<div class="qbox"><div class="stg">المرحلة ${bs.stage + 1} / ${n}</div>${showBrief ? `<p class="scn">${c.scenario}</p>` : ''}<p class="task"><b>${stages[bs.stage]}</b></p>${bossMsg ? `<p class="bmsg">${bossMsg}</p>` : ''}
      <textarea id="bans" placeholder="اكتب إجابتك للمرحلة دي بطريقتك، ولو في نقط…">${esc(bs.answers[bs.stage] ?? '')}</textarea><div class="brow"><button class="exec2" data-bossgo="1">أكمل المحاولة ◂</button><button class="back" data-brief="1">${showBrief ? 'اخفي الـBrief' : 'اعرض الـBrief'}</button><small>${split === 'data' || split === 'numbered' ? 'المراحل من نص البوس نفسه' : 'المراحل مقسومة آليًا من جملة البوس'}</small></div></div>`;
  return `<div class="view boss"><div class="bossbg" style="background-image:linear-gradient(#0a0f2acc,#0a0f2aee),url(${bg})"></div>
    <img class="prop pb1" src="${asset('props/p02.webp') ?? ''}" alt=""><img class="prop pb2" src="${asset('props/p08.webp') ?? ''}" alt="">
    <div class="bhud"><div class="bname"><b>${art.name} <small>· ${c.title}</small></b><small>${art.en} · ${c.id}</small></div><div class="hpbar"><i style="width:${hp}%"></i></div>
    <div class="hearts">${Array.from({ length: MAX_HEARTS }, (_, i) => `<span class="${i < sv.hearts ? 'f' : ''}">♥</span>`).join('')}</div></div>
    <div class="bking"><img class="${art.pixel ? 'pix' : ''}" src="${asset(art.img) ?? ''}" alt="${art.en}"></div>
    <div class="bhero">${hero(1.2)}</div><button class="back topback" data-go="wback">◂ رجوع</button>${fxHtml()}${panel}${rewardHtml()}</div>`;
}
const WORLD_OF: Record<string, string> = { observation: 'w02', insight: 'w04', strategy: 'w06', ideation: 'w08', execution: 'w10' };

function runView(): string {
  return `<div class="view run"><canvas id="rc" width="1280" height="720"></canvas>
    <div class="rhud"><span>${icon('bulb', '#fde047', 22)} <b id="bulbs">0/4</b></span><span id="rmsg">اجمع لمبات الأفكار وادخل البوابة (X = ضرب)</span></div>
    <div class="pad"><button id="bl">◀</button><button id="br">▶</button></div><button class="jump" id="bj">قفز</button><button class="jump atkb" id="ba">ضرب</button></div>`;
}
function startRun(): void {
  const c = document.getElementById('rc') as HTMLCanvasElement | null; if (!c) return;
  const g = c.getContext('2d')!;
  const load = (p: string) => { const i = new Image(); i.src = asset(p) ?? ''; return i; };
  const PX: Record<string, HTMLImageElement> = {}; const PXN: Record<string, number> = { idle: 4, run: 6, attack: 6, hit: 4, jump: 4 }; Object.keys(PXN).forEach(k => PX[k] = load(`hero/px_${k}.webp`)); let tick = 0, atk = 0, hurt = 0; const T = { ground: load('tiles/m02.webp'), plat: load('tiles/t04.webp'), arch: load('tiles/m18.webp'), lamp: load('props/p04.webp'), banner: load('props/p02.webp'), tree: load('props/p09.webp'), crate: load('tiles/m21.webp'), crystal: load('props/p08.webp'), drone: load('enemies/drone.webp'), portal: load('vfx/portal_ring.webp') };
  const drone = { x: 700, y: 330, dir: 1, dead: 0 };
  const plats = [[0, 600, 520, 120], [620, 600, 300, 120], [1020, 600, 260, 120], [330, 470, 150, 22], [700, 430, 170, 22], [900, 330, 150, 22]];
  let bulbs = [[400, 420], [770, 380], [960, 280], [1100, 540]].map(b => ({ x: b[0], y: b[1], got: false }));
  const p = { x: 230, y: 380, vx: 0, vy: 0, on: false, face: 1 }; const keys: Record<string, boolean> = {};
  const W = 56, H = 80;
  const kd = (e: KeyboardEvent, v: boolean) => { keys[e.key] = v; };
  addEventListener('keydown', e => kd(e, true)); addEventListener('keyup', e => kd(e, false));
  const hold = (id: string, k: string) => { const b = document.getElementById(id); if (!b) return; b.addEventListener('pointerdown', () => keys[k] = true); b.addEventListener('pointerup', () => keys[k] = false); b.addEventListener('pointerleave', () => keys[k] = false); };
  hold('bl', 'ArrowLeft'); hold('br', 'ArrowRight'); hold('bj', ' '); hold('ba', 'x');
  const portal = { x: 1180, y: 480 };
  let won = false;
  function step() {
    if (!document.getElementById('rc')) return;
    if ((keys.x || keys.k) && atk === 0 && hurt === 0) atk = 18;
    p.vx = hurt > 0 ? 0 : ((keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0)) * 5; if (atk > 0) p.vx *= .4; if (p.vx) p.face = Math.sign(p.vx);
    if ((keys[' '] || keys.ArrowUp || keys.w) && p.on) { p.vy = -16; p.on = false; }
    p.vy += .8; p.x += p.vx; p.y += p.vy; p.on = false;
    for (const [x, y, w, h] of plats) if (p.x + W > x && p.x < x + w && p.y + H >= y && p.y + H - p.vy <= y + 4 && p.vy >= 0) { p.y = y - H; p.vy = 0; p.on = true; }
    if (p.y > 760) { p.x = 230; p.y = 380; p.vy = 0; }
    p.x = Math.max(0, Math.min(1280 - W, p.x));
    for (const b of bulbs) if (!b.got && Math.hypot(b.x - (p.x + W / 2), b.y - (p.y + 30)) < 50) b.got = true;
    const n = bulbs.filter(b => b.got).length; const el = document.getElementById('bulbs'); if (el) el.textContent = n + '/4';
    if (n === 4 && Math.hypot(portal.x - p.x, portal.y - p.y) < 90 && !won) { won = true; const m = document.getElementById('rmsg'); if (m) m.textContent = 'أحسنت! خلّصت المرحلة 🎉'; }
    draw(); requestAnimationFrame(step);
  }
  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, 720); sky.addColorStop(0, '#3b2a6b'); sky.addColorStop(.6, '#b86a8a'); sky.addColorStop(1, '#f2a65a'); g.fillStyle = sky; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = '#2a1d4e'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 260 - 40, 600); g.lineTo(i * 260 + 90, 380 + (i % 2) * 60); g.lineTo(i * 260 + 220, 600); g.fill(); }
    g.drawImage(T.tree, 60, 420, 150, 190); g.drawImage(T.lamp, 560, 380, 50, 170); g.drawImage(T.banner, 960, 420, 64, 98); g.drawImage(T.crystal, 1120, 520, 70, 66); g.drawImage(T.crate, 470, 540, 62, 62);
    plats.forEach(([x, y, w, h], i) => { if (i < 3) { for (let tx = x; tx < x + w; tx += 160) { g.save(); g.beginPath(); g.rect(x, y - 10, w, h + 10); g.clip(); g.drawImage(T.ground, tx, y - 8, 164, 130); g.restore(); } } else { g.drawImage(T.plat, x - 6, y - 14, w + 12, 54); } });
    if (drone.dead > 0) drone.dead--; else { drone.x += drone.dir * 2; if (drone.x > 880 || drone.x < 560) drone.dir *= -1; const dy = drone.y + Math.sin(drone.x / 20) * 14; g.drawImage(T.drone, drone.x, dy, 60, 60);
      const dx = drone.x + 30 - (p.x + 28); if (atk > 0 && atk < 14 && Math.abs(dy + 30 - (p.y + 40)) < 70 && dx * p.face > 0 && Math.abs(dx) < 110) drone.dead = 240;
      else if (hurt === 0 && Math.hypot(dx, dy + 30 - (p.y + 40)) < 48) { hurt = 26; p.x = 230; p.y = 380; p.vy = 0; } }
    for (const b of bulbs) if (!b.got) { g.fillStyle = '#fde04788'; g.beginPath(); g.arc(b.x, b.y, 30, 0, 7); g.fill(); g.fillStyle = '#fde047'; g.beginPath(); g.arc(b.x, b.y, 14, 0, 7); g.fill(); g.fillRect(b.x - 6, b.y + 12, 12, 10); }
    g.drawImage(T.arch, portal.x - 40, portal.y - 20, 130, 142); if (bulbs.every(b => b.got)) { g.globalCompositeOperation = 'screen'; g.drawImage(T.portal, portal.x - 30, portal.y + 20, 110, 80); g.globalCompositeOperation = 'source-over'; }
    tick++; if (atk > 0) atk--; if (hurt > 0) hurt--;
    const moving = p.vx !== 0 && p.on; let anim = 'idle', fi = Math.floor(tick / 12) % 4;
    if (hurt > 0) { anim = 'hit'; fi = Math.min(3, Math.floor((26 - hurt) / 7)); } else if (atk > 0) { anim = 'attack'; fi = Math.min(5, Math.floor((18 - atk) / 3)); }
    else if (!p.on) { anim = 'jump'; fi = p.vy < -8 ? 0 : p.vy < 0 ? 1 : p.vy < 6 ? 2 : 3; } else if (moving) { anim = 'run'; fi = Math.floor(tick / 5) % 6; }
    const sp = PX[anim]; const DW = 132, DH = 144;
    g.save(); g.translate(p.x + W / 2, p.y + H + 5 + (anim === 'run' ? -Math.abs(Math.sin(fi * Math.PI / 3)) * 4 : 0)); if (p.face < 0) g.scale(-1, 1); if (anim === 'run') g.rotate(.06); else if (anim === 'jump') g.rotate(fi < 2 ? .08 : -.04); g.drawImage(sp, fi * 330, 0, 330, 360, -DW / 2, -DH, DW, DH); g.restore();
  }
  let loaded = 0; const keysPx = Object.keys(PX); keysPx.forEach(k => { PX[k].onload = () => { if (++loaded === keysPx.length) requestAnimationFrame(step); }; });
}

// ---------- levels (10 worlds x 10 levels) ----------
function levelTile(l: Level): string {
  const sv = getSave(); const dn = !!sv.done[l.key]; const li = lockInfo(l.key, sv.done); const lk = !DEV && li.locked;
  const title = l.ch ? l.ch.title : l.boss ? 'بوس: مكان محجوز' : 'مكان محجوز';
  const sub = lk ? `مقفول · خلّص مستوى ${li.need!.n} في ${WORLD_AR[li.need!.world]} الأول` : l.ch ? `${l.ch.author === 'assistant' ? 'مسودة المساعد · ' : ''}${l.ch.sector} · صعوبة ${l.ch.difficulty}` : 'محتوى لسه هيتضاف';
  const kind = l.ch ? (l.boss ? 'boss' : '') : 'ph';
  const checked = !!l.ch && !l.boss && (l.key === LIBRARY_NOTEBOOK_ID || !!l.ch.struct || !!l.ch.multi);
  const stageTag = l.ch ? (checked ? 'تصحيح' : 'تدريب') : '';
  return `<button class="lvb ${kind} ${dn ? 'dn' : ''} ${lk ? 'lk' : ''}" data-lv="${l.key}" ${lk ? 'aria-disabled="true"' : ''}><b>${l.boss ? 'Boss' : l.n}</b><span>${title}</span><small>${sub}${stageTag ? ' · ' + stageTag : ''}</small>${dn ? icon('check', '#4ade80', 20) : lk ? icon('lock', '#94a3b8', 20) : l.ch ? '' : img('rewards/scroll.webp', 24)}</button>`;
}
const discNow = new Set<string>();
function levelsView(): string {
  const r = REALMS.find(x => x.id === curRealm)!; const sv = getSave();
  const worldBlock = (w: string) => { const L = levelsOf(w); const real = L.filter(l => !l.placeholder).length; const dn = L.filter(l => sv.done[l.key]).length;
    return `<section class="wsec"><div class="wstrip big"><img src="${asset(`worlds/${w}.webp`) ?? ''}" alt=""><span>${WORLD_AR[w]} · ${WORLD_NAMES[w]} <em>${dn}/${L.length} · ${real} جاهز، ${L.length - real} محجوز</em></span></div><div class="lvl">${L.map(levelTile).join('')}</div></section>`; };
  const seen = (sv.seen ??= {}); const disc = (!seen[curRealm] || discNow.has(curRealm)) ? '<p class="dis">مسودات مرشحة لتجربة اللعب. التحديات المصححة منفصلة عن التمارين الذاتية.</p>' : ''; if (!seen[curRealm]) { seen[curRealm] = 1; discNow.add(curRealm); persist(); }
  const nx = nextOpen(sv.done); const hint = notice || (nx ? `الخطوة الجاية: مستوى ${nx.n} في ${WORLD_AR[nx.world]}` : 'خلصت كل المستويات!'); notice = '';
  return `<div class="view panelbg lvls"><button class="back" data-go="realms">◂ العوالم</button><div class="lkn">${hint}</div><h2 style="color:${r.color}">${r.ar} <small>10 مستويات × عالمين</small></h2>${disc}${r.worlds.map(worldBlock).join('')}</div>`;
}
function curLevel(): Level | undefined { return [...REALMS.flatMap(r => r.worlds)].flatMap(w => levelsOf(w)).find(l => l.key === curId); }
function challengeView(): string {
  if (isLocked(curId)) { view = 'levels'; return levelsView(); }
  const L = curLevel(); if (!L) { view = 'levels'; return levelsView(); } const c = L.ch; const sv = getSave();
  const bg = `<div class="chbg" style="background-image:linear-gradient(#0a0f2ab8,#0a0f2af0),url(${bgFor(L.world, L.n)})"></div>`;
  if (!c) return `<div class="view panelbg chal">${bg}<button class="back" data-go="wback">◂ رجوع</button><h2>مستوى ${L.n} · ${WORLD_AR[L.world]} <small>${L.key}</small></h2><div class="cardx">${img('rewards/scroll.webp', 56)}<p class="scn"><b>مكان محجوز (Placeholder).</b> المستوى ده لسه مفيهوش محتوى. هيتملى من دفعات محتوى جاية. مفيش XP عليه.</p></div></div>`;
  const guide = ANSWER_REVIEWS[c.id];
  const examples = guide?.examples ? `<details class="answer-examples"><summary>شوف مثالين مختلفين</summary>${guide.examples.map(x => `<p>• ${esc(x)}</p>`).join('')}</details>` : '';
  const referenceLabel = c.reference ? `<h4>مثال للمقارنة، مش إجابة لازم تنقلها</h4><p>${esc(c.reference)}</p>` : !guide?.examples ? '<p class="note noref">راجع المطلوب على المعايير؛ مفيش إجابة نموذجية لازم تلتزم بيها.</p>' : '';
  const rateBox = c.id === 'OBS-04' && !reviewing && !submitted ? `<div class="tray rate-check"><h4>راجع حسابك (اختياري)</h4><p class="note">اكتب كل نسبة بالطريقة اللي تريحك: نسبة مئوية، كسر، أو عدد عشري. شرحك يفضل في الإجابة تحت.</p>${['A', 'B', 'C'].map((w, i) => `<label class="mf"><span>أسبوع ${w}</span><input data-ratecalc="${i}" value="${esc(rateValues[i] ?? '')}" dir="auto" maxlength="30" aria-describedby="rate-result-${i}"><small id="rate-result-${i}" role="status">${esc(rateNotices[i] ?? '')}</small></label>`).join('')}<button class="back" data-checkrates="1">راجع النسب</button></div>` : '';
  const st = c.struct; const done = !!sv.done[c.id]; const att = attempts[c.id] ?? 0; const show = att >= 3 && !submitted && c.id !== LIBRARY_NOTEBOOK_ID;
  const written = c.id === LIBRARY_NOTEBOOK_ID;
  const body = written ? `<div class="sx verified-options written-assessment">${LIBRARY_NOTEBOOK_FIELDS.map((label, i) => `<div class="sxr"><label for="cq-written-${i}">${esc(label)}</label><textarea id="cq-written-${i}" data-written="${i}" maxlength="460" rows="2" style="width:100%;height:auto;min-width:0" ${submitted ? 'readonly' : ''} ${writtenNotes[i] ? `aria-invalid="true" aria-describedby="cq-written-note-${i}"` : ''}>${esc(picks[i] ?? '')}</textarea>${writtenNotes[i] ? `<small class="nom written-feedback" id="cq-written-note-${i}">${esc(writtenNotes[i]!)}</small>` : ''}</div>`).join('')}<p class="note">التصحيح بقواعد خاصة بالتحدي ده، مش تقييم عام لأي نص. لو المصحح ما فهمش صياغتك، جرّب تكتبها بشكل أبسط.</p></div>`
    : st ? `<div class="sx">${st.items.map((it, i) => `<div class="sxr"><label for="cq-select-${i}">${esc(it.label)}</label><select id="cq-select-${i}" data-sel="${i}" ${submitted ? 'disabled' : ''}><option value="">اختار…</option>${(it.options ?? st.options).map(o => `<option ${picks[i] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${submitted ? '<i class="okm">✓</i>' : wrong[i] === true ? '<i class="nom">✗ مش صح</i>' : wrong[i] === false ? '<i class="okm">✓</i>' : ''}${show ? `<small class="shw">الصح: ${esc(st.key[i])}</small>` : ''}</div>`).join('')}</div>`
    : c.multi ? `<div class="sx multi"><p class="note">اختار ${c.multi.count} بالظبط.</p>${c.multi.options.map(o => `<label class="mo"><input type="checkbox" data-multi="${esc(o)}" ${picks.includes(o) ? 'checked' : ''} ${submitted ? 'disabled' : ''}> ${esc(o)}</label>`).join('')}${show ? `<small class="shw">الصح: ${c.multi.key.map(esc).join(' | ')}</small>` : ''}</div>`
    : `<textarea id="ans" ${reviewing || submitted ? 'readonly' : ''} placeholder="اكتب إجابتك هنا…">${esc(picks[0] ?? (sv.answers[c.id] ?? [])[0] ?? '')}</textarea>`;
  const det = !!(written || st || c.multi);
  const mc = written ? undefined : mechOf(c); const mv = mech[c.id] ?? [];
  const mbox = mc && !submitted && !reviewing ? `<div class="tray"><h4>${mc.title}</h4>${mc.fields.map((f, i) => `<label class="mf"><span>${f.label}</span>${f.kind === 'select' ? `<select data-mf="${i}"><option value="">اختار…</option>${f.opts!.map(o => `<option ${mv[i] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input data-mf="${i}" value="${esc(mv[i] ?? '')}" placeholder="كلمتين على الأقل">`}</label>`).join('')}<p class="note">خطوة مطلوبة قبل التسليم. بتتحفظ مع إجابتك ومفيش تصحيح آلي ليها.${mc.rank ? ' لازم الترتيب يكون مختلف في كل خانة.' : ''}</p></div>` : '';
  const tray = !written && hasTray(c) && !submitted && !reviewing ? `<div class="tray"><h4>صنّف الجمل: دوس على الجملة عشان تغيّر تصنيفها</h4>${sentences(c.scenario).map((x, i) => { const t = (tags[c.id] ?? [])[i] ?? 0; return `<button class="tg t${t}" data-tag="${i}"><i>${(curLevel()?.world === 'w06' ? ['؟', 'حقيقة منتج مثبتة', 'ادعاء محتاج إثبات'] : ['؟', 'دليل', 'افتراض / رأي'])[t]}</i> ${esc(x)}</button>`; }).join('')}<p class="note">لازم تعلّم جملة واحدة على الأقل بالتصنيف الأول (الأخضر) قبل التسليم. التصنيف بيتحفظ مع إجابتك، ومفيش تصحيح آلي له.</p></div>` : '';
  const fbTxt = (c.feedback && lastFb) ? `<p class="fbk ${lastFb}">${esc(c.feedback[lastFb as 'weak' | 'partial' | 'strong'])}</p>` : '';
  const hl = hintLv[c.id] ?? 0; const hintTxt = !submitted && (att >= 1 || hl >= 1) && c.hint ? `<p class="hnt">تلميح: ${esc(c.hint)}</p>` : '';
  const review = (!det && reviewing && !submitted) ? `<div class="fb rv"><h4>راجع إجابتك على المعايير، مش على تطابقها مع المثال</h4>${c.criteria.map((x, i) => `<div class="rrow"><span>${esc(x)}</span><select data-rate="${i}"><option value="">قيّم…</option><option value="0" ${ratings[i] === 0 ? 'selected' : ''}>مش متحقق</option><option value="1" ${ratings[i] === 1 ? 'selected' : ''}>جزئي</option><option value="2" ${ratings[i] === 2 ? 'selected' : ''}>متحقق</option></select></div>`).join('')}
    ${referenceLabel}${examples}${c.hint ? `<p class="hnt">تلميح: ${esc(c.hint)}</p>` : ''}<div class="brow"><button class="exec2" data-confirm="1">احفظ المراجعة كتدريب</button><button class="back" data-revise="1">عدّل إجابتي</button></div></div>` : '';
  const after = submitted ? `<div class="fb"><h4>${det ? 'إجابة صح' : 'التمرين اتحفظ كمراجعة ذاتية'}</h4>${fbTxt}${written && new URLSearchParams(location.search).get('rpg') === '1' ? '<p class="note">ارجع للممر. بوابة ساحة القهوة اتفتحت.</p>' : ''}${!det ? referenceLabel + examples : ''}${c.traps.length ? `<h4>فخاخ شائعة</h4>${c.traps.map(t => `<p>• ${esc(t)}</p>`).join('')}` : ''}
    <p class="note">${written ? 'راجعت الملاحظات والتفسير وطريقة التحقق حسب قواعد دفتر المكتبة.' : det ? 'الإجابة اتصححت تلقائيًا لأن ليها مفتاح واحد.' : 'تقييم ذاتي فقط. التسجيل هنا بيفتح التمرين اللي بعده، من غير حكم على صحة النص أو مكافأة.'}</p></div>` : '';
  return `<div class="view panelbg chal">${bg}<button class="back" data-go="wback">◂ رجوع</button><h2>${c.title} <small>${c.id} · ${c.author === 'assistant' ? 'مسودة المساعد (مش من الحزمة)' : c.status === 'draft' ? 'مسودة' : 'مرشح'}${done ? (det ? ' · اجتزته ✓' : ' · تدريب مسجل') : ''}</small></h2>
    ${mentor(L.n, submitted ? (det ? 'إجابتك صحيحة.' : 'كويس. راجع نفسك على المعايير تحت.') : 'اقرا السيناريو كويس وبعدين رد.')}
    <div class="cardx"><p class="scn">${c.scenario}</p><p class="task"><b>المطلوب:</b> ${guide ? esc(guide.prompt) : c.task}</p>${!det && !submitted ? '<p class="note">اكتب بطريقتك، بالمصري أو بالفصحى، في جمل قصيرة أو نقط. راجع المعنى على المعايير بنفسك؛ مفيش تصحيح كامل أو مكافأة تلقائية.</p>' : ''}${c.id === LIBRARY_NOTEBOOK_ID && sv.libraryNotebookPreviouslyRewarded && !submitted ? '<p class="note">لو كنت خلّصته قبل كده، اكتب إجابتك عشان تتراجع بالطريقة الجديدة. مكافأتك القديمة مش هتتكرر ولا هتتخصم.</p>' : ''}${tray}${mbox}${rateBox}${body}
    ${subMsg && !submitted ? `<p class="submsg" role="alert">${subMsg}</p>` : ''}${hintTxt}${hl >= 2 && !submitted && c.criteria.length ? `<p class="hnt">ركّز على المعايير دي: ${c.criteria.map(esc).join(' · ')}</p>` : ''}${submitted || reviewing ? '' : `<div class="brow"><button class="exec2" data-submit="1">تسليم</button>${c.hint && hl < 2 ? `<button class="back" data-hint="1">تلميح ${hl + 1}/2</button>` : ''}</div>`}${review}${after}</div>${rewardHtml()}</div>`;
}
// ---------- gallery ----------
let gTab = 'bosses';
let notice = '';
const chById = (id: string) => NEW58[id] ?? CHALLENGES.find(x => x.id === id)!;
let subMsg = ''; const sv0 = () => getSave();
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sentences = (t: string): string[] => t.split(/(?<=[.؟?!])\s+/).map(x => x.trim()).filter(x => x.length > 6);
let tags: Record<string, number[]> = {};
// Zone mechanics: small required steps before an open answer. Saved with the answer. NOT graded.
type MF = { label: string; kind: 'text' | 'select'; opts?: string[] };
const MECH: Record<string, { title: string; fields: MF[]; rank?: boolean }> = {
  w03: { title: 'محطة القرار: الرسالة دي مكتوبة لمين؟', fields: [{ label: 'الدور المقصود', kind: 'select', opts: ['المستخدم', 'المشتري', 'صاحب القرار النهائي', 'المعطّل / المعترض'] }, { label: 'سبب اختيارك (جملة)', kind: 'text' }] },
  w04: { title: 'ميزان التوتر: اكتب طرفي التوتر', fields: [{ label: 'الرغبة', kind: 'text' }, { label: 'العائق أو الرغبة المضادة', kind: 'text' }] },
  w05: { title: 'مرآة الفرضيات: فرضيتك قبل ما تكتب', fields: [{ label: 'فرضيتي', kind: 'text' }, { label: 'دليل جديد يغيّر رأيي', kind: 'text' }] },
  w07: { title: 'مفترق الطرق: مسارين مختلفين', fields: [{ label: 'المسار الأول', kind: 'text' }, { label: 'المسار التاني', kind: 'text' }, { label: 'هدافع عن', kind: 'select', opts: ['المسار الأول', 'المسار التاني'] }] },
  w08: { title: 'مصهر الفكرة: ركّب الفكرة', fields: [{ label: 'حقيقة من المنتج', kind: 'text' }, { label: 'الوعد', kind: 'text' }, { label: 'آلية إبداعية', kind: 'text' }] },
  w09: { title: 'ترتيب التسلسل البصري: إيه اللي العين تشوفه الأول؟', fields: [{ label: 'الأول', kind: 'select', opts: ['الرسالة', 'المنتج', 'الدليل / الإثبات'] }, { label: 'التاني', kind: 'select', opts: ['الرسالة', 'المنتج', 'الدليل / الإثبات'] }, { label: 'التالت', kind: 'select', opts: ['الرسالة', 'المنتج', 'الدليل / الإثبات'] }], rank: true },
  w10: { title: 'غرفة المراجعة: أي اعتراض هتعالجه؟', fields: [{ label: 'اعتراض العميل', kind: 'select', opts: ['الميزانية', 'الوضوح', 'التناسق بين القطع', 'قياس النتيجة'] }, { label: 'تعديلك المقترح (جملة)', kind: 'text' }] },
};
let mech: Record<string, string[]> = {};
const mechOf = (c: { struct?: unknown; multi?: unknown }): (typeof MECH)[string] | undefined => (c.struct || c.multi || curLevel()?.boss) ? undefined : MECH[curLevel()?.world ?? ''];
const mechOk = (m: (typeof MECH)[string], v: string[]): boolean => m.fields.every((f, i) => f.kind === 'select' ? !!v[i] : (v[i] ?? '').trim().split(/\s+/).filter(w => w.length > 1).length >= 2) && (!m.rank || new Set(v).size === m.fields.length);
const hasTray = (c: { id: string; world: string; struct?: unknown; multi?: unknown; scenario: string }): boolean => /^w0[126]$/.test(curLevel()?.world ?? '') && !c.struct && !c.multi && sentences(c.scenario).length >= 2;
let rateValues: string[] = []; let rateNotices: string[] = [];
let writtenNotes: (string | null)[] = [];
let attempts: Record<string, number> = {}; let hintLv: Record<string, number> = {}; let wrong: boolean[] = []; let reviewing = false; let ratings: number[] = []; let lastFb = '';
const okText = (t: string): boolean => { const x = t.trim(); return x.length >= 30 && x.split(/\s+/).filter(w => w.length > 1).length >= 5 && new Set(x.replace(/\s/g, '')).size >= 8; };
declare const __CQ_DEV__: boolean; // true only in the test build (CQ_TEST=1); the production build has no ?dev= bypass
const DEV = __CQ_DEV__ && new URLSearchParams(location.search).get('dev') === '1';
const isLocked = (key: string) => !DEV && lockInfo(key, getSave().done).locked;
type JEntry = { id: string; ts: number; kind: string; note: string };
const jr = (): JEntry[] => ((getSave() as unknown as { journal?: JEntry[] }).journal ??= []);
function logMistake(id: string, kind: string, note: string): void { const j = jr(); j.push({ id, ts: Date.now(), kind, note }); if (j.length > 200) j.splice(0, j.length - 200); }
function journalView(): string {
  const sv = getSave(); const all = [...REALMS.flatMap(r => r.worlds)].flatMap(w => levelsOf(w));
  const weak = all.filter(l => l.ch && sv.answers[l.key + '#review']).flatMap(l => (sv.answers[l.key + '#review'] ?? []).map((r, i) => ({ l, r: Number(r), i })).filter(x => x.r < 2 && l_ok(x.l, x.i)).map(x => `<li><b>${esc(x.l.ch!.title)}</b> · معيار «${esc(x.l.ch!.criteria[x.i])}» قيّمته ${x.r === 0 ? 'مش متحقق' : 'جزئي'} <button class="back" data-lv="${x.l.key}">راجعه</button></li>`));
  const miss = jr().slice().reverse().slice(0, 40).map(e => { const l = all.find(x => x.key === e.id); return `<li><b>${esc(l?.ch?.title ?? e.id)}</b> · ${esc(e.note)} <button class="back" data-lv="${e.id}">جرّب تاني</button></li>`; });
  return `<div class="view panelbg jrn"><h2>سجل الأخطاء والمراجعة <small>بيتسجل تلقائيًا من محاولاتك</small></h2>
    <h4>معايير قيّمتها ناقصة في المراجعة الذاتية</h4><ul>${weak.join('') || '<li>لسه مفيش. لما تقيّم إجابة مفتوحة بـ«جزئي» أو «مش متحقق» هتظهر هنا.</li>'}</ul>
    <h4>محاولات غلط أو مرفوضة</h4><ul>${miss.join('') || '<li>لسه مفيش محاولات غلط.</li>'}</ul></div>`;
}
const l_ok = (l: Level, i: number): boolean => !!l.ch && i < l.ch.criteria.length;
let peakMsg = ''; let peakTxt = '';
function peakView(): string {
  const left = peakLeft(); const sv = getSave(); const dn = !!sv.done['peak']; const open = left === 0 || DEV;
  const body = !open ? `<p class="scn">قمة الإبداع هي التحدي الختامي. بتتفتح لما تخلّص كل الـ${ORDER.length} مستوى بما فيهم البوسات (فاضل ${left}).</p>`
    : dn ? `<p class="scn">وصلت القمة. اتسجلت مراجعتك الختامية.</p><blockquote>${esc((sv.answers['peak'] ?? [''])[0])}</blockquote>`
    : `<p class="scn">راجع رحلتك قبل ما تختم: خلّصت ${ORDER.filter(l => sv.done[l.key]).length} مستوى و${bossesWon()} بوس و${sv.ideas.length} فكرة محفوظة.</p>
      <p class="task"><b>المراجعة الختامية:</b> اختار أقوى إجابة كتبتها في الرحلة وقول ليه، واذكر معيار واحد كنت ضعيف فيه وإزاي هتحسّنه في مشروع حقيقي.</p>
      <textarea id="peakans" placeholder="اكتب مراجعتك الختامية…">${esc(peakTxt)}</textarea>${peakMsg ? `<p class="submsg">${esc(peakMsg)}</p>` : ''}<button class="exec2" data-peak="1">اختم الرحلة</button>
      <p class="note">ده تأمّل ذاتي من غير تقييم آلي أو مكافأة.</p>`;
  return `<div class="view panelbg chal"><button class="back" data-go="wback">◂ رجوع</button><h2>قمة الإبداع <small>التحدي الختامي</small></h2><div class="cardx">${body}</div>${rewardHtml()}</div>`;
}
function settingsView(): string {
  return `<div class="view panelbg profile"><div class="pi" style="margin:120px auto;max-width:640px"><h2>الإعدادات والحفظ</h2>
    <p class="note2">التقدم بيتحفظ في المتصفح ده بس. صدّر نسخة احتياطية قبل ما تمسح بيانات المتصفح أو تغيّر الجهاز.</p>
    <p class="note2" id="setmsg">${esc(setMsg)}</p>
    <div class="brow"><button class="exec2" data-export="1">تصدير التقدم (JSON)</button><label class="exec2" style="cursor:pointer">استيراد تقدم<input type="file" accept="application/json,.json" id="impf" style="display:none"></label><button class="exec2" data-reset="1">مسح التقدم</button></div></div></div>`;
}
let setMsg = '';
function galleryView(): string {
  const sec = GALLERY.find(g => g.id === gTab)!;
  const flag = (f?: string) => f === 'low' ? '<i class="fl lo">دقة واطية</i>' : f === 'ref' ? '<i class="fl rf">مرجع</i>' : f === 'notapproved' ? '<i class="fl na">مش معتمد</i>' : '';
  return `<div class="view panelbg gal"><h2>المكتبة والأصول <small>كل ملفات الـArt Pack، وفين اتستخدمت</small></h2>
    <div class="gtabs">${GALLERY.map(g => `<button class="${g.id === gTab ? 'on' : ''}" data-gtab="${g.id}">${g.ar} <em>${g.items.length}</em></button>`).join('')}</div>
    <div class="ggrid">${sec.items.map(i => `<figure class="gi"><div class="gimg"><img loading="lazy" src="${asset(i.img) ?? ''}" alt=""></div><figcaption><b>${i.title}</b>${flag(i.flag)}<small>${i.src} · ${i.native}</small><span>${i.use}</span></figcaption></figure>`).join('')}</div></div>`;
}

function openLevel(key: string): void {
  const L = [...REALMS.flatMap(r => r.worlds)].flatMap(w => levelsOf(w)).find(l => l.key === key)!;
  if (isLocked(L.key)) { const li = lockInfo(L.key, getSave().done); notice = `المستوى مقفول. خلّص مستوى ${li.need!.n} في ${WORLD_AR[li.need!.world]} الأول (بالترتيب).`; render(); return; }
  curId = L.key; rateValues = []; rateNotices = []; subMsg = ''; reviewing = false; ratings = []; wrong = []; writtenNotes = []; lastFb = '';
  if (L.ch?.boss && BOSS_ART[L.ch.id]) { getSave().hearts = MAX_HEARTS; persist(); curBoss = L.ch.id; bossMsg = ''; showBrief = false; view = 'bossfight'; } else { submitted = !!getSave().done[L.key]; picks = [...(getSave().answers[L.key] ?? [])]; if (L.key === LIBRARY_NOTEBOOK_ID && !submitted) picks = []; view = 'challenge'; }
  render();
}
const peakLeft = () => ORDER.filter(l => !getSave().done[l.key]).length;
const wctx: WalkCtx = { openPeak: () => { fromWalk = true; view = 'peak'; render(); }, peakLeft, openLevel: (k) => { fromWalk = true; openLevel(k); }, render: () => render(), dev: DEV };
let fromWalk = false;
function render(): void {
  const body = { map: () => walkView(wctx), realms: realmsView, profile: profileView, skills: skillsView, elements: elementsView, idea: ideaView, boss: bossView, bossfight: bossView, run: runView, levels: levelsView, challenge: challengeView, gallery: galleryView, settings: settingsView, journal: journalView, peak: peakView }[view]();
  root.innerHTML = `${body}${side()}${hud()}`;
  const on = (sel: string, f: (el: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(sel).forEach(b => b.addEventListener('click', () => f(b)));
  on('[data-go]', b => { if (b.dataset.go === 'wback') { view = fromWalk ? 'map' : 'levels'; render(); return; } fromWalk = b.dataset.go === 'map' ? false : fromWalk; view = b.dataset.go as View; if (view === 'boss') view = 'bossfight'; render(); });
  on('[data-realmgo]', b => { fromWalk = false; curRealm = b.dataset.realmgo as RealmId; view = 'levels'; render(); });
  on('[data-boss]', b => { if (isLocked(b.dataset.boss!)) { const li = lockInfo(b.dataset.boss!, getSave().done); notice = `البوس مقفول. خلّص مستوى ${li.need!.n} في ${WORLD_AR[li.need!.world]} الأول.`; curRealm = 'observation'; view = 'levels'; render(); return; } getSave().hearts = MAX_HEARTS; persist(); curBoss = b.dataset.boss!; bossMsg = ''; showBrief = false; view = 'bossfight'; render(); });
  on('[data-lv]', b => openLevel(b.dataset.lv!));
  on('[data-peak]', () => { const t = (document.getElementById('peakans') as HTMLTextAreaElement).value; peakTxt = t; if (!okText(t) || t.trim().length < 80) { peakMsg = 'اكتب مراجعة حقيقية (80 حرف على الأقل). الفاضي أو العشوائي مش بيختم الرحلة.'; render(); return; } peakMsg = ''; getSave().answers['peak'] = [t]; recordPractice('peak'); persist(); render(); });
  on('[data-export]', () => { const blob = new Blob([JSON.stringify(getSave())], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'creative-quest-save.json'; a.click(); setMsg = 'اتصدّر الملف.'; render(); });
  document.getElementById('impf')?.addEventListener('change', async ev => { const f = (ev.target as HTMLInputElement).files?.[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); const num = (x: unknown) => typeof x === 'number' && isFinite(x) && x >= 0;
      if (j?.v !== 2 || typeof j.done !== 'object' || j.done === null || !num(j.xp) || !num(j.coins)) throw new Error('bad'); 
      if (!confirm('الاستيراد هيستبدل تقدمك الحالي. تكمل؟')) return;
      const cur = getSave(); Object.assign(cur, { done: j.done, xp: j.xp, coins: j.coins, hearts: num(j.hearts) ? Math.min(MAX_HEARTS, j.hearts) : MAX_HEARTS, bosses: j.bosses ?? {}, answers: j.answers ?? {}, ideas: Array.isArray(j.ideas) ? j.ideas : [], practice: j.practice && typeof j.practice === 'object' && !Array.isArray(j.practice) ? j.practice : {}, journal: Array.isArray(j.journal) ? j.journal : [], libraryNotebookPreviouslyRewarded: j.libraryNotebookPreviouslyRewarded === true ? true : undefined, libraryNotebookWrittenVersion: j.libraryNotebookWrittenVersion === 1 ? 1 : undefined }); reconcileLibraryNotebook(cur); persist(); setMsg = 'اتستورد التقدم.'; }
    catch { setMsg = 'الملف مش صالح. ما اتغيّرش حاجة.'; } render(); });
  on('[data-gtab]', b => { gTab = b.dataset.gtab!; render(); });
  on('[data-rclose]', () => { reward = null; render(); });
  on('[data-reset]', () => { if (confirm('تمسح كل التقدم؟')) { resetAll(); render(); } });
  // challenge
  root.querySelectorAll<HTMLInputElement>('[data-ratecalc]').forEach(e => e.addEventListener('input', () => {
    const i = Number(e.dataset.ratecalc); rateValues[i] = e.value; rateNotices[i] = '';
    root.querySelector(`#rate-result-${i}`)!.textContent = '';
  }));
  on('[data-checkrates]', () => {
    rateNotices = noticesForRates(rateValues);
    rateNotices.forEach((note, i) => { root.querySelector(`#rate-result-${i}`)!.textContent = note; });
  });
  root.querySelectorAll<HTMLTextAreaElement>('[data-written]').forEach(e => e.addEventListener('input', () => { picks[Number(e.dataset.written)] = e.value; }));
  root.querySelectorAll<HTMLSelectElement>('[data-sel]').forEach(b => b.addEventListener('change', () => { picks[Number(b.dataset.sel)] = b.value; }));
  root.querySelectorAll<HTMLInputElement>('[data-multi]').forEach(i => i.addEventListener('change', () => { const v = i.dataset.multi!; picks = i.checked ? [...picks, v] : picks.filter(x => x !== v); }));
  root.querySelectorAll<HTMLSelectElement>('[data-rate]').forEach(b => b.addEventListener('change', () => { ratings[Number(b.dataset.rate)] = b.value === '' ? NaN : Number(b.value); }));
  on('[data-hint]', () => { const ta = document.getElementById('ans') as HTMLTextAreaElement | null; if (ta) picks[0] = ta.value; hintLv[curId] = (hintLv[curId] ?? 0) + 1; render(); });
  on('[data-tag]', b => { const ta = document.getElementById('ans') as HTMLTextAreaElement | null; if (ta) picks[0] = ta.value; const i = Number(b.dataset.tag); const a = (tags[curId] ??= []); a[i] = ((a[i] ?? 0) + 1) % 3; render(); });
  root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-mf]').forEach(e => e.addEventListener('input', () => { (mech[curId] ??= [])[Number(e.dataset.mf)] = e.value; }));
  on('[data-revise]', () => { reviewing = false; render(); });
  const finish = (c0: NonNullable<ReturnType<typeof curLevel>>['ch'] & object, fb: string) => { lastFb = fb; submitted = true; reviewing = false; const sv = getSave(); sv.answers[curId] = [...picks]; const checked = c0.id === LIBRARY_NOTEBOOK_ID || !!(c0.struct || c0.multi); if (checked) { if (award(curId, 20, 5)) reward = { title: 'إجابة صح', xp: 20, coins: 5, chest: 'chest_wood' }; } else recordPractice(curId); persist(); render(); };
  on('[data-confirm]', () => { const c0 = curLevel()?.ch; if (!c0 || c0.id === LIBRARY_NOTEBOOK_ID || c0.struct || c0.multi) return; if (c0.criteria.some((_, i) => !(ratings[i] >= 0))) { subMsg = 'قيّم كل المعايير الأول.'; render(); return; }
    if (!c0.criteria.some((_, i) => ratings[i] >= 1)) { logMistake(c0.id, 'selfreview', 'قيّمت كل المعايير "مش متحقق". المستوى ما خلصش'); persist(); subMsg = 'كل المعايير "مش متحقق"؟ ده معناه إن الإجابة محتاجة شغل. عدّل إجابتك وجرّب تاني، أو لو فيه معيار اتحقق جزئيًا غيّر تقييمه.'; render(); return; }
    const avg = c0.criteria.reduce((t, _, i) => t + ratings[i], 0) / c0.criteria.length; sv0().answers[curId + '#review'] = ratings.map(String); subMsg = ''; finish(c0, avg >= 1.5 ? 'strong' : avg >= .8 ? 'partial' : 'weak'); });
  on('[data-submit]', () => { const c0 = curLevel()?.ch; if (!c0) return; const ta = document.getElementById('ans') as HTMLTextAreaElement | null; if (ta) picks[0] = ta.value;
    if (c0.id === LIBRARY_NOTEBOOK_ID) {
      // Read all four relevant inputs together, including gaps, for field-specific feedback.
      const fields = Array.from(root.querySelectorAll<HTMLTextAreaElement>('[data-written]'));
      if (submitted || fields.length !== LIBRARY_NOTEBOOK_FIELDS.length) return;
      picks = fields.map(field => field.value);
      const result = gradeLibraryNotebook(picks);
      writtenNotes = result.notes;
      if (!result.passed) {
        attempts[curId] = (attempts[curId] ?? 0) + 1;
        logMistake(c0.id, 'written', 'إجابة دفتر المكتبة محتاجة مراجعة قبل ما تتسجل.');
        persist();
        subMsg = 'الإجابة لسه ما اتقبلتش. راجع الملاحظات تحت الخانات وحاول تاني. مفيش مكافأة قبل التصحيح.';
        render();
        return;
      }
      subMsg = ''; finish(c0, 'strong'); return;
    }
    if (c0.struct) {
      if (c0.struct.items.some((_, i) => !picks[i])) { subMsg = 'اختار إجابة لكل سطر الأول وبعدين سلّم.'; render(); return; }
      wrong = c0.struct.key.map((k, i) => picks[i] !== k);
      if (wrong.some(Boolean)) { attempts[curId] = (attempts[curId] ?? 0) + 1; lastFb = 'weak'; logMistake(c0.id, 'wrong', `${wrong.filter(Boolean).length} إجابة غلط. ${c0.hint ?? ''}`); persist(); subMsg = (c0.feedback?.weak ?? 'فيه إجابات غلط. راجع السيناريو وجرّب تاني.') + ` (${wrong.filter(Boolean).length} غلط. مفيش XP لحد ما تصح.)`; render(); return; }
      subMsg = ''; finish(c0, 'strong'); return; }
    if (c0.multi) {
      if (picks.length !== c0.multi.count) { subMsg = `اختار ${c0.multi.count} بالظبط.`; render(); return; }
      if (picks.some(p => !c0.multi!.key.includes(p))) { attempts[curId] = (attempts[curId] ?? 0) + 1; logMistake(c0.id, 'wrong', 'اختيار غلط في الاختيار المتعدد'); persist(); subMsg = (c0.feedback?.weak ?? 'اختيارك فيه غلط.') + ' (مفيش XP لحد ما تصح.)'; render(); return; }
      subMsg = ''; finish(c0, 'strong'); return; }
    if (hasTray(c0) && !(tags[curId] ?? []).some(t => t === 1)) { subMsg = 'علّم جملة واحدة على الأقل كدليل من السيناريو الأول.'; render(); return; }
    { const mc0 = mechOf(c0); if (mc0 && !mechOk(mc0, mech[curId] ?? [])) { subMsg = 'كمّل الخطوة اللي فوق الإجابة الأول (كل الخانات، وكلمتين على الأقل في النصوص' + (mc0.rank ? '، وترتيب مختلف في كل خانة' : '') + ').'; render(); return; } }
    if (!hasPracticeText(picks[0] ?? '')) { logMistake(c0.id, 'short', 'التسليم فاضي أو غير كافٍ للمراجعة'); persist(); subMsg = 'اكتب نقطة مفهومة ترد على المطلوب. مش لازم تطوّل، بس الفراغ أو تكرار نفس الكلمة مش كفاية للمراجعة.'; render(); return; }
    sv0().answers[curId] = [picks[0]]; if (mechOf(c0)) sv0().answers[curId + '#mech'] = [...(mech[curId] ?? [])]; if (hasTray(c0)) sv0().answers[curId + '#tags'] = (tags[curId] ?? []).map(String); persist(); subMsg = ''; reviewing = true; ratings = []; render(); });
  // idea
  on('[data-ielt]', b => { const id = b.dataset.ielt!; ideaEls = ideaEls.includes(id) ? ideaEls.filter(x => x !== id) : [...ideaEls, id]; ideaDone = false; render(); });
  root.querySelectorAll<HTMLInputElement>('[data-iline]').forEach(i => i.addEventListener('input', () => { ideaLines[i.dataset.iline!] = i.value; ideaDone = false; }));
  on('[data-bnav]', b => { ideaDrafts[briefIdx] = { els: ideaEls, lines: ideaLines }; const nx = (briefIdx + Number(b.dataset.bnav) + BRIEFS.length) % BRIEFS.length; const dr = ideaDrafts[nx]; ideaEls = dr ? dr.els : ['ins', 'mec']; ideaLines = dr ? dr.lines : {}; briefIdx = (briefIdx + Number(b.dataset.bnav) + BRIEFS.length) % BRIEFS.length; ideaDone = false; render(); });
  on('[data-iexec]', () => { if (ideaEls.filter(e => (ideaLines[e] ?? '').trim().split(/\s+/).filter(w => w.length > 1).length >= 3).length < 2) return; const sv = getSave(); sv.ideas.push({ brief: BRIEFS[briefIdx].id, lines: { ...ideaLines }, ts: Date.now() }); ideaDone = true; fx = 'crystal';
    recordPractice('idea:' + BRIEFS[briefIdx].id); persist(); render(); });
  // boss
  on('[data-brief]', () => { const t = document.getElementById('bans') as HTMLTextAreaElement | null; if (t) bossSave(curBoss).answers[bossSave(curBoss).stage] = t.value; showBrief = !showBrief; render(); });
  on('[data-bossgo]', () => {
    const t = document.getElementById('bans') as HTMLTextAreaElement; const c = chById(curBoss); const bs = bossSave(curBoss); const sv = getSave(); const n = bossStages(c).stages.length;
    bs.answers[bs.stage] = t.value;
    if (!hasPracticeText(t.value) || bs.answers.some((a, i) => i < bs.stage && a && a.trim() === t.value.trim())) { sv.hearts = Math.max(0, sv.hearts - 1); fx = 'dust'; bossMsg = 'الإجابة فاضية أو مش كفاية للمراجعة، أو مكررة من مرحلة قبلها. اكتب نقطة مفهومة خاصة بالمرحلة دي. خسرت قلب.';
      if (sv.hearts === 0) { bs.stage = 0; sv.hearts = MAX_HEARTS; bossMsg = 'القلوب خلصت. هتعيد نفس المستوى ده (البوس) من أول مرحلة فيه، وقلوبك اتجددت. إجاباتك لسه محفوظة تقدر تعدّلها. تقدمك في المستويات اللي قبله ما اتأثرش.'; } }
    else { bs.stage++; fx = bs.stage >= n ? 'burst' : 'slash'; bossMsg = ''; }
    persist(); render(); });
  on('[data-bossfinish]', () => { if (Array.from(root.querySelectorAll<HTMLInputElement>('[data-bchk]')).some(i => !i.checked)) return; const bs = bossSave(curBoss); bs.won = true; fx = 'burst'; recordPractice(curBoss); persist(); render(); });
  { const fb = root.querySelector<HTMLButtonElement>('[data-bossfinish]'); const bx = Array.from(root.querySelectorAll<HTMLInputElement>('[data-bchk]')); bx.forEach(i => i.addEventListener('change', () => { if (fb) fb.disabled = bx.some(x => !x.checked); })); }
  if (view === 'run') startRun();
  if (['realms', 'profile', 'skills', 'elements', 'gallery', 'idea', 'run'].includes(view)) root.querySelector('.view')?.classList.add('lb');
  if (view === 'map') startWalk(wctx);
  if (fx) { const f = fx; fx = ''; setTimeout(() => { root.querySelectorAll('.fx').forEach(e => e.remove()); void f; }, 900); }
  document.documentElement.dataset.view = view;
}
{ const q = new URLSearchParams(location.search); if (q.get('realm')) curRealm = q.get('realm') as RealmId; if (DEV && q.get('boss')) { curBoss = q.get('boss')!; view = 'bossfight'; } if (DEV && q.get('lv')) { curId = q.get('lv')!; view = 'challenge'; }
  if (DEV && q.get('ch')) { curId = q.get('ch')!; view = 'challenge'; if (q.get('done')) { submitted = true; picks = ['B', 'Unverified', 'Z']; } } if (q.get('tab')) gTab = q.get('tab')!; }
fit(); render();
void stage; void lvStats; void mapView;
if (__CQ_DEV__) (window as unknown as { __cq: unknown }).__cq = { order: () => ORDER.map(l => ({ k: l.key, boss: l.boss, ph: l.placeholder, kind: l.ch ? (l.key === LIBRARY_NOTEBOOK_ID ? 'written' : l.ch.struct ? 'select' : l.ch.multi ? 'multi' : 'open') : 'none', key: l.ch?.struct?.key ?? l.ch?.multi?.key, n: l.ch?.criteria.length })), dev: DEV };
