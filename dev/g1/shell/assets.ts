// Real art pack (owner-supplied). Files are bundled by Vite; unknown names fall back to procedural art.
const files = import.meta.glob('./assets/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const asset = (path: string): string | undefined => files[`./assets/${path}`];
export const WORLD_NAMES: Record<string, string> = { w01: 'Observation', w02: 'Evidence', w03: 'Audience', w04: 'Tension', w05: 'Insight', w06: 'Strategy', w07: 'Territories', w08: 'Concepts', w09: 'Direction', w10: 'Campaign' };
export const WORLD_AR: Record<string, string> = { w01: 'الملاحظة', w02: 'الأدلة', w03: 'الجمهور', w04: 'التوتر', w05: 'الإنسايت', w06: 'الاستراتيجية', w07: 'المسارات الإبداعية', w08: 'الأفكار والكونسبت', w09: 'الاتجاه البصري', w10: 'الحملة والنقد' };
