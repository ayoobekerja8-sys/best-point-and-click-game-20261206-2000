// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world with the fixed seed and the fixed clock, so the frame is what the game really looks
// like at that moment and the same seed always gives the same frame. Nothing is posed by hand:
// "play" really feeds the gull and takes its key, and "end" really fills and lights the lantern
// and reaches the win screen. main.js then paints the returned world twice and sets __shotReady.

import { STEP } from './config.js';

/** Advance the world by fixed steps until `done` holds, or until `limit` seconds pass. */
function advanceUntil(world, done, limit = 30) {
  let elapsed = 0;
  while (elapsed < limit && !done()) {
    world.update(STEP);
    elapsed += STEP;
  }
  return elapsed;
}

/** Advance for a fixed number of seconds, so the frame settles on a chosen beat. */
function advance(world, seconds) {
  for (let t = 0; t < seconds; t += STEP) world.update(STEP);
}

/** Give Mira the object she is headed for: select it, click the place, walk, arrive, act. */
function use(world, placeId, item) {
  if (item) world.selectItem(item);
  world.command(placeId, item ?? null);
  advanceUntil(world, () => world.state.pending === null);
}

/**
 * Stage the named scene (start, play or end; any other name is start) on a fresh world and return
 * it, ready to paint. The same seed yields the same scene because nothing here reads a clock or a
 * random source beyond the world's own seeded scatter.
 */
export function stageShot(name, world, seed) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // The opening: Mira on the shore, the cove at dusk, the intro line, fish and matches in hand.
    advance(world, 0.7);
    return { world, seed };
  }

  if (name === 'play') {
    // Feed the gull the fish: Mira walks over, the gull takes it, and the brass key drops.
    use(world, 'gull', 'fish');
    advance(world, 0.35);
    return { world, seed };
  }

  // The whole chain, played in order: fish to the gull, its key to the chest, its oil to the
  // lantern, and the matches to light it. Then let the beam swing out and the win settle.
  use(world, 'gull', 'fish');
  advance(world, 0.2);
  use(world, 'chest', 'key');
  advance(world, 0.2);
  use(world, 'lantern', 'oil');
  advance(world, 0.2);
  use(world, 'lantern', 'matches');
  advance(world, 1.1);
  return { world, seed };
}
