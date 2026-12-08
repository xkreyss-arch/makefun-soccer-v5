// input.js — one job: keyboard + mouse controls for the live match.
// WASD move, X/K through ball, SPACE hold = shot power / release = shoot,
// SHIFT sprint (drains stamina), Q switch player, P pause, R restart.
// Click a teammate = pass, click a rival = press (not needed for shots).
export function bindInput(match, hooks) {
  const keys = new Set();
  const state = { keys, power: 0, charging: false, paused: false };

  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') { state.charging = true; e.preventDefault(); }
    if (e.code === 'KeyX' || e.code === 'KeyK') hooks.onThrough?.();
    if (e.code === 'KeyQ') hooks.onSwitch?.();
    if (e.code === 'KeyP') { state.paused = !state.paused; hooks.onPause?.(state.paused); }
    if (e.code === 'KeyR') hooks.onRestart?.();
  }
  function onKeyUp(e) {
    keys.delete(e.code);
    if (e.code === 'Space') {
      state.charging = false;
      hooks.onShoot?.(state.power);
      state.power = 0;
      e.preventDefault();
    }
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  return state;
}

// Movement vector from WASD/arrows, normalised.
export function moveVector(keys) {
  let x = 0;
  let y = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
}
