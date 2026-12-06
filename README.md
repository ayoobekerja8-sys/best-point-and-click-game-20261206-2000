# The Tide Lantern

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ayoobekerja8-sys/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ayoobekerja8-sys/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A single-scene point and click adventure, painted on a canvas at dusk. Mira is the young keeper of
a cove lighthouse whose great lantern has gone dry; the tide is rising, and the only light is the
small one in her hand. Guide her along the shore, feed a gull that remembers you, open a locked
chest, and bring the light home.

Everything is vanilla JavaScript over the Canvas 2D API — no engine, no libraries, no build step,
and no network requests. Sound is a tiny WebAudio synth (soft clicks, a pickup chime, the gull's
kraa, and a warm swell when the lantern catches); there are no audio files. The whole world is
painted in code, and the same seed paints the same frame.

## How to play

Serve `game/` and open it in a desktop browser:

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Click the shore to walk Mira; click an object to look, use or talk to it. The cursor changes to an
eye to look, a hand to use, and a speech bubble to talk. To use an object, click it in the strip at
the bottom (it lifts into your hand), then click where it goes. The current line of story is always
in the bottom panel.

1. Look at the lantern: it is dark and dry, and wants oil.
2. Look at the supply chest: it is locked, and wants a brass key.
3. Take the **fish** and offer it to the **gull**. It eats, drops a **brass key**, and remembers
   you — after that its talk changes and it follows at your heel.
4. Take the **key** and unlock the **chest**; inside is an **oil can**. Take it.
5. Pour the **oil can** into the lantern, then strike the **matches**. The beam sweeps the sea, the
   sailor in the rowboat waves, and you reach *The light is home*. **Play again** resets the cove.

The **tide pool** will give you another fish if you have none, and the **rowboat** has a line of
story for anyone who looks. Press **M** (or the speaker button) to mute.

## Layout

- `game/index.html` — the page; loads one module.
- `game/src/config.js` — the stage, the landmarks, the palette, the items.
- `game/src/world.js` — the rules and state: walking, the five hotspots, the puzzle flags.
- `game/src/dialog.js` — every line the game says.
- `game/src/scenery.js` — the painted cove and all its animated props.
- `game/src/render.js` — the interface: dialogue panel, inventory, hover label, win screen, cursor.
- `game/src/input.js` — pointer hit-testing and cursor shapes.
- `game/src/audio.js` — the WebAudio synth and mute.
- `game/src/shots.js` — the deterministic `?shot=start|play|end` scenes.
- `game/src/main.js` — boot and the loop.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

Screenshots are real renders produced by the game itself at `?shot=start`, `?shot=play` and
`?shot=end` with a fixed seed; `shots.json` lists them. Built for the make.fun *best point and
click game* bounty.
