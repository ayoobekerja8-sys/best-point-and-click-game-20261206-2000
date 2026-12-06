// Drawing only, no rules: paints the painted dusk cove — sky, sea, the headland lighthouse, the
// shore, and every prop the story uses. The unchanging terrain is baked once into an offscreen
// canvas from a fixed seed, so the same seed paints the same sky; the animated pieces (waves,
// the lantern's beam, the gull, the chest, the pool, the rowboat and Mira) are drawn fresh each
// frame over it. Nothing here reads game state except the values the caller passes in.

import { COLORS, MIRA_Y, PLACES, STAGE } from './config.js';
import { createRandom, between } from './random.js';

const W = STAGE.width;
const H = STAGE.height;

function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function glowDot(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** The fixed scatter of the scene: stars, clouds, wave dashes, grass tufts, rock facets. */
function scatter(seed) {
  const random = createRandom(seed);
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: between(random, 0, W), y: between(random, 6, 210), r: between(random, 0.5, 1.8), a: between(random, 0.25, 0.9) });
  }
  const clouds = [];
  for (let i = 0; i < 6; i += 1) {
    clouds.push({ x: between(random, 80, W - 80), y: between(random, 70, 245), w: between(random, 180, 420), h: between(random, 10, 26), a: between(random, 0.06, 0.16) });
  }
  const waves = [];
  for (let i = 0; i < 90; i += 1) {
    const y = between(random, 316, 498);
    waves.push({ x: between(random, 20, W - 20), y, len: between(random, 10, 46), a: between(random, 0.12, 0.5), phase: between(random, 0, Math.PI * 2) });
  }
  const tufts = [];
  for (let i = 0; i < 70; i += 1) {
    tufts.push({ x: between(random, 20, W - 20), y: between(random, 512, 700), blades: Math.floor(between(random, 2, 5)), h: between(random, 8, 26), lean: between(random, -6, 6) });
  }
  const facets = [];
  for (let i = 0; i < 26; i += 1) {
    facets.push({ x: between(random, 0, 360), y: between(random, 300, 660), w: between(random, 26, 90), h: between(random, 18, 60), a: between(random, 0.05, 0.18) });
  }
  return { stars, clouds, waves, tufts, facets };
}

