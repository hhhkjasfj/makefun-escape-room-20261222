// audio.js — tiny WebAudio synth for clicks, locks and moonbeams.
// No audio files: every cue is oscillators and filtered noise, made
// on the first user gesture so the browser lets it speak.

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
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = "sine", gain = 0.12, slide = 0, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.08, freq = 900, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

const CUES = {
  click:  () => tone(620, 0.07, { type: "triangle", gain: 0.06 }),
  thunk:  () => { tone(120, 0.16, { type: "sine", gain: 0.16, slide: -50 }); noise(0.08, { freq: 300 }); },
  pickup: () => { tone(740, 0.1, { type: "triangle" }); tone(1108, 0.14, { type: "triangle", delay: 0.07 }); },
  paper:  () => noise(0.28, { freq: 2400, gain: 0.05 }),
  drawer: () => { noise(0.35, { freq: 500, gain: 0.1 }); tone(180, 0.3, { type: "sawtooth", gain: 0.03, slide: -60 }); },
  screw:  () => { for (let i = 0; i < 4; i++) tone(1500 + i * 220, 0.06, { type: "square", gain: 0.035, delay: i * 0.11 }); noise(0.2, { freq: 700, delay: 0.45 }); },
  power:  () => { tone(440, 0.12, { type: "square", gain: 0.05 }); tone(880, 0.18, { type: "square", gain: 0.05, delay: 0.1 }); },
  beep:   () => tone(980, 0.08, { type: "square", gain: 0.045 }),
  buzz:   () => tone(140, 0.32, { type: "sawtooth", gain: 0.1 }),
  dial:   () => { tone(520, 0.06, { type: "square", gain: 0.05 }); noise(0.05, { freq: 1600 }); },
  unlock: () => { noise(0.1, { freq: 900 }); tone(392, 0.16, { type: "triangle", delay: 0.08 }); tone(587, 0.22, { type: "triangle", delay: 0.18 }); tone(784, 0.3, { type: "triangle", delay: 0.28 }); },
  oil:    () => noise(0.4, { freq: 1200, gain: 0.045 }),
  beam:   () => { tone(523, 0.7, { type: "sine", gain: 0.08, slide: 523 }); tone(1046, 0.9, { type: "sine", gain: 0.05, delay: 0.25 }); },
  chime:  () => { tone(1318, 0.4, { type: "sine", gain: 0.07 }); tone(1760, 0.5, { type: "sine", gain: 0.05, delay: 0.12 }); },
  door:   () => { noise(0.7, { freq: 260, gain: 0.14 }); tone(196, 0.8, { type: "triangle", gain: 0.1, delay: 0.3 }); tone(392, 0.9, { type: "triangle", gain: 0.09, delay: 0.55 }); tone(587, 1.1, { type: "triangle", gain: 0.09, delay: 0.8 }); },
};

export function playCue(name) {
  const cue = CUES[name];
  if (cue) cue();
}
