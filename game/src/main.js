// Boot and the one loop: it reads the seed and any ?shot= scene, builds the world, the painted
// backdrop, the interface and the audio, then paints a frame and handles clicks. A click walks
// Mira to the spot and fires the interaction the moment she arrives, so walking and using answer
// at once. The win screen offers Play again, which resets the world in place. In shot mode the
// loop is replaced by the screenshot stager, which paints the staged world twice and sets
// window.__shotReady, and exposes a debug handle so a test can read the state back.

import { COLORS, PLACES, START_ITEMS, STEP, STAGE } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { bakeBackdrop, paintScene } from './scenery.js';
import { paintCursor, paintDialogue, paintHoverLabel, paintMute, paintWin } from './render.js';
import { createInput, cursorShape, hotspotAt, itemAt } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.1;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const context = canvas.getContext('2d');
const world = createWorld(seed);
const backdrop = bakeBackdrop(seed);
const audio = createAudio();

const view = { scale: 1, x: 0, y: 0 };

function resize() {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(window.innerWidth * ratio);
  const height = Math.round(window.innerHeight * ratio);
  canvas.width = width;
  canvas.height = height;
  view.scale = Math.min(width / STAGE.width, height / STAGE.height);
  view.x = (width - STAGE.width * view.scale) / 2;
  view.y = (height - STAGE.height * view.scale) / 2;
}

/** Paint one frame: the scene, then the interface, the win overlay, the hover label, the cursor. */
function paint(pointer, down, showCursor = true) {
  const state = world.state;
  const t = state.time;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = '#0a0e17';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

  paintScene(context, backdrop, state, t);
  paintDialogue(context, state, t);
  const mute = paintMute(context, audio.isMuted());

  if (state.won) {
    world.state.winButton = paintWin(context, state, t);
  } else {
    world.state.winButton = null;
    paintHoverLabel(context, state, pointer);
    if (showCursor) paintCursor(context, state.held ? 'grab' : cursorShape(hotspotAt(pointer.x, pointer.y, world.gullBox()), state.held), pointer.x, pointer.y, down);
  }
  void mute;
}

/** Answer a sound queue from the world, playing each name through the synth. */
function flushSounds() {
  for (const name of world.drainSounds()) audio.play(name);
}

// ---- the play loop ----

function runGame() {
  let pointer = { x: 640, y: 360 };
  let down = false;
  let last = performance.now();
  let accumulator = 0;

  function resolveClick(x, y) {
    const state = world.state;
    audio.unlock();

    if (state.won) {
      const b = state.winButton;
      if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        world.playAgain();
        audio.play('select');
      }
      return;
    }

    // The sound toggle in the corner.
    if (x >= STAGE.width - 70 && x <= STAGE.width - 24 && y >= 20 && y <= 54) {
      audio.toggleMute();
      return;
    }

    // An inventory tile: take an object in hand, or put the held one away.
    const tile = itemAt(x, y, state.items.length);
    if (tile !== -1) {
      world.selectItem(state.items[tile]);
      flushSounds();
      return;
    }

    // A hotspot: walk over and use it with whatever is in hand.
    const spot = hotspotAt(x, y, world.gullBox());
    if (spot) {
      world.command(spot);
      flushSounds();
      return;
    }

    // Bare ground: walk there, and let go of the held object.
    if (state.held) world.clearHeld();
    world.walkTo(x);
  }

  function onMove(x, y) {
    pointer = { x, y };
    const state = world.state;
    state.pointer = pointer;
    state.hover = hotspotAt(x, y, world.gullBox());
    state.hoverItem = itemAt(x, y, state.items.length);
  }

  function onDown(x, y) {
    down = true;
    onMove(x, y);
  }

  function onUp(x, y) {
    down = false;
    resolveClick(x, y);
  }

  createInput(canvas, () => view, { onMove, onDown, onUp });

  // A mute key as well as the button, and Space/Enter to replay from the win screen.
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') audio.toggleMute();
    else if ((event.code === 'Space' || event.code === 'Enter') && world.state.won) {
      world.playAgain();
      audio.play('select');
    }
    if (['KeyM', 'Space', 'Enter'].includes(event.code)) event.preventDefault();
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      world.update(STEP);
      accumulator -= STEP;
    }
    flushSounds();
    paint(pointer, down);
  }

  announce('The Tide Lantern. Click the shore to walk Mira; click an object to look, use or talk.');
  requestAnimationFrame(frame);
}

function announce(message) {
  status.textContent = message;
}

// ---- the screenshot stager ----

function runShot(name) {
  const scene = stageShot(name, world, seed);
  const pointer = { x: PLACES.lantern.x - 130, y: PLACES.lantern.y + 40 };
  world.state.pointer = pointer;
  world.state.hover = null;
  world.state.hoverItem = -1;

  let painted = 0;
  function paintFrame() {
    // Paint with the same view mapping the live loop uses; resize has already run.
    paint(pointer, false, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintFrame);
    else {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paintFrame);
  return scene;
}

resize();
window.addEventListener('resize', () => {
  resize();
  if (!shot) paint({ x: 640, y: 360 }, false);
});

// A small debug handle: a test reads the staged state back to confirm hotspots, line, inventory.
window.__tideLantern = {
  getState: () => world.snapshot(),
  getShot: () => shot,
  stage: (name) => stageShot(name, world, seed),
  paintNow: (x = 640, y = 360) => paint({ x, y }, false),
};

if (shot) {
  resize();
  runShot(shot);
} else {
  resize();
  runGame();
}

export { seed, START_ITEMS, COLORS };
