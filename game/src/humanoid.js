// humanoid.js — one job: draw one player as a humanoid figure at one
// scale, with their name tag, number, and status (YOU marker, GASSED).
// Every player is the same size: head, torso, arms, legs, boots. The
// keeper wears YELLOW. Names are broadcast dressing — the tag sits above
// the head so the figure itself is never covered by text.

import { TEAMS } from './config.js';

const BODY = { headR: 10, torsoH: 26, torsoW: 20, legH: 20 };

function kitOf(p) {
  if (p.gk) return TEAMS.GK;
  return TEAMS[p.team];
}

// Draw the name pill above the player's head. The controlled player's
// pill is gold and reads YOU above the name.
export function drawNameTag(ctx, p, isControlled) {
  const label = isControlled ? `YOU · ${p.name}` : p.name;
  ctx.font = '700 11px Arial';
  const w = ctx.measureText(label).width + 12;
  const x = p.x - w / 2;
  const y = p.y - 52;
  ctx.fillStyle = isControlled ? '#f5c518' : 'rgba(6,12,24,0.82)';
  ctx.strokeStyle = isControlled ? '#7a5b00' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, 16, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isControlled ? '#231a00' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, p.x, y + 8.5);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw a humanoid: shadow, gold control ring, legs + boots, torso with
// number, arms, head with hair. Gassed players bend forward 0.5 rad and
// go grey-blue; celebrating players raise both arms.
export function drawHumanoid(ctx, p, isControlled, opts = {}) {
  const kit = kitOf(p);
  const gassed = p.gassed || opts.gassed;
  const celebrate = p.celebrate || opts.celebrate;
  const diving = opts.diving || p.diving || 0; // -1 / +1: keeper diving sideways
  const bend = gassed ? 0.5 : 0;

  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 34, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gold ring under the controlled player (the YOU player).
  if (isControlled) {
    ctx.strokeStyle = '#f5c518';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 32, 26, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  if (diving) ctx.rotate(diving * 1.35);
  else if (bend) ctx.rotate(bend * 0.55);

  const shirt = gassed ? '#7d8aa0' : kit.color;
  const shorts = gassed ? '#5b6b82' : kit.dark;
  const skin = '#e8b98a';

  // Legs + boots.
  ctx.strokeStyle = shorts;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const step = celebrate ? 0 : Math.sin((p.anim ?? 0)) * 5;
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(-6 + step * 0.4, 32);
  ctx.moveTo(4, 12);
  ctx.lineTo(6 - step * 0.4, 32);
  ctx.stroke();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.ellipse(-6 + step * 0.4, 33, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(6 - step * 0.4, 33, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso (white outline so kits read against green at 300px).
  ctx.fillStyle = shirt;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  roundRect(ctx, -BODY.torsoW / 2, -14, BODY.torsoW, BODY.torsoH, 7);
  ctx.fill();
  ctx.stroke();

  // Number on the chest.
  ctx.fillStyle = kit.text;
  ctx.font = '800 13px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), 0, 0);

  // Arms: raised when celebrating, down otherwise.
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 6;
  if (celebrate) {
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.lineTo(-17, -30);
    ctx.moveTo(9, -10);
    ctx.lineTo(17, -30);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.lineTo(-14, 8);
    ctx.moveTo(9, -10);
    ctx.lineTo(14, 8);
    ctx.stroke();
  }

  // Head + hair.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -24, BODY.headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241d18';
  ctx.beginPath();
  ctx.arc(0, -27, BODY.headR, Math.PI, 0);
  ctx.fill();

  ctx.restore();

  // GASSED tag: red pill under the stamina bar, above the head.
  if (gassed) {
    ctx.font = '800 13px Arial';
    const w = ctx.measureText('GASSED').width + 14;
    ctx.fillStyle = '#d21f2b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    roundRect(ctx, p.x - w / 2, p.y - 78, w, 19, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GASSED', p.x, p.y - 68);
  }

  drawNameTag(ctx, p, isControlled);
}

// The ball: bigger than v4, white with black patches, a hard glow ring
// and a shadow — it must read as a ball, not a dot, at 300px. The cover
// ball is drawn even bigger (opts.r) because the Viper re-test of v4
// proved a normal ball vanishes in the white net mesh at 300px: the
// goal-mouth ball must sit on the net's front edge, half against green
// grass, with a dark outline that survives the downscale.
export function drawBall(ctx, ball, opts = {}) {
  const r = opts.r ?? 12;
  const lift = ball.z || 0;
  const y = ball.y - lift;
  // Shadow on the grass (shrinks as the ball rises).
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 6, Math.max(5, r - lift * 0.18), 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glow — strong, so the ball reads against white mesh at 300px.
  const glow = ctx.createRadialGradient(ball.x, y, r * 0.4, ball.x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,255,255,0.95)');
  glow.addColorStop(0.55, 'rgba(255,255,255,0.4)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ball.x, y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Trail when travelling (fading circles behind the ball).
  if (opts.trail) {
    for (let i = 0; i < opts.trail.length; i++) {
      const t = opts.trail[i];
      ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - i / opts.trail.length)})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, r * (0.7 - i * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The ball itself — thick dark outline so it pops off white mesh.
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ball.x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(ball.x - 3, y - 2, 3.2, 0, Math.PI * 2);
  ctx.arc(ball.x + 4, y + 3, 2.4, 0, Math.PI * 2);
  ctx.arc(ball.x + 5, y - 5, 2, 0, Math.PI * 2);
  ctx.fill();
}
