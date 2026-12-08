// shots.js — one job: stage the four deterministic screenshots (?shot=).
// Four DIFFERENT moments of one match, in match order:
//   1 COVER — the through-pass goal: lane gold, SPLIT!, ball IN the net,
//     named banner "ARIF SCORES! 2–1", keeper diving the wrong way.
//   2 THROUGH #2 — REPLACED (v4's static preview had no payoff and its
//     lane crossed a defender; DeepSeek's fragment demanded one shot be
//     swapped). Now a LIVE through ball on the top flank: ball travelling
//     mid-flight, receiver sprinting onto it, chaser beaten — a different
//     phase and a different zone from the cover.
//   3 COUNTER — the interception: red dashed lane to the BLU goal, RED
//     carrier, BLU chaser GASSED and bent, stamina bar empty.
//   4 FULL TIME — the trophy card with full match stats, BLU celebrating.
// Every shot keeps: named players, YOU marker, LIVE MAP, scoreboard +
// clock, both goals visible, ball clearly visible.

import { GOAL_LINE_L, PITCH } from './config.js';
import { newMatch, playerById } from './world.js';

function place(match, id, x, y, extra = {}) {
  const p = playerById(match, id);
  Object.assign(p, { x, y }, extra);
  return p;
}

function baseStats(match, over) {
  Object.assign(match.stats, {
    pos: 54, shots: { BLU: 6, RED: 3 }, through: 2, intercepted: 0, counters: 0,
  }, over);
}

// Shot 1 — COVER: GOAL from the through pass, 34:24, BLU 2–1 RED.
// Lane from BUDI #10 (centre) to ARIF #9 (right box) runs through empty
// grass: RED #3 (880,250) and RED #2 (950,318) sit well off the line.
// Ball DEEP IN THE NET (x 1240, goal line 1228, net box 1228..1254):
// centre 12px past the line, 83% of the ball past it, right edge kissing
// the back post (1254) — unambiguously a goal, not a near-miss. This is
// NOT the v4 failure: v4's ball (1230,411) sat over GREEN pitch + white
// mesh (white-on-white, vanished at 300px). Here the net's back half
// (1236..1254) lies over the DARK navy side stand, so the white ball +
// 3px dark outline + black patches reads white-on-DARK at 300px; only a
// 3px sliver stays left of the line. Mesh lines stay visible around the
// ball (drawn before it) = ball seen through the mesh. A short fading
// trail crosses the line behind the ball (motion into the net — the
// ripple cue available via the view levers); crowd standing 0.6 +
// confetti fire at the goal moment. Keeper JOKO (1150,448) dived the
// wrong way, 90px clear of the ball. r stays 15: position is the one
// variable, not size.
export function shotCover() {
  const m = newMatch();
  m.clock = 34.4 * (4 / 3); // 34:24 of match clock (120s = 90:00)
  m.score = { BLU: 2, RED: 1 };
  baseStats(m, { shots: { BLU: 6, RED: 3 }, through: 2 });
  m.phase = 'goal';
  m.scorer = playerById(m, 'BLU-9');
  m.banner = { kind: 'goal', title: 'GOAL!', sub: 'ARIF SCORES! 2–1' };
  m.message = 'SPLIT → GOAL';
  m.controlled = 'BLU-10';
  // BLU (attacking right).
  place(m, 'BLU-1', 96, 402); // keeper SANDRO
  place(m, 'BLU-4', 330, 300);
  place(m, 'BLU-5', 340, 560);
  place(m, 'BLU-8', 470, 300);
  place(m, 'BLU-10', 640, 440, { anim: 0 });
  place(m, 'BLU-9', 1092, 372, { celebrate: true });
  // RED — beaten, off the lane.
  place(m, 'RED-1', 1150, 448, { diving: 1 }); // keeper JOKO dived wrong way
  place(m, 'RED-3', 880, 250);
  place(m, 'RED-2', 950, 318);
  place(m, 'RED-7', 560, 300);
  place(m, 'RED-8', 700, 585);
  place(m, 'RED-5', 800, 560);
  // Ball IN the net: centre 12px past the goal line (1228), deep in the
  // net box (1228..1254), right edge at the back post. Motion trail
  // crosses the line behind it; keeper already beaten (see above).
  m.ball = { x: 1240, y: 402, z: 0, vx: 0, vy: 0, trail: [] };
  return {
    match: m,
    view: {
      ballR: 15,
      throughLane: { from: { x: 640, y: 440 }, to: { x: 1092, y: 380 } },
      tags: [{ x: 830, y: 305, text: 'SPLIT!' }],
      // Fading motion streak: ball's path across the goal line into the
      // net (rendered by drawBall via view.ballTrail; first dot sits
      // clear of the goal-line post at x 1228).
      ballTrail: [{ x: 1216, y: 402 }, { x: 1198, y: 402 }, { x: 1182, y: 402 }],
      confetti: 11,
      standing: 0.6,
    },
  };
}

