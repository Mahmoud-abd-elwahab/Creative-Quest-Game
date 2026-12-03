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
- Open-answer levels have NO automatic grading. You write at least ~30 characters / 5 words, then rate your own answer on each rubric criterion and compare with the reference. At least one criterion must be rated partial or better; if all are "not met" the level does not complete, you get a retry nudge and a mistake-journal entry. 30 items have no reference answer (the 24 open levels numbered 01-04 in the OBS/AUD/STR/IDE/VIS/CMP packs, and their 6 bosses): the review says so plainly and you compare against the criteria only. XP is participation, not mastery.
- Bosses have explicit stages (from the content data). After the last stage you must tick every rubric box before the "defeat guardian" button works. Trivial, blank or copied stage answers lose a heart; at 0 hearts the same boss restarts from stage 1 (answers kept).
- Settings (gear icon): export / import progress as JSON, reset.

## Added in pass 2
- Portrait phones: a real 720x1280 layout (walk, levels, challenges, bosses, settings, journal). Profile, skills, elements, gallery and the platformer are shown scaled down (small text) in portrait; best on tablets or landscape.
- Creative Peak (final capstone): unlocks after ALL 100 levels (incl. bosses) are done; a written final reflection (self-review, 150 XP once).
- Hint ladder: hint 1, then the criteria to focus on; choice levels also show how many lines are wrong and reveal the answer after 3 misses.
- Mistake journal (side menu): wrong or rejected attempts and criteria you rated low in self-review, with a retry link.
- Evidence tray (w01/w02 open levels): classify each scenario sentence as evidence or assumption; at least one evidence tag is required to submit. Not auto-graded.

- Zone steps (open levels only, saved with the answer, NOT graded): w03 pick the role the message is for; w04 write the two sides of the tension; w05 write a hypothesis plus evidence that would change it; w06 classify sentences as proven product facts vs claims needing proof; w07 write two different routes and pick one to defend; w08 assemble fact + promise + mechanism; w09 order message/product/proof (distinct ranks); w10 pick the client objection and propose a fix. w01/w02 use the evidence tray. Bosses and choice levels have none of these steps.

## What the answer check can and cannot do
All free-text fields (open levels, boss stages, the capstone, the idea forge, zone-step fields) go through one plausibility check (dev/g1/shell/textcheck.mjs). It rejects: too short, words over 15 characters, repeated characters/phrases/words, keyboard-row mash (Arabic and English), low-variety text, text where fewer than ~40% of the words are recognised (word list = the game's own content + common Egyptian Arabic/English words + marketing jargon), and a near-copy of the prompt.
It cannot check meaning. Without an AI grader or a human, no rule can tell a real answer from a fluent sentence that says nothing, and a genuine answer full of unusual words may be rejected (rephrase it with simpler words). Treat it as a mash filter, not a grader. XP stays participation.

## Status
Content: all items are unreviewed drafts (a small note appears once per realm). 42 original items (unchanged) + 58 candidate items placed exactly by the supplied slot map (03-level-slot-map-100.json). All are unreviewed candidates, not approved and not playtested by learners. Four of the 11 bosses reuse existing boss art (named in the UI).
Tests: see tests/ (Playwright scripts) and TEST-RESULTS.md.
