// The whole painted world in numbers and colours: the fixed 1280x720 stage, where every landmark
// stands, how fast Mira walks, and the dusk palette. Nothing here touches the DOM; the renderer
// scales the stage to the window and draws from these values alone.

export const STAGE = { width: 1280, height: 720 };

/** Mira's feet walk this one line along the shore, whichever landmark she is headed for. */
export const MIRA_Y = 548;

/** The horizon where sky meets sea, and the line where the sea meets the shore. */
export const HORIZON_Y = 300;
export const SEA_SHORE_Y = 470;

/** The painted palette: a warm dusk over a cold sea, with lantern gold as the one warm accent. */
export const COLORS = {
  skyTop: '#1f2547',
  skyMid: '#6b5178',
  skyLow: '#e8896b',
  sunGlow: '#ffd9a0',
  seaDeep: '#12263d',
  seaMid: '#1c3a58',
  seaLight: '#315f7f',
  foam: '#cfe3ea',
  rockDark: '#221e2a',
  rockMid: '#3a3240',
  rockLight: '#544955',
  sand: '#6b5a54',
  sandLight: '#8a7568',
  grass: '#3b4a3a',
  wood: '#5a4030',
  woodLight: '#7a5a40',
  stone: '#d8c9b0',
  stoneShade: '#a89a86',
  roof: '#2a2433',
  beam: '#ffe6a8',
  ink: '#f4ecdc',
  inkDim: '#b3a894',
  panel: '#131727',
  panelEdge: '#2d3352',
  gold: '#f4c866',
  glow: '#ffdf9e',
  cloak: '#1d1d2b',
  cloakTrim: '#3d3a52',
  skin: '#d9a684',
};

/**
 * Every interactive landmark: the point the cursor meets (`x`, `y`), the box that catches a click
 * (`hit`), the shore x Mira walks to (`walkX`), its name, and the cursor it asks for when nothing
 * is held (a look, a hand, or a speech bubble). The lantern is the scene's one bright focal point.
 */
export const PLACES = {
  lantern: {
    x: 236, y: 182, walkX: 300, label: 'Lantern', cursor: 'use',
    hit: { x: 198, y: 142, w: 78, h: 330 },
  },
  chest: {
    x: 500, y: 496, walkX: 470, label: 'Supply chest', cursor: 'use',
    hit: { x: 452, y: 460, w: 100, h: 74 },
  },
  gull: {
    x: 790, y: 458, walkX: 760, label: 'Gull', cursor: 'talk',
    hit: { x: 750, y: 420, w: 82, h: 74 },
  },
  pool: {
    x: 982, y: 522, walkX: 940, label: 'Tide pool', cursor: 'use',
    hit: { x: 906, y: 488, w: 154, h: 62 },
  },
  boat: {
    x: 1118, y: 452, walkX: 1055, label: 'Rowboat', cursor: 'look',
    hit: { x: 1016, y: 412, w: 204, h: 80 },
  },
};

/** The order the landmarks paint in, far to near; also the order a click tests them. */
export const PLACE_ORDER = ['boat', 'lantern', 'gull', 'pool', 'chest'];

/** Mira's walking speed in stage pixels a second: brisk, so nothing waits on her. */
export const WALK_SPEED = 360;

/** The fixed simulation step, in seconds: the loop advances in whole steps so the shots repeat. */
export const STEP = 1 / 60;

/** How close to a clicked spot she must stand before the interaction fires. */
export const ARRIVE_DISTANCE = 6;

/** Where her feet start, on the left, a little away from the lighthouse. */
export const START_X = 360;

/** The starting inventory: the fish the gull wants, and the matches for the lantern. */
export const START_ITEMS = ['fish', 'matches'];

/** The objects she can carry: their display names and the small verb shown when one is held. */
export const ITEMS = {
  fish: { name: 'Fish', verb: 'Offer' },
  matches: { name: 'Matches', verb: 'Strike' },
  key: { name: 'Brass key', verb: 'Unlock' },
  oil: { name: 'Oil can', verb: 'Pour' },
};