// Shot 2 — THROUGH #2 (replaces v4's static preview): live ball in flight
// on the TOP FLANK, 21:07, BLU 1–1 RED. BUDI #10 plays ARIF #9 through
// along the top touchline; the ball is mid-flight with a trail, ARIF
// sprints onto it, RIZKY #2 chases and DEDI #3 is beaten. Different zone
// (top flank) and different phase (early build-up) from the cover.
export function shotThrough2() {
  const m = newMatch();
  m.clock = 28.16; // 21:07 of match clock (120s = 90:00)
  m.score = { BLU: 1, RED: 1 };
  baseStats(m, { pos: 52, shots: { BLU: 4, RED: 3 }, through: 1 });
  m.phase = 'play';
  m.banner = null;
  m.message = 'THROUGH = GAMBLE';
  m.controlled = 'BLU-10';
  place(m, 'BLU-1', 96, 402);
  place(m, 'BLU-4', 300, 480);
  place(m, 'BLU-5', 330, 250);
  place(m, 'BLU-8', 620, 360);
  place(m, 'BLU-10', 500, 300, { anim: 0.6 });
  place(m, 'BLU-9', 880, 215, { boosted: true, anim: 1.2 });
  place(m, 'RED-1', 1184, 402);
  place(m, 'RED-3', 700, 420);
  place(m, 'RED-2', 760, 330, { anim: 1.0 });
  place(m, 'RED-7', 560, 560);
  place(m, 'RED-8', 900, 480);
  place(m, 'RED-5', 1020, 300);
  // Ball mid-flight on the lane, with a trail behind it.
  m.ball = {
    x: 690, y: 252, z: 14, vx: 0, vy: 0,
    trail: [{ x: 640, y: 262 }, { x: 600, y: 270 }, { x: 565, y: 278 }],
  };
  return {
    match: m,
    view: {
      throughLane: { from: { x: 500, y: 300 }, to: { x: 880, y: 215 } },
      tags: [{ x: 690, y: 200, text: 'THROUGH!' }],
    },
  };
}

// Shot 3 — COUNTER: interception at 67:24, BLU 2–1 RED. RED #2 RIZKY
// carries the ball down the red dashed lane to the BLU goal; BLU #10
// BUDI is GASSED (bent, stamina 8%) after sprinting back; BLU keeper
// SANDRO advances. The counter survived — full time still says so.
export function shotCounter() {
  const m = newMatch();
  m.clock = 89.87; // 67:24
  m.score = { BLU: 2, RED: 1 };
  baseStats(m, { pos: 48, shots: { BLU: 7, RED: 5 }, through: 3, intercepted: 1, counters: 1 });
  m.phase = 'counter';
  m.banner = { kind: 'counter', title: 'COUNTER!', sub: 'RED steal it — run the other way' };
  m.message = 'INTERCEPTED — COUNTER!';
  m.controlled = 'BLU-10';
  const budi = place(m, 'BLU-10', 480, 440, { stamina: 8, gassed: true, anim: 0 });
  void budi;
  place(m, 'BLU-1', 170, 380); // keeper SANDRO advances
  place(m, 'BLU-4', 560, 290);
  place(m, 'BLU-5', 590, 540);
  place(m, 'BLU-8', 740, 280);
  place(m, 'BLU-9', 920, 385);
  place(m, 'RED-1', 1184, 402);
  place(m, 'RED-3', 950, 290);
  place(m, 'RED-2', 700, 480, { hasBall: true, anim: 1.1 });
  place(m, 'RED-7', 860, 300, { anim: 0.9 });
  place(m, 'RED-8', 800, 560);
  place(m, 'RED-5', 970, 420);
  m.ball = { x: 700, y: 480, z: 0, vx: 0, vy: 0, trail: [] };
  return {
    match: m,
    view: {
      counterLane: { from: { x: 700, y: 480 }, to: { x: GOAL_LINE_L + 26, y: PITCH.cy } },
      tags: [],
    },
  };
}

// Shot 4 — FULL TIME: trophy card, 90:00, BLU 2–1 RED. BLU celebrate,
// crowd stands, confetti. The card carries the full loop stats.
export function shotFullTime() {
  const m = newMatch();
  m.clock = 120; // 90:00
  m.score = { BLU: 2, RED: 1 };
  baseStats(m, { pos: 54, shots: { BLU: 8, RED: 5 }, through: 3, intercepted: 1, counters: 1 });
  m.phase = 'fulltime';
  m.banner = null;
  m.message = 'SPLIT → GOAL · COUNTER SURVIVED';
  m.controlled = 'BLU-9';
  place(m, 'BLU-1', 96, 402, { celebrate: true });
  place(m, 'BLU-4', 270, 300, { celebrate: true });
  place(m, 'BLU-5', 270, 520, { celebrate: true });
  place(m, 'BLU-8', 470, 300, { celebrate: true });
  place(m, 'BLU-10', 640, 440, { celebrate: true });
  place(m, 'BLU-9', 1092, 372, { celebrate: true });
  place(m, 'RED-1', 1184, 402);
  place(m, 'RED-3', 1020, 420);
  place(m, 'RED-2', 1010, 550);
  place(m, 'RED-7', 1020, 250);
  place(m, 'RED-8', 700, 630);
  place(m, 'RED-5', 830, 630);
  m.ball = { x: 1202, y: 402, z: 0, vx: 0, vy: 0, trail: [] };
  return {
    match: m,
    view: { ballR: 15, confetti: 21, standing: 0.6, showBanner: false },
  };
}

export function getShot(n) {
  if (n === 1) return shotCover();
  if (n === 2) return shotThrough2();
  if (n === 3) return shotCounter();
  if (n === 4) return shotFullTime();
  return null;
}
