// SALTWARD audio: tiny WebAudio bleeps, no assets, starts on first input.
let ctx = null;
export function beep(freq = 440, dur = 0.08, type = 'sine', gain = 0.05) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration */ }
}
export const sfx = {
  select: () => beep(660, 0.06), move: () => beep(440, 0.07, 'triangle'),
  hit: () => beep(180, 0.12, 'sawtooth', 0.06), miss: () => beep(300, 0.1, 'sine'),
  chain: () => { beep(880, 0.08, 'square', 0.04); setTimeout(() => beep(1320, 0.08, 'square', 0.04), 60); },
  flood: () => beep(140, 0.3, 'sine', 0.07), win: () => [523, 659, 784].forEach((f, i) =>
    setTimeout(() => beep(f, 0.16), i * 120)),
};
