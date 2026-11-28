/* =====================================================================
   VK Studio — Music Engine (prototype)
   Original instrumental sketches composed for VK Studio and synthesised live
   with the Web Audio API: no samples, no copyrighted recordings.
   Patterns are note data; instruments are small synth voices. The same output
   feeds the speakers and (optionally) a MediaStream for video export.
   Production plan: replace/augment with licensed studio recordings.
   ===================================================================== */
const TRACKS = [
 {id:'shehnai', name:'Shehnai Dawn', mood:'Traditional wedding', bpm:76},
 {id:'veena', name:'Temple Veena', mood:'South Indian · devotional', bpm:88},
 {id:'bansuri', name:'Bansuri Morning', mood:'Soft · serene', bpm:66},
 {id:'dhol', name:'Dhol Baraat', mood:'Sangeet · celebration', bpm:104},
 {id:'piano', name:'Cinematic Piano', mood:'Romantic · modern', bpm:70},
 {id:'lofi', name:'Lo-fi Glow', mood:'Chill · modern', bpm:80},
 {id:'party', name:'Party Pop', mood:'Birthday · upbeat', bpm:118}
];
const TRACK = Object.fromEntries(TRACKS.map(t => [t.id, t]));
const mhz = m => 440 * Math.pow(2, (m - 69) / 12);

/* phrase helper: [[semitone|null, lengthIn16ths], ...] → {L, at:{step:[semi,len]}} */
function phrase(list){ const at = {}; let s = 0; for (const [n, l] of list){ if (n !== null) at[s] = [n, l]; s += l; } return {L:s, at}; }

