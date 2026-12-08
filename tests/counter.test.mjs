// counter.test.mjs — unit tests for the COUNTER mechanics (world.js).
// The chain must keep working exactly as in v4: through -> SPLIT or
// INTERCEPTED -> COUNTER! -> GASSED -> goal -> FULL TIME. Presentation
// (v5's one variable) is not tested here — only the loop that won 16/16.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  awardGoal, clockText, distToSegment, drainStamina, goalIfCrossed,
  kickoffPositions, leadPoint, newMatch, pickReceiver, playerById,
  resetKickoff, shoot, speedOf, throughPass, tickClock,
} from '../game/src/world.js';
import { GOAL_LINE_L, GOAL_LINE_R, MECH, PITCH } from '../game/src/config.js';
import { getShot } from '../game/src/shots.js';

test('kickoff is 5v5 + keepers, BLU #10 has the ball', () => {
  const m = newMatch();
  assert.equal(m.players.length, 12);
  assert.equal(m.players.filter((p) => p.team === 'BLU').length, 6);
  assert.equal(m.players.filter((p) => p.gk).length, 2);
  assert.equal(playerById(m, 'BLU-10').hasBall, true);
  assert.deepEqual(m.score, { BLU: 0, RED: 0 });
});

test('lead point is 70px ahead of the receiver', () => {
  const m = newMatch();
  const recv = playerById(m, 'BLU-9');
  const lead = leadPoint(recv);
  assert.equal(lead.x, recv.x + MECH.leadPoint);
  assert.equal(lead.y, recv.y);
});

test('receiver is the most advanced non-keeper teammate', () => {
  const m = newMatch();
  const passer = playerById(m, 'BLU-10');
  const recv = pickReceiver(m, passer);
  assert.equal(recv.team, 'BLU');
  assert.equal(recv.gk, false);
  assert.ok(recv.x >= passer.x);
});

test('through pass with a clear lane is a SPLIT when >=2 defenders behind', () => {
  const m = newMatch();
  const passer = playerById(m, 'BLU-10');
  // Put every RED defender BEHIND the lead point but OFF the lane:
  // beaten (SPLIT), not intercepting.
  const spots = [[300, 200], [320, 300], [280, 500], [340, 580], [260, 380]];
  m.players.filter((p) => p.team === 'RED' && !p.gk).forEach((p, i) => {
    p.x = spots[i][0]; p.y = spots[i][1];
  });
  const res = throughPass(m, passer);
  assert.equal(res.outcome, 'split');
  assert.equal(m.stats.through, 1);
  assert.equal(m.banner.title, 'SPLIT!');
});

test('defender on the lane intercepts: INTERCEPTED -> COUNTER!', () => {
  const m = newMatch();
  const passer = playerById(m, 'BLU-10');
  const recv = pickReceiver(m, passer);
  const lead = leadPoint(recv);
  // Plant a RED defender exactly on the lane midpoint.
  const def = m.players.find((p) => p.team === 'RED' && p.num === 2);
  def.x = (passer.x + lead.x) / 2;
  def.y = (passer.y + lead.y) / 2;
  assert.ok(distToSegment(def.x, def.y, passer.x, passer.y, lead.x, lead.y) < MECH.interceptRadius);
  const res = throughPass(m, passer);
  assert.equal(res.outcome, 'intercepted');
  assert.equal(res.interceptor, def);
  assert.equal(m.phase, 'counter');
  assert.equal(m.stats.intercepted, 1);
  assert.equal(m.stats.counters, 1);
  assert.equal(m.banner.title, 'COUNTER!');
  assert.equal(def.hasBall, true);
});

test('distToSegment: on-line = 0, off-line = perpendicular distance', () => {
  assert.equal(distToSegment(5, 0, 0, 0, 10, 0), 0);
  assert.equal(distToSegment(5, 3, 0, 0, 10, 0), 3);
  assert.equal(distToSegment(20, 0, 0, 0, 10, 0), 10);
});

test('sprint drains stamina; <=12 is GASSED and slow; recovers with the ball', () => {
  const m = newMatch();
  const p = playerById(m, 'BLU-10');
  p.stamina = 20;
  drainStamina(p, 0.5, true, true);
  assert.ok(p.stamina < 20 && p.stamina > 0);
  assert.equal(p.gassed, true);
  assert.ok(speedOf(p) < MECH.baseSpeed);
  assert.equal(speedOf(p), MECH.baseSpeed * MECH.gassedSpeed);
  // Resting with the ball recovers stamina and clears GASSED.
  drainStamina(p, 2, false, true);
  assert.ok(p.stamina > MECH.gassedAt);
  assert.equal(p.gassed, false);
});

test('through boost multiplies speed 1.45x', () => {
  const m = newMatch();
  const p = playerById(m, 'BLU-9');
  p.boosted = true;
  assert.equal(speedOf(p), MECH.baseSpeed * MECH.throughBoost);
});

test('shoot velocity scales with power and the ball rises', () => {
  const m = newMatch();
  const s = playerById(m, 'BLU-10');
  const slow = shoot(m, s, 20, 0);
  const fast = shoot(m, s, 100, 0);
  assert.ok(fast.vx > slow.vx);
  assert.ok(m.ball.z > 0);
  assert.equal(m.stats.shots.BLU, 2);
});

