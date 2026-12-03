# Test results (run 2026-12-02, Chrome headless via Playwright, file:// build)
- ui-playthrough: ordered playthrough of all 100 levels through the UI (79 open self-review, choice levels with one wrong attempt first, 11 bosses), gating checks, 0-hearts restart. 0 FAIL, 0 console errors.
- walk: 4-direction movement, realm entry, locked-door toast, level open, back-to-walk, d-pad, exit. 0 FAIL.
- blank-wrong: blank / spaces / short / gibberish submissions give no XP and no completion; wrong choice answers give no XP; boss trivial answers give no progress; self-review needs all ratings; save survives reload. 0 FAIL.
- misc: HTML in answers stays text, no dead menu buttons, export/import (valid and invalid file). One check had a wrong expected count in the script (menu now has 4 buttons); behavior is correct.
Not tested: real phones, touch on a physical device, screen readers, learner playtests. Portrait phones show the stage rotated to landscape.

## Pass 2 (2026-12-02)
- ui-playthrough re-run after all changes: all 100 levels in order, 11 bosses, 0 FAIL, 0 console errors.
- peak-hints-journal-tray: Peak locked on a fresh save, opens when all done, trivial final text blocked, completes once with XP; hint ladder; wrong answers logged in journal; evidence tray blocks submit without an evidence tag. 0 FAIL.
- walk and blank-wrong re-run: 0 FAIL.
- portrait-shots: screenshots only (390x844 viewport), no assertions. Checked by eye.
- duplicate-review.txt: lexical overlap across all 100 items is low (max Jaccard 0.11), no repeated titles or semantic signatures. Thematic neighbours to review by hand: IDE-04/CMP-02, STR-03/CQ-N36, AUD-04/CQ-N34, CMP-05/CQ-N42.
- Not done: platformer has no learning link; only the w01/w02 zone mechanic (evidence tray) exists; no hands-on phone test.

## Pass 3
- Zone steps for w03-w10 (see PLAY.md): submit is blocked until the step is filled; verified in peak-hints-journal-tray (w03, w05, w07, w08, w10) and in the full 100-level UI playthrough (covers w04, w06, w09 too). 0 FAIL, 0 console errors.
- These steps are structure and reflection prompts, not grading.

## Pass 4: independent QA fixes (2026-12-03)
Tests run against the test build (`CQ_TEST=1 npm run build:shell:test` -> dist/shell-test, keeps ?dev=1). The play build (dist/shell) has no dev bypass.
- New tests/qa-fixes.mjs, ALL PASS: boss finish button disabled until every rubric box ticked (forced click does nothing); self-review with all criteria "not met" does not complete, shows a retry nudge, writes a journal entry, one partial completes; the 24 open levels (items 01-04 of 6 packs) and 6 bosses without a reference show a plain "no reference" note, others show the reference; hearts refill to 4 on boss entry (saved); unreviewed-draft note shows once per realm; play build ignores ?dev=1 (boss, challenge, locks).
- ui-playthrough re-run: 314 PASS, 0 FAIL, 0 errors (100 levels, 11 bosses; now ticks rubric boxes and asserts the button is disabled first).
- walk 12 PASS, peak-hints-journal-tray 0 fails, blank-wrong 0 fails (run with a struct level id: `node tests/blank-wrong.mjs CQ-NEW-W01-04`), misc 0 fails (stale assertion fixed: the side menu has 5 buttons incl. the mistake journal, no data-soon).
- Count note: the QA brief said 30 open levels lack a reference. Measured: 24 open levels + 6 bosses = 30 items.

## Pass 5: answer plausibility check (2026-12-03)
Cause: the old rule (30 chars, 5 words, 8 distinct chars) accepted keyboard-mash Arabic typed on a phone (two long no-space strings) on OBS-01 and paid XP.
Fix: new dev/g1/shell/textcheck.mjs used by open levels, boss stages, capstone, idea forge and zone-step fields (long words, repeats, keyboard rows, entropy, recognised-word share, prompt copy).
- tests/textcheck.mjs (unit, node): 15 mash/gibberish samples (his strings, Arabic row mash, English qwerty, repeats, pseudo-words, digits, long word) rejected; 11 genuine Egyptian-Arabic / English-jargon answers from the observation, people, strategy, ideas, visual, campaign zones and a boss stage accepted; prompt copy rejected; 5 short zone/idea fields accepted, 5 mash fields rejected. 0 FAIL.
- tests/gibberish-ui.mjs (browser): his gibberish and row mash rejected on OBS-01 (no XP, no review stage) and on boss OBS-05 (no progress). 0 FAIL.
- Re-run: ui-playthrough (all 100 levels, 11 bosses, valid answers, done 100, 0 errors), blank-wrong, qa-fixes (ALL PASS), walk, peak-hints-journal-tray, misc: 0 FAIL.
- Capstone, idea forge and zone-step fields use the same functions as the unit test; not separately mash-tested in the browser.
Limit: this is a heuristic. It cannot verify meaning; a fluent but empty sentence passes, and a real answer made of rare words can be rejected. A real fix needs AI grading or a human reviewer.
