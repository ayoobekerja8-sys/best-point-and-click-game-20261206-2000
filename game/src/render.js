// Drawing only, the interface over the painted scene: the bottom dialogue panel with Mira's line,
// the inventory strip of carried objects, the hover label near the cursor, the win overlay, and
// the cursor itself (an eye to look, a hand to use, a speech bubble to talk, a grabbing hand when
// an object is held). main.js passes in the world state and the pointer; this file only paints.

import { COLORS, ITEMS, STAGE } from './config.js';
import { DIALOGUE } from './dialog.js';

const W = STAGE.width;
const H = STAGE.height;

/** The dialogue panel occupies the bottom band; the inventory strip sits inside it, on the right. */
const PANEL = { x: 24, y: 566, w: W - 48, h: 128 };

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Wrap a line of text to `maxWidth`, breaking on spaces; returns the lines. */
function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function setFont(ctx, size, weight = '400') {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

/**
 * The bottom band: a dark panel with a gold rule, the speaker's name in small caps, Mira's current
 * line wrapped beneath it, and the inventory strip of carried objects to the right.
 */
export function paintDialogue(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,15,26,0.86)';
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,200,102,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // the gold rule under the speaker's name
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(PANEL.x + 22, PANEL.y + 30, 34, 3);

  ctx.textBaseline = 'alphabetic';
  setFont(ctx, 15, '700');
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(state.line.speaker.toUpperCase(), PANEL.x + 22, PANEL.y + 24);

  setFont(ctx, 20, '400');
  ctx.fillStyle = COLORS.ink;
  const itemCount = state.items.length;
  const textWidth = PANEL.w - 260 - itemCount * (64 + 10);
  const lines = wrap(ctx, state.line.text, textWidth);
  const shown = lines.slice(0, 3);
  shown.forEach((line, i) => ctx.fillText(line, PANEL.x + 22, PANEL.y + 54 + i * 26));

  paintInventory(ctx, state, t);
  ctx.restore();
}

