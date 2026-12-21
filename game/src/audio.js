// Original sounds, synthesised with WebAudio — no audio files, no network.
// Every sound is a short oscillator envelope, created fresh on each call.
let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  hover() { tone(880, 0.03, 'sine', 0.03); },
  key() { tone(520, 0.05, 'square', 0.05); },
  thunk() { tone(140, 0.12, 'sine', 0.16, 0, 70); },
  error() { tone(180, 0.18, 'sawtooth', 0.07, 0, 120); },
  tick() { tone(1200, 0.03, 'square', 0.05); },
  unlock() {
    tone(523, 0.12, 'triangle', 0.1);
    tone(659, 0.12, 'triangle', 0.1, 0.1);
    tone(784, 0.22, 'triangle', 0.12, 0.2);
  },
  pickup() { tone(740, 0.08, 'triangle', 0.09, 0, 990); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, i * 0.14));
    tone(1319, 0.6, 'sine', 0.08, 0.6);
  },
};
