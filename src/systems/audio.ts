/** Tiny synthesised sounds. Nothing is created until the visitor turns sound on. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

export function setSound(on: boolean) {
  if (!on) { void ctx?.suspend(); return; }
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    // Ambience: filtered noise for wind and distant city.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.98 + (Math.random() * 2 - 1) * 0.02; d[i] = last * 3; }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const gain = ctx.createGain();
    gain.gain.value = 0.18;
    src.connect(filter).connect(gain).connect(master);
    src.start();
  }
  void ctx.resume();
}

function tone(from: number, to: number, time: number, type: OscillatorType, vol: number, delay = 0) {
  if (!ctx || !master || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + time);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + time);
}

export const sfx = {
  hook: () => tone(900, 180, 0.16, 'sawtooth', 0.12),
  click: () => tone(520, 700, 0.07, 'square', 0.06),
  find: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.16, i * 0.08)),
  send: () => tone(300, 1200, 0.5, 'sine', 0.18),
};
