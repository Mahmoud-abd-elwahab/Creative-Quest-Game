// Static 2.5D scenery. Game-world coordinates, input, and encounter radii stay unchanged.
export function depthBackdrop(): string {
  return `<defs>
    <linearGradient id="depth-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#11233e"/><stop offset=".56" stop-color="#346277"/><stop offset="1" stop-color="#a5bdad"/></linearGradient>
    <radialGradient id="depth-dawn"><stop stop-color="#ffe0a0" stop-opacity=".72"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient>
    <linearGradient id="depth-meadow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#536f5d"/><stop offset=".55" stop-color="#2b554c"/><stop offset="1" stop-color="#17373b"/></linearGradient>
    <linearGradient id="depth-stone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4c5550"/><stop offset=".62" stop-color="#283538"/><stop offset="1" stop-color="#162632"/></linearGradient>
    <pattern id="depth-grid" width="86" height="46" patternUnits="userSpaceOnUse"><path d="M-43 23 0 0 43 23 86 0 M-43 23 0 46 43 23 86 46 129 23 86 0" fill="none" stroke="#cee1bb" stroke-width="1" opacity=".13"/></pattern>
    <clipPath id="depth-ground-clip"><path d="M241 134H1202L1270 195V654l-78 52H260l-64-54V193Z"/></clipPath>
  </defs>
  <rect width="1280" height="720" fill="url(#depth-sky)"/>
  <ellipse cx="338" cy="122" rx="400" ry="280" fill="url(#depth-dawn)"/>
  <path d="M0 283 137 165l93 37 112-114 148 172 104-60 98 44 108-118 139 147 102-50 108 13 131-116v600H0Z" fill="#243e50" opacity=".61"/>
  <path d="M0 354 96 263l86 41 106-86 108 104 149-31 98 54 159-82 103 60 111-92 147 67 117-49v480H0Z" fill="#33596a"/>
  <path d="M0 401q165-43 342 7t318-1 279-13 341-19v93q-183-47-365-2t-287-13-292 16T0 478Z" fill="#b7ccc4" opacity=".24"/>
  <ellipse cx="715" cy="700" rx="565" ry="37" fill="#0a192b" opacity=".32"/>
  <path d="M196 646l64 58h932l78-54-29 56-52 20H272l-51-26Z" fill="url(#depth-stone)"/>
  <path d="M241 134H1202l68 61v459l-78 52H260l-64-54V193Z" fill="url(#depth-meadow)" stroke="#b0c396" stroke-width="2"/>
  <rect x="190" y="133" width="1090" height="576" fill="url(#depth-grid)" clip-path="url(#depth-ground-clip)"/>
  <path d="M198 649l64 53h929l76-50" fill="none" stroke="#173237" stroke-width="9" opacity=".46"/>
  <path d="M244 139h950" stroke="#d6d7a5" stroke-opacity=".42" stroke-width="2"/>
  <g fill="none" stroke="#b3c4a1" opacity=".25"><path d="M222 400h96m-105 28h113m827-49h83m-104 25h108"/><path d="M275 680h160m620 0h126"/></g>`;
}

export function sandstoneRoute(points: string): string {
  return `<polyline points="${points}" transform="translate(7 10)" fill="none" stroke="#081d25" stroke-width="28" opacity=".35" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${points}" transform="translate(0 4)" fill="none" stroke="#704c38" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${points}" fill="none" stroke="#cbad75" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${points}" fill="none" stroke="#f6d794" stroke-width="3" stroke-dasharray="3 10" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function realmTerrace(y: number): string {
  return `<path d="M298 ${y - 11}H1229l24 26-31 24H310l-24-19Z" fill="#081a20" opacity=".45"/>
  <path d="M286 ${y + 6}l24 23h912l31-17v15l-31 16H310l-24-22Z" fill="#343c37"/>
  <path d="M305 ${y - 28}h920l28 38-31 19H310l-24-23Z" fill="#778a6d" stroke="#b7c29a" stroke-width="2"/>
  <path d="M319 ${y - 9}h898M312 ${y + 15}h913" stroke="#c5ccaf" stroke-opacity=".35" stroke-width="2"/>`;
}
