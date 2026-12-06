// The rules and state of The Tide Lantern, with no drawing and no browser in it. A click becomes
// a walk plus a pending interaction; update(dt) moves Mira and, the moment she arrives, runs the
// interaction. The puzzle chain is a small set of flags — fed gull, open chest, filled and lit
// lantern — and every branch answers with a line from dialog.js. Sounds are queued for main.js to
// play, so this module stays pure and the screenshot scenes can drive it with a fixed clock.

import { ARRIVE_DISTANCE, MIRA_Y, PLACES, START_ITEMS, START_X, WALK_SPEED } from './config.js';
import { DIALOGUE, SPEAKERS } from './dialog.js';

const SPEAKER_OF = {
  mira: SPEAKERS.mira,
  narrator: SPEAKERS.narrator,
  gull: SPEAKERS.gull,
};

export function createWorld(seed) {
  const state = {
    seed,
    time: 0,
    items: [],
    held: null,
    flags: { gullFed: false, chestOpen: false, lanternFilled: false, lanternLit: false, poolCaught: false },
    mira: { x: START_X, targetX: START_X, facing: 1, walking: false },
    gull: { x: PLACES.gull.x, y: 462, targetX: PLACES.gull.x, hop: 0 },
    pending: null,
    line: { speaker: SPEAKERS.mira, text: '' },
    fx: { keyGlint: 0, flash: 0 },
    pointer: { x: 0, y: 0 },
    hover: null,
    hoverItem: -1,
    won: false,
    soundQueue: [],
  };

  function say(who, text) {
    state.line = { speaker: SPEAKER_OF[who], text };
  }

  function sound(name) {
    state.soundQueue.push(name);
  }

  function has(id) {
    return state.items.includes(id);
  }

  function add(id) {
    if (!has(id)) state.items.push(id);
  }

  function remove(id) {
    const at = state.items.indexOf(id);
    if (at !== -1) state.items.splice(at, 1);
  }

  function reset() {
    state.time = 0;
    state.items = [...START_ITEMS];
    state.held = null;
    state.flags = { gullFed: false, chestOpen: false, lanternFilled: false, lanternLit: false, poolCaught: false };
    state.mira = { x: START_X, targetX: START_X, facing: 1, walking: false };
    state.gull = { x: PLACES.gull.x, y: 462, targetX: PLACES.gull.x, hop: 0 };
    state.pending = null;
    state.fx = { keyGlint: 0, flash: 0 };
    state.hover = null;
    state.hoverItem = -1;
    state.won = false;
    state.soundQueue = [];
    say('mira', DIALOGUE.intro);
  }

  // ---- the five landmarks, one branch each, solved from the story rather than by mixing ----

  function onLantern(item) {
    if (!item) {
      if (state.flags.lanternLit) say('mira', DIALOGUE.lanternLit);
      else if (state.flags.lanternFilled) say('mira', DIALOGUE.lanternFilled);
      else say('narrator', DIALOGUE.lanternDark);
      return;
    }
    if (item === 'oil') {
      if (state.flags.lanternLit) say('mira', DIALOGUE.lanternAlreadyLit);
      else if (state.flags.lanternFilled) say('mira', DIALOGUE.lanternFull);
      else {
        state.flags.lanternFilled = true;
        remove('oil');
        state.held = null;
        state.fx.flash = 0.8;
        sound('pour');
        say('narrator', DIALOGUE.pour);
      }
      return;
    }
    if (item === 'matches') {
      if (state.flags.lanternLit) say('mira', DIALOGUE.lanternAlreadyLit);
      else if (!state.flags.lanternFilled) say('mira', DIALOGUE.lanternDryMatch);
      else {
        state.flags.lanternLit = true;
        state.won = true;
        state.held = null;
        state.fx.flash = 1.4;
        sound('light');
        say('narrator', DIALOGUE.light);
      }
      return;
    }
    if (item === 'fish') say('mira', DIALOGUE.lanternWrongFish);
    else if (item === 'key') say('mira', DIALOGUE.lanternWrongKey);
  }

  function onChest(item) {
    if (item === 'key') {
      if (state.flags.chestOpen) say('mira', DIALOGUE.chestAlreadyOpen);
      else {
        state.flags.chestOpen = true;
        add('oil');
        state.held = null;
        state.fx.flash = 0.6;
        sound('unlock');
        sound('pickup');
        say('narrator', DIALOGUE.unlock);
      }
      return;
    }
    if (!item) {
      say('narrator', state.flags.chestOpen ? DIALOGUE.chestOpenEmpty : DIALOGUE.chestLocked);
      return;
    }
    if (item === 'fish') say('mira', DIALOGUE.chestWrongFish);
    else if (item === 'matches') say('mira', DIALOGUE.chestWrongMatches);
    else if (item === 'oil') say('mira', DIALOGUE.chestWrongOil);
  }

  function onGull(item) {
    if (item === 'fish') {
      if (state.flags.gullFed) say('mira', DIALOGUE.gullFedAgain);
      else {
        state.flags.gullFed = true;
        remove('fish');
        add('key');
        state.held = null;
        state.fx.keyGlint = 2.4;
        sound('gull');
        sound('pickup');
        say('narrator', DIALOGUE.feed);
      }
      return;
    }
    if (!item) {
      if (state.flags.gullFed) say('gull', DIALOGUE.gullRemembers);
      else say('narrator', DIALOGUE.gullHungry);
      return;
    }
    say('gull', DIALOGUE.gullWrong);
  }

  function onPool(item) {
    if (item) {
      say('mira', DIALOGUE.poolWrong);
      return;
    }
    if (has('fish')) {
      say('mira', DIALOGUE.poolHasFish);
      return;
    }
    add('fish');
    state.flags.poolCaught = true;
    sound('pickup');
    say('mira', DIALOGUE.poolCatch);
  }

  function onBoat(item) {
    say('mira', item ? DIALOGUE.boatHeld : DIALOGUE.boatIdle);
  }

  const ACTIONS = {
    lantern: onLantern,
    chest: onChest,
    gull: onGull,
    pool: onPool,
    boat: onBoat,
  };

  function interact(placeId, item) {
    ACTIONS[placeId](item);
  }

  function resolvePending() {
    const { placeId, item } = state.pending;
    state.pending = null;
    state.mira.x = PLACES[placeId].walkX;
    state.mira.walking = false;
    interact(placeId, item);
  }

  function update(dt) {
    state.time += dt;
    if (state.fx.keyGlint > 0) state.fx.keyGlint = Math.max(0, state.fx.keyGlint - dt);
    if (state.fx.flash > 0) state.fx.flash = Math.max(0, state.fx.flash - dt);

    const m = state.mira;
    if (Math.abs(m.targetX - m.x) > 0.01) {
      const dir = Math.sign(m.targetX - m.x);
      m.facing = dir;
      const step = WALK_SPEED * dt;
      if (Math.abs(m.targetX - m.x) <= step) m.x = m.targetX;
      else m.x += dir * step;
      m.walking = Math.abs(m.targetX - m.x) > 0.01;
    } else {
      m.walking = false;
    }

    // The gull remembers being fed: it trails Mira at a friendly distance along the sand.
    const g = state.gull;
    if (state.flags.gullFed) {
      const want = Math.max(PLACES.gull.walkX - 40, Math.min(PLACES.gull.walkX + 120, m.x + 46));
      g.targetX = want;
      g.y += (MIRA_Y - 52 - g.y) * Math.min(1, dt * 3);
    } else {
      g.targetX = PLACES.gull.x;
      g.y += (462 - g.y) * Math.min(1, dt * 3);
    }
    if (Math.abs(g.targetX - g.x) > 0.5) {
      const gdir = Math.sign(g.targetX - g.x);
      g.x += gdir * Math.min(Math.abs(g.targetX - g.x), 210 * dt);
      g.hop += dt * 9;
    }

    if (state.pending && Math.abs(m.x - PLACES[state.pending.placeId].walkX) <= ARRIVE_DISTANCE) {
      resolvePending();
    }
  }

  // ---- what a click asks for ----

  function command(placeId, item = state.held) {
    if (state.won) return;
    const place = PLACES[placeId];
    state.pending = { placeId, item: item ?? null };
    state.mira.targetX = place.walkX;
    state.mira.walking = Math.abs(place.walkX - state.mira.x) > 0.01;
  }

  function walkTo(x) {
    if (state.won) return;
    state.pending = null;
    state.mira.targetX = Math.max(90, Math.min(1200, x));
    state.mira.walking = Math.abs(state.mira.targetX - state.mira.x) > 0.01;
  }

  function selectItem(id) {
    if (state.won || !has(id)) return;
    state.held = state.held === id ? null : id;
    sound('click');
  }

  function clearHeld() {
    state.held = null;
  }

  function playAgain() {
    reset();
    sound('click');
  }

  function drainSounds() {
    const sounds = state.soundQueue;
    state.soundQueue = [];
    return sounds;
  }

  function snapshot() {
    return {
      seed: state.seed,
      time: Number(state.time.toFixed(3)),
      won: state.won,
      inventory: [...state.items],
      held: state.held,
      line: { ...state.line },
      flags: { ...state.flags },
      miraX: Number(state.mira.x.toFixed(2)),
      miraWalking: state.mira.walking,
      gullX: Number(state.gull.x.toFixed(2)),
      hotspotCount: Object.keys(PLACES).length,
      itemCount: state.items.length,
      placeLabels: Object.values(PLACES).map((p) => p.label),
    };
  }

  /** The gull's clickable box, tied to where the bird now stands (it follows Mira once fed). */
  function gullBox() {
    const { x, y } = state.gull;
    return { x: x - 44, y: y - 54, w: 96, h: 78 };
  }

  reset();
  return { state, reset, update, command, walkTo, selectItem, clearHeld, playAgain, drainSounds, snapshot, gullBox };
}