test('goal only counts inside the mouth', () => {
  const m = newMatch();
  m.ball.x = GOAL_LINE_R + 5; m.ball.y = PITCH.cy;
  assert.equal(goalIfCrossed(m), 'BLU');
  m.ball.y = PITCH.cy + 200; // outside the mouth
  assert.equal(goalIfCrossed(m), null);
  m.ball.x = GOAL_LINE_L - 5; m.ball.y = PITCH.cy;
  assert.equal(goalIfCrossed(m), 'RED');
});

test('awardGoal flips the score and names the scorer', () => {
  const m = newMatch();
  const scorer = playerById(m, 'BLU-9');
  awardGoal(m, 'BLU', scorer);
  assert.equal(m.score.BLU, 1);
  assert.equal(m.banner.title, 'GOAL!');
  assert.match(m.banner.sub, /ARIF SCORES! 1–0/);
  assert.equal(m.phase, 'goal');
});

test('clock: 120 real seconds = 90:00, then FULL TIME', () => {
  const m = newMatch();
  assert.equal(clockText(m), '00:00');
  tickClock(m, 60);
  assert.equal(clockText(m), '45:00');
  const phase = tickClock(m, 60);
  assert.equal(clockText(m), '90:00');
  assert.equal(phase, 'fulltime');
});

test('resetKickoff keeps score and loop stats', () => {
  const m = newMatch();
  m.score = { BLU: 2, RED: 1 };
  m.stats.through = 3;
  m.stats.intercepted = 1;
  const r = resetKickoff(m);
  assert.deepEqual(r.score, { BLU: 2, RED: 1 });
  assert.equal(r.stats.through, 3);
  assert.equal(r.stats.intercepted, 1);
  assert.equal(r.phase, 'play');
});

// Geometry of the four staged shots (no canvas needed — pure state).
test('shot 1 cover: ball IN the net, visible at 300px', () => {
  const { match, view } = getShot(1);
  // IN the net, not on the line: goal line 1228, net box 1228..1254.
  // Centre 12px past the line, right edge at the back post. The v5
  // front-edge position (x 1202) read as a near-miss to all 4 brains.
  // NOT the v4 failure either: v4's ball sat over green + white mesh
  // (white-on-white); here the net's back half lies over the dark side
  // stand, so the white ball + dark outline reads white-on-dark at
  // 300px. Drawn big (r 15) with a hard glow.
  assert.ok(match.ball.x >= 1235 && match.ball.x <= 1245, `ball x ${match.ball.x}`);
  assert.ok(Math.abs(match.ball.y - PITCH.cy) < 60);
  assert.equal(view.ballR, 15);
  assert.deepEqual(match.score, { BLU: 2, RED: 1 });
  assert.equal(clockText(match), '34:24');
  assert.match(match.banner.sub, /ARIF SCORES!/);
  assert.ok(view.throughLane);
  // Lane runs through empty grass: no sprite except passer/receiver
  // within 40px of the lane.
  for (const p of match.players) {
    if ((p.team === 'BLU' && (p.num === 10 || p.num === 9))) continue;
    assert.ok(
      distToSegment(p.x, p.y, view.throughLane.from.x, view.throughLane.from.y, view.throughLane.to.x, view.throughLane.to.y) > 40,
      `${p.team}-${p.num} sits on the gold lane`,
    );
  }
});

test('shot 2 is a live through ball, not a static preview', () => {
  const { match, view } = getShot(2);
  assert.ok(view.throughLane);
  assert.ok(match.ball.trail.length >= 2, 'ball must have a motion trail');
  assert.ok(match.ball.z > 0, 'ball must be travelling (z > 0)');
  assert.equal(clockText(match), '21:07');
  assert.deepEqual(match.score, { BLU: 1, RED: 1 });
  assert.equal(match.banner, null);
});

test('shot 3 counter: GASSED chaser, empty stamina, red lane to BLU goal', () => {
  const { match, view } = getShot(3);
  const budi = playerById(match, 'BLU-10');
  assert.equal(budi.gassed, true);
  assert.ok(budi.stamina <= MECH.gassedAt);
  assert.equal(match.stats.intercepted, 1);
  assert.equal(match.stats.counters, 1);
  assert.equal(match.banner.title, 'COUNTER!');
  assert.ok(view.counterLane);
  assert.ok(view.counterLane.to.x < 200, 'red lane must aim at the BLU goal');
  assert.equal(clockText(match), '67:24');
});

test('shot 4 full time: trophy card state, 90:00, loop stats kept', () => {
  const { match } = getShot(4);
  assert.equal(match.phase, 'fulltime');
  assert.equal(clockText(match), '90:00');
  assert.deepEqual(match.score, { BLU: 2, RED: 1 });
  assert.equal(match.stats.through, 3);
  assert.equal(match.stats.intercepted, 1);
  assert.equal(match.stats.counters, 1);
});

test('all four shots show different moments (score/clock/phase differ)', () => {
  const keys = [1, 2, 3, 4].map((n) => {
    const { match } = getShot(n);
    return `${match.phase}|${match.score.BLU}-${match.score.RED}|${clockText(match)}`;
  });
  assert.equal(new Set(keys).size, 4);
});
