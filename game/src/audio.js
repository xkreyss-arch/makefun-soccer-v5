// audio.js — one job: procedural sound (Web Audio, no files): referee
// whistle and crowd cheers. Nothing is loaded over the network.
export function makeAudio() {
  let ctx = null;
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
    const a = ac();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, a.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + when + dur);
    o.connect(g).connect(a.destination);
    o.start(a.currentTime + when);
    o.stop(a.currentTime + when + dur + 0.05);
  }
  return {
    whistle(long = false) {
      tone(2350, long ? 0.7 : 0.25, 'square', 0.05);
      if (long) { tone(2350, 0.3, 'square', 0.05, 0.8); tone(2350, 0.5, 'square', 0.05, 1.2); }
    },
    cheer() {
      // Crowd noise: a burst of filtered noise-ish detuned tones.
      for (let i = 0; i < 14; i++) {
        tone(300 + Math.random() * 700, 0.5 + Math.random() * 0.6, 'sawtooth', 0.015, Math.random() * 0.25);
      }
    },
    kick() { tone(140, 0.09, 'sine', 0.2); },
  };
}
