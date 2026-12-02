// Real art pack (owner-supplied). Files are bundled by Vite; unknown names fall back to procedural art.
const files = import.meta.glob('./assets/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const asset = (path: string): string | undefined => files[`./assets/${path}`];
export const WORLD_NAMES: Record<string, string> = { w01: 'Observation', w02: 'Audience', w03: 'Tension', w04: 'Insight', w05: 'Brand Role', w06: 'Territories', w07: 'Concept', w08: 'Mechanisms', w09: 'Direction', w10: 'Campaign' };
export const WORLD_AR: Record<string, string> = { w01: 'الملاحظة', w02: 'الجمهور', w03: 'التوتر', w04: 'الإنسايت', w05: 'دور البراند', w06: 'المسارات', w07: 'الفكرة', w08: 'الميكانيزم', w09: 'الاتجاه', w10: 'الحملة' };
