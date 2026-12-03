// A two-world vertical slice. Projected low-poly meshes are decorative; input and hit tests use floor pixels.
export const TRAIL = new URLSearchParams(location.search).get('rpg') === '1';
export const TRAIL_ROOMS = [
  { id:'library', name:'أطلال المكتبة', quest:'دفتر المكتبة', challenge:'OBS-01', x:686, y:420, gateX:1036, gateY:342, spawnX:362, spawnY:570 },
  { id:'coffee', name:'ساحة القهوة', quest:'سر طابور القهوة', challenge:'OBS-02', x:710, y:418, gateX:374, gateY:533, spawnX:458, spawnY:563 },
] as const;

type Shade = [top:string,front:string,side:string];
const JADE:Shade = ['#6c9981','#395e56','#26454a'];
const SAND:Shade = ['#f0d596','#a87f53','#755744'];
const STONE:Shade = ['#9aada5','#536d6e','#384e54'];
const STEEL:Shade = ['#889fd1','#44557c','#2b3d62'];

function prism(x:number,y:number,w:number,d:number,h:number,c:Shade):string {
  return `<path d="M${x} ${y-h}l${d} ${-d*.5}h${w}l${-d} ${d*.5}Z" fill="${c[0]}"/><path d="M${x} ${y-h}h${w}v${h}h${-w}Z" fill="${c[1]}"/><path d="M${x+w} ${y-h}l${d} ${-d*.5}v${h}l${-d} ${d*.5}Z" fill="${c[2]}"/><path d="M${x} ${y-h}h${w}l${d} ${-d*.5}" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="1.35"/>`;
}
function pine(x:number,y:number,h:number,night:boolean):string {
  const c=night?['#5b81ad','#3c5c87','#213e69']:['#759b69','#406d57','#294d44'];
  return `<g transform="translate(${x} ${y})"><ellipse cx="12" cy="3" rx="35" ry="11" fill="#081725" opacity=".32"/>
  <path d="M-5-25H6V4H-5Z" fill="#665044"/><path d="M0 ${-h}l${-h*.33} ${h*.71}l${h*.33} ${h*.19}Z" fill="${c[0]}"/><path d="M0 ${-h}v${h*.9}l${h*.35} ${-h*.19}Z" fill="${c[2]}"/><path d="M0 ${-h*.77}l${-h*.38} ${h*.69}l${h*.38} ${h*.16}Z" fill="${c[1]}"/><path d="M0 ${-h*.77}v${h*.85}l${h*.39} ${-h*.16}Z" fill="${c[2]}"/></g>`;
}
function crystal(x:number,y:number,h:number):string {
  return `<g transform="translate(${x} ${y})"><ellipse cx="8" cy="3" rx="34" ry="10" fill="#172151" opacity=".45"/><path d="M-23-31 0 ${-h} 18-34 22-8 0 6-23-7Z" fill="#7486cf"/><path d="M0 ${-h} 2-23 0 6-23-7-23-31Z" fill="#b0b2fa"/><path d="M0 ${-h} 18-34 22-8 0 6 2-23Z" fill="#465da5"/><path d="M0 ${-h} 2-23-23-31Z" fill="#d4ceff" opacity=".7"/></g>`;
}
function segments(pts:string,night:boolean):string {
  return `<polyline points="${pts}" transform="translate(0 10)" fill="none" stroke="${night?'#141f43':'#132f32'}" stroke-width="83" stroke-linejoin="round" stroke-linecap="round" opacity=".54"/><polyline points="${pts}" fill="none" stroke="${night?'#56628d':'#a89462'}" stroke-width="76" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts}" fill="none" stroke="${night?'#9b9ec1':'#e0c78f'}" stroke-width="64" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts}" fill="none" stroke="${night?'#ccd4f4':'#ffebaf'}" stroke-opacity=".38" stroke-width="3" stroke-dasharray="8 23" stroke-linejoin="round" stroke-linecap="round"/>`;
}

