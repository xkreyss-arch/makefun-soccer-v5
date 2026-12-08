// main.js — one job: boot the game. ?shot=1..4 renders one staged
// screenshot state (deterministic); no parameter runs the live match:
// kickoff -> through/counter loop -> goals -> FULL TIME -> rematch.
import { H, W } from './config.js';
import {
  awardGoal, controlledPlayer, drainStamina, goalIfCrossed, newMatch,
  resetKickoff, shoot, speedOf, throughPass, tickClock,
} from './world.js';
import { drawFrame } from './render.js';
import { getShot } from './shots.js';
import { bindInput, moveVector } from './input.js';
import { makeAudio } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotNum = Number(params.get('shot') || 0);

if (shotNum >= 1 && shotNum <= 4) {
  // Staged screenshot: one deterministic frame, no loop.
  const { match, view } = getShot(shotNum);
  drawFrame(ctx, match, view);
  document.title = `COUNTER — shot ${shotNum}`;
} else {
  // Live match.
  let match = newMatch();
  const audio = makeAudio();
  let last = performance.now();
  let bannerUntil = 0;
  const input = bindInput(match, {
    onThrough() {
      if (match.phase !== 'play') return;
      const passer = controlledPlayer(match);
      if (!passer?.hasBall) return;
      const res = throughPass(match, passer);
      if (res.outcome === 'intercepted') {
        audio.whistle();
        const carrier = res.interceptor;
        match.controlled = `${carrier.team}-${carrier.num}`;
        bannerUntil = performance.now() + 2600;
      } else if (res.outcome === 'split') {
        bannerUntil = performance.now() + 2200;
      }
      // Control auto-switches to the receiver on a good through ball.
      if (res.receiver) match.controlled = `${res.receiver.team}-${res.receiver.num}`;
    },
    onShoot(power) {
      const shooter = controlledPlayer(match);
      if (!shooter?.hasBall || match.phase !== 'play') return;
      const ang = shooter.team === 'BLU' ? 0 : Math.PI;
      shoot(match, shooter, Math.max(20, power), ang);
      audio.kick();
    },
    onSwitch() {
      const mates = match.players.filter((p) => p.team === 'BLU' && !p.gk);
      const i = mates.findIndex((p) => `${p.team}-${p.num}` === match.controlled);
      const next = mates[(i + 1) % mates.length];
      match.controlled = `${next.team}-${next.num}`;
    },
    onRestart() { match = resetKickoff(match); },
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!input.paused && match.phase !== 'fulltime') {
      tickClock(match, dt);
      const ctrl = controlledPlayer(match);
      if (ctrl && match.phase === 'play') {
        const mv = moveVector(input.keys);
        const sprinting = (input.keys.has('ShiftLeft') || input.keys.has('ShiftRight')) && mv.active;
        const teamHasBall = match.players.some((p) => p.team === ctrl.team && p.hasBall);
        drainStamina(ctrl, dt, sprinting, teamHasBall);
        const sp = speedOf(ctrl);
        ctrl.x += mv.x * sp * dt;
        ctrl.y += mv.y * sp * dt;
        ctrl.anim = (ctrl.anim ?? 0) + dt * (mv.active ? 10 : 0);
        ctrl.x = Math.max(70, Math.min(W - 70, ctrl.x));
        ctrl.y = Math.max(160, Math.min(650, ctrl.y));
        if (input.charging) {
          match.power = Math.min(100, (match.power ?? 0) + dt * 90);
        }
        // Ball follows the carrier.
        const carrier = match.players.find((p) => p.hasBall);
        if (carrier) { match.ball.x = carrier.x; match.ball.y = carrier.y + 6; }
      }
      // Ball physics (shot / through ball in flight).
      const b = match.ball;
      if (b.vx || b.vy) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z = Math.max(0, b.z - 40 * dt);
        b.vx *= 0.985;
        b.vy *= 0.985;
        if (Math.hypot(b.vx, b.vy) < 12) { b.vx = 0; b.vy = 0; }
        b.trail.unshift({ x: b.x, y: b.y });
        if (b.trail.length > 5) b.trail.pop();
      } else {
        b.trail = [];
      }
      // RED AI: nearest RED presses the carrier; keepers track the ball.
      const carrier = match.players.find((p) => p.hasBall);
      if (carrier) {
        const presser = match.players
          .filter((p) => p.team === 'RED' && !p.gk)
          .sort((a, c) => Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(c.x - carrier.x, c.y - carrier.y))[0];
        if (presser) {
          const d = Math.hypot(presser.x - carrier.x, presser.y - carrier.y);
          if (d > 26) {
            const sp = speedOf(presser) * 0.9;
            presser.x += ((carrier.x - presser.x) / d) * sp * dt;
            presser.y += ((carrier.y - presser.y) / d) * sp * dt;
            presser.anim = (presser.anim ?? 0) + dt * 10;
          }
        }
      }
      for (const p of match.players) {
        if (p.gk) p.y += (match.ball.y - p.y) * 0.6 * dt;
      }
      // Goal?
      const scorerTeam = goalIfCrossed(match);
      if (scorerTeam) {
        const scorer = match.players.find((p) => p.team === scorerTeam && p.hasBall)
          ?? controlledPlayer(match);
        awardGoal(match, scorerTeam, scorer);
        audio.cheer();
        audio.whistle(true);
        setTimeout(() => { match = resetKickoff(match); }, 3000);
      }
      if (match.phase === 'fulltime') audio.whistle(true);
    }
    if (match.banner && now > bannerUntil && match.phase === 'play') match.banner = null;
    drawFrame(ctx, match, {});
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
