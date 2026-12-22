// The Ninth Bell — synthesized sound. No audio files: every click,
// chime and tick is a short WebAudio envelope, created lazily on the
// first user gesture so the browser never blocks it.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// One soft tone with a quick attack and a long, quiet tail.
function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A short burst of filtered noise: paper, soil, a drawer sliding.
function rustle(dur, gain, freq, when = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, "triangle", 0.05); },
  hover() { tone(880, 0.04, "sine", 0.015); },
  drawer() { rustle(0.28, 0.12, 420); tone(140, 0.18, "sine", 0.05, 0.02, 90); },
  paper() { rustle(0.22, 0.09, 2400); },
  dig() { rustle(0.3, 0.14, 300); rustle(0.24, 0.1, 220, 0.16); },
  screw() {
    for (let i = 0; i < 4; i++) tone(1200 + i * 160, 0.06, "square", 0.02, i * 0.09);
    tone(320, 0.16, "triangle", 0.06, 0.4, 210);
  },
  pickup() {
    tone(784, 0.16, "sine", 0.07);
    tone(1175, 0.24, "sine", 0.07, 0.09);
  },
  key() {
    tone(2093, 0.1, "triangle", 0.05);
    tone(1568, 0.14, "triangle", 0.05, 0.07);
    tone(2637, 0.2, "sine", 0.04, 0.14);
  },
  beep(digit) { tone(620 + digit * 36, 0.09, "square", 0.028); },
  denied() {
    tone(196, 0.18, "sawtooth", 0.045);
    tone(185, 0.24, "sawtooth", 0.045, 0.14);
  },
  unlock() {
    tone(392, 0.12, "triangle", 0.07);
    tone(523, 0.12, "triangle", 0.07, 0.1);
    tone(784, 0.3, "triangle", 0.08, 0.2);
    rustle(0.12, 0.08, 1800, 0.05);
  },
  gear() {
    for (let i = 0; i < 6; i++) tone(900 + (i % 3) * 220, 0.05, "square", 0.022, i * 0.07);
    tone(523, 0.3, "sine", 0.06, 0.46);
  },
  tick(high) { tone(high ? 1500 : 1100, 0.035, "square", 0.018); },
  bell() {
    // The ninth bell itself: a struck bronze note with a slow decay.
    tone(659, 1.6, "sine", 0.11);
    tone(988, 1.1, "sine", 0.05, 0.01);
    tone(1318, 0.7, "sine", 0.03, 0.02);
    tone(659, 1.6, "sine", 0.09, 0.55);
    tone(988, 1.0, "sine", 0.04, 0.56);
  },
  creak() { tone(110, 0.7, "sawtooth", 0.03, 0, 72); rustle(0.5, 0.05, 500); },
  win() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => tone(n, 0.5, "triangle", 0.07, i * 0.16));
    tone(1318, 1.1, "sine", 0.06, 1.0);
  },
};
