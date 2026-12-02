import type { RealmId } from './data';
import { REALMS, PLAYER, STATS, ELEMENTS, SKILLS, EDGES, type Realm } from './data';
import { CHALLENGES, byRealm, loadDone, markDone, type Challenge } from './content';
import { asset, WORLD_NAMES, WORLD_AR } from './assets';
import { icon, hero, scenery, island, peak, king, cliche } from './art';

type View = 'map' | 'realms' | 'profile' | 'skills' | 'elements' | 'idea' | 'boss' | 'run' | 'levels' | 'challenge';
const root = document.getElementById('game')!;
const stage = document.getElementById('stage')!;
let curRealm: RealmId = 'observation';
let curId = '';
let submitted = false;
let picks: string[] = [];
let view: View = (new URLSearchParams(location.search).get('view') as View) || 'map';

function fit(): void {
  // Portrait phones: rotate the 16:9 stage 90deg so it fills the screen (player turns the phone sideways, or we show it rotated).
  const portrait = innerHeight > innerWidth;
  const s = portrait ? Math.min(innerHeight / 1280, innerWidth / 720) : Math.min(innerWidth / 1280, innerHeight / 720);
  root.style.transform = `translate(-50%,-50%) ${portrait ? 'rotate(90deg) ' : ''}scale(${s})`;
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
    <div class="demoNav"><button data-go="idea">صناعة الفكرة</button><button data-go="boss">حارس التكرار</button><button data-go="run">مرحلة الملاحظة</button></div><button class="cta" data-go="realms">اختر عالمك القادم ◂</button></div>`;
}
function realmsView(): string {
  return `<div class="view panelbg"><h2>اختر عالمك القادم</h2><div class="cards">${REALMS.map(r => `
    <article class="rc ${r.state}" style="--c:${r.color};--g:${r.glow}">
      <div class="arch">${r.worlds.map(w => asset(`worlds/${w}.webp`) ? `<div class="wstrip"><img src="${asset(`worlds/${w}.webp`)}" alt=""><span>${WORLD_AR[w]} · ${WORLD_NAMES[w]}</span></div>` : '').join('') || `<svg viewBox="-130 -110 260 260"><g transform="scale(.9)">${island(r.id)}</g></svg>`}</div>
      <div class="ico">${icon(r.icon, r.color, 40)}</div><h3>${r.ar}</h3><small>${r.en}</small>
      <span class="rng" dir="ltr">${r.from} - ${r.to}</span><p>${r.worlds.length} عوالم · ${(r.to - r.from + 1)} مستوى</p>
      ${r.state === 'done' ? `<i class="mk ok">${icon('check', '#fff', 18)}</i><button class="go" data-realmgo="${r.id}">راجع</button>` : `<button class="go" data-realmgo="${r.id}">${r.state === 'current' ? 'كمّل' : 'ادخل'}</button>`}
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

function runView(): string {
  return `<div class="view run"><canvas id="rc" width="1280" height="720"></canvas>
    <div class="rhud"><span>${icon('bulb', '#fde047', 22)} <b id="bulbs">0/4</b></span><span id="rmsg">اجمع لمبات الأفكار وادخل البوابة</span></div>
    <div class="pad"><button id="bl">◀</button><button id="br">▶</button></div><button class="jump" id="bj">قفز</button></div>`;
}
function startRun(): void {
  const c = document.getElementById('rc') as HTMLCanvasElement | null; if (!c) return;
  const g = c.getContext('2d')!;
  const img = new Image(); img.src = asset('hero/hero.webp') ?? '';
  const plats = [[0, 600, 520, 120], [620, 600, 300, 120], [1020, 600, 260, 120], [330, 470, 150, 22], [700, 430, 170, 22], [900, 330, 150, 22]];
  let bulbs = [[400, 420], [770, 380], [960, 280], [1100, 540]].map(b => ({ x: b[0], y: b[1], got: false }));
  const p = { x: 230, y: 380, vx: 0, vy: 0, on: false, face: 1 }; const keys: Record<string, boolean> = {};
  const W = 56, H = 80;
  const kd = (e: KeyboardEvent, v: boolean) => { keys[e.key] = v; };
  addEventListener('keydown', e => kd(e, true)); addEventListener('keyup', e => kd(e, false));
  const hold = (id: string, k: string) => { const b = document.getElementById(id); if (!b) return; b.addEventListener('pointerdown', () => keys[k] = true); b.addEventListener('pointerup', () => keys[k] = false); b.addEventListener('pointerleave', () => keys[k] = false); };
  hold('bl', 'ArrowLeft'); hold('br', 'ArrowRight'); hold('bj', ' ');
  const portal = { x: 1180, y: 480 };
  let won = false;
  function step() {
    if (!document.getElementById('rc')) return;
    p.vx = ((keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0)) * 5; if (p.vx) p.face = Math.sign(p.vx);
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
    for (const [x, y, w, h] of plats) { g.fillStyle = '#5a3a22'; g.fillRect(x, y, w, h); g.fillStyle = '#4ea35a'; g.fillRect(x, y, w, 14); }
    for (const b of bulbs) if (!b.got) { g.fillStyle = '#fde04788'; g.beginPath(); g.arc(b.x, b.y, 30, 0, 7); g.fill(); g.fillStyle = '#fde047'; g.beginPath(); g.arc(b.x, b.y, 14, 0, 7); g.fill(); g.fillRect(b.x - 6, b.y + 12, 12, 10); }
    g.strokeStyle = bulbs.every(b => b.got) ? '#fbbf24' : '#7c6a3a'; g.lineWidth = 8; g.beginPath(); g.ellipse(portal.x + 30, portal.y + 60, 40, 70, 0, 0, 7); g.stroke();
    g.save(); if (p.face < 0) { g.translate(p.x + W, p.y); g.scale(-1, 1); g.drawImage(img, 0, 0, W, H); } else g.drawImage(img, p.x, p.y, W, H); g.restore();
  }
  img.onload = () => requestAnimationFrame(step);
}

function levelsView(): string {
  const r = REALMS.find(x => x.id === curRealm)!; const list = byRealm(curRealm); const done = loadDone();
  return `<div class="view panelbg"><h2 style="color:${r.color}">${r.ar} <small>${list.length} تحدي جاهز من ${r.to - r.from + 1} مستوى</small></h2>
    <div class="wbanner">${r.worlds.map(w => `<div class="wstrip big"><img src="${asset(`worlds/${w}.webp`) ?? ''}" alt=""><span>${WORLD_AR[w]} · ${WORLD_NAMES[w]}</span></div>`).join('')}</div>
    <p class="sub">كل التحديات مسودات من حزمة المحتوى، لسه مش معتمدة ولا متجربة.</p>
    <div class="lvl">${list.length ? list.map(c => `<button class="lvb ${c.boss ? 'boss' : ''} ${done[c.id] ? 'dn' : ''}" data-ch="${c.id}"><b>${c.boss ? 'Boss' : c.id}</b><span>${c.title}</span><small>${c.sector} · صعوبة ${c.difficulty}</small>${done[c.id] ? icon('check', '#4ade80', 20) : ''}</button>`).join('') : '<p class="empty">مفيش محتوى للعالم ده لسه</p>'}</div></div>`;
}
function challengeView(): string {
  const c = CHALLENGES.find(x => x.id === curId)!;
  const st = c.struct;
  const body = st ? `<div class="sx">${st.items.map((it, i) => `<div class="sxr"><span>${it.label}</span><select data-sel="${i}"><option value="">اختار…</option>${st.options.map(o => `<option ${picks[i] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>${submitted ? (picks[i] === st.key[i] ? '<i class="okm">✓</i>' : `<i class="nom">✗ ${st.key[i]}</i>`) : ''}</div>`).join('')}</div>`
    : `<textarea id="ans" placeholder="اكتب إجابتك هنا…">${picks[0] ?? ''}</textarea>`;
  const after = submitted ? `<div class="fb"><h4>راجع نفسك على المعايير</h4>${c.criteria.map(x => `<label><input type="checkbox"> ${x}</label>`).join('')}
    ${c.reference ? `<h4>إجابة مرجعية</h4><p>${c.reference}</p>` : ''}${c.traps.length ? `<h4>فخاخ شائعة</h4>${c.traps.map(t => `<p>• ${t}</p>`).join('')}` : ''}
    <p class="note">تقييم ذاتي فقط. مفيش تصحيح تلقائي للكتابة الحرة، والـXP مشاركة مش دليل إتقان.</p></div>` : '';
  return `<div class="view panelbg chal"><button class="back" data-go="levels">◂ رجوع</button><h2>${c.title} <small>${c.id} · ${c.status === 'draft' ? 'مسودة' : 'مرشح'}</small></h2>
    <div class="cardx"><p class="scn">${c.scenario}</p><p class="task"><b>المطلوب:</b> ${c.task}</p>${body}
    ${submitted ? '' : '<button class="exec2" data-submit="1">تسليم</button>'}${after}</div></div>`;
}
function render(): void {
  const body = { map: mapView, realms: realmsView, profile: profileView, skills: skillsView, elements: elementsView, idea: ideaView, boss: bossView, run: runView, levels: levelsView, challenge: challengeView }[view]();
  root.innerHTML = `${body}${side()}${hud()}`;
  root.querySelectorAll<HTMLElement>('[data-go]').forEach(b => b.addEventListener('click', () => { view = b.dataset.go as View; render(); }));
  root.querySelectorAll<HTMLElement>('[data-realm]').forEach(b => b.addEventListener('click', () => { view = 'realms'; render(); }));
  root.querySelectorAll<HTMLElement>('[data-pick]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.pick!; picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id].slice(0, 7); done = false; render(); }));
  root.querySelectorAll<HTMLElement>('[data-exec]').forEach(b => b.addEventListener('click', () => { if (picked.length >= 2) { done = true; render(); } }));
  root.querySelectorAll<HTMLElement>('[data-ans]').forEach(b => b.addEventListener('click', () => { const ok = OPTS[Number(b.dataset.ans)][1]; if (ok) { bossHp = Math.max(0, bossHp - 35); bossMsg = bossHp === 0 ? 'الحارس انهار! اتكسر الكليشيه 🎉' : 'ضربة موفقة! الحارس بيرد بكليشيه تاني…'; } else { heroHp = Math.max(0, heroHp - 1); bossMsg = 'ده نفس الكليشيه. جرّب تبدأ من إنسايت حقيقي.'; } render(); }));
  root.querySelectorAll<HTMLElement>('[data-realmgo]').forEach(b => b.addEventListener('click', () => { curRealm = b.dataset.realmgo as RealmId; view = 'levels'; render(); }));
  root.querySelectorAll<HTMLElement>('[data-ch]').forEach(b => b.addEventListener('click', () => { curId = b.dataset.ch!; submitted = false; picks = []; view = 'challenge'; render(); }));
  root.querySelectorAll<HTMLSelectElement>('[data-sel]').forEach(b => b.addEventListener('change', () => { picks[Number(b.dataset.sel)] = b.value; }));
  root.querySelectorAll<HTMLElement>('[data-submit]').forEach(b => b.addEventListener('click', () => { const ta = document.getElementById('ans') as HTMLTextAreaElement | null; if (ta) picks[0] = ta.value; submitted = true; markDone(curId); render(); }));
  if (view === 'run') startRun();
  document.documentElement.dataset.view = view;
}
{ const q = new URLSearchParams(location.search); if (q.get('realm')) curRealm = q.get('realm') as RealmId; if (q.get('ch')) { curId = q.get('ch')!; if (q.get('done')) { submitted = true; picks = ['B', 'Unverified', 'Z']; } } }
fit(); render();
void stage;
