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
