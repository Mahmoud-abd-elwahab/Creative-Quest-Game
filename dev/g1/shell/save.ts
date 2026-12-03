// Save data. NEW key (v2). The legacy key creative-quest-2d-v02 is never read or written.
// Migrates the earlier shell key (v1: {challengeId: timestamp}) once.
import { LIBRARY_NOTEBOOK_ID, isLibraryNotebookWrittenCorrect } from './library-notebook';
export interface BossSave { stage: number; answers: string[]; won?: boolean; hearts: number }
export interface IdeaSave { brief: string; lines: Record<string, string>; ts: number }
export interface Save { v: 2; done: Record<string, number>; xp: number; hearts: number; bosses: Record<string, BossSave>; answers: Record<string, string[]>; ideas: IdeaSave[]; coins: number; seen?: Record<string, number>; practice?: Record<string, true>; libraryNotebookPreviouslyRewarded?: true; libraryNotebookWrittenVersion?: 1 }
export const MAX_HEARTS = 4;
const KEY = 'creative-quest-shell-save-v2', OLD = 'creative-quest-shell-progress-v1';
const fresh = (): Save => ({ v: 2, done: {}, xp: 0, hearts: MAX_HEARTS, bosses: {}, answers: {}, ideas: [], coins: 0 });
let cache: Save | null = null;
// Keep historical awards, but old choices or self-review are not a written pass.
// After re-taking this item, an already-paid award is not paid again.
export function reconcileLibraryNotebook(s: Save): void {
  if (s.done[LIBRARY_NOTEBOOK_ID] && (s.libraryNotebookWrittenVersion !== 1 || !isLibraryNotebookWrittenCorrect(s.answers?.[LIBRARY_NOTEBOOK_ID]))) {
    s.libraryNotebookPreviouslyRewarded = true;
    delete s.done[LIBRARY_NOTEBOOK_ID];
    delete s.libraryNotebookWrittenVersion;
  }
}
export function getSave(): Save {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s: Save = { ...fresh(), ...JSON.parse(raw) }; reconcileLibraryNotebook(s); cache = s; return s; }
    const s = fresh();
    const old = localStorage.getItem(OLD);
    if (old) { s.done = JSON.parse(old); s.xp = Object.keys(s.done).length * 20; s.coins = Object.keys(s.done).length * 5; }
    reconcileLibraryNotebook(s); cache = s;
  } catch { cache = fresh(); }
  return cache!;
}
export function persist(): void { try { localStorage.setItem(KEY, JSON.stringify(getSave())); } catch { /* storage blocked: progress lives for this session only */ } }
export const XP_PER_LEVEL = 200;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
// A checked result grants game points, not a certification of mastery.
export function award(id: string, xp: number, coins = 0): boolean {
  const s = getSave(); if (s.done[id]) return false;
  if (id === LIBRARY_NOTEBOOK_ID) {
    if (!isLibraryNotebookWrittenCorrect(s.answers?.[id])) return false;
    s.libraryNotebookWrittenVersion = 1;
  }
  s.done[id] = Date.now();
  if (id === LIBRARY_NOTEBOOK_ID && s.libraryNotebookPreviouslyRewarded) { persist(); return false; }
  s.xp += xp; s.coins += coins; persist(); return true;
}
// Untested written work can be saved as part of the practice route, without
// awarding XP or implying it passed a correctness check.
export function recordPractice(id: string): void {
  const s = getSave();
  (s.practice ??= {})[id] = true;
  if (!s.done[id]) s.done[id] = Date.now();
  persist();
}
export function resetAll(): void { cache = fresh(); persist(); }
