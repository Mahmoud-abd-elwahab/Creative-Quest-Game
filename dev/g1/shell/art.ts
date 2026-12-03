import { asset } from './assets';
const ICON_MAP: Record<string, string> = { eye: 'observation', brain: 'insight', bulb: 'hint', target: 'direction', clap: 'campaign', cube: 'concept', image: 'mechanisms', bars: 'evidence', people: 'audience', lock: 'lock', map: 'map', skills: 'quests', bag: 'inventory', list: 'quests', book: 'book', trophy: 'achievements', gear: 'settings', bolt: 'energy', gem: 'gem', check: 'complete', star: 'xp' };
// Procedural vector art. Every icon/scene is code so real art can replace these later by file.
const P = (d: string, extra = '') => `<path d="${d}" ${extra}/>`;
export function icon(name: string, color = '#fff', size = 28): string {
  const real = asset(`icons/${ICON_MAP[name] ?? name}.webp`);
  if (real) return `<img class="ic" src="${real}" width="${size}" height="${size}" alt="">`;
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
  const b: Record<string, string> = {
    eye: P('M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z') + '<circle cx="12" cy="12" r="3.2"/>',
    brain: P('M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 5 1V5a2 2 0 0 0-2-1z') + P('M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-5 1V5a2 2 0 0 1 2-1z'),
    bulb: P('M9 18h6M10 21h4') + P('M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z'),
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="' + color + '"/>',
    clap: P('M3 10h18v10H3zM3 10l3-5 3 5M9 10l3-5 3 5M15 10l3-5 3 5'),
    cube: P('M12 2l9 5v10l-9 5-9-5V7z') + P('M3 7l9 5 9-5M12 12v10'),
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.7"/>' + P('M21 16l-5-5-9 9'),
    bars: P('M5 20V12M12 20V5M19 20V9'),
    people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/>' + P('M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 5.5 2 6 5.5'),
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/>' + P('M8 11V8a4 4 0 0 1 8 0v3'),
    map: P('M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z') + P('M9 4v14M15 6v14'),
    skills: '<circle cx="12" cy="12" r="3"/>' + P('M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'),
    bag: P('M5 8h14l-1 12H6z') + P('M9 8a3 3 0 0 1 6 0'),
    list: '<rect x="4" y="3" width="16" height="18" rx="2"/>' + P('M8 8h8M8 12h8M8 16h5'),
    book: P('M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z'),
    trophy: P('M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M10 18h4'),
    gear: '<circle cx="12" cy="12" r="3"/>' + P('M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1'),
    bolt: P('M13 2L4 14h7l-1 8 9-12h-7z', `fill="${color}"`),
    gem: P('M6 3h12l4 6-10 12L2 9z', `fill="${color}" fill-opacity=".35"`) + P('M2 9h20M9 3l-2 6 5 12 5-12-2-6'),
    check: P('M5 12l5 5 9-10'),
    star: P('M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.3l1-6.2L3 9.7l6.2-.9z'),
  };
  return `<svg ${s}>${b[name] ?? ''}</svg>`;
}
const CAPE = '#e23b3b';
export function hero(scale = 1, flip = false): string {
  const real = asset('hero/px_stand.webp');
  if (real) return `<img class="hero" src="${real}" height="${Math.round(170 * scale)}" style="width:auto;${flip ? 'transform:scaleX(-1)' : ''}" alt="">`;
  return `<svg class="hero" viewBox="0 0 120 170" width="${120 * scale}" height="${170 * scale}" style="${flip ? 'transform:scaleX(-1)' : ''}">
  <ellipse cx="60" cy="162" rx="30" ry="6" fill="#000" opacity=".3"/>
  <path d="M38 62 C20 90 24 120 30 140 L52 120 Z" fill="${CAPE}"/><path d="M38 62 C30 82 30 100 34 118 L48 100 Z" fill="#b82a2a"/>
  <rect x="42" y="112" width="14" height="42" rx="5" fill="#3b4a6b"/><rect x="62" y="112" width="14" height="42" rx="5" fill="#34425f"/>
  <rect x="38" y="148" width="22" height="12" rx="5" fill="#4a2f1d"/><rect x="62" y="148" width="22" height="12" rx="5" fill="#4a2f1d"/>
  <rect x="36" y="58" width="48" height="60" rx="14" fill="#5b4636"/><rect x="36" y="86" width="48" height="8" fill="#2c2118"/><rect x="56" y="84" width="8" height="12" rx="2" fill="#e6b84a"/>
  <rect x="30" y="64" width="16" height="42" rx="7" fill="#7a5a44"/><rect x="74" y="64" width="16" height="42" rx="7" fill="#7a5a44"/>
  <circle cx="38" cy="108" r="6" fill="#e8b48a"/><circle cx="82" cy="108" r="6" fill="#e8b48a"/>
  <rect x="26" y="64" width="22" height="46" rx="8" fill="#8a6a2a" opacity=".0"/>
  <path d="M42 58 Q60 70 78 58 L78 66 Q60 78 42 66Z" fill="${CAPE}"/>
  <rect x="50" y="46" width="20" height="14" rx="5" fill="#e8b48a"/>
  <ellipse cx="60" cy="34" rx="21" ry="23" fill="#f0c49c"/>
  <path d="M38 32 C36 8 60 4 70 10 C84 14 84 30 82 34 C78 24 70 20 60 22 C50 22 42 26 38 32Z" fill="#1c1a22"/>
  <path d="M40 24 L34 10 L48 18Z M52 14 L50 2 L62 12Z M66 12 L72 1 L76 15Z" fill="#1c1a22"/>
  <circle cx="52" cy="34" r="2.6" fill="#1c1a22"/><circle cx="68" cy="34" r="2.6" fill="#1c1a22"/><path d="M54 44 Q60 48 66 44" stroke="#8a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M82 70 L96 130 L82 134Z" fill="#6b4a2a"/><rect x="78" y="76" width="20" height="46" rx="8" fill="#6b4a2a"/>
  </svg>`;
}
export function cloud(x: number, y: number, s: number, o = .85): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="0" rx="60" ry="18" fill="#fff"/><ellipse cx="-25" cy="-12" rx="28" ry="20" fill="#fff"/><ellipse cx="18" cy="-16" rx="32" ry="22" fill="#fff"/></g>`;
}
function tree(x: number, y: number, s: number, c = '#2f8f4e'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="0" width="6" height="14" fill="#5a3a22"/><path d="M0-34 L16 0 H-16Z" fill="${c}"/><path d="M0-48 L12-18 H-12Z" fill="${c}" opacity=".85"/></g>`;
}
// One floating island per realm, drawn in local coords (about 260x200).
export function island(id: string): string {
  const base = (top: string, side: string) => `<ellipse cx="13" cy="65" rx="119" ry="27" fill="#091e28" opacity=".37"/><path d="M-120 25h240v20L81 74 16 89l-76-6-60-31Z" fill="${side}"/><path d="M-120 37l59 30 76 8 67-16 38-24v10L81 74 16 89l-76-6-60-31Z" fill="#102433" opacity=".43"/><path d="M-119 42l58 23 76 9 63-14" fill="none" stroke="#fff" stroke-opacity=".21" stroke-width="2"/><path d="M-120 29l26-28 57-19h78l59 18 20 27-38 27-65 15-77-6Z" fill="${top}" stroke="#fff" stroke-opacity=".36" stroke-width="2"/><path d="M-120 29l26-28 57-19h78l59 18-62-12h-72L-88 5Z" fill="#fff" opacity=".19"/>`;
  const trees = [-80, -60, 70, 92, 54].map((x, i) => tree(x, 20 + (i % 2) * 8, .8)).join('');
  switch (id) {
    case 'observation': return base('#6fbf5f', '#7a5638') + trees + `<g><path d="M-34-12H32v42h-66Z" fill="#c78c5c"/><path d="M32-12l24-12v42L32 30Z" fill="#805044"/><path d="M-41-11 0-45l25-11 31 33-25 14Z" fill="#793f39"/><path d="M-41-11 0-45l41 34Z" fill="#b7624b"/><path d="M0-45l25-11 36 31-20 14Z" fill="#87463f"/><path d="M-36 29h72l18-9" stroke="#e3ab73" fill="none" stroke-width="2"/><rect x="-8" y="8" width="16" height="22" fill="#3e2925"/><rect x="-25" y="5" width="10" height="10" fill="#f5ca8a"/></g>`;
    case 'insight': return base('#6a5aa8', '#4a3a78') + [-70, -30, 10, 46, 80].map((x, i) => `<rect x="${x - 12}" y="${-30 - i * 8 + (i % 2) * 10}" width="24" height="${64 + i * 8}" fill="#2e2a5e"/><rect x="${x - 8}" y="${-24 - i * 8 + (i % 2) * 10}" width="6" height="8" fill="#e879f9"/><rect x="${x + 2}" y="${-10 - i * 8 + (i % 2) * 10}" width="6" height="8" fill="#67e8f9"/>`).join('');
    case 'ideation': return base('#5aa86a', '#7a5638') + `<path d="M-60 24 L-60 -20 L-40 -30 L-40 -50 L-20 -34 L0 -70 L20 -34 L40 -50 L40 -30 L60 -20 L60 24Z" fill="#b9a4d6"/><path d="M-6 24 V-6 a6 6 0 0 1 12 0 V24Z" fill="#4a3a6a"/><circle cx="0" cy="-78" r="9" fill="#fde68a"/>` + trees;
    case 'strategy': return base('#c7573a', '#6a2e22') + `<path d="M-90 24-30-50l22 34L20-64l70 88Z" fill="#925347"/><path d="M-90 24-30-50l-3 47 21 27ZM3 24l17-88 17 46 19 42Z" fill="#c27556"/><path d="M20-64 8-34l22-6Z" fill="#edac73"/><path d="M37-18l53 42H56Z" fill="#6d3c3c"/>` + `<circle cx="20" cy="-70" r="7" fill="#fcd34d"/>`;
    default: return base('#8aa0b8', '#4a5a6a') + [-60, -22, 18, 56].map((x, i) => `<rect x="${x - 14}" y="${-20 - i * 9}" width="28" height="${52 + i * 9}" fill="#3a4658"/><rect x="${x - 9}" y="${-14 - i * 9}" width="18" height="6" fill="#7dd3fc"/>`).join('') + `<rect x="60" y="-6" width="30" height="24" fill="#111827"/><path d="M60-6h30v8H60z" fill="#e5e7eb"/>`;
  }
}
export function peak(): string {
  return `<path d="M-90 30 Q-70 0 0 -4 Q70 0 90 30 Q60 60 20 86 Q0 100 -6 108 Q-30 76 -66 56Z" fill="#6b5a8e"/><ellipse cx="0" cy="22" rx="92" ry="28" fill="#9c8ac4"/>
  <path d="M-50 24 V-30 L-36 -42 V-70 L-20 -52 L0 -100 L20 -52 L36 -70 V-42 L50 -30 V24Z" fill="#d9c9f0"/><path d="M-6 24 V-4 a6 6 0 0 1 12 0 V24Z" fill="#6b4fa0"/><circle cx="0" cy="-60" r="54" fill="#f0abfc" opacity=".16"/>`;
}
export function scenery(): string {
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8dd8"/><stop offset=".55" stop-color="#9fc4f0"/><stop offset="1" stop-color="#f6d5c4"/></linearGradient>
  <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7d1"/><stop offset="1" stop-color="#fff7d1" stop-opacity="0"/></radialGradient></defs>
  <rect width="1280" height="720" fill="url(#sky)"/><circle cx="640" cy="120" r="220" fill="url(#sun)"/>` +
    [[120, 90, 1.2], [1040, 150, 1.4], [300, 560, 1.6], [980, 600, 1.5], [620, 660, 1.8], [60, 360, 1]].map(c => cloud(c[0], c[1], c[2])).join('');
}
export function king(): string {
  return `<svg viewBox="0 0 300 340" width="300" height="340"><defs><radialGradient id="kg" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#1e1038"/></radialGradient></defs>
  <ellipse cx="150" cy="320" rx="110" ry="14" fill="#000" opacity=".4"/>
  <path d="M40 330 C20 220 50 120 150 110 C250 120 280 220 260 330Z" fill="url(#kg)" stroke="#a78bfa" stroke-width="3"/>
  <path d="M70 160 Q40 220 60 280 Q90 230 100 180Z M230 160 Q260 220 240 280 Q210 230 200 180Z" fill="#2a1a52"/>
  <ellipse cx="150" cy="130" rx="62" ry="68" fill="#2b1650" stroke="#a78bfa" stroke-width="3"/>
  <path d="M96 78 L106 28 L128 62 L150 18 L172 62 L194 28 L204 78Z" fill="#fbbf24" stroke="#92400e" stroke-width="3"/><circle cx="150" cy="40" r="6" fill="#ef4444"/><circle cx="110" cy="46" r="5" fill="#38bdf8"/><circle cx="190" cy="46" r="5" fill="#38bdf8"/>
  <ellipse cx="125" cy="128" rx="13" ry="9" fill="#e9d5ff"/><ellipse cx="175" cy="128" rx="13" ry="9" fill="#e9d5ff"/><circle cx="125" cy="128" r="5" fill="#f43f5e"/><circle cx="175" cy="128" r="5" fill="#f43f5e"/>
  <path d="M118 168 Q150 190 182 168" stroke="#e9d5ff" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M30 230 q-24 -26 -4 -52 q22 -6 34 22 l16 32 q-22 12 -46 -2z M270 230 q24 -26 4 -52 q-22 -6 -34 22 l-16 32 q22 12 46 -2z" fill="#3b2268" stroke="#a78bfa" stroke-width="3"/></svg>`;
}
export function cliche(kind: number): string {
  const sc = ['<circle cx="40" cy="30" r="10" fill="#fde047"/><path d="M0 70 L25 40 L45 60 L60 45 L80 70Z" fill="#16a34a"/>', '<path d="M40 20 L40 55M40 30 Q20 20 10 30M40 30 Q60 20 70 30" stroke="#16a34a" stroke-width="5" fill="none"/><rect x="0" y="62" width="80" height="12" fill="#fcd34d"/>', '<circle cx="40" cy="40" r="22" fill="#fb7185"/><circle cx="32" cy="36" r="4" fill="#fff"/><circle cx="48" cy="36" r="4" fill="#fff"/><path d="M30 48 Q40 58 50 48" stroke="#fff" stroke-width="3" fill="none"/>'];
  return `<svg viewBox="0 0 80 80" width="110" height="100"><rect x="2" y="2" width="76" height="76" rx="6" fill="#c7d2fe" stroke="#fff" stroke-width="4"/>${sc[kind % 3]}</svg>`;
}
