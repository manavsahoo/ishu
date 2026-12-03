# Ishu's Quest

A romantic 8-bit platformer website. Single page, no build step, no dependencies.

## Folder structure
```
ishika-quest/
  index.html        page: love note, instructions, game, call dialog, ending
  css/style.css     retro styling and responsive layout
  js/config.js      EDIT THIS: names, secret answer, messages, photo
  js/game.js        the game (sprites, level, boss, scoring, sounds, endings)
  assets/           optional photo goes here (everything else is generated in code)
  README.md
```

## Run it
- Easiest: double-click `index.html`.
- Or serve it: `python3 -m http.server 8000` in this folder, then open http://localhost:8000
- To put it online for her, upload the folder to any static host (GitHub Pages, Netlify Drop, etc.) and send her the link.
- Sound starts after she presses START GAME (browsers require a click). The "Press Start 2P" font loads from Google Fonts when online and falls back to a monospace font offline.

## Customize (js/config.js)
- `QUESTIONS`: five questions, one per flying kiss, asked in order. An answer is correct if it contains any keyword listed for that question (case, spaces and punctuation ignored). Keywords under 4 letters, like "me", must be a whole word. Edit the keywords to accept more spellings.
- `HER_NAME` (Ishu), `HIS_NAME` and `CREATOR` (Manav), `OPENING`, `LOVE_NOTE`, `ENDING_LINE`, `HINT` (shown after 3 wrong tries).
- `MONSTER`, `CAFE`, `METRO`: names used in the story and ending scenes.
- `PHOTO`: path to an image in `assets/`, or `""` for none.
Note: the answers sit in a plain text file, so anyone who opens the page source could read them.

## Controls
FULLSCREEN button in the top bar (on iPhone it fills the screen without the browser bars). Press Esc or EXIT FULLSCREEN to leave.
Keyboard: arrows or A/D to move, Up/W/Space to jump, Space/Enter to advance ending scenes.
Touch and mouse: the on-screen LEFT, RIGHT and JUMP buttons; tap the game or NEXT in the ending.

## Game flow and scoring
Whenever Ishu dies (spike, slime, monster or a pit), the game pauses with a "Don't give up baby YOU CAN DO THIS" pop-up. TRY AGAIN, Enter or Space puts her back at the last flag.

1. Run right through the level: stomp slimes (+100), clear spikes and crates (+50 each), collect coins (+10).
2. Stomp the monster 3 times (+300 each). It collapses and Ishu is exhausted (tired pose, huffing, sweat).
3. Press CALL FOR HELP. Each call asks "Who's tied up?" with one of the five questions; a correct answer sends one flying kiss (+200). Five kisses are needed.
4. After the 5th kiss she powers up with a glow. The monster rises again, bigger; touching it slays it (+1000) and frees you.
5. Café and metro-station scenes, then the final score breakdown and PLAY AGAIN.

The kiss gate: the call dialog only accepts answers while the game is in the "call" state, and each answer is checked against the current question only. A correct answer immediately locks that state for the kiss animation, so double-submits, Enter spam or button mashing cannot add extra kisses, and the power-up only triggers when the counter reaches exactly 5. Wrong answers never count.

## Testing notes
Game logic was run headlessly (stubbed DOM) through: 3 boss stomps, wrong answers, 5 correct answers with double-submits, power-up, boss slay, both ending scenes and restart. Kiss count, state changes and the score total (breakdown sums to the displayed final score) all behaved correctly. Visuals and touch controls have not been checked on real devices, so give it a quick play on your phone before sending.

## Zip it
`zip -r ishika-quest.zip ishika-quest`
