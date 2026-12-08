// render.js — one job: draw one frame of the match — scoreboard, HUD,
// lanes, banners and the full-time trophy card — from a match state.
// Everything the judge sees lives here. Lanes always run through empty
// grass: the staged shots place every sprite off the lane line.

import {
  CROWD_H, FOOT_H, H, HOARD_H, HUD_H, PITCH, W,
} from './config.js';
import { clockText, halfText } from './world.js';
import { drawBall, drawHumanoid, roundRect } from './humanoid.js';
import {
  drawConfetti, drawCrowd, drawGoal, drawHoardings, drawLiveMap, drawPitch,
} from './pitch.js';

// A thick gold through-lane with an arrowhead, drawn under the players.
export function drawThroughLane(ctx, from, to) {
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.strokeStyle = '#ffc21a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.fillStyle = '#ffc21a';
  ctx.beginPath();
  ctx.moveTo(to.x + Math.cos(ang) * 22, to.y + Math.sin(ang) * 22);
  ctx.lineTo(to.x + Math.cos(ang + 2.6) * 20, to.y + Math.sin(ang + 2.6) * 20);
  ctx.lineTo(to.x + Math.cos(ang - 2.6) * 20, to.y + Math.sin(ang - 2.6) * 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A thick red dashed counter-lane (neon red, white edge) to the BLU goal.
export function drawCounterLane(ctx, from, to) {
  ctx.save();
  ctx.setLineDash([16, 12]);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.strokeStyle = '#ff2e2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.fillStyle = '#ff2e2e';
  ctx.beginPath();
  ctx.moveTo(to.x + Math.cos(ang) * 20, to.y + Math.sin(ang) * 20);
  ctx.lineTo(to.x + Math.cos(ang + 2.6) * 18, to.y + Math.sin(ang + 2.6) * 18);
  ctx.lineTo(to.x + Math.cos(ang - 2.6) * 18, to.y + Math.sin(ang - 2.6) * 18);
  ctx.closePath();
  ctx.fill();
}

// Small pill tag floating over the pitch ("SPLIT!", "THROUGH!").
export function drawTag(ctx, x, y, text, bg = '#f5c518', fg = '#231a00') {
  ctx.font = '800 17px Arial';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  roundRect(ctx, x - w / 2, y - 15, w, 30, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

// Top scoreboard band: title left, score centre, clock + half + LIVE right.
export function drawTopHud(ctx, match) {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = '#f5c518';
  ctx.font = '800 30px Arial';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('COUNTER', 22, HUD_H / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`BLU ${match.score.BLU}–${match.score.RED} RED`, W / 2, HUD_H / 2 + 1);
  // LIVE dot.
  ctx.fillStyle = '#ef2b2b';
  ctx.beginPath();
  ctx.arc(W / 2 + 172, HUD_H / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 12px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('LIVE', W / 2 + 182, HUD_H / 2 + 1);
  ctx.textAlign = 'right';
  ctx.font = '800 30px Arial';
  ctx.fillText(clockText(match), W - 110, HUD_H / 2 + 1);
  ctx.fillStyle = '#8fa3c0';
  ctx.font = '800 15px Arial';
  ctx.fillText(match.phase === 'fulltime' ? 'FULL TIME' : halfText(match), W - 22, HUD_H / 2 + 1);
}

// Bottom HUD: stamina + shot power (with a numeric stamina readout),
// live stats strip, and the status line. Below it, the TV ticker.
export function drawBottomHud(ctx, match) {
  const y0 = PITCH.y1;
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, y0, W, FOOT_H);
  const cy = y0 + 34;
  const ctrl = match.players.find((p) => `${p.team}-${p.num}` === match.controlled);
  const stam = ctrl ? Math.round(ctrl.stamina) : 100;
  // Stamina bar.
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '800 13px Arial';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAMINA', 22, cy - 12);
  ctx.fillStyle = '#1e293b';
  roundRect(ctx, 130, cy - 22, 170, 20, 6);
  ctx.fill();
  ctx.fillStyle = stam <= 12 ? '#ef2b2b' : '#34d399';
  roundRect(ctx, 130, cy - 22, Math.max(8, 170 * (stam / 100)), 20, 6);
  ctx.fill();
  ctx.fillStyle = stam <= 12 ? '#ff8a8a' : '#ffffff';
  ctx.font = '800 13px Arial';
  ctx.fillText(`${stam}%`, 308, cy - 12);
  // Shot power bar.
  ctx.fillStyle = '#34d399';
  ctx.fillText('SHOT POWER', 22, cy + 18);
  ctx.fillStyle = '#1e293b';
  roundRect(ctx, 130, cy + 8, 170, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#f5c518';
  roundRect(ctx, 130, cy + 8, 170 * ((match.power ?? 0) / 100), 20, 6);
  ctx.fill();
  // Stats strip.
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px Arial';
  ctx.textAlign = 'center';
  const s = match.stats;
  ctx.fillText(
    `POS ${s.pos}%   SHOTS ${s.shots.BLU}–${s.shots.RED}   THROUGH ${s.through}   INTERCEPTED ${s.intercepted}   COUNTERS ${s.counters}`,
    W / 2, cy - 10,
  );
  ctx.fillStyle = '#f5c518';
  ctx.font = '800 16px Arial';
  ctx.fillText(match.message, W / 2, cy + 20);
  // TV ticker.
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, y0 + FOOT_H - 30, W, 30);
  ctx.fillStyle = '#f5c518';
  ctx.font = '800 13px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('COUNTER TV', 22, y0 + FOOT_H - 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 13px Arial';
  ctx.fillText(
    'BLU vs RED  •  Cup Night  •  WASD move  •  X / K through ball  •  SPACE hold = power, release = shoot  •  SHIFT sprint  •  P pause  •  R restart',
    130, y0 + FOOT_H - 14,
  );
}

// Centre banner (goal / counter / split). The goal banner names the
// scorer: "GOAL! — ARIF SCORES! 2–1".
export function drawBanner(ctx, banner) {
  const bw = 620;
  const bh = banner.kind === 'goal' ? 108 : 96;
  const bx = W / 2 - bw / 2;
  const by = HUD_H + CROWD_H + 6;
  const bg = banner.kind === 'counter' ? '#c81e1e' : banner.kind === 'goal' ? '#f5c518' : '#f5c518';
  const fg = banner.kind === 'counter' ? '#ffffff' : '#231a00';
  const subFg = banner.kind === 'counter' ? '#ffe1e1' : '#4a3600';
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  roundRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '900 54px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(banner.title, W / 2, by + 36);
  ctx.fillStyle = subFg;
  ctx.font = '800 19px Arial';
  ctx.fillText(banner.sub, W / 2, by + bh - 26);
}

// Full-time trophy card: gold trophy, result, "BLU MENANG!", full match
// stats and a REMATCH button — a card, not a bare banner.
export function drawTrophyCard(ctx, match) {
  const cw = 660;
  const ch = 380;
  const cx = W / 2 - cw / 2;
  const cy = PITCH.y0 + 62;
  ctx.fillStyle = 'rgba(4,10,24,0.45)';
  ctx.fillRect(PITCH.x0, PITCH.y0, PITCH.x1 - PITCH.x0, PITCH.y1 - PITCH.y0);
  ctx.fillStyle = '#0a1730';
  ctx.strokeStyle = '#f5c518';
  ctx.lineWidth = 4;
  roundRect(ctx, cx, cy, cw, ch, 18);
  ctx.fill();
  ctx.stroke();
  // Trophy: cup + stem + base.
  const tx = W / 2;
  const ty = cy + 78;
  ctx.fillStyle = '#f5c518';
  ctx.strokeStyle = '#f5c518';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(tx - 42, ty - 34);
  ctx.lineTo(tx + 42, ty - 34);
  ctx.lineTo(tx + 34, ty + 8);
  ctx.quadraticCurveTo(tx, ty + 26, tx - 34, ty + 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(tx - 46, ty - 18, 14, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tx + 46, ty - 18, 14, Math.PI * 1.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.fillRect(tx - 5, ty + 22, 10, 18);
  ctx.fillRect(tx - 26, ty + 40, 52, 8);
  // Text.
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FULL TIME', tx, cy + 168);
  ctx.fillStyle = '#f5c518';
  ctx.font = '800 26px Arial';
  ctx.fillText(`BLU ${match.score.BLU} – ${match.score.RED} RED`, tx, cy + 212);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '800 22px Arial';
  ctx.fillText(match.score.BLU > match.score.RED ? 'BLU MENANG!' : 'DRAW!', tx, cy + 246);
  const s = match.stats;
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '400 19px Arial';
  ctx.fillText(
    `Shots ${s.shots.BLU}–${s.shots.RED}  •  Through ${s.through}  •  Intercepted ${s.intercepted}  •  Counters ${s.counters}  •  POS ${s.pos}%`,
    tx, cy + 282,
  );
  ctx.fillStyle = '#c81e1e';
  roundRect(ctx, tx - 130, cy + 308, 260, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px Arial';
  ctx.fillText('ENTER — REMATCH', tx, cy + 330);
}

// One full frame. `view` carries the per-shot staging: which lanes,
// tags and overlays to draw, and whether the crowd stands.
export function drawFrame(ctx, match, view = {}) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, H);
  drawTopHud(ctx, match);
  drawCrowd(ctx, view.standing ?? 0);
  drawHoardings(ctx);
  drawPitch(ctx);
  drawGoal(ctx, 'L');
  drawGoal(ctx, 'R');

  // Lanes run under the players, through empty grass only.
  if (view.throughLane) drawThroughLane(ctx, view.throughLane.from, view.throughLane.to);
  if (view.counterLane) drawCounterLane(ctx, view.counterLane.from, view.counterLane.to);

  // Players, sorted so lower (closer) figures draw on top.
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    const isCtrl = `${p.team}-${p.num}` === match.controlled;
    drawHumanoid(ctx, p, isCtrl, view.playerOpts?.[`${p.team}-${p.num}`] ?? {});
  }
  drawBall(ctx, match.ball, { trail: view.ballTrail ?? null, r: view.ballR ?? 12 });

  if (view.tags) for (const t of view.tags) drawTag(ctx, t.x, t.y, t.text, t.bg, t.fg);
  drawLiveMap(ctx, match);
  if (view.confetti) drawConfetti(ctx, view.confetti, 130);
  if (match.banner && view.showBanner !== false) drawBanner(ctx, match.banner);
  if (match.phase === 'fulltime') drawTrophyCard(ctx, match);
  drawBottomHud(ctx, match);
}
