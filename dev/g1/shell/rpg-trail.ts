// Low-poly campaign: projected geometry is decorative; actor and encounter coordinates are world-space floor pixels.
import { type Point, type TrailRoom } from './campaign-map';

export const TRAIL = new URLSearchParams(location.search).get('rpg') === '1';
type Shade = [top: string, front: string, side: string];
function prism(x: number, y: number, w: number, d: number, h: number, c: Shade): string {
  return `<path d="M${x} ${y-h}l${d} ${-d*.5}h${w}l${-d} ${d*.5}Z" fill="${c[0]}"/><path d="M${x} ${y-h}h${w}v${h}h${-w}Z" fill="${c[1]}"/><path d="M${x+w} ${y-h}l${d} ${-d*.5}v${h}l${-d} ${d*.5}Z" fill="${c[2]}"/>`;
}
function landmark(room: TrailRoom, x: number, y: number, scale: number): string {
  const [sky,haze,ridge,floor,shadow,road,light] = room.palette;
  const c: Shade = [haze,ridge,shadow], trim: Shade = [light,road,sky];
  const roof = `<path d="M-52-62-2-109 53-64 85-82 33-127-2-109Z" fill="${light}"/><path d="M-52-62-2-109 53-64Z" fill="${ridge}"/>`;
  const crystal = `<path d="M-42-21-9-112 38-66 49-15-7 7-42-5Z" fill="${haze}"/><path d="M-9-112-3-42-7 7-42-5-42-21Z" fill="${light}"/><path d="M-9-112 38-66 49-15-7 7-3-42Z" fill="${ridge}"/>`;
  const body = {
    library: prism(-58,2,102,40,41,c)+[-43,-13,17].map(x => prism(x,-27,10,11,45,trim)).join('')+roof+`<path d="M-51-58h101v-7H-51Z" fill="${road}"/><path d="M-49-6h92v8h-92Z" fill="${shadow}"/>`,
    coffee: prism(-46,2,88,26,45,c)+`<path d="M-49-43H51L69-70H-26Z" fill="${light}"/><path d="M-51-45h101v15H-51Z" fill="${road}"/><path d="M-45-45h17v15h-17Zm36 0H8v15H-9Zm35 0h17v15H26Z" fill="${haze}"/>`,
    market: prism(-44,2,92,23,30,c)+`<path d="M-58-36H60L6-102Z" fill="${light}"/><path d="M-36-36H6V-102Z" fill="${ridge}"/><path d="M50-36H6V-102Z" fill="${road}"/>`,
    ravine: `<path d="M-70 2-41-64-15-60 1-117l54 22 22 100Z" fill="${ridge}"/><path d="M-41-64-15-60 1-117 15-67-18 5-51 5Z" fill="${haze}"/><path d="M1-117 15-67 54-33 77 5 55-95Z" fill="${shadow}"/>`,
    crystals: `<g transform="translate(45 -3) scale(.64)">${crystal}</g>`+crystal,
    citadel: prism(-52,2,100,36,78,c)+[-43,-10,23].map(x => prism(x,-75,15,11,21,trim)).join('')+`<path d="M-15 1v-34l15-13 16 13v34Z" fill="${sky}"/>`,
    forge: prism(-55,1,108,34,53,c)+prism(22,-28,18,21,70,trim)+`<path d="M-30 0v-24l19-20 18 20v24Z" fill="${shadow}"/><path d="M-24 0l13-28 11 28Z" fill="${light}"/><path d="M38-103l12-26-19-13-10 20Z" fill="${haze}" opacity=".46"/>`,
    islands: `<path d="M-68-45-26-63H45l31 20-36 68-65-13Z" fill="${shadow}"/><path d="M-68-45-26-63H45l31 20-41 21h-66Z" fill="${haze}"/><path d="M-26-63-4-115l25 57-24 20Z" fill="${light}"/><path d="M-4-115l25 57-24 20Z" fill="${ridge}"/>`,
    gallery: prism(-57,2,111,37,74,c)+`<path d="M-43-69h25v50h-25Z" fill="${light}"/><path d="M-10-60h24v50h-24Z" fill="${sky}"/><path d="M21-69h25v50h-25Z" fill="${floor}"/>`,
    summit: `<path d="M-82 4-15-119 10-91 28-113 85 4Z" fill="${ridge}"/><path d="M-44-66-15-119 10-91 28-113 56-54 25-67 18-53-9-74-26-57Z" fill="${light}"/><path d="M-15-119-14-63 9 4-82 4Z" fill="${haze}"/>`,
  }[room.landmark];
  return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="9" cy="2" rx="82" ry="14" fill="#121a2b" opacity=".44"/>${body}</g>`;
}

export function trailGround(room: TrailRoom): string {
  const [sky,haze,ridge,floor,shadow,road,light] = room.palette;
  const route = [room.spawn, ...room.stages.map(s => s.p), room.gate].map(p => p.join(',')).join(' ');
  const paving = room.stages.map(({p:[x,y]}) => `<path d="M${x-34} ${y}l20-15h47l10 17-24 22h-51Z" fill="${light}" opacity=".20"/>`).join('');
  const facets = Array.from({length: 24}, (_, i) => {
    const x=220+(i*113)%990, y=193+(i*137)%453;
    return `<path d="M${x} ${y}l${22+i%7*9} -17 27 30-47 15Z" fill="${i%2 ? light : sky}" opacity=".10"/>`;
  }).join('');
  return `<svg class="bg trail-bg" viewBox="0 0 1280 720" aria-hidden="true">
    <defs><linearGradient id="trail-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${haze}"/></linearGradient>
    <linearGradient id="trail-field" x2="1" y2="1"><stop stop-color="${ridge}"/><stop offset=".7" stop-color="${floor}"/><stop offset="1" stop-color="${shadow}"/></linearGradient>
    <radialGradient id="trail-lume"><stop stop-color="${light}" stop-opacity=".54"/><stop offset="1" stop-color="${haze}" stop-opacity="0"/></radialGradient>
    <marker id="trail-arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="m2 2 5 3-5 3" fill="none" stroke="${light}" stroke-width="1.4"/></marker></defs>
    <rect width="1280" height="720" fill="url(#trail-sky)"/><ellipse cx="930" cy="129" rx="525" ry="198" fill="url(#trail-lume)"/><circle cx="957" cy="101" r="40" fill="${light}" opacity=".64"/>
    <path d="M0 295 143 155l98 83L370 96l133 151 64-51 127 64 143-87 100 54 152-113 191 132v474H0Z" fill="${ridge}" opacity=".72"/>
    <path d="M0 386l151-182 82 82 106-93 111 100 207-57 173 51 136-60 76 57 238-72v508H0Z" fill="${floor}"/>
    <path d="M188 222 268 159h882l88 73 25 384-107 83H263l-84-52Z" fill="${shadow}" transform="translate(5 20)"/>
    <path d="M188 222 268 159h882l88 73 25 384-107 83H263l-84-52Z" fill="url(#trail-field)" stroke="${haze}" stroke-width="2"/>
    ${facets}
    <polyline points="${route}" transform="translate(0 9)" fill="none" stroke="${shadow}" stroke-width="77" stroke-linejoin="round" stroke-linecap="round" opacity=".70"/>
    <polyline points="${route}" fill="none" stroke="${road}" stroke-width="70" stroke-linejoin="round" stroke-linecap="round"/>
    <polyline points="${route}" fill="none" stroke="${light}" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="5 19" stroke-linejoin="round" stroke-linecap="round"/>
    ${paving}
    ${[[515,548,1],[734,548,1],[976,548,1],[985,412,-1],[753,412,-1],[516,412,-1]].map(([x,y,d]) => `<path d="m${room.gate[0]>754?x:1508-x} ${y+6}h${d*(room.gate[0]>754?13:-13)}" stroke="transparent" marker-end="url(#trail-arrow)" opacity=".77"/>`).join('')}
    ${landmark(room,268,405,1.14)}${landmark(room,1164,195,.7)}${landmark(room,268,617,.74)}${landmark(room,1185,626,.79)}${landmark(room,632,179,.81)}
  </svg>`;
}

export function trailMarker(p: Point, room: TrailRoom, st: 'done'|'next'|'locked'|'open', n: number, boss: boolean, key: string, label: string) {
  const [x,y] = p;
  return `<div class="trail-node ${st}${boss?' trail-boss':''}" style="left:${x}px;top:${y}px;--trail-node:${room.palette[6]};z-index:${y-4}" data-trail-stage="${key}" data-stage-number="${n}" data-stage-state="${st}" aria-label="${label}">
    <div class="trail-plinth" aria-hidden="true"><i>${st==='done'?'✓':boss?'✦':n}</i></div>${boss||st==='next'||st==='done'?`<small>${boss?'الحارس':st==='next'?'الوجهة':n}</small>`:''}</div>`;
}

export function trailGate(room: TrailRoom, on: boolean): string {
  const [x,y] = room.gate;
  const w=200, h=154;
  const [,,ridge,,shadow,road,light] = room.palette;
  return `<svg class="trail-object" style="left:${x-w/2}px;top:${y-h+9}px;z-index:${y-4}" width="${w}" height="${h}" viewBox="0 0 280 216" aria-hidden="true">
    <defs><radialGradient id="trail-portal-light"><stop stop-color="#dcfff6"/><stop offset=".5" stop-color="#66e2c1"/><stop offset="1" stop-color="#306988"/></radialGradient></defs>
    <ellipse cx="143" cy="193" rx="120" ry="23" fill="#121a2b" opacity=".55"/>
    ${prism(29,197,168,55,19,[road,ridge,shadow])}
    <path d="M62 184v-88l36-64h79l38 64v88h-34v-82l-24-40h-40l-22 40v82Z" fill="${ridge}"/>
    <path d="M177 32l23-12 40 63v86l-25 15V96Z" fill="${shadow}"/>
    <path d="M98 32l26-12h76l-23 12Z" fill="${road}"/>
    <path d="M95 184v-82l22-40h40l24 40v82Z" fill="${on?'url(#trail-portal-light)':shadow}" stroke="${on?'#c5ffdf':road}" stroke-width="3"/>
    ${on?'<path d="M104 162l58-66m-51 79 51-60m-22 64 31-43" stroke="#f0fff6" stroke-opacity=".62" stroke-width="4" stroke-linecap="round"/>':`<path d="M103 113h70m-70 24h70m-70 23h70m-51-63v84m31-82v82" stroke="${road}" stroke-width="4" opacity=".6"/><rect x="127" y="126" width="24" height="26" rx="4" fill="${light}"/><path d="M131 127v-8a8 8 0 0 1 16 0v8" fill="none" stroke="${light}" stroke-width="4"/>`}
  </svg>`;
}
