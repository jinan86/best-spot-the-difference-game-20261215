// audio.js — tiny WebAudio chimes, composed in code. No audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  amp.gain.setValueAtTime(0, ac.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

// Each find climbs the scale with the streak, so a run of finds sings.
export function playFind(streak = 1) {
  const step = PENTATONIC[Math.min(PENTATONIC.length - 1, streak - 1)];
  tone(step, 0, 0.34, 'sine', 0.18);
  tone(step * 2, 0.02, 0.22, 'triangle', 0.07);
  tone(step * 1.5, 0.09, 0.3, 'sine', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.22, 'triangle', 0.14);
  tone(185, 0.09, 0.26, 'triangle', 0.12);
}

export function playHint() {
  tone(1567.98, 0, 0.4, 'sine', 0.08);
  tone(2093, 0.12, 0.5, 'sine', 0.06);
}

export function playClick() {
  tone(740, 0, 0.08, 'triangle', 0.06);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => {
    tone(f, i * 0.13, 0.5, 'sine', 0.15);
    tone(f / 2, i * 0.13, 0.5, 'triangle', 0.06);
  });
}

export function playTimeUp() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.2, 0.42, 'triangle', 0.13));
}

export function playTick() {
  tone(1174.66, 0, 0.06, 'square', 0.035);
}
