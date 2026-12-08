// world.js — one job: the match state machine and the COUNTER mechanics.
// Pure logic, no DOM, no canvas: the unit tests import this file directly.
// The chain, unchanged from v4: through pass -> SPLIT (or INTERCEPTED) ->
// COUNTER! -> GASSED chaser -> goal / full time. One clean variable was
// changed for v5 (presentation); nothing here changes how the chain works.

import { GOAL_HALF, GOAL_LINE_L, GOAL_LINE_R, MECH, PITCH, SQUAD } from './config.js';

export function makePlayer(team, spec, x, y) {
  return {
    team, num: spec.num, name: spec.name, gk: !!spec.gk,
    x, y, vx: 0, vy: 0, stamina: 100, hasBall: false,
    gassed: false, facing: team === 'BLU' ? 0 : Math.PI, celebrate: false,
  };
}

// Kickoff formation: 5v5 + keepers, BLU left attacking right.
export function kickoffPositions() {
  const { x0, x1, cx, cy } = PITCH;
  const blu = [
    [x0 + 40, cy], [x0 + 250, cy - 150], [x0 + 250, cy + 150],
    [x0 + 420, cy - 90], [x0 + 420, cy + 90], [cx - 40, cy - 55],
  ];
  const red = [
    [x1 - 40, cy], [x1 - 250, cy - 150], [x1 - 250, cy + 150],
    [x1 - 420, cy - 90], [x1 - 420, cy + 90], [cx + 40, cy + 55],
  ];
  const players = [];
  SQUAD.BLU.forEach((s, i) => players.push(makePlayer('BLU', s, blu[i][0], blu[i][1])));
  SQUAD.RED.forEach((s, i) => players.push(makePlayer('RED', s, red[i][0], red[i][1])));
  return players;
}

export function newMatch() {
  const players = kickoffPositions();
  const carrier = players.find((p) => p.team === 'BLU' && p.num === 10);
  carrier.hasBall = true;
  return {
    players,
    ball: { x: carrier.x, y: carrier.y + 6, z: 0, vx: 0, vy: 0, trail: [] },
    score: { BLU: 0, RED: 0 },
    clock: 0, // real seconds elapsed; 120s = 90:00
    phase: 'play', // play | goal | counter | fulltime
    banner: null, // { kind, title, sub, until }
    stats: { through: 0, intercepted: 0, counters: 0, shots: { BLU: 0, RED: 0 }, pos: 50 },
    controlled: 'BLU-10', // "TEAM-num" of the player with the YOU marker
    scorer: null,
    message: 'THROUGH = GAMBLE',
  };
}

export function playerById(match, id) {
  const [team, num] = id.split('-');
  return match.players.find((p) => p.team === team && p.num === Number(num));
}

export function controlledPlayer(match) {
  return playerById(match, match.controlled);
}