/** Paint the never-changing part of the cove into a fresh offscreen canvas. */
export function bakeBackdrop(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const s = scatter(seed);

  // Sky: a dusk gradient from deep blue overhead to coral at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 300);

  for (const star of s.stars) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The low sun, a warm bloom sinking behind the sea to the right of centre.
  glowDot(ctx, 980, 300, 220, COLORS.sunGlow, 0.55);
  glowDot(ctx, 980, 300, 90, '#fff0cc', 0.8);
  ctx.fillStyle = 'rgba(255,240,206,0.95)';
  ctx.beginPath();
  ctx.arc(980, 302, 26, Math.PI, Math.PI * 2);
  ctx.fill();

  for (const c of s.clouds) {
    ctx.globalAlpha = c.a;
    ctx.fillStyle = '#d8b0b8';
    rr(ctx, c.x - c.w / 2, c.y, c.w, c.h, c.h / 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The sea: three bands deepening toward the horizon, with the sun's reflection down the middle.
  const sea = ctx.createLinearGradient(0, 300, 0, 520);
  sea.addColorStop(0, COLORS.seaLight);
  sea.addColorStop(0.32, COLORS.seaMid);
  sea.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, W, 240);

  const reflect = ctx.createLinearGradient(0, 300, 0, 512);
  reflect.addColorStop(0, 'rgba(255,222,170,0.5)');
  reflect.addColorStop(1, 'rgba(255,222,170,0)');
  ctx.fillStyle = reflect;
  ctx.beginPath();
  ctx.moveTo(930, 300);
  ctx.lineTo(1030, 300);
  ctx.lineTo(1010, 516);
  ctx.lineTo(950, 516);
  ctx.closePath();
  ctx.fill();

  // The horizon line, a soft bright rim.
  ctx.strokeStyle = 'rgba(255,229,188,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(360, 300);
  ctx.lineTo(W, 300);
  ctx.stroke();

  // The left headland: dark facets of rock rising out of the sea, the lighthouse's footing.
  ctx.fillStyle = COLORS.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 300);
  ctx.lineTo(64, 306);
  ctx.lineTo(150, 336);
  ctx.lineTo(238, 356);
  ctx.lineTo(322, 388);
  ctx.lineTo(360, 430);
  ctx.lineTo(372, 500);
  ctx.lineTo(360, 720);
  ctx.closePath();
  ctx.fill();
  for (const f of s.facets) {
    ctx.globalAlpha = f.a;
    ctx.fillStyle = COLORS.rockLight;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.lineTo(f.x + f.w, f.y + f.h * 0.3);
    ctx.lineTo(f.x + f.w * 0.7, f.y + f.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The shore: a wedge of sand sweeping from the headland down to the foreground.
  const sand = ctx.createLinearGradient(0, 470, 0, 720);
  sand.addColorStop(0, COLORS.sand);
  sand.addColorStop(0.6, '#5a4a46');
  sand.addColorStop(1, COLORS.sandLight);
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(300, 470);
  ctx.quadraticCurveTo(560, 500, 820, 512);
  ctx.quadraticCurveTo(1080, 520, W, 512);
  ctx.lineTo(W, 720);
  ctx.lineTo(330, 720);
  ctx.closePath();
  ctx.fill();

  // The foam line where the sea meets the sand.
  ctx.strokeStyle = 'rgba(207,227,234,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 470);
  ctx.quadraticCurveTo(560, 500, 820, 512);
  ctx.quadraticCurveTo(1080, 520, W, 512);
  ctx.stroke();

  // A scatter of grass tufts and pebbles along the sand.
  for (const t of s.tufts) {
    ctx.strokeStyle = t.x < 400 ? COLORS.grass : 'rgba(90,74,70,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let b = 0; b < t.blades; b += 1) {
      const off = (b - (t.blades - 1) / 2) * 4;
      ctx.moveTo(t.x + off, t.y);
      ctx.quadraticCurveTo(t.x + off + t.lean, t.y - t.h * 0.6, t.x + off + t.lean * 1.8, t.y - t.h);
    }
    ctx.stroke();
  }

  return { canvas, scatter: s };
}

// The lighthouse tower stands on the headland; the lantern is the scene's one bright point.
const LIGHTHOUSE = { cx: 236, baseY: 456, topY: 214, baseHalf: 46, topHalf: 30, lampY: 178 };

function paintTower(ctx) {
  const { cx, baseY, topY, baseHalf, topHalf } = LIGHTHOUSE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.moveTo(cx - baseHalf, baseY);
  ctx.lineTo(cx + baseHalf, baseY);
  ctx.lineTo(cx + baseHalf + 40, baseY + 26);
  ctx.lineTo(cx - baseHalf - 20, baseY + 30);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - baseHalf, baseY);
  ctx.lineTo(cx - topHalf, topY);
  ctx.lineTo(cx + topHalf, topY);
  ctx.lineTo(cx + baseHalf, baseY);
  ctx.closePath();
  const stone = ctx.createLinearGradient(cx - baseHalf, 0, cx + baseHalf, 0);
  stone.addColorStop(0, COLORS.stoneShade);
  stone.addColorStop(0.35, COLORS.stone);
  stone.addColorStop(1, COLORS.stoneShade);
  ctx.fillStyle = stone;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(196,96,84,0.85)';
  ctx.fillRect(cx - baseHalf, 250, baseHalf * 2, 22);
  ctx.fillRect(cx - baseHalf, 350, baseHalf * 2, 22);
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,28,30,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - baseHalf, baseY);
  ctx.lineTo(cx - topHalf, topY);
  ctx.moveTo(cx + baseHalf, baseY);
  ctx.lineTo(cx + topHalf, topY);
  ctx.stroke();

  ctx.fillStyle = COLORS.rockDark;
  ctx.fillRect(cx - 40, 208, 80, 10);
  ctx.strokeStyle = '#c9bb9e';
  ctx.lineWidth = 2;
  for (let i = -36; i <= 36; i += 9) {
    ctx.beginPath();
    ctx.moveTo(cx + i, 208);
    ctx.lineTo(cx + i, 196);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 38, 196);
  ctx.lineTo(cx + 38, 196);
  ctx.stroke();

  ctx.fillStyle = COLORS.roof;
  ctx.beginPath();
  ctx.moveTo(cx - 30, 196);
  ctx.lineTo(cx - 24, 150);
  ctx.quadraticCurveTo(cx, 128, cx + 24, 150);
  ctx.lineTo(cx + 30, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#161320';
  ctx.fillRect(cx - 28, 190, 6, 8);
  ctx.fillRect(cx + 22, 190, 6, 8);
  ctx.fillStyle = COLORS.roof;
  ctx.fillRect(cx - 3, 120, 6, 30);
  ctx.beginPath();
  ctx.arc(cx, 120, 5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * The lantern glass and its flame. Unlit it is a dull amber pane, dry and dark; lit it blooms and
 * throws a rotating beam out over the sea. `phase` is a slow angle in radians.
 */
export function paintLantern(ctx, lit, phase, t) {
  const { cx, lampY } = LIGHTHOUSE;
  paintTower(ctx);

  ctx.fillStyle = lit ? 'rgba(255,214,132,0.9)' : 'rgba(120,104,96,0.5)';
  rr(ctx, cx - 26, 152, 52, 44, 6);
  ctx.fill();
  ctx.strokeStyle = '#161320';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, 152);
  ctx.lineTo(cx, 196);
  ctx.stroke();

  if (!lit) {
    ctx.fillStyle = 'rgba(20,16,22,0.55)';
    rr(ctx, cx - 14, 168, 28, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(cx - 1.5, 174, 3, 14);
    return;
  }

  const flick = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 21) * 0.04;
  glowDot(ctx, cx, lampY, 90 * flick, COLORS.glow, 0.9);
  glowDot(ctx, cx, lampY, 200, COLORS.beam, 0.28);
  const flame = ctx.createRadialGradient(cx, lampY + 4, 1, cx, lampY, 20);
  flame.addColorStop(0, '#fffdf0');
  flame.addColorStop(0.5, COLORS.gold);
  flame.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(cx, lampY, 10 * flick, 20 * flick, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, lampY);
  ctx.rotate(phase);
  for (let i = 0; i < 2; i += 1) {
    const spread = i === 0 ? 0.05 : -0.16;
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255,230,168,0.42)');
    beam.addColorStop(0.55, 'rgba(255,230,168,0.12)');
    beam.addColorStop(1, 'rgba(255,230,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(980, 160 + spread * 900);
    ctx.lineTo(980, 320 + spread * 900);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The locked supply chest: iron-bound, its lid lifts when `open`, an oil can waiting inside. */
export function paintChest(ctx, x, y, open, t) {
  const w = 92;
  const h = 52;
  const left = x - w / 2;
  const top = y - 8;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, top + h + 6, w * 0.6, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const wood = ctx.createLinearGradient(left, 0, left + w, 0);
  wood.addColorStop(0, COLORS.wood);
  wood.addColorStop(0.5, COLORS.woodLight);
  wood.addColorStop(1, COLORS.wood);
  ctx.fillStyle = wood;
  rr(ctx, left, top + 14, w, h - 14, 4);
  ctx.fill();
  ctx.fillStyle = '#33262a';
  ctx.fillRect(left + 12, top + 14, 7, h - 14);
  ctx.fillRect(left + w - 19, top + 14, 7, h - 14);
  ctx.strokeStyle = '#241b1e';
  ctx.lineWidth = 2;
  ctx.strokeRect(left + 1, top + 15, w - 2, h - 16);

  if (open) {
    ctx.fillStyle = '#150f12';
    rr(ctx, left + 4, top + 6, w - 8, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#8a8f96';
    rr(ctx, x - 9, top + 4, 18, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#c9ced4';
    ctx.fillRect(x - 6, top - 1, 12, 6);
    ctx.fillStyle = '#5a606a';
    ctx.fillRect(x - 2, top - 8, 4, 8);
    ctx.strokeStyle = '#3a3f47';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 9, top + 2, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(left, top + 14);
    ctx.rotate(-0.9);
    ctx.fillStyle = COLORS.wood;
    rr(ctx, 0, -16, w, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#33262a';
    ctx.fillRect(12, -16, 7, 18);
    ctx.fillRect(w - 19, -16, 7, 18);
    ctx.restore();
  } else {
    ctx.fillStyle = COLORS.woodLight;
    ctx.beginPath();
    ctx.moveTo(left, top + 14);
    ctx.quadraticCurveTo(left, top - 8, x, top - 8);
    ctx.quadraticCurveTo(left + w, top - 8, left + w, top + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#33262a';
    ctx.fillRect(left + 12, top - 6, 7, 20);
    ctx.fillRect(left + w - 19, top - 6, 7, 20);
    ctx.strokeStyle = '#241b1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, top + 14);
    ctx.quadraticCurveTo(left, top - 8, x, top - 8);
    ctx.quadraticCurveTo(left + w, top - 8, left + w, top + 14);
    ctx.stroke();
    const pulse = 0.6 + Math.sin(t * 2) * 0.12;
    ctx.fillStyle = `rgba(244,200,102,${pulse})`;
    rr(ctx, x - 10, top + 8, 20, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#2a2024';
    ctx.beginPath();
    ctx.arc(x, top + 15, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 1.5, top + 15, 3, 6);
  }
  ctx.restore();
}

/** The gull: grey-backed, gold-beaked; it perches on a weathered post until fed, then follows. */
export function paintGull(ctx, x, y, fed, t, withPost = true) {
  if (withPost) {
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(x - 4, y - 2, 8, 90);
    ctx.fillStyle = COLORS.woodLight;
    ctx.fillRect(x - 5, y - 4, 10, 6);
  }

  const hop = fed ? Math.abs(Math.sin(t * 4)) * 4 : Math.sin(t * 1.5) * 1.2;
  const bx = x + (fed ? 14 : 0);
  const by = y - 14 - hop;

  ctx.save();
  ctx.translate(bx, by);
  ctx.fillStyle = '#c7ced6';
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.lineTo(-30, 6);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e7ecf1';
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 11, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa6b4';
  ctx.beginPath();
  ctx.ellipse(-2, 4, 12, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();
  const headTurn = fed ? 0.5 : 0;
  ctx.fillStyle = '#eef2f6';
  ctx.beginPath();
  ctx.arc(14 + headTurn * 6, -8, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(20 + headTurn * 6, -9);
  ctx.lineTo(31 + headTurn * 6, -6);
  ctx.lineTo(20 + headTurn * 6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.arc(17 + headTurn * 6, -10, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 13);
  ctx.lineTo(-2, 22);
  ctx.moveTo(6, 13);
  ctx.lineTo(6, 22);
  ctx.stroke();
  ctx.restore();

  if (fed) glowDot(ctx, bx, by - 8, 34, COLORS.glow, 0.4 + Math.sin(t * 3) * 0.1);
}

/** The tide pool: a glassy oval in the rock, its weed and a silver fish under a moving glint. */
export function paintPool(ctx, cx, cy, hasFish, t) {
  ctx.fillStyle = COLORS.rockMid;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 82, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.rockDark;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 70, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  const water = ctx.createRadialGradient(cx - 10, cy - 6, 4, cx, cy, 70);
  water.addColorStop(0, '#6fb2c0');
  water.addColorStop(0.6, '#2f6f83');
  water.addColorStop(1, '#1b4356');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 66, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,222,170,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx - 14, cy - 6, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,110,80,0.8)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    const wx = cx + i * 16;
    ctx.beginPath();
    ctx.moveTo(wx, cy + 12);
    ctx.quadraticCurveTo(wx + Math.sin(t * 1.5 + i) * 6, cy, wx, cy - 10);
    ctx.stroke();
  }
  if (hasFish) {
    const fx = cx + Math.sin(t * 0.9) * 22;
    ctx.fillStyle = 'rgba(220,236,238,0.55)';
    ctx.beginPath();
    ctx.ellipse(fx, cy + 2, 10, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 9, cy + 2);
    ctx.lineTo(fx + 16, cy - 2);
    ctx.lineTo(fx + 16, cy + 6);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    const a = 0.15 + 0.2 * Math.abs(Math.sin(t * 1.6 + i));
    ctx.fillStyle = `rgba(255,245,214,${a})`;
    ctx.beginPath();
    ctx.arc(cx - 40 + i * 20, cy - 4 + Math.sin(i) * 6, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The rowboat offshore, its sailor watching for the light; he waves once the lantern burns. */
export function paintBoat(ctx, x, y, lit, t) {
  const bob = Math.sin(t * 0.9) * 3;
  ctx.save();
  ctx.translate(x, y + bob);

  ctx.strokeStyle = 'rgba(207,227,234,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 34 + i * 7, 70 - i * 12, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const hull = ctx.createLinearGradient(0, -10, 0, 40);
  hull.addColorStop(0, COLORS.woodLight);
  hull.addColorStop(1, '#3a281c');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.quadraticCurveTo(-70, 30, 0, 34);
  ctx.quadraticCurveTo(70, 30, 82, -4);
  ctx.lineTo(66, -2);
  ctx.quadraticCurveTo(0, 16, -66, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,168,120,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-66, -2);
  ctx.quadraticCurveTo(0, 16, 66, -2);
  ctx.stroke();

  ctx.strokeStyle = COLORS.woodLight;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-52, 2);
  ctx.lineTo(40, 8);
  ctx.stroke();

  ctx.save();
  ctx.translate(-8, -2);
  ctx.fillStyle = '#1c1a24';
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(-16, -30, 0, -32);
  ctx.quadraticCurveTo(16, -30, 14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -38, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -45, 20, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9, -45);
  ctx.quadraticCurveTo(0, -58, 9, -45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1c1a24';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -24);
  if (lit) {
    const wave = Math.sin(t * 6) * 0.5;
    ctx.lineTo(26, -46 + wave * 6);
    ctx.lineTo(30, -62 + wave * 8);
  } else {
    ctx.lineTo(20, -8);
  }
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  if (lit) glowDot(ctx, x - 8, y - 42 + bob, 40, COLORS.glow, 0.35);
}

/**
 * Mira, the young keeper: a hooded cloak read by its silhouette, a warm hand-lantern at her side
 * that rims her in gold. `walking` plays a step cycle; `facing` is 1 right, -1 left.
 */
export function paintMira(ctx, x, t, walking, facing, held) {
  const feet = MIRA_Y;
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 2) * 1.5;
  const swing = walking ? Math.sin(t * 11) : 0;

  ctx.save();
  ctx.translate(x, feet - bob);
  ctx.scale(facing, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#141420';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.lineTo(-4 + swing * 9, -2);
  ctx.moveTo(6, -44);
  ctx.lineTo(6 - swing * 9, -2);
  ctx.stroke();

  const hem = Math.sin(t * (walking ? 11 : 2)) * (walking ? 4 : 1.5);
  ctx.fillStyle = COLORS.cloak;
  ctx.beginPath();
  ctx.moveTo(-20, -52);
  ctx.quadraticCurveTo(-30 - hem, -24, -26 + hem, -6);
  ctx.quadraticCurveTo(0, 6, 26 - hem, -6);
  ctx.quadraticCurveTo(30 + hem, -24, 20, -52);
  ctx.quadraticCurveTo(0, -62, -20, -52);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = COLORS.cloakTrim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, -52);
  ctx.quadraticCurveTo(30 + hem, -24, 26 - hem, -6);
  ctx.stroke();

  ctx.fillStyle = COLORS.cloak;
  ctx.beginPath();
  ctx.moveTo(-13, -60);
  ctx.quadraticCurveTo(-16, -84, 0, -86);
  ctx.quadraticCurveTo(16, -84, 13, -60);
  ctx.quadraticCurveTo(0, -54, -13, -60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.ellipse(2, -72, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(40,26,30,0.55)';
  ctx.beginPath();
  ctx.ellipse(-1, -72, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const lx = 22;
  const ly = -40 + Math.sin(t * 2) * 1.5;
  glowDot(ctx, lx, ly, 54, COLORS.glow, 0.55);
  ctx.strokeStyle = '#2a2024';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 10);
  ctx.lineTo(14, -46);
  ctx.stroke();
  ctx.fillStyle = '#2a2024';
  rr(ctx, lx - 7, ly - 8, 14, 18, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,223,158,0.95)';
  rr(ctx, lx - 4, ly - 5, 8, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#2a2024';
  ctx.fillRect(lx - 2, ly - 11, 4, 4);

  ctx.strokeStyle = 'rgba(255,223,158,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -84);
  ctx.quadraticCurveTo(15, -70, 14, -58);
  ctx.stroke();

  if (held) {
    ctx.fillStyle = 'rgba(244,200,102,0.9)';
    ctx.beginPath();
    ctx.arc(20, -30, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** A soft marker on every hotspot so the scene reads as clickable; brighter for the one hovered. */
export function paintHotspot(ctx, place, hovered, t) {
  const pulse = 0.5 + Math.sin(t * 2 + place.x * 0.01) * 0.5;
  if (hovered) {
    glowDot(ctx, place.x, place.y, 66, COLORS.glow, 0.4 + pulse * 0.2);
    ctx.strokeStyle = `rgba(255,223,158,${0.5 + pulse * 0.4})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(place.x, place.y, 24 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(place.x, place.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // An idle ring with a soft glow and a small diamond, so the landmark reads as a place to click.
    glowDot(ctx, place.x, place.y, 30, COLORS.beam, 0.16 + pulse * 0.08);
    ctx.globalAlpha = 0.5 + pulse * 0.28;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(place.x, place.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.glow;
    ctx.save();
    ctx.translate(place.x, place.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.4, -2.4, 4.8, 4.8);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

const PLACES_VIEW = Object.entries(PLACES).map(([key, place]) => ({ ...place, key }));

/** The whole scene but the UI: backdrop, beam, props, then Mira. Call once per frame. */
export function paintScene(ctx, backdrop, state, t) {
  ctx.drawImage(backdrop.canvas, 0, 0);

  for (const w of backdrop.scatter.waves) {
    const drift = Math.sin(t * 0.8 + w.phase) * 8;
    ctx.strokeStyle = `rgba(207,227,234,${w.a * 0.5})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w.x + drift, w.y);
    ctx.lineTo(w.x + drift + w.len, w.y + Math.sin(t + w.phase) * 1.5);
    ctx.stroke();
  }

  paintLantern(ctx, state.flags.lanternLit, Math.sin(t * 0.35) * 0.05 + 0.08, t);
  // The empty perch post stays where it always was; the gull itself perches, then follows Mira.
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(786, 460, 8, 90);
  ctx.fillStyle = COLORS.woodLight;
  ctx.fillRect(785, 458, 10, 6);
  paintGull(ctx, state.gull.x, state.gull.y, state.flags.gullFed, t, false);
  paintPool(ctx, 982, 522, !state.flags.poolCaught, t);
  paintChest(ctx, 500, 480, state.flags.chestOpen, t);
  paintBoat(ctx, 1118, 452, state.flags.lanternLit, t);

  if (state.fx.keyGlint > 0) {
    const a = Math.min(1, state.fx.keyGlint);
    glowDot(ctx, 806, 512, 30, COLORS.gold, a * 0.8);
    ctx.fillStyle = `rgba(244,200,102,${a})`;
    rr(ctx, 800, 506, 14, 6, 2);
    ctx.fill();
  }

  paintMira(ctx, state.mira.x, t, state.mira.walking, state.mira.facing, state.held);

  for (const place of PLACES_VIEW) {
    if (place.key === 'gull') paintHotspot(ctx, { ...place, x: state.gull.x }, state.hover === 'gull', t);
    else paintHotspot(ctx, place, state.hover === place.key, t);
  }
}

export { LIGHTHOUSE };
