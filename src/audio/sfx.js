// Sound, all synthesized with Web Audio (no recordings): effects, ambience per place and time of day, and short
// melodies on a plucked string in a Sudanese pentatonic scale. Four buses (master, effects, music, ambience) follow
// the settings sliders. Audio starts after the first tap, as browsers require.
const PENTA = { A3: 220, B3: 246.94, D4: 293.66, E4: 329.63, "F#4": 369.99, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, "F#5": 739.99, A5: 880, B5: 987.77 };
export class Sfx {
  constructor() { this.ctx = null; this.on = true; this.vol = { master: 0.8, sfx: 0.9, music: 0.7, amb: 0.6 }; this.amb = null; this.loops = {}; this.t = 0; this.next = {}; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.connect(c.destination);
      // a gentle compressor keeps the drums and the ululation from clipping on phone speakers
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(this.master);
      this.bus = {}; for (const k of ["sfx", "music", "amb"]) { const g = c.createGain(); g.connect(comp); this.bus[k] = g; }
      this.noiseBuf = this._noise(2);
      this.setVolumes(this.vol);
      if (this.pendingAmb) this.setAmbience(this.pendingAmb);
    } catch { this.ctx = null; }
  }
  setVolumes(v) { Object.assign(this.vol, v); if (!this.ctx) return; const t = this.ctx.currentTime; this.master.gain.setTargetAtTime(this.on ? this.vol.master * 0.7 : 0, t, 0.05); for (const k of ["sfx", "music", "amb"]) this.bus[k].gain.setTargetAtTime(this.vol[k], t, 0.05); }
  _noise(sec) { const c = this.ctx, n = Math.floor(c.sampleRate * sec), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  _out(bus = "sfx") { return this.bus?.[bus] || this.master; }
  tone(freq, dur, { type = "sine", vol = 0.3, at = 0, slide = 0, bus = "sfx", attack = 0.01, filter = null } = {}) {
    const c = this.ctx; if (!c || !this.on) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o; if (filter) { const f = c.createBiquadFilter(); f.type = filter[0]; f.frequency.value = filter[1]; f.Q.value = filter[2] || 1; o.connect(f); n = f; }
    n.connect(g); g.connect(this._out(bus)); o.start(t); o.stop(t + dur + 0.02); return o;
  }
  noise(dur, { vol = 0.3, freq = 800, at = 0, type = "lowpass", q = 0.7, bus = "sfx", decay = 2, attack = 0 } = {}) {
    const c = this.ctx; if (!c || !this.on) return;
    const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    if (attack > 0) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(attack, dur * 0.8)); } else g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this._out(bus)); s.start(t, Math.random() * 1.5, dur + 0.05);
  }
  /* ---------- the old effects, kept ---------- */
  pick() { this.tone(660, 0.12, { vol: 0.22 }); this.tone(990, 0.18, { vol: 0.18, at: 0.08 }); }
  stone() { this.noise(0.12, { vol: 0.5, freq: 1200 }); this.tone(140, 0.15, { type: "triangle", vol: 0.25 }); }
  dig() { this.noise(0.25, { vol: 0.6, freq: 600 }); this.tone(90, 0.2, { type: "triangle", vol: 0.3, slide: -30 }); }
  water() { for (let i = 0; i < 4; i++) this.tone(500 + Math.random() * 500, 0.1, { vol: 0.1, at: i * 0.07, slide: 300 }); this.noise(0.35, { vol: 0.12, freq: 2200, type: "bandpass", q: 0.8 }); }
  join() { this.tone(520, 0.14, { vol: 0.16 }); this.tone(780, 0.2, { vol: 0.13, at: 0.1 }); }
  done() { this.melody(["D5", "E5", "F#5", "A5"], [0.11, 0.11, 0.11, 0.4], { vol: 0.32, bus: "sfx" }); }
  ui() { this.tone(880, 0.05, { vol: 0.08, type: "triangle" }); }
  /* ---------- the tale's objects ---------- */
  tok() { this.tone(1800, 0.04, { vol: 0.12, type: "triangle" }); this.tone(1300, 0.05, { vol: 0.08, at: 0.03 }); } // an egg set down on a mat
  crack() { this.noise(0.04, { vol: 0.25, freq: 3500, type: "highpass" }); this.noise(0.06, { vol: 0.12, freq: 2500, type: "bandpass", at: 0.05 }); }
  cloth() { this.noise(0.22, { vol: 0.12, freq: 1800, type: "bandpass", q: 0.5 }); this.noise(0.12, { vol: 0.08, freq: 3000, type: "bandpass", at: 0.15 }); }
  fan() { for (let i = 0; i < 3; i++) this.noise(0.12, { vol: 0.14, freq: 500 + i * 80, type: "bandpass", q: 0.6, at: i * 0.17 }); this.crackle(0.5); }
  wood() { this.noise(0.08, { vol: 0.35, freq: 900 }); this.tone(180, 0.12, { type: "triangle", vol: 0.2, at: 0.02 }); this.noise(0.07, { vol: 0.25, freq: 1300, at: 0.12 }); }
  // an axe biting into dry wood: a hard click, the knock of the trunk, a short crackle of splinters
  chop(vol = 1, dist = 0) {
    const v = vol * Math.max(0.05, 1 - dist / 30);
    this.noise(0.03, { vol: 0.5 * v, freq: 4000, type: "highpass" }); this.tone(150, 0.14, { type: "triangle", vol: 0.45 * v, slide: -50 });
    this.noise(0.18, { vol: 0.25 * v, freq: 1100, type: "bandpass", q: 1.2, at: 0.02 });
  }
  fall() { this.noise(0.9, { vol: 0.4, freq: 500, decay: 1 }); this.tone(70, 0.6, { type: "triangle", vol: 0.4, at: 0.6, slide: -25 }); this.noise(0.4, { vol: 0.35, freq: 900, at: 0.62 }); }
  // a hen: a few short clucks, sometimes the long «bagawk»
  cluck(vol = 1) {
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) this.tone(420 + Math.random() * 80, 0.07, { type: "sawtooth", vol: 0.12 * vol, at: i * 0.13, slide: -140, filter: ["bandpass", 1100, 2.5] });
    if (Math.random() < 0.4) this.tone(640, 0.3, { type: "sawtooth", vol: 0.13 * vol, at: n * 0.13 + 0.05, slide: 200, filter: ["bandpass", 1300, 2] });
  }
  rooster(vol = 1) {
    const seq = [[560, 0.12, 80], [700, 0.12, 60], [820, 0.18, -40], [760, 0.75, -180]]; let t = 0;
    for (const [f, d, s] of seq) { this.tone(f, d, { type: "sawtooth", vol: 0.14 * vol, at: t, slide: s, filter: ["bandpass", 1500, 3], attack: 0.02 }); t += d + 0.03; }
  }
  // plucked string (Karplus–Strong) and a melody in the pentatonic scale
  pluck(freq, at = 0, { vol = 0.3, bus = "music", dur = 1.6 } = {}) {
    const c = this.ctx; if (!c || !this.on) return;
    this.pl = this.pl || new Map(); const key = Math.round(freq);
    if (!this.pl.has(key)) {
      const sr = c.sampleRate, N = Math.round(sr / freq), len = Math.floor(sr * dur), b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
      for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
      for (let i = N; i < len; i++) d[i] = 0.497 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
      this.pl.set(key, b);
    }
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.pl.get(key); f.type = "lowpass"; f.frequency.value = 3200; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this._out(bus)); s.start(c.currentTime + at);
  }
  melody(notes, durs, { vol = 0.3, bus = "music", at = 0 } = {}) { let t = at; notes.forEach((n, i) => { if (n) this.pluck(PENTA[n] || n, t, { vol, bus }); t += durs[i % durs.length]; }); return t; }
  // the tale's theme: a lilting 6/8 phrase, answered an octave lower
  theme() { const t = this.melody(["A4", "B4", "D5", "E5", "D5", "B4", "A4", null, "F#4", "A4", "B4", "A4"], [0.22, 0.22, 0.44, 0.22, 0.22, 0.44, 0.44, 0.22, 0.22, 0.22, 0.22, 0.9], { vol: 0.3 }); this.melody(["D4", null, "A3", null, "D4", null, "E4", "D4"], [0.66, 0.66, 0.66, 0.66, 0.66, 0.66, 0.44, 0.9], { vol: 0.2 }); return t; }
  chime() { this.melody(["E5", "B4", "A4"], [0.18, 0.18, 0.6], { vol: 0.25 }); }
  // the daluka drum: deep strokes in the centre, bright slaps at the rim, a 6/8 dance pattern
  drum(side = 0) { if (side) { this.noise(0.05, { vol: 0.4, freq: 1900, type: "bandpass", q: 1.4 }); this.tone(330, 0.07, { type: "triangle", vol: 0.22 }); } else { this.tone(98, 0.32, { type: "sine", vol: 0.6, slide: -28 }); this.noise(0.06, { vol: 0.25, freq: 420 }); } }
  drums(bars = 2) {
    const c = this.ctx; if (!c) return; const u = 0.19, pat = "D.tD.t.tD.tt"; let t = 0;
    for (let b = 0; b < bars; b++) for (const ch of pat) {
      if (ch === "D") { this.tone(95, 0.34, { type: "sine", vol: 0.5, at: t, slide: -40, bus: "music" }); this.noise(0.05, { vol: 0.15, freq: 300, at: t, bus: "music" }); }
      if (ch === "t") { this.noise(0.07, { vol: 0.25, freq: 1100, type: "bandpass", q: 1.5, at: t, bus: "music" }); this.tone(330, 0.06, { vol: 0.08, at: t, type: "triangle", bus: "music" }); }
      t += u;
    }
  }
  // the zaghrouta: a high voice trilled fast with the tongue, several women together, rising at the end
  zaghrouta(voices = 3) {
    const c = this.ctx; if (!c || !this.on) return;
    for (let v = 0; v < voices; v++) {
      const t0 = c.currentTime + v * 0.18 + Math.random() * 0.1, dur = 1.9 + Math.random() * 0.5, f0 = 1150 + v * 90 + Math.random() * 60;
      const o = c.createOscillator(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(), trill = c.createOscillator(), tg = c.createGain(), env = c.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(f0 * 0.8, t0); o.frequency.linearRampToValueAtTime(f0, t0 + 0.25); o.frequency.linearRampToValueAtTime(f0 * 1.12, t0 + dur);
      f1.type = "bandpass"; f1.frequency.value = 2600; f1.Q.value = 5; f2.type = "bandpass"; f2.frequency.value = f0 * 1.05; f2.Q.value = 2; // the bright «ii» of the voice
      trill.frequency.value = 7.5 + Math.random(); tg.gain.value = 0.5; g.gain.value = 0.5; trill.connect(tg); tg.connect(g.gain); // tongue trill: the loudness flutters
      const vib = c.createGain(); vib.gain.value = 25; trill.connect(vib); vib.connect(o.frequency);
      env.gain.setValueAtTime(0.0001, t0); env.gain.exponentialRampToValueAtTime(0.16, t0 + 0.15); env.gain.setValueAtTime(0.16, t0 + dur - 0.25); env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(env); env.connect(this._out("music"));
      o.start(t0); trill.start(t0); o.stop(t0 + dur + 0.05); trill.stop(t0 + dur + 0.05);
    }
  }
  /* ---------- the second tale: the ghoul, hyenas, the duel ---------- */
  // a deep growl that swells into a roar: low sawtooth through a moving formant, with breathy noise
  roar(vol = 1) {
    const c = this.ctx; if (!c || !this.on) return;
    const t0 = c.currentTime, dur = 1.5, o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = "sawtooth"; o2.type = "square"; o.frequency.setValueAtTime(70, t0); o.frequency.linearRampToValueAtTime(115, t0 + 0.5); o.frequency.linearRampToValueAtTime(60, t0 + dur);
    o2.frequency.setValueAtTime(72.5, t0); o2.frequency.linearRampToValueAtTime(118, t0 + 0.5); o2.frequency.linearRampToValueAtTime(58, t0 + dur);
    f.type = "bandpass"; f.Q.value = 2.5; f.frequency.setValueAtTime(350, t0); f.frequency.linearRampToValueAtTime(900, t0 + 0.45); f.frequency.linearRampToValueAtTime(300, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5 * vol, t0 + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(this._out("sfx")); o.start(t0); o2.start(t0); o.stop(t0 + dur); o2.stop(t0 + dur);
    this.noise(dur * 0.9, { vol: 0.25 * vol, freq: 600, type: "bandpass", q: 0.8 });
  }
  whoosh(vol = 1) { this.noise(0.28, { vol: 0.3 * vol, freq: 900, type: "bandpass", q: 0.9 }); this.noise(0.2, { vol: 0.18 * vol, freq: 1700, type: "bandpass", q: 1.2, at: 0.06 }); }
  thwack(vol = 1) { this.noise(0.05, { vol: 0.45 * vol, freq: 2400, type: "bandpass", q: 1 }); this.tone(120, 0.16, { type: "triangle", vol: 0.4 * vol, slide: -40 }); this.noise(0.12, { vol: 0.2 * vol, freq: 500, at: 0.02 }); }
  thud(vol = 1) { this.tone(60, 0.35, { type: "sine", vol: 0.55 * vol, slide: -20 }); this.noise(0.3, { vol: 0.3 * vol, freq: 300 }); }
  hurt() { this.tone(300, 0.18, { type: "triangle", vol: 0.25, slide: -140 }); this.noise(0.1, { vol: 0.2, freq: 500 }); }
  snore(vol = 1) { this.noise(1.1, { vol: 0.12 * vol, freq: 260, type: "bandpass", q: 3 }); this.tone(55, 1.0, { type: "sawtooth", vol: 0.05 * vol, filter: ["lowpass", 300, 1], attack: 0.4 }); }
  // a hyena's cackle: short rising-falling yelps, faster and faster
  hyena(vol = 0.7) { let t = 0; for (let i = 0; i < 7; i++) { const f = 700 + Math.random() * 250; this.tone(f, 0.09, { type: "sawtooth", vol: 0.1 * vol, at: t, slide: 300, filter: ["bandpass", 1300, 3] }); t += 0.13 - i * 0.008; } }
  owl() { this.tone(380, 0.35, { vol: 0.05, attack: 0.08, bus: "amb", filter: ["lowpass", 700, 0.7] }); this.tone(360, 0.6, { vol: 0.05, at: 0.5, attack: 0.1, bus: "amb", filter: ["lowpass", 700, 0.7] }); }
  // battle drums: a fast daluka pattern repeated while the duel lasts
  battle(on) {
    clearInterval(this.battleI); this.battleI = null; if (!on || !this.ctx) return;
    const bar = () => { const u = 0.15, pat = "DtDtD.tt"; let t = 0; for (const ch of pat) { if (ch === "D") this.tone(90, 0.25, { vol: 0.42, at: t, slide: -35, bus: "music" }); if (ch === "t") this.noise(0.06, { vol: 0.22, freq: 1200, type: "bandpass", q: 1.5, at: t, bus: "music" }); t += u; } };
    bar(); this.battleI = setInterval(bar, 1200);
  }
  /* ---------- the third tale: doves, crows, bulls ---------- */
  coo(vol = 1) { const f = 390 + Math.random() * 40; [0, 0.42, 0.78].forEach((at, i) => this.tone(f * (i === 2 ? 0.88 : 1), i === 2 ? 0.5 : 0.28, { vol: 0.08 * vol, at, attack: 0.07, filter: ["lowpass", 800, 0.7] })); }
  caw(vol = 1) { for (let i = 0; i < 2; i++) this.tone(620, 0.28, { type: "sawtooth", vol: 0.12 * vol, at: i * 0.38, slide: -180, filter: ["bandpass", 1250, 2.2] }); }
  moo(vol = 1) { this.tone(125, 1.2, { type: "sawtooth", vol: 0.12 * vol, slide: -30, attack: 0.15, filter: ["lowpass", 520, 1.5] }); }
  // a sheep's quavering «baa»: a voiced buzz broken into quick wobbling pulses through a nasal formant
  bleat(vol = 1, kid = false) { const f = (kid ? 520 : 340) * (0.95 + Math.random() * 0.1); for (let i = 0; i < 6; i++) this.tone(f * (i % 2 ? 1.04 : 1) * (1 - i * 0.012), 0.085, { type: "sawtooth", vol: 0.07 * vol * (i === 0 ? 0.6 : 1), at: i * 0.075, attack: 0.012, filter: ["bandpass", kid ? 1300 : 950, 2.5] }); }
  // a dog's bark: a noisy onset and a short falling voiced «woof», twice
  bark(vol = 1) { for (let i = 0; i < 2; i++) { this.noise(0.05, { vol: 0.12 * vol, freq: 700, type: "bandpass", q: 1.2, at: i * 0.26 }); this.tone(330, 0.13, { type: "sawtooth", vol: 0.12 * vol, at: i * 0.26, slide: -140, filter: ["lowpass", 1100, 1] }); } }
  // a donkey's bray: a squeaky in-breath «hee» and a deep out-breath «haw», repeated
  bray(vol = 1) { for (let i = 0; i < 2; i++) { const a = i * 0.95; this.tone(780, 0.32, { type: "sawtooth", vol: 0.06 * vol, at: a, slide: 160, attack: 0.05, filter: ["bandpass", 1600, 3] }); this.tone(190, 0.5, { type: "sawtooth", vol: 0.1 * vol, at: a + 0.36, slide: -50, attack: 0.04, filter: ["lowpass", 700, 1.4] }); } }
  // a herder's iron whistle: three sharp rising blasts
  whistle(vol = 1) { for (let i = 0; i < 3; i++) this.tone(2100, i === 2 ? 0.45 : 0.16, { type: "sine", vol: 0.16 * vol, at: i * 0.22, slide: i === 2 ? 500 : 250, attack: 0.01 }); }
  // a dust devil passing: a rising and falling roar of wind
  whirl(vol = 1) { this.noise(2.6, { vol: 0.22 * vol, freq: 500, type: "bandpass", q: 0.7, attack: 0.9 }); this.noise(2.2, { vol: 0.1 * vol, freq: 1400, type: "bandpass", q: 1.3, at: 0.3 }); }
  clapHands() { this.noise(0.05, { vol: 0.35, freq: 2200, type: "bandpass", q: 0.8 }); this.noise(0.05, { vol: 0.3, freq: 2000, type: "bandpass", q: 0.8, at: 0.16 }); }
  crackle(vol = 1) { for (let i = 0; i < 4; i++) this.noise(0.012, { vol: (0.1 + Math.random() * 0.2) * vol, freq: 2500 + Math.random() * 3000, type: "highpass", at: Math.random() * 0.4, bus: "amb" }); }
  bubble(vol = 1) { for (let i = 0; i < 3; i++) this.tone(250 + Math.random() * 350, 0.06, { vol: 0.08 * vol, at: Math.random() * 0.3, slide: 250, bus: "amb" }); }
  creak(vol = 1) { this.tone(95 + Math.random() * 30, 0.9, { type: "sawtooth", vol: 0.05 * vol, slide: 40, filter: ["bandpass", 650, 6], bus: "amb", attack: 0.15 }); }
  // footsteps: soft on sand, firmer on packed earth, a thud for camel feet
  step(surface = "sand", vol = 1) {
    if (surface === "camel") { this.tone(70, 0.12, { type: "triangle", vol: 0.12 * vol, slide: -20 }); this.noise(0.08, { vol: 0.08 * vol, freq: 400 }); return; }
    this.noise(surface === "earth" ? 0.06 : 0.09, { vol: (surface === "earth" ? 0.09 : 0.07) * vol, freq: surface === "earth" ? 1400 : 900, type: "lowpass" });
  }
  /* ---------- ambience ---------- */
  // kind: "oasis" (wind, a few birds), "nile" (river, sparrows, doves), "night" (crickets, soft wind)
  setAmbience(kind) {
    if (!this.ctx) { this.pendingAmb = kind; return; }
    if (this.amb === kind) return; this.amb = kind;
    for (const l of Object.values(this.loops)) { try { l.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4); l.src.stop(this.ctx.currentTime + 1.5); } catch { /* already stopped */ } }
    this.loops = {};
    const c = this.ctx, loop = (name, freq, type, q, vol, lfoF = 0.07, lfoD = 0.3) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
      l.frequency.value = lfoF; lg.gain.value = vol * lfoD; l.connect(lg); lg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(this._out("amb")); s.start(); l.start(); g.gain.setTargetAtTime(vol, c.currentTime, 1.2);
      this.loops[name] = { src: s, g, base: vol };
    };
    if (kind === "nile" || kind === "king" || kind === "bunni") { loop("river", 520, "lowpass", 0.6, 0.16, 0.11, 0.35); loop("ripple", 1900, "bandpass", 1.2, 0.025, 0.31, 0.6); }
    if (kind === "oasis") loop("wind", 380, "bandpass", 0.5, 0.07, 0.05, 0.6);
    if (kind === "wild" || kind === "dahab") { loop("wind", 320, "bandpass", 0.6, 0.09, 0.04, 0.7); loop("gust", 900, "bandpass", 1.5, 0.02, 0.07, 0.9); }
    if (kind === "sav" || kind === "tamar") { loop("wind", 420, "bandpass", 0.5, 0.06, 0.05, 0.6); loop("grass", 2600, "bandpass", 0.8, 0.012, 0.09, 0.8); }
    if (kind === "night") loop("wind", 300, "bandpass", 0.5, 0.04, 0.04, 0.5);
  }
  // per frame: one-shot ambience and distance-faded loops. near: { river, fire, sagia, pot } distances in metres
  update(dt, near = {}) {
    if (!this.ctx || !this.on) return;
    this.t += dt; const every = (k, a, b) => { if ((this.next[k] ?? 0) > this.t) return false; this.next[k] = this.t + a + Math.random() * (b - a); return true; };
    if (this.loops.river && near.river !== undefined) this.loops.river.g.gain.setTargetAtTime(this.loops.river.base * Math.max(0.25, 1 - near.river / 60), this.ctx.currentTime, 0.5);
    if (this.amb === "nile" || this.amb === "king" || this.amb === "bunni" || this.amb === "doves") {
      if (every("sparrow", 1.5, 5)) { const n = 2 + Math.floor(Math.random() * 4), f = 3200 + Math.random() * 1500; for (let i = 0; i < n; i++) this.tone(f + Math.random() * 400, 0.05, { vol: 0.03, at: i * 0.09, slide: -900, bus: "amb" }); }
      if (every("dove", 9, 18)) { const f = 400 + Math.random() * 30; [0, 0.5, 0.85].forEach((at, i) => this.tone(f * (i === 2 ? 0.9 : 1), i === 2 ? 0.55 : 0.3, { vol: 0.045, at, attack: 0.08, bus: "amb", filter: ["lowpass", 900, 0.7] })); }
    }
    if (this.amb === "wild" || this.amb === "dahab") { if (every("wbird", 6, 14)) { const f = 1800 + Math.random() * 500; for (let i = 0; i < 2; i++) this.tone(f, 0.12, { vol: 0.03, at: i * 0.2, slide: -400, bus: "amb" }); } if (every("owl", 18, 34)) this.owl(); }
    // the savanna by day: cicadas, a laughing dove (القمري), now and then a hornbill's piping
    if (this.amb === "sav" || this.amb === "tamar") {
      if (every("cicada", 5, 12)) this.noise(1.6 + Math.random(), { vol: 0.018, freq: 5200, type: "bandpass", q: 6, attack: 0.4, bus: "amb" });
      if (every("qumri", 8, 16)) { const f = 470 + Math.random() * 30; [0, 0.22, 0.44, 0.62, 0.86].forEach((at, i) => this.tone(f * [1, 1.06, 1.1, 1.04, 0.92][i], 0.16, { vol: 0.04, at, attack: 0.04, bus: "amb", filter: ["lowpass", 1000, 0.7] })); }
      if (every("hornbill", 16, 30)) for (let i = 0; i < 6; i++) this.tone(1150 - i * 40, 0.07, { vol: 0.025, at: i * 0.16, type: "triangle", bus: "amb" });
    }
    if (this.amb === "oasis" && every("bird", 4, 10)) { const f = 2500 + Math.random() * 1200; for (let i = 0; i < 3; i++) this.tone(f, 0.08, { vol: 0.025, at: i * 0.14, slide: 600, bus: "amb" }); }
    if (this.amb === "night" && every("cricket", 0.4, 1.2)) { const f = 4300 + Math.random() * 600, n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) this.tone(f, 0.025, { vol: 0.03, at: i * 0.055, type: "triangle", bus: "amb" }); }
    if (near.fire !== undefined && near.fire < 9 && every("crk", 0.12, 0.45)) this.crackle(Math.max(0, 1 - near.fire / 9) * (near.fireLevel ?? 1));
    if (near.pot !== undefined && near.pot < 6 && near.boil > 0 && every("bub", 0.25, 0.6)) this.bubble((1 - near.pot / 6) * near.boil);
    if (near.sagia !== undefined && near.sagia < 22 && every("sagia", 2.6, 4.2)) this.creak(1 - near.sagia / 22);
  }
}
