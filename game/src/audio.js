// WebAudio synth for The Clockwork Conservatory: clicks, pickups, water,
// gears, the stone owl, and the midnight chime — plus a living ambience
// that changes per room (pond water and crickets in the dome, a warm hum
// in the shed, clock ticks in the loft once the pendulum wakes).
// No audio files: everything is generated, so the game plays fully offline.

let ctx = null;
let muted = false;
let ambient = null;
let cricketTimer = null;
let currentScene = 'entrance';
let clockWoundRef = false;

export function setMuted(value) {
  muted = value;
  if (ambient) ambient.gain.gain.value = muted ? 0 : 0.016;
}
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = audio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, gain = 0.08, freq = 900, when = 0, type = 'bandpass') {
  const ac = audio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

function cricketChirp() {
  if (muted) return;
  const base = 4200 + Math.random() * 600;
  for (let i = 0; i < 3; i++) tone(base, 0.05, 'sine', 0.012, i * 0.09);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.06); },
  step() { noise(0.05, 0.018, 420, 0, 'lowpass'); },
  pickup() { tone(523, 0.12, 'sine', 0.1); tone(784, 0.16, 'sine', 0.1, 0.07); },
  combine() { tone(440, 0.1, 'triangle', 0.09); tone(587, 0.12, 'triangle', 0.09, 0.08); tone(880, 0.18, 'sine', 0.09, 0.16); },
  deny() { tone(196, 0.16, 'sawtooth', 0.045); },
  water() { noise(0.7, 0.09, 1400); noise(0.5, 0.06, 800, 0.15); },
  splash() { noise(0.35, 0.1, 700); tone(330, 0.2, 'sine', 0.05, 0, 180); },
  key() { tone(1568, 0.08, 'square', 0.03); tone(2093, 0.12, 'square', 0.025, 0.06); },
  unlock() { tone(392, 0.09, 'square', 0.04); tone(587, 0.14, 'square', 0.04, 0.09); },
  oil() { tone(220, 0.3, 'sine', 0.07, 0, 160); noise(0.25, 0.04, 600, 0.05); },
  wind() { for (let i = 0; i < 5; i++) tone(180 + i * 30, 0.09, 'square', 0.035, i * 0.13); },
  tick() { tone(1200, 0.04, 'square', 0.02); },
  owl() { tone(392, 0.22, 'sine', 0.09, 0, 330); tone(392, 0.3, 'sine', 0.09, 0.32, 294); },
  drawer() { noise(0.4, 0.07, 300, 0, 'lowpass'); tone(523, 0.3, 'sine', 0.07, 0.25); tone(784, 0.4, 'sine', 0.07, 0.4); },
  seed() { [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, i * 0.09)); },
  journal() { noise(0.18, 0.05, 1800); noise(0.14, 0.04, 1200, 0.08); },
  transition() { noise(0.35, 0.05, 900); tone(392, 0.25, 'triangle', 0.04, 0.05, 523); },
  chimeWrong() { tone(466, 0.9, 'sine', 0.1); tone(466 * 2.76, 0.5, 'sine', 0.03); },
  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 1.6, 'sine', 0.11, i * 0.28);
      tone(f * 2.76, 0.7, 'sine', 0.028, i * 0.28);
    });
  },
  bloom() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.9, 'triangle', 0.07, i * 0.12)); },
};

export function startAmbient() {
  const ac = audio();
  if (!ac || ambient) return;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.016;
  const o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = 130.81;
  const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = 196.0;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.008;
  lfo.connect(lfoGain).connect(gain.gain);
  o1.connect(gain); o2.connect(gain); gain.connect(ac.destination);
  o1.start(); o2.start(); lfo.start();
  ambient = { gain, o1, o2, lfo };
  scheduleCrickets();
}

function scheduleCrickets() {
  if (cricketTimer) return;
  const loop = () => {
    if (currentScene === 'dome' || currentScene === 'nook' || currentScene === 'entrance') {
      cricketChirp();
      if (currentScene === 'dome') noise(1.2, 0.012, 600);
    }
    if (currentScene === 'loft' && clockWoundRef) sfx.tick();
    cricketTimer = setTimeout(loop, 1400 + Math.random() * 2200);
  };
  cricketTimer = setTimeout(loop, 900);
}

// Called by the main loop on every scene change and when the clock wakes.
export function setAmbience(scene, clockWound) {
  currentScene = scene;
  clockWoundRef = Boolean(clockWound);
  if (!ambient) return;
  const warm = scene === 'shed' || scene === 'loft';
  ambient.o1.frequency.value = warm ? 110 : 130.81;
  ambient.o2.frequency.value = warm ? 164.81 : 196.0;
}
