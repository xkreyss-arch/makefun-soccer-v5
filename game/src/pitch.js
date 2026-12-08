// pitch.js — one job: draw the stadium — pitch, goals with nets, crowd
// stands, hoardings, bunting, and the LIVE MAP mini-pitch. The crowd is
// real (dense, varied, some standing) but capped: the top stand is 54px
// (6.8% of frame height) and the side stands are 44px wide, so the
// players stay big and humanoid on a 540px-tall pitch.

import {
  CROWD_H, GOAL_HALF, GOAL_LINE_L, GOAL_LINE_R, H, HOARD_H, HOARDINGS,
  HUD_H, PITCH, STAND_W, W,
} from './config.js';
import { mulberry32, range } from './rng.js';
import { roundRect } from './humanoid.js';

const CROWD_COLORS = [
  '#f5f5f5', '#ffd23e', '#ff6b6b', '#4ecdc4', '#ff9f43', '#a78bfa',
  '#f472b6', '#34d399', '#60a5fa', '#f97316', '#e5e7eb', '#facc15',
];

export function drawPitch(ctx) {
  const { x0, y0, x1, y1, cx, cy } = PITCH;
  // Mow stripes.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2fae4e' : '#2a9c46';
    const sx = x0 + ((x1 - x0) / stripes) * i;
    ctx.fillRect(sx, y0, (x1 - x0) / stripes + 1, y1 - y0);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  // Boundary.
  ctx.strokeRect(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4);
  // Halfway line + centre circle + spot.
  ctx.beginPath();
  ctx.moveTo(cx, y0);
  ctx.lineTo(cx, y1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes + six-yard boxes + arcs + spots, both ends.
  for (const side of [1, -1]) {
    const gx = side === 1 ? x0 : x1;
    const dir = side === 1 ? 1 : -1;
    ctx.strokeRect(
      side === 1 ? x0 : x1 - 168, cy - 130, 168, 260,
    );
    ctx.strokeRect(
      side === 1 ? x0 : x1 - 70, cy - 78, 70, 156,
    );
    ctx.beginPath();
    ctx.arc(gx + dir * 168, cy, 52, side === 1 ? -Math.PI / 3 : Math.PI * 2 / 3, side === 1 ? Math.PI / 3 : Math.PI * 4 / 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx + dir * 116, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    for (const cySign of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x0 + (side === 1 ? 0 : x1 - x0), y0 + (cySign === -1 ? 0 : y1 - y0), 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

// A goal: white posts + crossbar, net mesh bulging behind the line, so a
// ball past the line reads unambiguously as IN the net.
export function drawGoal(ctx, side) {
  const { cy } = PITCH;
  const lineX = side === 'L' ? GOAL_LINE_L : GOAL_LINE_R;
  const netDir = side === 'L' ? -1 : 1;
  const netW = 26;
  const top = cy - GOAL_HALF;
  const bot = cy + GOAL_HALF;
  // Net mesh.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(lineX, top, netDir * netW, bot - top);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  for (let y = top; y <= bot; y += 12) {
    ctx.beginPath();
    ctx.moveTo(lineX, y);
    ctx.lineTo(lineX + netDir * netW, y);
    ctx.stroke();
  }
  for (let x = 0; x <= netW; x += 9) {
    ctx.beginPath();
    ctx.moveTo(lineX + netDir * x, top);
    ctx.lineTo(lineX + netDir * x, bot);
    ctx.stroke();
  }
  // Posts + crossbar.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lineX, top);
  ctx.lineTo(lineX + netDir * netW, top);
  ctx.lineTo(lineX + netDir * netW, bot);
  ctx.lineTo(lineX, bot);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lineX, top);
  ctx.lineTo(lineX, bot);
  ctx.stroke();
}

// Crowd stands: top strip + both side stands, seeded so every render is
// identical. Dense coloured dots, a few standing figures with raised
// arms. `standing` lifts a fraction of the crowd (goal / full-time).
export function drawCrowd(ctx, standing = 0) {
  const rnd = mulberry32(20261208);
  // Top stand.
  ctx.fillStyle = '#101c33';
  ctx.fillRect(0, HUD_H, W, CROWD_H);
  for (let i = 0; i < 520; i++) {
    const x = range(rnd, 4, W - 4);
    const y = range(rnd, HUD_H + 5, HUD_H + CROWD_H - 5);
    const up = rnd() < standing;
    ctx.fillStyle = CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)];
    ctx.beginPath();
    ctx.arc(x, y - (up ? 4 : 0), 3.4, 0, Math.PI * 2);
    ctx.fill();
    if (up) {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 3, y + 1);
      ctx.lineTo(x - 5, y - 5);
      ctx.moveTo(x + 3, y + 1);
      ctx.lineTo(x + 5, y - 5);
      ctx.stroke();
    }
  }
  // Side stands.
  for (const sx of [0, W - STAND_W]) {
    ctx.fillStyle = '#0d1830';
    ctx.fillRect(sx, PITCH.y0, STAND_W, PITCH.y1 - PITCH.y0);
    for (let i = 0; i < 150; i++) {
      const x = range(rnd, sx + 5, sx + STAND_W - 5);
      const y = range(rnd, PITCH.y0 + 6, PITCH.y1 - 6);
      ctx.fillStyle = CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)];
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Stand labels.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '800 10px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(22, PITCH.cy);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('BLU FANS', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(W - 22, PITCH.cy);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('RED FANS', 0, 0);
  ctx.restore();
}

