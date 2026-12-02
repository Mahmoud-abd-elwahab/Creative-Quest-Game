import { REALMS, PLAYER, STATS, ELEMENTS, SKILLS, EDGES, type Realm } from './data';
import { icon, hero, scenery, island, peak, king, cliche } from './art';

type View = 'map' | 'realms' | 'profile' | 'skills' | 'elements' | 'idea' | 'boss';
const root = document.getElementById('game')!;
const stage = document.getElementById('stage')!;
let view: View = (new URLSearchParams(location.search).get('view') as View) || 'map';

function fit(): void {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  root.style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fit);

const POS: Record<string, [number, number, number]> = {
  observation: [430, 515, .78], insight: [430, 270, .78], ideation: [730, 405, .86], strategy: [1030, 270, .78], execution: [1030, 515, .78], peak: [740, 120, .8],
};
const MENU: [View, string, string, string][] = [
  ['map', 'الخريطة', 'map', ''], ['skills', 'المهارات', 'skills', ''], ['elements', 'المخزون', 'bag', ''],
  ['daily' as View, 'التحديات اليومية', 'list', '!'], ['library' as View, 'المكتبة الإبداعية', 'book', ''],
];

function hud(): string {
  const p = PLAYER;
  return `<header class="hud">
    <div class="logo"><div class="logoEn">CREATIVE<br><span>QUEST</span></div><div class="logoAr">رحلة المبدع</div></div>
    <button class="avatar" data-go="profile" aria-label="الشخصية"><div class="face">${hero(.34)}</div></button>
    <div class="xpbox"><div class="lv">Lv. ${p.level}</div><div class="xpbar"><i style="width:${p.xp / p.xpMax * 100}%"></i></div><small>XP ${p.xp.toLocaleString('en')} / ${p.xpMax.toLocaleString('en')}</small></div>
    <div class="res"><span class="pill">${icon('bolt', '#fbbf24', 18)}<b>${p.energy}/${p.energyMax}</b><em>+</em></span>
    <span class="pill"><span class="coin"></span><b>${p.coins.toLocaleString('en')}</b><em>+</em></span>
    <span class="pill">${icon('gem', '#c084fc', 18)}<b>${p.gems}</b><em>+</em></span>
    <button class="gear" aria-label="الإعدادات">${icon('gear', '#e5e7eb', 22)}</button></div>
  </header>`;
}
function side(): string {
  return `<nav class="side">${MENU.map(([v, label, ic, badge]) => `<button class="${v === view ? 'on' : ''}" ${['map','skills','elements'].includes(v) ? `data-go="${v}"` : 'data-soon="1" title="قريبًا"'}>${icon(ic, v === view ? '#7dd3fc' : '#cbd5e1', 24)}<span>${label}</span>${badge ? `<i class="badge">${badge}</i>` : ''}</button>`).join('')}
    <button data-soon="1" title="قريبًا">${icon('trophy', '#cbd5e1', 24)}<span>الإنجازات</span></button></nav>`;
}
function realmLabel(r: Realm): string {
  const [x, y] = POS[r.id];
  const mark = r.state === 'done' ? `<i class="mk ok">${icon('check', '#fff', 18)}</i>` : '';
  return `<button class="rl ${r.state}" data-realm="${r.id}" style="left:${x}px;top:${y + 78}px;--c:${r.color}">${mark}
    <b>${r.ar}</b><small>${r.en}</small><small class="rng" dir="ltr">(${r.from} - ${r.to})</small></button>
    <div class="badgeIc" style="left:${x - 14}px;top:${y - 96}px;--c:${r.color}">${icon(r.icon, r.color, 30)}</div>`;
}
function mapView(): string {
  const order = ['observation', 'insight', 'ideation', 'strategy', 'execution', 'peak'];
  const pts = order.map(k => `${POS[k][0]},${POS[k][1] + 20}`).join(' ');
  const isl = REALMS.map(r => { const [x, y, s] = POS[r.id]; return `<g class="isl" transform="translate(${x} ${y}) scale(${s})">${island(r.id)}</g>`; }).join('');
  const [px, py, ps] = POS.peak;
  return `<div class="view map"><svg viewBox="0 0 1280 720" class="bg">${scenery()}
    <polyline points="${pts}" fill="none" stroke="#f5e6b8" stroke-width="7" stroke-dasharray="2 14" stroke-linecap="round" opacity=".9"/>
    ${isl}<g class="isl" transform="translate(${px} ${py}) scale(${ps})" opacity=".92">${peak()}</g></svg>
    ${REALMS.map(realmLabel).join('')}
    <button class="rl locked" style="left:${px}px;top:${py + 80}px;--c:#c4b5fd">${icon('lock', '#e9d5ff', 18)}<b>قمة الإبداع</b><small>Creative Peak</small></button>
    <div class="heroOnMap" style="left:${POS.ideation[0] - 215}px;top:${POS.ideation[1] - 60}px">${hero(.9)}</div>
    <div class="demoNav"><button data-go="idea">صناعة الفكرة</button><button data-go="boss">حارس التكرار</button></div><button class="cta" data-go="realms">اختر عالمك القادم ◂</button></div>`;
}
function realmsView(): string {
  return `<div class="view panelbg"><h2>اختر عالمك القادم</h2><div class="cards">${REALMS.map(r => `
    <article class="rc ${r.state}" style="--c:${r.color};--g:${r.glow}">
      <div class="arch"><svg viewBox="-130 -110 260 260"><g transform="scale(.9)">${island(r.id)}</g></svg></div>
      <div class="ico">${icon(r.icon, r.color, 40)}</div><h3>${r.ar}</h3><small>${r.en}</small>
      <span class="rng" dir="ltr">${r.from} - ${r.to}</span><p>${r.worlds.length} عوالم · ${(r.to - r.from + 1)} مستوى</p>
      ${r.state === 'done' ? `<i class="mk ok">${icon('check', '#fff', 18)}</i>` : `<button class="go">${r.state === 'current' ? 'كمّل' : 'ادخل'}</button>`}
    </article>`).join('')}</div></div>`;
}
function profileView(): string {
  return `<div class="view panelbg profile"><div class="ph">${hero(2.1)}</div><div class="pi"><h2>الشخصية</h2><h3>${PLAYER.name} <em>Lv. ${PLAYER.level}</em></h3>
    <div class="xpbar big"><i style="width:${PLAYER.xp / PLAYER.xpMax * 100}%"></i></div>
    ${STATS.map(s => `<div class="stat">${icon(s.icon, s.color, 26)}<span>${s.ar}</span><div class="bar"><i style="width:${s.v}%;background:${s.color}"></i></div><b>${s.v}</b></div>`).join('')}</div></div>`;
}
function skillsView(): string {
  const byId = Object.fromEntries(SKILLS.map(s => [s.id, s]));
  const lines = EDGES.map(([a, b]) => { const A = byId[a], B = byId[b]; const on = A.on && B.on; return `<line x1="${A.x}%" y1="${A.y}%" x2="${B.x}%" y2="${B.y}%" stroke="${on ? '#fbbf24' : '#475569'}" stroke-width="4" ${on ? 'filter="url(#gl)"' : ''}/>`; }).join('');
  return `<div class="view panelbg"><h2>شجرة المهارات</h2><div class="tree"><svg class="lines"><defs><filter id="gl"><feGaussianBlur stdDeviation="2"/></filter></defs>${lines}</svg>
    ${SKILLS.map(s => `<div class="node ${s.on ? 'on' : 'off'}" style="left:${s.x}%;top:${s.y}%">${icon(s.icon, s.on ? '#fde68a' : '#94a3b8', 34)}<small>${s.ar}</small></div>`).join('')}</div></div>`;
}
function elementsView(): string {
  return `<div class="view panelbg"><h2>عناصر الإبداع <small>(Creative Elements)</small></h2><div class="grid">${ELEMENTS.map(e => `
    <article class="el" style="--c:${e.color}">${icon(e.icon, e.color, 52)}<h3>${e.ar}</h3><small>${e.en}</small><span>Lv. ${e.lv}</span></article>`).join('')}</div></div>`;
}

