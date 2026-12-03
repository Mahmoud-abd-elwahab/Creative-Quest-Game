export function addVocabDeep(x: unknown): void;
export function checkText(t: string, o?: { minChars?: number; minWords?: number; prompt?: string; short?: boolean; minKnown?: number }): { ok: boolean; reason: string };
export function okText(t: string, prompt?: string): boolean;
export function okShort(t: string, minWords?: number): boolean;
export function vocabSize(): number;
