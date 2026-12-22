# Olive's World

A self-contained HTML5 canvas platformer. No build step required to play, no
dependencies, no network calls.

Guide Olive across three porch scenes: **Sun Porch**, **Lake Porch**, and
**Moon Porch**. Collect grapes, yarn, and catnip, grab shields and stars,
dodge walkers, hoppers, and chasers, face the boss, cross sliding planks,
lifts, and crumbling gaps, bank progress at checkpoints, and clear all three
porches before you run out of lives.

## How to play

Open `olives-world.html` (the current single-file build, works offline
anywhere) or `index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server 8123
# then visit http://localhost:8123/
```

The current build is also published at https://zenbin.org/p/olives-world

Controls:

- Left/Right arrows or A/D: move
- SPACE (twice): double jump
- R: retry, M: mute sound
- Enter: advance after clearing a porch
- On-screen buttons work on touch devices

## Files

- `olives-world.html`: current single-file build (inline CSS/JS, all scenes)
- `index.html`: multi-file source entry point (loads the parts below)
- `olive.js`: game engine (course system, physics, enemies, scoring, sound)
- `porch.js`: porch scenery rendering
- `art.js`: drawing helpers (glow, skyline)
- `touch.js`: mobile on-screen button input
- `mobile.css`: mobile styling
- `build.py`: regenerates `olives-world.html` from the sources above
  (run `python3 build.py` in this folder)
- `city.js`: city-themed variant, not loaded by the game
- `original.html`, `original.js`, `game.js`: earlier "Raccoon World" prototype
- `olive-on-the-porch.html`: legacy standalone prototype, kept for reference

## Credits

Built with HTML canvas and vanilla JavaScript. Music and sound effects are
generated live with the Web Audio API.
