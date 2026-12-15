// Tiny synthesized sounds for Miso Stole the Night — no audio files,
// just a few WebAudio oscillators shaped into chimes and thuds.

let audioCtx = null;
let muted = false;

function audio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, at, dur, type = "sine", gain = .16, slideTo = null) {
  const ac = audio();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + .012);
  amp.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + .05);
}

const sound = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  // A found difference: a bright two-note paw chime that climbs with combo.
  found(combo = 1) {
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
    tone(base, 0, .22, "sine", .18);
    tone(base * 1.5, .07, .3, "sine", .15);
    tone(base * 2, .14, .34, "triangle", .08);
  },
  // A wrong click: a soft wooden thud.
  wrong() {
    tone(150, 0, .2, "triangle", .2, 82);
    tone(74, 0, .24, "sine", .16, 55);
  },
  // The hint sparkle.
  hint() {
    tone(1180, 0, .16, "sine", .09);
    tone(1560, .08, .2, "sine", .09);
    tone(2090, .16, .26, "sine", .07);
  },
  tick() { tone(980, 0, .07, "square", .035); },
  clear() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .42, "triangle", .15));
    tone(1319, .46, .6, "sine", .12);
  },
  over() {
    [392, 330, 262].forEach((f, i) => tone(f, i * .17, .4, "triangle", .14));
  },
};