// Sponsor hoardings + bunting triangles between crowd and pitch.
export function drawHoardings(ctx) {
  const y = HUD_H + CROWD_H;
  const bw = W / HOARDINGS.length;
  HOARDINGS.forEach((text, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#f5c518' : '#f8fafc';
    ctx.fillRect(i * bw, y, bw, HOARD_H);
    ctx.fillStyle = i % 2 === 0 ? '#1f2937' : '#b91c1c';
    ctx.font = '800 11px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, i * bw + bw / 2, y + HOARD_H / 2 + 0.5);
  });
  // Bunting: small triangles strung along the top of the hoardings.
  const rnd = mulberry32(77);
  for (let x = 10; x < W - 10; x += 26) {
    ctx.fillStyle = ['#ef4444', '#facc15', '#3b82f6', '#22c55e'][Math.floor(rnd() * 4)];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22, y);
    ctx.lineTo(x + 11, y + 9);
    ctx.closePath();
    ctx.fill();
  }
}

// LIVE MAP: a mini pitch in the empty bottom-right corner of the pitch,
// with a dot per player (blue / red / yellow keeper) and a white ball
// dot. Broadcast dressing thorn wins with — now ours too.
export function drawLiveMap(ctx, match) {
  const mx = 1052;
  const my = 566;
  const mw = 168;
  const mh = 98;
  ctx.fillStyle = 'rgba(6,12,24,0.88)';
  ctx.strokeStyle = '#f5c518';
  ctx.lineWidth = 2;
  roundRect(ctx, mx, my, mw, mh, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5c518';
  ctx.font = '800 11px Arial';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('LIVE MAP', mx + 8, my + 14);
  const ix = mx + 8;
  const iy = my + 20;
  const iw = mw - 16;
  const ih = mh - 28;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(ix, iy, iw, ih);
  ctx.beginPath();
  ctx.moveTo(ix + iw / 2, iy);
  ctx.lineTo(ix + iw / 2, iy + ih);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ix + iw / 2, iy + ih / 2, 9, 0, Math.PI * 2);
  ctx.stroke();
  const px = (x) => ix + ((x - PITCH.x0) / (PITCH.x1 - PITCH.x0)) * iw;
  const py = (y) => iy + ((y - PITCH.y0) / (PITCH.y1 - PITCH.y0)) * ih;
  for (const p of match.players) {
    ctx.fillStyle = p.gk ? '#f5c518' : p.team === 'BLU' ? '#3b82f6' : '#ef4444';
    ctx.beginPath();
    ctx.arc(px(p.x), py(p.y), 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px(match.ball.x), py(match.ball.y), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// Confetti burst (goal / full time), seeded so screenshots are stable.
export function drawConfetti(ctx, seed, count) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)];
    const x = range(rnd, PITCH.x0, PITCH.x1);
    const y = range(rnd, PITCH.y0, PITCH.y1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillRect(-4, -1.5, 8, 3);
    ctx.restore();
  }
}
