# Test results (run 2026-12-02, Chrome headless via Playwright, file:// build)
- ui-playthrough: ordered playthrough of all 100 levels through the UI (79 open self-review, choice levels with one wrong attempt first, 11 bosses), gating checks, 0-hearts restart. 0 FAIL, 0 console errors.
- walk: 4-direction movement, realm entry, locked-door toast, level open, back-to-walk, d-pad, exit. 0 FAIL.
- blank-wrong: blank / spaces / short / gibberish submissions give no XP and no completion; wrong choice answers give no XP; boss trivial answers give no progress; self-review needs all ratings; save survives reload. 0 FAIL.
- misc: HTML in answers stays text, no dead menu buttons, export/import (valid and invalid file). One check had a wrong expected count in the script (menu now has 4 buttons); behavior is correct.
Not tested: real phones, touch on a physical device, screen readers, learner playtests. Portrait phones show the stage rotated to landscape.
