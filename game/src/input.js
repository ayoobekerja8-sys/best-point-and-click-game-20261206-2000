// Mouse input for a point and click game: a click picks what is under the pointer (a hotspot, an
// inventory tile, the Play again button, or bare ground to walk), and the pointer's hover picks
// the cursor shape. main.js owns the world; this file only turns events into stage coordinates
// and reports what was clicked, so the same helpers serve the loop and the screenshot stager.

import { PLACES, STAGE } from './config.js';

/** The cursor each hotspot asks for when nothing is held: a look, a hand, a speech bubble. */
const CURSOR_OF = { lantern: 'hand', chest: 'hand', gull: 'talk', pool: 'hand', boat: 'eye' };

/** The inventory strip's tile geometry, mirrored from render.js so a click finds the tile. */
export const STRIP = { tileW: 64, tileH: 64, gap: 10, right: STAGE.width - 24 - 20, baseY: 566 + 40 };

/** Which hotspot box holds a stage point, nearest first; null on open ground. */
export function hotspotAt(x, y, gullBox) {
  for (const [key, place] of Object.entries(PLACES)) {
    const b = key === 'gull' && gullBox ? gullBox : place.hit;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return key;
  }
  return null;
}

/** Which inventory tile holds a stage point, or -1. `count` is how many objects are carried. */
export function itemAt(x, y, count) {
  for (let i = 0; i < count; i += 1) {
    const px = STRIP.right - (count - i) * (STRIP.tileW + STRIP.gap) + STRIP.gap;
    if (x >= px && x <= px + STRIP.tileW && y >= STRIP.baseY && y <= STRIP.baseY + STRIP.tileH) return i;
  }
  return -1;
}

/** The cursor shape for the pointer's situation: a grabbed hand with an object, else the hotspot's. */
export function cursorShape(hover, held) {
  if (held) return 'grab';
  if (!hover) return 'hand';
  return CURSOR_OF[hover] ?? 'hand';
}

/**
 * Wire pointer events on the canvas to the world. `view` maps client coordinates to the stage and
 * grows with the renderer's resize; `onClick` gets the resolved click as a plain description.
 */
export function createInput(canvas, getView, handlers) {
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    const view = getView();
    return {
      x: (event.clientX - rect.left - view.x) / view.scale,
      y: (event.clientY - rect.top - view.y) / view.scale,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event);
    handlers.onDown(p.x, p.y);
  });
  canvas.addEventListener('pointerup', (event) => {
    const p = toStage(event);
    handlers.onUp(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    handlers.onMove(-1000, -1000);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