export function trailGround(n:number):string {
  const night=n===1;
  return `<svg class="bg trail-bg" viewBox="0 0 1280 720" aria-hidden="true">
  <defs><linearGradient id="trail-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${night?'#101735':'#142c3b'}"/><stop offset="1" stop-color="${night?'#50628d':'#90a69a'}"/></linearGradient>
  <linearGradient id="trail-field" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${night?'#425777':'#748873'}"/><stop offset=".55" stop-color="${night?'#283b62':'#385b50'}"/><stop offset="1" stop-color="${night?'#1c294b':'#264642'}"/></linearGradient>
  <radialGradient id="trail-lume"><stop stop-color="${night?'#d3b9ff':'#f9dda0'}" stop-opacity=".54"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="1280" height="720" fill="url(#trail-sky)"/><ellipse cx="${night?960:342}" cy="182" rx="520" ry="282" fill="url(#trail-lume)"/>
  <path d="M0 308l107-132 79 72 81-129 145 151 66-47 126 62 141-111 94 102 106-157 204 144 131-116v600H0Z" fill="${night?'#262d55':'#38555c'}"/>
  <path d="M0 402l150-191 82 68 73-91 108 130 237-55 158 60 130-62 68 59 273-100v500H0Z" fill="${night?'#354365':'#496b69'}"/>
  <ellipse cx="729" cy="702" rx="530" ry="39" fill="#121c2a" opacity=".55"/>
  <path d="M209 211 268 159h869l101 73 28 385-124 70H295l-87-47Z" fill="${night?'#1b2745':'#2a3b37'}" transform="translate(7 26)"/>
  <path d="M209 211 268 159h869l101 73 28 385-124 70H295l-87-47Z" fill="url(#trail-field)" stroke="${night?'#93a5d4':'#a7b595'}" stroke-opacity=".66" stroke-width="2.2"/>
  <path d="M209 640l89 44h843l120-69" fill="none" stroke="#081726" stroke-opacity=".4" stroke-width="9"/>
  ${segments(night?'463,563 579,486 712,420 1018,420':'362,570 505,533 686,420 878,404 1036,342',night)}
  ${night?crystal(550,338,99)+crystal(1080,292,120)+crystal(1152,537,87)+crystal(322,363,75):pine(308,356,126,false)+pine(376,340,90,false)+pine(1100,477,104,false)+pine(1181,575,122,false)+pine(426,271,96,false)+pine(568,255,80,false)}
  ${prism(night?890:794,589,76,44,26,night?STEEL:JADE)}${prism(night?965:1104,632,43,44,15,night?STEEL:JADE)}
  </svg>`;
}

export function trailDesk(n:number):string {
  const r=TRAIL_ROOMS[n]; const lit=n===0;
  const c=lit?SAND:STEEL;
  return `<svg class="trail-object" style="left:${r.x-125}px;top:${r.y-169}px;z-index:${r.y-19}" width="250" height="170" viewBox="0 0 250 170" aria-hidden="true">
    <ellipse cx="135" cy="146" rx="111" ry="23" fill="#081825" opacity=".44"/>
    ${prism(20,145,169,38,18,c)}${prism(46,122,115,42,56,lit?STONE:STEEL)}
    ${prism(59,87,94,33,34,c)}${prism(78,61,59,21,14,lit?JADE:SAND)}
    ${lit?'<path d="M90 38q13-5 27 1l19-4 10 9-25 6-24-4Z" fill="#fff1ba"/><path d="M117 39l4 11" stroke="#9f764f" stroke-width="1.7"/>':'<path d="M101 45q-10 15 8 20h20l10-15h-22Z" fill="#ffdfad"/><path d="M137 49q16 2 2 12" fill="none" stroke="#ffdfad" stroke-width="3"/>'}
  </svg>`;
}

export function trailGate(n:number,unlocked:boolean):string {
  const r=TRAIL_ROOMS[n]; const on=unlocked||n===1;
  return `<svg class="trail-object" style="left:${r.gateX-140}px;top:${r.gateY-220}px;z-index:${r.gateY-10}" width="280" height="242" viewBox="0 0 280 242" aria-hidden="true">
    <defs><radialGradient id="trail-portal-light"><stop stop-color="#d6fbff" stop-opacity=".94"/><stop offset=".55" stop-color="#58d8cd" stop-opacity=".75"/><stop offset="1" stop-color="#264568" stop-opacity=".4"/></radialGradient></defs>
    <ellipse cx="143" cy="212" rx="123" ry="26" fill="#111a29" opacity=".47"/>
    ${prism(29,218,168,55,21,STONE)}${prism(44,204,141,58,20,STONE)}
    <path d="M62 188V100l36-64h79l38 64v88h-34v-82l-24-40h-40l-22 40v82Z" fill="#597072"/>
    <path d="M177 36l23-11 40 63v85l-25 15v-88Z" fill="#293e49"/>
    <path d="M98 36l26-11h76l-23 11Z" fill="#a9b6ac"/>
    <path d="M95 188v-82l22-40h40l24 40v82Z" fill="${on?'url(#trail-portal-light)':'#1a2e3d'}" stroke="${on?'#c5ffdf':'#687c83'}" stroke-width="3"/>
    ${on?'<path d="M104 162l58-66m-51 79 51-60m-22 64 31-43" stroke="#f0fff6" stroke-opacity=".62" stroke-width="4" stroke-linecap="round"/>':'<path d="M103 117h70m-70 24h70m-70 23h70m-53-63v82m34-82v82" stroke="#7c7761" stroke-width="4"/><rect x="127" y="130" width="24" height="26" rx="4" fill="#e5ad6e"/><path d="M131 131v-8a8 8 0 0 1 16 0v8" fill="none" stroke="#e5ad6e" stroke-width="4"/>'}
  </svg>`;
}