/** The carried objects as small gold-framed tiles; the held one lifts and glows. */
function paintInventory(ctx, state, t) {
  const tileW = 64;
  const tileH = 64;
  const gap = 10;
  const right = PANEL.x + PANEL.w - 20;
  const items = state.items;
  setFont(ctx, 12, '700');
  ctx.fillStyle = COLORS.inkDim;
  ctx.textAlign = 'right';
  ctx.fillText(DIALOGUE.carrying.toUpperCase(), right, PANEL.y + 24);
  ctx.textAlign = 'left';

  const baseY = PANEL.y + 40;
  for (let i = 0; i < items.length; i += 1) {
    const id = items[i];
    const x = right - (items.length - i) * (tileW + gap) + gap;
    const held = state.held === id;
    const hover = state.hoverItem === i;
    const lift = held ? 6 + Math.sin(t * 4) * 2 : hover ? 2 : 0;
    const y = baseY - lift;

    ctx.save();
    if (held) {
      const g = ctx.createRadialGradient(x + tileW / 2, y + tileH / 2, 4, x + tileW / 2, y + tileH / 2, 52);
      g.addColorStop(0, 'rgba(255,223,158,0.55)');
      g.addColorStop(1, 'rgba(255,223,158,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x + tileW / 2, y + tileH / 2, 52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = held ? 'rgba(60,48,30,0.95)' : 'rgba(28,32,50,0.95)';
    roundRect(ctx, x, y, tileW, tileH, 9);
    ctx.fill();
    ctx.strokeStyle = held ? COLORS.gold : hover ? 'rgba(244,200,102,0.7)' : 'rgba(120,126,150,0.6)';
    ctx.lineWidth = held ? 2.5 : 1.5;
    ctx.stroke();
    paintIcon(ctx, id, x + tileW / 2, y + tileH / 2 - 4, 1);
    setFont(ctx, 10, '600');
    ctx.fillStyle = held ? COLORS.glow : COLORS.inkDim;
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + tileW / 2, y + tileH - 8);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

/** A tiny hand-drawn icon for each carried object, drawn to a 48-unit box around (cx, cy). */
export function paintIcon(ctx, id, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (id === 'fish') {
    ctx.fillStyle = '#9fc6d6';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(20, -7);
    ctx.lineTo(20, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#244';
    ctx.beginPath();
    ctx.arc(-7, -2, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,90,110,0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, -0.5, 0.5);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a5a3a';
    roundRect(ctx, -13, -9, 26, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#c9a15a';
    ctx.fillRect(-11, -2, 22, 4);
    ctx.fillStyle = '#d65a3a';
    ctx.beginPath();
    ctx.arc(8, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 6);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 5);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a8f96';
    roundRect(ctx, -11, -6, 22, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#c9ced4';
    ctx.fillRect(-5, -12, 10, 6);
    ctx.fillStyle = '#5a606a';
    ctx.fillRect(-2, -18, 4, 6);
    ctx.strokeStyle = '#3a3f47';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(9, -8, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The hover label that floats by the pointer, naming the hotspot and the verb the click will do. */
export function paintHoverLabel(ctx, state, pointer) {
  let text = '';
  if (state.hover) {
    const place = state.hover;
    const verb = state.held ? ITEMS[state.held].verb : place === 'gull' ? 'Talk to' : place === 'boat' ? 'Look at' : 'Use';
    text = `${verb} ${labelOf(place)}`;
  } else if (state.hoverItem >= 0) {
    const id = state.items[state.hoverItem];
    text = state.held === id ? `Put away ${ITEMS[id].name}` : `Take ${ITEMS[id].name}`;
  }
  if (!text) return;
  setFont(ctx, 14, '600');
  const w = ctx.measureText(text).width + 20;
  const x = Math.min(pointer.x + 18, W - w - 10);
  const y = Math.max(pointer.y - 30, 10);
  ctx.fillStyle = 'rgba(12,15,26,0.9)';
  roundRect(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,200,102,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 10, y + 17);
}

function labelOf(place) {
  return { lantern: 'the lantern', chest: 'the chest', gull: 'the gull', pool: 'the tide pool', boat: 'the rowboat' }[place];
}

/** The small sound toggle in the top-right corner; returns its rect so input can test a click. */
export function paintMute(ctx, muted) {
  const w = 46;
  const h = 34;
  const x = W - 24 - w;
  const y = 20;
  ctx.save();
  ctx.fillStyle = 'rgba(12,15,26,0.7)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,200,102,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  // speaker body
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 13);
  ctx.lineTo(x + 17, y + 13);
  ctx.lineTo(x + 23, y + 8);
  ctx.lineTo(x + 23, y + 26);
  ctx.lineTo(x + 17, y + 21);
  ctx.lineTo(x + 12, y + 21);
  ctx.closePath();
  ctx.fill();
  if (muted) {
    ctx.strokeStyle = '#e08a76';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 11);
    ctx.lineTo(x + 37, y + 23);
    ctx.moveTo(x + 37, y + 11);
    ctx.lineTo(x + 28, y + 23);
    ctx.stroke();
  } else {
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x + 24, y + 17, 6, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 24, y + 17, 10, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
  return { x, y, w, h };
}

/**
 * The win overlay: the cove dimmed, a warm title "The light is home", a line of story, and a Play
 * again button whose rect is returned so input can test a click against it.
 */
export function paintWin(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,20,0.32)';
  ctx.fillRect(0, 0, W, H);

  // The panel sits centered and high, so the lit lantern (left) and the waving sailor (right) both
  // stay in view behind it.
  const cx = 650;
  const cy = 306;
  const panelW = 520;
  const panelH = 296;
  const x = cx - panelW / 2;
  const y = cy - panelH / 2;

  // a warm halo behind the panel
  const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 420);
  halo.addColorStop(0, 'rgba(255,223,158,0.28)');
  halo.addColorStop(1, 'rgba(255,223,158,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(16,19,33,0.94)';
  roundRect(ctx, x, y, panelW, panelH, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,200,102,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  setFont(ctx, 46, '700');
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(DIALOGUE.winTitle, cx, y + 96);

  setFont(ctx, 20, '400');
  ctx.fillStyle = COLORS.ink;
  const lines = wrap(ctx, DIALOGUE.winBody, panelW - 90);
  lines.forEach((line, i) => ctx.fillText(line, cx, y + 150 + i * 28));

  // the Play again button
  const bw = 220;
  const bh = 56;
  const bx = cx - bw / 2;
  const by = y + panelH - 84;
  const pulse = 0.5 + Math.sin(t * 2) * 0.5;
  ctx.fillStyle = `rgba(244,200,102,${0.85 + pulse * 0.1})`;
  roundRect(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.fillStyle = '#20160e';
  setFont(ctx, 22, '700');
  ctx.fillText(DIALOGUE.playAgain, cx, by + 36);

  ctx.textAlign = 'left';
  ctx.restore();
  return { x: bx, y: by, w: bw, h: bh };
}

/** Draw the cursor for the given shape at the pointer: the page's own cursor is hidden. */
export function paintCursor(ctx, shape, x, y, down) {
  ctx.save();
  ctx.translate(x, y);
  const s = down ? 0.9 : 1;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#10131f';
  ctx.lineWidth = 4;

  if (shape === 'eye') {
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(0, -11, 12, 0);
    ctx.quadraticCurveTo(0, 11, -12, 0);
    ctx.closePath();
    ctx.fillStyle = '#f4ecdc';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10131f';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'talk') {
    ctx.fillStyle = '#f4ecdc';
    ctx.beginPath();
    ctx.ellipse(0, -3, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(-7, 11);
    ctx.lineTo(2, 5);
    ctx.closePath();
    ctx.fillStyle = '#f4ecdc';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10131f';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 5, -3, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shape === 'grab') {
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(0, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10131f';
    ctx.beginPath();
    ctx.arc(0, -2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // a small pointing hand (use)
    ctx.fillStyle = '#f4ecdc';
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(-4, 6);
    ctx.quadraticCurveTo(-4, 12, 2, 12);
    ctx.quadraticCurveTo(9, 12, 9, 4);
    ctx.lineTo(9, -4);
    ctx.quadraticCurveTo(9, -7, 6.5, -7);
    ctx.quadraticCurveTo(4, -7, 4, -4);
    ctx.lineTo(4, -10);
    ctx.quadraticCurveTo(4, -13, 1.5, -13);
    ctx.quadraticCurveTo(-1, -13, -1, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