const TRAY = [
  { id: 'sport', ar: 'رياضة', color: '#22c55e', icon: 'trophy' }, { id: 'wallet', ar: 'دفع إلكتروني', color: '#f59e0b', icon: 'bag' },
  { id: 'youth', ar: 'شباب', color: '#38bdf8', icon: 'people' }, { id: 'music', ar: 'موسيقى', color: '#c084fc', icon: 'star' },
  { id: 'family', ar: 'عيلة', color: '#fb7185', icon: 'people' }, { id: 'save', ar: 'توفير', color: '#4ade80', icon: 'bars' },
];
let picked: string[] = ['sport', 'wallet', 'youth'];
let done = false;
const IDEAS: Record<string, string> = { 'sport+wallet+youth': 'ادفع وإنت في المدرج: تذكرة الماتش جوه المحفظة وجوايز للشباب على كل تشجيع' };
function ideaView(): string {
  const key = [...picked].sort().join('+');
  const title = IDEAS[['sport', 'wallet', 'youth'].filter(x => picked.includes(x)).join('+')] ?? (picked.length >= 2 ? 'فكرة جديدة من ' + picked.map(id => TRAY.find(t => t.id === id)!.ar).join(' + ') : 'اختار عنصرين على الأقل');
  void key;
  const chip = (id: string) => { const t = TRAY.find(x => x.id === id)!; return `<div class="chip" style="--c:${t.color}">${icon(t.icon, t.color, 44)}<b>${t.ar}</b></div>`; };
  const eq = picked.slice(0, 3).map(chip).join('<span class="op">+</span>');
  return `<div class="view panelbg idea"><h2>صناعة الفكرة</h2><p class="sub">ادمج العناصر المناسبة لتكوين فكرة فريدة</p>
    <div class="eq">${eq || '<span class="empty">اختار عناصر من تحت</span>'}<span class="op">=</span><div class="result ${picked.length >= 2 ? 'ok' : ''}">${icon('trophy', '#fde047', 56)}<small>${title}</small></div></div>
    <div class="slots">${Array.from({ length: 7 }, (_, i) => `<div class="slot">${picked[i] ? `<span>${TRAY.find(t => t.id === picked[i])!.ar}</span>` : ''}</div>`).join('')}</div>
    <div class="tray">${TRAY.map(t => `<button class="tc ${picked.includes(t.id) ? 'sel' : ''}" data-pick="${t.id}" style="--c:${t.color}">${icon(t.icon, t.color, 30)}<span>${t.ar}</span></button>`).join('')}</div>
    <button class="exec ${picked.length >= 2 ? '' : 'dis'}" data-exec="1">${done ? 'تم تنفيذ الفكرة ✓' : 'نفذ الفكرة ◂'}</button></div>`;
}
let bossHp = 70, heroHp = 4, bossMsg = 'الحارس بيقول: "أي إعلان رمضاني لازم فيه فانوس وعيلة على الفطار!" إيه أقوى رد؟';
const OPTS = [['نكرر نفس المشهد بس بألوان أحلى', false], ['نبدأ من حقيقة جديدة عن الجمهور ونقلب التوقع', true], ['نضيف مشاهير ونخلص', false]] as [string, boolean][];
function bossView(): string {
  return `<div class="view boss"><div class="bossbg"></div>
    <div class="bhud"><div class="bname"><b>حارس التكرار</b><small>The Cliché King</small></div><div class="hpbar"><i style="width:${bossHp}%"></i></div>
    <div class="hearts">${Array.from({ length: 4 }, (_, i) => `<span class="${i < heroHp ? 'f' : ''}">♥</span>`).join('')}</div></div>
    <div class="bking">${king()}</div>
    <div class="cl c1">${cliche(0)}</div><div class="cl c2">${cliche(1)}</div><div class="cl c3">${cliche(2)}</div>
    <div class="bhero">${hero(1.5)}<div class="spark"></div></div>
    <div class="qbox"><p>${bossMsg}</p><div class="opts">${OPTS.map((o, i) => `<button data-ans="${i}">${o[0]}</button>`).join('')}</div></div></div>`;
}
function render(): void {
  const body = { map: mapView, realms: realmsView, profile: profileView, skills: skillsView, elements: elementsView, idea: ideaView, boss: bossView }[view]();
  root.innerHTML = `${body}${side()}${hud()}`;
  root.querySelectorAll<HTMLElement>('[data-go]').forEach(b => b.addEventListener('click', () => { view = b.dataset.go as View; render(); }));
  root.querySelectorAll<HTMLElement>('[data-realm]').forEach(b => b.addEventListener('click', () => { view = 'realms'; render(); }));
  root.querySelectorAll<HTMLElement>('[data-pick]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.pick!; picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id].slice(0, 7); done = false; render(); }));
  root.querySelectorAll<HTMLElement>('[data-exec]').forEach(b => b.addEventListener('click', () => { if (picked.length >= 2) { done = true; render(); } }));
  root.querySelectorAll<HTMLElement>('[data-ans]').forEach(b => b.addEventListener('click', () => { const ok = OPTS[Number(b.dataset.ans)][1]; if (ok) { bossHp = Math.max(0, bossHp - 35); bossMsg = bossHp === 0 ? 'الحارس انهار! اتكسر الكليشيه 🎉' : 'ضربة موفقة! الحارس بيرد بكليشيه تاني…'; } else { heroHp = Math.max(0, heroHp - 1); bossMsg = 'ده نفس الكليشيه. جرّب تبدأ من إنسايت حقيقي.'; } render(); }));
  document.documentElement.dataset.view = view;
}
fit(); render();
void stage;
