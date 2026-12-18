// audio-synth.js — bunyi sintesis WebAudio WARUNG KARTU: denting gelas,
// koin, combo, menang/kalah. Gain konservatif (maks 0.12), tombol M mute.
// Belum didengar manusia saat build; hanya diverifikasi tidak error.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ac.currentTime + start;
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(Math.min(gain, 0.12), t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sfx(name) {
  if (muted) return;
  try {
    if (name === 'card') { tone(520, 0, 0.09, 'triangle', 0.05); }
    else if (name === 'bahan') { tone(660, 0, 0.1, 'sine', 0.05); tone(880, 0.06, 0.12, 'sine', 0.04); }
    else if (name === 'serve') { tone(784, 0, 0.14, 'triangle', 0.07); tone(1047, 0.09, 0.18, 'triangle', 0.06); }
    else if (name === 'combo') { [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.16, 'triangle', 0.07)); }
    else if (name === 'loyal') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'sine', 0.07)); }
    else if (name === 'coin') { tone(1568, 0, 0.08, 'square', 0.025); tone(2093, 0.05, 0.12, 'square', 0.02); }
    else if (name === 'bad') { tone(220, 0, 0.25, 'sawtooth', 0.04); tone(185, 0.12, 0.3, 'sawtooth', 0.035); }
    else if (name === 'win') { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.35, 'triangle', 0.08)); }
    else if (name === 'loss') { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.35, 'sine', 0.06)); }
    else if (name === 'turn') { tone(440, 0, 0.08, 'sine', 0.04); }
  } catch (err) { /* audio tidak tersedia: game tetap jalan */ }
}
