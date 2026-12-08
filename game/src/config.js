// config.js — one job: every number and name the match is built from.
// Canvas 1280x800. Broadcast dressing (names, LIVE MAP, trophy card)
// sits on top of the v4 COUNTER mechanics, which this file does not change.
export const W = 1280;
export const H = 800;

// Layout bands (crowd top strip is 54px = 6.8% of frame height; players
// stay big — the pitch band is 540px tall).
export const HUD_H = 58; // top scoreboard band
export const CROWD_H = 54; // top crowd stand
export const HOARD_H = 20; // sponsor hoardings
export const PITCH_TOP = HUD_H + CROWD_H + HOARD_H; // 132
export const PITCH_BOTTOM = 672;
export const FOOT_H = H - PITCH_BOTTOM; // 128 bottom HUD + ticker
export const STAND_W = 44; // side crowd stands (left + right)

// The pitch itself, between the side stands.
export const PITCH = {
  x0: STAND_W,
  y0: PITCH_TOP,
  x1: W - STAND_W,
  y1: PITCH_BOTTOM,
  cx: W / 2,
  cy: (PITCH_TOP + PITCH_BOTTOM) / 2,
};
export const GOAL_HALF = 57; // half-height of the goal mouth
export const GOAL_LINE_L = PITCH.x0 + 8; // left goal line x
export const GOAL_LINE_R = PITCH.x1 - 8; // right goal line x

// Teams. BLU attacks right, RED attacks left. Keepers wear YELLOW.
export const TEAMS = {
  BLU: { name: 'BLU', color: '#2f7bff', dark: '#1d4fd7', light: '#7db4ff', text: '#ffffff' },
  RED: { name: 'RED', color: '#ef2b2b', dark: '#b91c1c', light: '#ff8a8a', text: '#ffffff' },
  GK: { color: '#f5c518', dark: '#b8860b', text: '#3a2c00' },
};

// Named squads — names are broadcast dressing: every player wears a name
// tag, the scorer's name goes on the goal banner.
export const SQUAD = {
  BLU: [
    { num: 1, name: 'SANDRO', gk: true },
    { num: 4, name: 'DION' },
    { num: 5, name: 'BIMA' },
    { num: 8, name: 'EKO' },
    { num: 10, name: 'BUDI' },
    { num: 9, name: 'ARIF' },
  ],
  RED: [
    { num: 1, name: 'JOKO', gk: true },
    { num: 3, name: 'DEDI' },
    { num: 2, name: 'RIZKY' },
    { num: 7, name: 'FAJAR' },
    { num: 8, name: 'NIKO' },
    { num: 5, name: 'AGUS' },
  ],
};

// COUNTER mechanics (unchanged from v4 — the variable that won 16/16).
export const MECH = {
  throughBoost: 1.45, // receiver sprint multiplier on a through ball
  leadPoint: 70, // px ahead of the receiver the ball is played to
  interceptRadius: 26, // defender within this of the lane cuts it
  splitNeed: 2, // defenders left behind for a SPLIT
  sprintDrain: 34, // stamina per second while sprinting
  gassedAt: 12, // stamina at/below this = GASSED
  gassedSpeed: 0.55, // speed multiplier while GASSED
  matchSeconds: 120, // real seconds = 90:00 of match clock
  baseSpeed: 165, // px/s walk/run
  shotPowerMax: 100,
};

export const HOARDINGS = [
  'COUNTER FC', 'MAKE.FUN', 'THROUGH BALLS', 'GOLDEN BOOT', 'CUP NIGHT', 'TOP BIN',
];
