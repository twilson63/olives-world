# Olive's World

A self-contained HTML5 canvas platformer. No build step, no dependencies, no
network calls. Just open it in a browser.

You play as Olive, a small pixel hero hopping across porches. Collect bunches
of grapes (1 grape = 1 coin), grab the shield and the invincibility star,
stomp patrolling bots, and reach the EXIT flag. Clear all three porches
(Sun Porch, Lake Porch, Moon Porch) for the confetti finale.

## How to play

Open `index.html` in any modern browser, or serve the folder locally:

```sh
python3 -m http.server 8123
# then visit http://localhost:8123/
```

Want one file you can email or drop anywhere? Open
`olive-on-the-porch.html`. It is a single self-contained build with all CSS
and JS inline and no other file required.

Controls:

- Left/Right arrows or A/D: move
- SPACE (twice): double jump
- R: retry, M: mute sound
- Enter: advance after clearing a porch
- On-screen buttons work on touch devices

## Files

- `index.html`: entry point, loads the scripts below
- `olive.js`: game engine (physics, levels, enemies, scoring, WebAudio sound)
- `porch.js`: porch scenery rendering
- `art.js`: drawing helpers (glow, skyline)
- `touch.js`: mobile on-screen button input
- `mobile.css`: mobile styling
- `olive-on-the-porch.html`: single-file standalone build, no other files needed
- `city.js`: sibling city-themed variant (not loaded by index.html)
- `original.html`, `original.js`, `game.js`: the earlier "Raccoon World" prototype

## Credits

Built with HTML canvas and vanilla JavaScript. Music and sound effects are
generated live with the Web Audio API.
