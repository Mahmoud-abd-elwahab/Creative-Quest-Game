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
Levels unlock in order (w01 to w10); bosses unlock after their realm levels. Losing all hearts in a boss restarts that boss from stage 1 (answers kept). `?dev=1` in the URL bypasses locks for testing.

## Status
All challenge texts are DRAFTS, not approved and not playtested. Levels marked "مسودة المساعد" were written by the
assistant in the pack's style and need the owner's review. Placeholders are marked "مكان محجوز".