const Music = {
 ctx:null, out:null, bus:null, comp:null, rev:null, recDest:null, timer:0, cur:null, step:0, next:0, spb:.2, upload:null, uploadName:'', src:null, noiseBuf:null, prev:null,
 ok(){ return !!(window.AudioContext || window.webkitAudioContext); },
 ensure(){
  if (!this.ctx){
   const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
   const c = this.ctx = new AC();
   this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 3;
   this.out = c.createGain(); this.out.gain.value = .9; this.out.connect(this.comp); this.comp.connect(c.destination);
   // small generated hall reverb
   const len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate);
   for (let ch = 0; ch < 2; ch++){ const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
   this.rev = c.createConvolver(); this.rev.buffer = ir; const wet = c.createGain(); wet.gain.value = .28; this.rev.connect(wet); wet.connect(this.out);
   const nb = this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  if (this.ctx.state === 'suspended') this.ctx.resume();
  return this.ctx;
 },
 /* A MediaStream carrying everything we play — used to put music into exported video. */
 stream(){ const c = this.ensure(); if (!c || !c.createMediaStreamDestination) return null; if (!this.recDest){ this.recDest = c.createMediaStreamDestination(); this.comp.connect(this.recDest); } return this.recDest.stream; },
 play(id){
  this.stop(); if (!id || id === 'none') return false;
  const c = this.ensure(); if (!c) return false;
  this.bus = c.createGain(); this.bus.gain.value = 1; this.bus.connect(this.out); this.bus.connect(this.rev);
  this.cur = id;
  if (id === 'upload'){
   if (!this.upload) return false;
   const s = this.src = c.createBufferSource(); s.buffer = this.upload; s.loop = true; s.connect(this.bus); s.start(); return true;
  }
  const T = TRACK[id]; if (!T) return false;
  this.step = 0; this.prev = null; this.spb = 60 / T.bpm / 4; this.next = c.currentTime + .06;
  this.timer = setInterval(() => this.sched(), 25); this.sched(); return true;
 },
 sched(){ const c = this.ctx; while (this.next < c.currentTime + .18){ PAT[this.cur](this, this.step, this.next); this.step++; this.next += this.spb; } },
 stop(){
  clearInterval(this.timer); this.timer = 0; this.cur = null;
  if (this.src){ try { this.src.stop(); } catch(e){} this.src = null; }
  if (this.bus && this.ctx){ const b = this.bus, t = this.ctx.currentTime; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + .25); setTimeout(() => { try { b.disconnect(); } catch(e){} }, 400); this.bus = null; }
 },
 async loadUpload(file){
  const c = this.ensure(); if (!c) throw new Error('Audio is not supported in this browser.');
  if (!/^audio\//.test(file.type) && !/\.(mp3|m4a|aac|wav|ogg|oga|flac)$/i.test(file.name)) throw new Error('Please choose an audio file (MP3, M4A, WAV or OGG).');
  if (file.size > 25 * 1024 * 1024) throw new Error('Please choose an audio file under 25 MB.');
  const buf = await file.arrayBuffer();
  this.upload = await new Promise((res, rej) => { const p = c.decodeAudioData(buf, res, () => rej(new Error('This audio file could not be read. Try MP3 or M4A.'))); if (p && p.then) p.then(res, () => rej(new Error('This audio file could not be read. Try MP3 or M4A.'))); });
  this.uploadName = file.name; return this.upload;
 }
};

/* ---------------- instruments ---------------- */
function vca(c, t, a, peak, hold, rel){ const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); if (hold) g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + rel); return g; }
function osc(c, type, f, t, dur){ const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + .1); return o; }
function noise(M, t, dur){ const s = M.ctx.createBufferSource(); s.buffer = M.noiseBuf; s.start(t, Math.random() * .5); s.stop(t + dur + .05); return s; }
const I = {
 reed(M, t, f, dur, from){ // shehnai-like double reed with meend (glide) and delayed vibrato
  const c = M.ctx, bp = c.createBiquadFilter(), lp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .8; lp.type = 'lowpass'; lp.frequency.value = 4200;
  const o1 = osc(c, 'sawtooth', f, t, dur), o2 = osc(c, 'square', f * 1.004, t, dur);
  if (from){ [o1, o2].forEach(o => { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + .09); }); }
  const lfo = osc(c, 'sine', 5.8, t, dur), lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .013, t + Math.min(.4, dur * .6)); lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
  const mix = c.createGain(); mix.gain.value = .45; o2.connect(mix); o1.connect(bp); mix.connect(bp); bp.connect(lp);
  const g = vca(c, t, .05, .2, Math.max(.01, dur - .2), .18); lp.connect(g); g.connect(M.bus);
 },
 tanpura(M, t, f, vol = .06){ const c = M.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(700, t + 2.4);
  const o1 = osc(c, 'sawtooth', f, t, 2.8), o2 = osc(c, 'sawtooth', f * 1.002, t, 2.8), g = vca(c, t, .02, vol, 0, 2.6); o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(M.bus); },
 pluck(M, t, f, vol = .2){ const c = M.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(500, t + .5);
  const o1 = osc(c, 'sawtooth', f, t, 1.6), o2 = osc(c, 'triangle', f * 2.001, t, 1.6); [o1, o2].forEach(o => { o.frequency.setValueAtTime(f * .985 * (o === o2 ? 2 : 1), t); o.frequency.exponentialRampToValueAtTime(f * (o === o2 ? 2.001 : 1), t + .06); });
  const g = vca(c, t, .004, vol, 0, 1.4); o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(M.bus); },
 flute(M, t, f, dur){ const c = M.ctx, o = osc(c, 'sine', f, t, dur), o2 = osc(c, 'triangle', f * 2, t, dur), h = c.createGain(); h.gain.value = .12; o2.connect(h);
  const lfo = osc(c, 'sine', 4.8, t, dur), lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + .5); lfo.connect(lg); lg.connect(o.frequency);
  const n = noise(M, t, dur), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 2; const ng = c.createGain(); ng.gain.value = .05; n.connect(bp); bp.connect(ng);
  const g = vca(c, t, .12, .18, Math.max(.01, dur - .35), .3); o.connect(g); h.connect(g); ng.connect(g); g.connect(M.bus); },
 piano(M, t, f, vol = .12, decay = 2.4){ const c = M.ctx; [[1, 1], [2, .35], [3, .14], [4, .06]].forEach(([h, a]) => { const o = osc(c, h === 1 ? 'triangle' : 'sine', f * h, t, decay), g = vca(c, t, .004, vol * a, 0, decay / h); o.connect(g); g.connect(M.bus); }); },
 pad(M, t, freqs, dur, vol = .035, cutoff = 900){ const c = M.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff; const g = vca(c, t, .6, vol, Math.max(.01, dur - 1.2), .8); lp.connect(g); g.connect(M.bus);
  freqs.forEach(f => [0.997, 1.003].forEach(d => osc(c, 'sawtooth', f * d, t, dur).connect(lp))); },
 bass(M, t, f, dur, vol = .22){ const c = M.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; const o = osc(c, 'sawtooth', f, t, dur), g = vca(c, t, .01, vol, Math.max(.01, dur * .5), dur * .4); o.connect(lp); lp.connect(g); g.connect(M.bus); },
 kick(M, t, vol = .9){ const c = M.ctx, o = osc(c, 'sine', 150, t, .4); o.frequency.exponentialRampToValueAtTime(42, t + .14); const g = vca(c, t, .002, vol, 0, .32); o.connect(g); g.connect(M.out); },
 clap(M, t, vol = .3){ const c = M.ctx, n = noise(M, t, .25), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400; const g = vca(c, t, .002, vol, 0, .18); n.connect(hp); hp.connect(g); g.connect(M.bus); },
 hat(M, t, vol = .07){ const c = M.ctx, n = noise(M, t, .08), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500; const g = vca(c, t, .001, vol, 0, .05); n.connect(hp); hp.connect(g); g.connect(M.out); },
 dagga(M, t, vol = .75){ const c = M.ctx, o = osc(c, 'sine', 120, t, .5); o.frequency.exponentialRampToValueAtTime(62, t + .22); const g = vca(c, t, .003, vol, 0, .38); o.connect(g); g.connect(M.out);
  const n = noise(M, t, .1), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; const ng = vca(c, t, .002, .25, 0, .08); n.connect(lp); lp.connect(ng); ng.connect(M.out); },
 tilli(M, t, vol = .3){ const c = M.ctx, n = noise(M, t, .1), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 4; const g = vca(c, t, .001, vol, 0, .07); n.connect(bp); bp.connect(g); g.connect(M.out);
  const o = osc(c, 'triangle', 620, t, .1), og = vca(c, t, .001, vol * .4, 0, .06); o.connect(og); og.connect(M.out); },
 crackle(M, t){ if (Math.random() > .35) return; const c = M.ctx, n = noise(M, t, .02), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000; const g = vca(c, t, .001, .02 + Math.random() * .03, 0, .015); n.connect(hp); hp.connect(g); g.connect(M.out); }
};