// Match clock: 120 real seconds map to 90:00.
export function clockText(match) {
  const total = Math.round((match.clock / MECH.matchSeconds) * 90 * 60);
  const mins = Math.min(90, Math.floor(total / 60));
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function halfText(match) {
  return (match.clock / MECH.matchSeconds) * 90 < 45 ? '1ST' : '2ND';
}

// Distance from point (px,py) to segment (x1,y1)-(x2,y2).
export function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// Pick the through-ball receiver: the most advanced teammate who is not
// the keeper and not the passer.
export function pickReceiver(match, passer) {
  const mates = match.players.filter(
    (p) => p.team === passer.team && p !== passer && !p.gk,
  );
  mates.sort((a, b) => (passer.team === 'BLU' ? b.x - a.x : a.x - b.x));
  return mates[0];
}

// The lead point: 70px ahead of the receiver, in the attacking direction.
export function leadPoint(receiver) {
  const dir = receiver.team === 'BLU' ? 1 : -1;
  return { x: receiver.x + dir * MECH.leadPoint, y: receiver.y };
}

// A through pass. Returns { outcome: 'split' | 'intercepted', ... }.
// A defender standing on the lane cuts it: INTERCEPTED -> COUNTER!
// (the interceptor becomes the counter carrier). Otherwise the receiver
// sprints onto it with the 1.45x boost and, if >= 2 defenders are left
// behind the lane, the pass is a SPLIT.
export function throughPass(match, passer) {
  const receiver = pickReceiver(match, passer);
  if (!receiver) return { outcome: 'none' };
  const lead = leadPoint(receiver);
  const defenders = match.players.filter((p) => p.team !== passer.team && !p.gk);
  const interceptor = defenders.find(
    (d) => distToSegment(d.x, d.y, passer.x, passer.y, lead.x, lead.y) < MECH.interceptRadius,
  );
  match.stats.through += 1;
  passer.hasBall = false;
  if (interceptor) {
    match.stats.intercepted += 1;
    match.stats.counters += 1;
    match.phase = 'counter';
    match.banner = { kind: 'counter', title: 'COUNTER!', sub: 'RED steal it — run the other way' };
    match.message = 'INTERCEPTED — COUNTER!';
    interceptor.hasBall = true;
    match.ball.x = interceptor.x;
    match.ball.y = interceptor.y;
    return { outcome: 'intercepted', interceptor, receiver, lead };
  }
  const behind = defenders.filter((d) =>
    passer.team === 'BLU' ? d.x < lead.x : d.x > lead.x,
  ).length;
  match.ball.x = lead.x;
  match.ball.y = lead.y;
  match.ball.vx = (lead.x - passer.x) * 2.2;
  match.ball.vy = (lead.y - passer.y) * 2.2;
  receiver.boosted = true;
  if (behind >= MECH.splitNeed) {
    match.banner = { kind: 'split', title: 'SPLIT!', sub: `${behind} defenders beaten` };
    match.message = 'SPLIT → GOAL';
    return { outcome: 'split', receiver, lead, behind };
  }
  return { outcome: 'through', receiver, lead };
}

// Sprinting drains stamina; at/below 12 the player is GASSED and slow.
// Stamina only recovers while their team has the ball.
export function drainStamina(player, dt, sprinting, teamHasBall) {
  if (sprinting && !player.gassed) {
    player.stamina = Math.max(0, player.stamina - MECH.sprintDrain * dt);
  } else if (teamHasBall) {
    player.stamina = Math.min(100, player.stamina + 22 * dt);
  }
  player.gassed = player.stamina <= MECH.gassedAt;
  return player.gassed;
}

export function speedOf(player) {
  let s = MECH.baseSpeed;
  if (player.boosted) s *= MECH.throughBoost;
  if (player.gassed) s *= MECH.gassedSpeed;
  return s;
}

// A shot: velocity scales with power, the ball rises (z > 0) with a
// shadow. Returns the velocity vector.
export function shoot(match, shooter, power, angle) {
  const v = 420 + (power / MECH.shotPowerMax) * 520;
  match.ball.vx = Math.cos(angle) * v;
  match.ball.vy = Math.sin(angle) * v;
  match.ball.z = 26;
  match.stats.shots[shooter.team] += 1;
  shooter.hasBall = false;
  return { vx: match.ball.vx, vy: match.ball.vy };
}

// A goal only counts inside the mouth. The scorer's name is kept for the
// named goal banner ("ARIF SCORES!").
export function goalIfCrossed(match) {
  const { x, y } = match.ball;
  const inMouth = Math.abs(y - PITCH.cy) <= GOAL_HALF;
  if (x <= GOAL_LINE_L && inMouth) return 'RED';
  if (x >= GOAL_LINE_R && inMouth) return 'BLU';
  return null;
}

export function awardGoal(match, team, scorer) {
  match.score[team] += 1;
  match.phase = 'goal';
  match.scorer = scorer;
  match.banner = {
    kind: 'goal',
    title: 'GOAL!',
    sub: scorer ? `${scorer.name} SCORES! ${match.score.BLU}–${match.score.RED}` : `GOAL! ${match.score.BLU}–${match.score.RED}`,
  };
  match.message = 'SPLIT → GOAL';
}

// Advance the clock; at 120s the match ends (FULL TIME, trophy card).
export function tickClock(match, dt) {
  match.clock = Math.min(MECH.matchSeconds, match.clock + dt);
  if (match.clock >= MECH.matchSeconds && match.phase !== 'fulltime') {
    match.phase = 'fulltime';
    match.banner = null;
    match.message = 'SPLIT → GOAL · COUNTER SURVIVED';
  }
  return match.phase;
}

// Reset after a goal or for a rematch: kickoff again, stats kept for the
// full-time card, score kept.
export function resetKickoff(match) {
  const keep = { score: { ...match.score }, stats: JSON.parse(JSON.stringify(match.stats)) };
  const fresh = newMatch();
  fresh.score = keep.score;
  fresh.stats = keep.stats;
  fresh.phase = 'play';
  return fresh;
}
