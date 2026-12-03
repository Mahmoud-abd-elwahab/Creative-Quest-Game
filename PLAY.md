# Creative Quest (رحلة المبدع): how to play the build

This is the shell game (map, 10 worlds x 10 levels, bosses, idea crafting, platformer, asset gallery).

## Option 1: just open it (no install)
1. Unzip `creative-quest-play.zip`.
2. Double-click `index.html` (Chrome, Edge, Safari or Firefox). It runs from `file://`, no server needed.
3. Best on a laptop or tablet in landscape. On a phone in portrait the stage rotates to landscape.

## Option 2: from the repo
```
npm ci
npm run build:shell     # output: dist/shell/  (open dist/shell/index.html)
npm run play            # builds, then serves on http://localhost:4180
npm run typecheck:g1    # TypeScript check
```

## Walking (main way to play)
The hero walks in 4 directions: arrow keys or WASD. Walk to a realm island and press E / Space / Enter (or the round "فعل" button) to enter. Inside a realm, walk to a numbered door to open that level; the boss is the gold door at the end of each lane. Locked doors tell you what to finish first. Phones: on-screen d-pad and action button. The old level list is still there ("قائمة المستويات").

## Saves
Progress is stored in the browser (localStorage key `creative-quest-shell-save-v2`).
The reset button is on the profile screen ("مسح التقدم"). Clearing the browser data also resets it.
XP and coins are participation points only. They are not proof of skill.

## Controls (platformer)
Arrow keys or A/D = move. Space, Up or W = jump. X or K = attack. On touch screens use the on-screen buttons.

## Progression
Levels unlock in order (w01 to w10); bosses unlock after their realm levels. Hearts refill to full each time you enter a boss. Losing all hearts in a boss restarts that boss from stage 1 (answers kept). There is no unlock bypass in the play build (a `?dev=1` test bypass exists only in the test build, `npm run build:shell:test`).

## How levels work
- Choice levels (select / match / order / multi-select) are checked automatically against a single key. Blank or wrong answers give no XP and do not complete the level; a hint appears after the first miss, and the right answer is shown after 3 misses (you still have to enter it to finish).
- Open-answer levels use self-review, not automatic correctness grading. Short phrases and bullet points are accepted for review, regardless of wording or dialect. Rate each criterion; at least one must be at least partially met to record practice. Practice grants no XP or coins.
- In OBS-04 (cinema bookings), the optional rate checker accepts percentages, fractions, and decimal proportions with Arabic or western numerals. It checks the three numbers only; your written interpretation is still self-reviewed.
- Bosses have explicit stages (from the content data). After the last stage you must tick every rubric box before the "defeat guardian" button works. Trivial, blank or copied stage answers lose a heart; at 0 hearts the same boss restarts from stage 1 (answers kept).
- Settings (gear icon): export / import progress as JSON, reset.

## Added in pass 2
- Portrait phones: a real 720x1280 layout (walk, levels, challenges, bosses, settings, journal). Profile, skills, elements, gallery and the platformer are shown scaled down (small text) in portrait; best on tablets or landscape.
- Creative Peak (final capstone): unlocks after ALL 100 levels (incl. bosses) are done; a written final reflection (self-review, no XP or coins).
- Hint ladder: hint 1, then the criteria to focus on; choice levels also show how many lines are wrong and reveal the answer after 3 misses.
- Mistake journal (side menu): wrong or rejected attempts and criteria you rated low in self-review, with a retry link.
- Evidence tray (w01/w02 open levels): classify each scenario sentence as evidence or assumption; at least one evidence tag is required to submit. Not auto-graded.

- Zone steps (open levels only, saved with the answer, NOT graded): w03 pick the role the message is for; w04 write the two sides of the tension; w05 write a hypothesis plus evidence that would change it; w06 classify sentences as proven product facts vs claims needing proof; w07 write two different routes and pick one to defend; w08 assemble fact + promise + mechanism; w09 order message/product/proof (distinct ranks); w10 pick the client objection and propose a fix. w01/w02 use the evidence tray. Bosses and choice levels have none of these steps.

## Status
Content: 42 original items + 58 candidate items placed by the supplied slot map. The wording review rewrites 16 prompts and supplies two distinct examples for 12 exercises. This is an editorial and runtime pass, not independent pedagogical approval or learner playtesting. Four of the 11 bosses reuse existing boss art (named in the UI).
Tests: see tests/ (Playwright scripts) and TEST-RESULTS.md.

## Verified answer trial: Library Notebook (OBS-01)

Write the two observations the records actually support, one explicitly tentative explanation and the follow-up that can test it. The local checks look for supported facts and the link between explanation and follow-up, not exact target sentences. All four fields must pass to complete the level and unlock the next one. This is a bounded checker; a new correct expression can still require clarification. Open-text exercises elsewhere use self-review, not general semantic assessment.

If an earlier save completed OBS-01 by self-review, verify it once with the new exercise. Historical XP/coins and the rest of the save are retained; its old reward is not granted again.

## Hosted 2.5D beta and rollback
The GitHub Pages root opens the modern beta in `play/`. The old v0.4 game is still accessible as `legacy.html` and uses its original save key. The modern shell does not convert it to the newer save format. Progress is local to the exact origin: a rawcdn preview and the official Pages address do not share saves. Use in-game settings → export/import to move a shell save. The retired legacy worker deletes only its own cache.

## Full Low-poly RPG campaign (beta)
Open `play/?rpg=1` or select **العب رحلة الـRPG**. The existing 100 stage IDs are laid out in ten separate traversable worlds. Follow the markers, interact, finish the current world's ten stages including its boss, then walk to the portal to enter the next world. The last portal goes to the Creative Peak. The original map remains available; the historic v0.4 remains at `legacy.html`.

### What completion means
- Checked stages: an answer must pass the local check before XP/coins are paid. Library Notebook (OBS-01) is written, not multiple choice, with several supported Arabic phrasings and plausible reasons. It is a bounded rubric, not general semantic grading.
- Ungraded writing and boss exercises: completing the practice rubric records **practice only**, with no new XP or coins and no correctness verdict. These practice checkpoints count for the campaign tour; they are not verified mastery.
- Historic rewards are not removed. An older OBS-01 answer that fails the current written rubric may need to be re-verified before its gate is available; the original reward isn't paid twice.
- Existing saves at the same hosted origin are retained. To migrate from a preview hosted elsewhere, use in-game export/import.

### Still required before a final learning release
Author and independently review the remaining 78 open assessments and 11 boss assessments; decide how genuinely creative answers will get reliable review rather than scoring by keywords. Run representative real-device accessibility and performance checks and learner playtests. Authored synthetic test cases verify the runtime and rubric behavior, not pedagogical quality or every possible phrasing.