/* ---------------- compositions (original) ---------------- */
// Bhoopali / Mohanam pentatonic phrases (Sa Re Ga Pa Dha)
const SHEHNAI = phrase([[7,8],[9,4],[12,4],[9,6],[7,2],[4,8],[2,4],[4,4],[7,12],[null,4],[4,6],[7,2],[9,8],[12,4],[14,4],[12,8],[9,4],[7,4],[4,8],[2,4],[0,12],[null,8]]);
const VEENA = phrase([[0,2],[2,2],[4,2],[7,2],[9,4],[7,2],[4,2],[2,4],[4,2],[7,2],[9,2],[12,2],[14,4],[12,4],[9,2],[7,2],[4,2],[7,2],[9,8],[12,2],[9,2],[7,2],[4,2],[2,4],[4,4],[0,8]]);
// Yaman-flavoured (raised 4th) long-breath phrases
const BANSURI = phrase([[4,8],[6,4],[7,4],[9,8],[7,4],[6,4],[4,12],[null,4],[2,4],[4,4],[6,8],[7,4],[11,4],[12,12],[11,4],[9,8],[7,4],[6,4],[4,16],[null,8]]);
const DHOL_HOOK = phrase([[0,2],[2,2],[4,2],[5,2],[7,4],[5,2],[4,2],[2,4],[4,4],[0,4],[null,4],[7,2],[9,2],[7,2],[5,2],[4,4],[2,4],[0,8],[null,8]]);
const PIANO_CH = [[45,52,57,60,64],[41,48,53,57,60],[48,55,60,64,67],[43,50,55,59,62]];
const PIANO_TOP = [[72,8],[76,8],[77,8],[76,8],[79,12],[76,4],[74,8],[71,8]];
const LOFI_CH = [[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];
const POP_CH = [[48,55,60,64],[43,50,55,59],[45,52,57,60],[41,48,53,57]];
function playPhrase(M, s, t, ph, base, voice, extra){ const m = s % ph.L, ev = ph.at[m]; if (!ev) return; const f = base * Math.pow(2, ev[0] / 12); voice(M, t, f, ev[1] * M.spb * .96, extra && M.prev && Math.abs(M.prev / f - 1) < .3 ? M.prev : null); M.prev = f; }
const PAT = {
 shehnai(M, s, t){ const sa = 293.66;
  if (s % 4 === 0) I.tanpura(M, t, [sa * .75, sa, sa, sa / 2][(s / 4) % 4] / 2, .05);
  if (s % 32 === 0) I.pad(M, t, [sa / 2, sa * .75], 32 * M.spb, .018, 600);
  playPhrase(M, s, t, SHEHNAI, sa * 2, I.reed, true); },
 veena(M, s, t){ const sa = 277.18;
  if (s % 4 === 0) I.tanpura(M, t, [sa * .75, sa, sa, sa / 2][(s / 4) % 4] / 2, .045);
  if (s % 8 === 4) I.tilli(M, t, .12); if (s % 16 === 0) I.dagga(M, t, .35);
  const m = s % VEENA.L, ev = VEENA.at[m]; if (ev) I.pluck(M, t, sa * Math.pow(2, ev[0] / 12), .2); },
 bansuri(M, s, t){ const sa = 392;
  if (s % 32 === 0) I.pad(M, t, [sa / 4, sa * 1.5 / 4, sa / 2], 32 * M.spb, .03, 700);
  if (s % 8 === 0) I.tanpura(M, t, sa / 4, .035);
  const m = s % BANSURI.L, ev = BANSURI.at[m]; if (ev) I.flute(M, t, sa * Math.pow(2, ev[0] / 12), ev[1] * M.spb * .96); },
 dhol(M, s, t){ const b = s % 16, sa = 261.63;
  if ([0, 3, 8, 11].includes(b)) I.dagga(M, t, .8);
  if ([2, 6, 10, 13, 14].includes(b)) I.tilli(M, t, .32);
  if (b === 0 || b === 8) I.bass(M, t, [65.41, 65.41, 87.31, 98][(Math.floor(s / 16)) % 4], 4 * M.spb);
  if (s >= 32) playPhrase(M, s - 32, t, DHOL_HOOK, sa * 2, I.reed, true); },
 piano(M, s, t){ const bar = Math.floor(s / 16) % 4, b = s % 16, ch = PIANO_CH[bar];
  if (b === 0) I.pad(M, t, ch.slice(1, 4).map(mhz), 16 * M.spb, .022, 1200);
  if (b % 2 === 0) I.piano(M, t, mhz(ch[[0, 1, 2, 3, 4, 3, 2, 1][b / 2]]), b === 0 ? .14 : .08, 2.2);
  const top = PIANO_TOP[(Math.floor(s / 8)) % PIANO_TOP.length]; if (s % 8 === 0 && s >= 16) I.piano(M, t, mhz(top[0]), .11, 3); },
 lofi(M, s, t){ const bar = Math.floor(s / 16) % 4, b = s % 16, ch = LOFI_CH[bar], sw = (b % 2) ? M.spb * .28 : 0;
  if (b === 0 || b === 10) I.kick(M, t, .7); if (b === 4 || b === 12) I.clap(M, t, .16); if (b % 2 === 0) I.hat(M, t + sw, .05);
  if (b === 0 || b === 7) ch.forEach((m, i) => I.piano(M, t + i * .012, mhz(m), .06, 2.6));
  if (b === 0) I.bass(M, t, mhz(ch[0] - 12), 6 * M.spb, .18); I.crackle(M, t); },
 party(M, s, t){ const bar = Math.floor(s / 16) % 4, b = s % 16, ch = POP_CH[bar];
  if (b % 4 === 0) I.kick(M, t, .85); if (b === 4 || b === 12) I.clap(M, t, .3); if (b % 4 === 2) I.hat(M, t, .09);
  if (b % 2 === 0) I.bass(M, t, mhz(ch[0] - 12 + (b % 4 === 2 ? 12 : 0)), 1.6 * M.spb, .2);
  I.pluck(M, t, mhz(ch[[0, 1, 2, 3, 2, 1, 3, 2][(b / 2 | 0) % 8]] + 12), s >= 16 ? .07 : .04); }
};
