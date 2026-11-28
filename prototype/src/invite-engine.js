/* =====================================================================
   VK Studio — Invitation Engine (V7)
   Data-driven animated renderers. One renderer per "collection" (vibe);
   each collection has palettes. Every renderer draws any frame t (seconds)
   at any format (Story 1080×1920, Card 1080×1350). Thumbnails, live preview,
   guest page, PNG, PDF and video export all use this same code.
   ===================================================================== */
const FMT = { story:{w:1080, h:1920, label:'Story 9:16'}, card:{w:1080, h:1350, label:'Card 4:5'} };
const STILL = 7;                       // a frame where all intro animations have finished
const IND = '"Noto Serif Telugu","Noto Serif Devanagari","Noto Serif Tamil","Noto Serif Kannada","Noto Serif Malayalam","Noto Serif Gujarati","Noto Serif Bengali","Noto Serif Gurmukhi"';
const F = {
 anton:`"Anton",${IND},Impact,"Arial Narrow",sans-serif`,
 bodoni:`"Bodoni Moda",${IND},Didot,Georgia,serif`,
 corm:`"Cormorant Garamond",${IND},Georgia,serif`,
 vibes:`"Great Vibes",${IND},"Snell Roundhand",cursive`,
 mono:`"IBM Plex Mono",${IND},Menlo,monospace`,
 grot:`"Space Grotesk",${IND},"Helvetica Neue",Arial,sans-serif`,
 unb:`"Unbounded",${IND},"Arial Black",sans-serif`,
 play:`"Playfair Display",${IND},Georgia,serif`,
 frak:`"UnifrakturMaguntia",${IND},"Old English Text MT",serif`,
 cinzel:`"Cinzel","Ramabhadra",${IND},"Trajan Pro",Georgia,serif`,
 rama:`"Ramabhadra","Cinzel",${IND},Georgia,serif`,
 vibesTe:`"Great Vibes","Ramabhadra",${IND},cursive`
};
const FONT_FACES = ['400 40px Anton','700 40px "Bodoni Moda"','900 40px "Bodoni Moda"','italic 600 40px "Bodoni Moda"','600 40px "Cormorant Garamond"','700 40px "Cormorant Garamond"','italic 500 40px "Cormorant Garamond"','400 40px "Great Vibes"','500 40px "IBM Plex Mono"','400 40px "Space Grotesk"','500 40px "Space Grotesk"','600 40px "Space Grotesk"','700 40px "Space Grotesk"','600 40px Unbounded','800 40px Unbounded','900 40px "Playfair Display"','italic 700 40px "Playfair Display"','400 40px UnifrakturMaguntia','600 40px Cinzel','700 40px Cinzel','400 40px Ramabhadra'];

/* ---------- maths & colour ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const P = (t, a, d) => clamp((t - a) / d);
const eo = p => 1 - Math.pow(1 - p, 3);
const eback = p => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hexA(h, a){ if (h[0] !== '#') return h; const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
function hash(s){ let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

/* ---------- text ---------- */
const isLatin = s => !/[^\u0000-ɏ -⁯₹←-⇿☀-➿]/.test(s);
function setF(x, o, size, text){
 x.font = `${o.it && isLatin(text) ? 'italic ' : ''}${o.wt || 400} ${size}px ${o.fam}`;
 if ('letterSpacing' in x) x.letterSpacing = (o.tr && isLatin(text)) ? (size * o.tr).toFixed(1) + 'px' : '0px';
}
function wrap(x, text, w){
 const words = text.split(/\s+/).filter(Boolean), L = []; let line = '';
 for (const wd of words){ const n = line ? line + ' ' + wd : wd; if (line && x.measureText(n).width > w){ L.push(line); line = wd; } else line = n; }
 if (line) L.push(line); return L;
}
function fit(x, text, o){
 text = String(text || '').trim(); if (o.up && isLatin(text)) text = text.toUpperCase();
 for (let s = o.size; s >= o.min; s -= Math.max(2, Math.round(o.size / 40))){
  setF(x, o, s, text); const L = o.lines === 1 ? [text] : wrap(x, text, o.w);
  if (L.length <= o.lines && L.every(l => x.measureText(l).width <= o.w)) return {L, s, o, text};
 }
 setF(x, o, o.min, text); let L = o.lines === 1 ? [text] : wrap(x, text, o.w);
 if (L.length > o.lines){ L = L.slice(0, o.lines); L[o.lines - 1] += '…'; }
 return {L, s:o.min, o, text};
}
/* Draws a fitted block with its TOP at Y. Returns block height. */
function put(x, f, X, Y, {align = 'center', lh = 1.15, fill, stroke, lw = 0, shadow} = {}){
 if (!f || !f.L.length) return 0;
 setF(x, f.o, f.s, f.text); x.textAlign = align; x.textBaseline = 'alphabetic';
 const step = f.s * lh, tr = (f.o.tr && isLatin(f.text)) ? f.s * f.o.tr : 0, ax = align === 'center' ? X + tr / 2 : X;
 f.L.forEach((l, i) => {
  const yy = Y + f.s * .86 + (step - f.s) / 2 + i * step;
  if (shadow){ x.save(); x.fillStyle = shadow.c; x.fillText(l, ax + shadow.dx, yy + shadow.dy); x.restore(); }
  if (stroke){ x.save(); x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.strokeText(l, ax, yy); x.restore(); }
  if (fill){ x.fillStyle = fill; x.fillText(l, ax, yy); }
 });
 return f.L.length * step;
}
const hOf = (f, lh = 1.15) => f && f.L.length ? f.L.length * f.s * lh : 0;
/* Vertical stack of items, centred in [top,bottom], each fading up after its delay. */
function stack(x, t, items, A){
 let L, total, k = 1;
 for (let i = 0; i < 5; i++){
  L = [];
  for (const it of items){
   if (it.h != null){ L.push({...it, h:it.h * k}); continue; }
   if (!it.text) continue;
   const o = {...it.o, size:Math.round(it.o.size * k), min:Math.round(it.o.min * Math.min(1, k + .1))};
   const f = fit(x, it.text, o); L.push({...it, f, h:hOf(f, it.lh || 1.15)});
  }
  total = L.reduce((s, it, j) => s + it.h + (j < L.length - 1 ? (it.gap || 0) * k : 0), 0);
  if (total <= A.bottom - A.top) break; k *= .9;
 }
 let y = A.top + Math.max(0, (A.bottom - A.top - total) / 2);
 for (const it of L){
  const a = it.delay == null ? 1 : eo(P(t, it.delay, .9)), dy = (1 - a) * 26;
  x.save(); x.globalAlpha *= a;
  if (it.draw) it.draw(y + dy, it.h, it.f);
  else put(x, it.f, A.cx, y + dy, {align:A.align || 'center', lh:it.lh || 1.15, fill:typeof it.fill === 'function' ? it.fill(y) : it.fill, shadow:it.shadow});
  x.restore(); y += it.h + (it.gap || 0) * k;
 }
 return y;
}

/* ---------- drawing helpers ---------- */
function rr(x, X, Y, w, h, r){ r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function coverRect(x, img, X, Y, w, h, fy = .4, z = 1){ const k = Math.max(w / img.width, h / img.height) * z, iw = img.width * k, ih = img.height * k; x.drawImage(img, X + (w - iw) / 2, Y + (h - ih) * fy, iw, ih); }
function circlePhoto(x, img, cx, cy, r, z = 1){ x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip(); coverRect(x, img, cx - r, cy - r, 2 * r, 2 * r, .35, z); x.restore(); }
function shine(x, x0, x1, c1, c2, t, speed = .22){
 const g = x.createLinearGradient(x0, 0, x1, 0), s = ((t * speed) % 1.7) - .35;
 const a = clamp(s - .14), b = clamp(s), c = clamp(s + .14);
 g.addColorStop(0, c2); g.addColorStop(a, c1); g.addColorStop(b, '#fffaf0'); g.addColorStop(c, c1); g.addColorStop(1, c2);
 return g;
}
let NOISE = null;
function grain(x, W, H, a = .06){
 if (!NOISE){ NOISE = document.createElement('canvas'); NOISE.width = NOISE.height = 180; const g = NOISE.getContext('2d'), id = g.createImageData(180, 180), r = rng(42); for (let i = 0; i < id.data.length; i += 4){ const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
 x.save(); x.globalAlpha = a; x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(NOISE, 'repeat'); x.fillRect(0, 0, W, H); x.restore();
}
function star4(x, cx, cy, s, c){ x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - s); x.quadraticCurveTo(cx, cy, cx + s, cy); x.quadraticCurveTo(cx, cy, cx, cy + s); x.quadraticCurveTo(cx, cy, cx - s, cy); x.quadraticCurveTo(cx, cy, cx, cy - s); x.fill(); }
function barcode(x, X, Y, w, h, seed, c){ const r = rng(seed); x.fillStyle = c; let xx = X; while (xx < X + w){ const bw = 2 + Math.floor(r() * 7); if (r() > .4) x.fillRect(xx, Y, bw, h); xx += bw + 2; } }
function initials(s){
 const parts = String(s || '').split(/\s*(?:&|\+| and | weds )\s*/i).filter(Boolean);
 if (parts.length >= 2) return parts.slice(0, 2).map(p => [...p.trim()][0]).join('&');
 return String(s || 'VK').trim().split(/\s+/).slice(0, 2).map(w => [...w][0]).join('').toUpperCase();
}
function archPath(x, cx, top, bot, w){ const l = cx - w / 2, r = cx + w / 2, sh = top + w * .42; x.beginPath(); x.moveTo(l, bot); x.lineTo(l, sh); x.bezierCurveTo(l, top + w * .14, cx - w * .1, top + w * .1, cx, top); x.bezierCurveTo(cx + w * .1, top + w * .1, r, top + w * .14, r, sh); x.lineTo(r, bot); x.closePath(); }
function petals(x, W, H, t, cols, n = 26, seed = 7){
 const r = rng(seed);
 for (let i = 0; i < n; i++){
  const x0 = r() * W, sp = 55 + r() * 85, sz = 9 + r() * 13, ph = r() * 6.28, off = r() * H, spin = .4 + r();
  const y = ((off + t * sp) % (H + 120)) - 60, xx = x0 + Math.sin(t * .8 + ph) * 36;
  x.save(); x.translate(xx, y); x.rotate(t * spin + ph); x.globalAlpha = .9; x.fillStyle = cols[i % cols.length];
  x.beginPath(); x.ellipse(0, 0, sz, sz * .55, 0, 0, Math.PI * 2); x.fill(); x.restore();
 }
}
const HALF = new WeakMap();
function halftone(img, w, h, ink){
 const key = `${w}x${h}${ink}`; let m = HALF.get(img); if (!m){ m = {}; HALF.set(img, m); } if (m[key]) return m[key];
 const cell = 9, cw = Math.ceil(w / cell), ch = Math.ceil(h / cell), s = document.createElement('canvas'); s.width = cw; s.height = ch;
 const sx = s.getContext('2d'); coverRect(sx, img, 0, 0, cw, ch, .35); const d = sx.getImageData(0, 0, cw, ch).data;
 const o = document.createElement('canvas'); o.width = w; o.height = h; const ox = o.getContext('2d'); ox.fillStyle = ink;
 for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++){ const k = (j * cw + i) * 4, L = (.3 * d[k] + .59 * d[k + 1] + .11 * d[k + 2]) / 255, r = (1 - L) * cell * .62; if (r > .4){ ox.beginPath(); ox.arc(i * cell + cell / 2, j * cell + cell / 2, r, 0, 6.3); ox.fill(); } }
 return (m[key] = o);
}
const BLUR = new WeakMap();
function blurred(img){ if (BLUR.has(img)) return BLUR.get(img); const c = document.createElement('canvas'); c.width = 24; c.height = Math.max(8, Math.round(24 * img.height / img.width)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); BLUR.set(img, c); return c; }

/* ---------- dates ---------- */
function dinfo(D){
 const loc = (LANG[D.lang] || LANG.en).locale; let dt = null;
 if (D.date){ dt = new Date(D.date + 'T' + (D.time || '12:00')); if (isNaN(dt)) dt = null; }
 if (!dt) return {ok:false, long:'', short:'', day:'', mon:'', year:'', wk:'', wkS:'', time:D.time || '', dots:'', num:''};
 const f = (o, l = loc) => { try { return new Intl.DateTimeFormat(l, o).format(dt); } catch(e){ return ''; } };
 const p2 = n => String(n).padStart(2, '0');
 return {ok:true, dt, long:f({weekday:'long', day:'numeric', month:'long', year:'numeric'}), short:f({day:'numeric', month:'short'}),
  day:p2(dt.getDate()), mon:f({month:'short'}, 'en-IN').toUpperCase(), year:String(dt.getFullYear()), wk:f({weekday:'long'}), wkS:f({weekday:'short'}, 'en-IN').toUpperCase(),
  time:D.time ? f({hour:'numeric', minute:'2-digit'}) : '', dots:`${p2(dt.getDate())} · ${p2(dt.getMonth() + 1)} · ${dt.getFullYear()}`, num:`${p2(dt.getDate())}.${p2(dt.getMonth() + 1)}.${String(dt.getFullYear()).slice(2)}`};
}
const when = di => [di.long, di.time].filter(Boolean).join('  ·  ');

/* =====================================================================
   COLLECTIONS — add a palette = new design; add a renderer = new vibe.
   ===================================================================== */
const COLLECTIONS = [
 /* Premium story template: photoreal FLUX scenes (assets/templates/gopuram) + depth parallax + gold lettering */
 {id:'gopuram', name:'Gopuram', vibe:'Temple cinematic', premium:true, track:'shehnai', cult:['andhra','tamil','karnataka'], occ:['wedding','engagement','religious'],
  duration:50, still:22, assets:'assets/templates/gopuram/',
  scenes:[
   {k:'s1_courtyard', a:0,  b:9,   cam:{z0:1.05, z1:1.13, zd0:0, zd1:.07, ox0:0, ox1:0, oy0:.004, oy1:-.006}},
   {k:'s2_signboard', a:9,  b:19,  cam:{z0:1.04, z1:1.08, zd0:0, zd1:.015, ox0:0, ox1:0, oy0:0, oy1:0}, board:[.2, .37, .78, .61]},
   {k:'s3_golden',    a:19, b:29,  cam:{z0:1.04, z1:1.11, zd0:0, zd1:.05, ox0:-.008, ox1:.008, oy0:0, oy1:0}},
   {k:'s4_mandap',    a:29, b:40,  cam:{z0:1.05, z1:1.12, zd0:0, zd1:.06, ox0:.006, ox1:-.006, oy0:0, oy1:0}},
   {k:'s5_arch',      a:40, b:50,  cam:{z0:1.04, z1:1.10, zd0:0, zd1:.05, ox0:0, ox1:0, oy0:.004, oy1:-.004}}],
  pal:[{name:'Temple Gold', cult:['andhra'], ink:'#fff4dc', board:'#4e2410', ui:['#120c06','#f6e7c4','#e9c27a']}]},
 {id:'cinema', name:'Premiere', vibe:'Cinematic poster', track:'piano', occ:['wedding','engagement','birthday','special','corporate'], pal:[
  {name:'Gold Noir', bg:'#09090b', ink:'#f4efe6', accent:'#e9c47f', accent2:'#8a6a2f', leak:'#ff9a4d', ui:['#0b0b0d','#f4efe6','#e9c47f']},
  {name:'Crimson Night', bg:'#0e0506', ink:'#f7e9e6', accent:'#ff8a7a', accent2:'#9e2a2b', leak:'#ff3b5c', ui:['#120708','#f7e9e6','#ff8a7a']},
  {name:'Teal & Amber', bg:'#04141a', ink:'#e9f4f3', accent:'#f6b35e', accent2:'#9a5b1c', leak:'#19c3c9', ui:['#06171d','#e9f4f3','#f6b35e']}]},
 {id:'jharokha', name:'Jharokha', vibe:'Royal Indian', track:'shehnai', cult:['rajasthan','gujarat','north','punjabi','muslim','bengal','maharashtra'], occ:['wedding','engagement','religious','festival','housewarming','special'], pal:[
  {name:'Emerald', bg:'#0f4a39', bg2:'#05221a', gold1:'#f7e3a1', gold2:'#b8862e', ink:'#f3ead2', sky1:'#f8c37b', sky2:'#c8553d', petals:['#f5a623','#f8d04a','#e8603c'], ui:['#08291f','#f3ead2','#f0d58e']},
  {name:'Rani Maroon', bg:'#6a1224', bg2:'#2a050c', gold1:'#ffe7a8', gold2:'#c08a32', ink:'#fbead8', sky1:'#ffd5a5', sky2:'#d9485f', petals:['#ff9f1c','#ffd166','#ef476f'], ui:['#2e060e','#fbead8','#f6d28c']},
  {name:'Midnight Indigo', bg:'#24296b', bg2:'#0b0d2b', gold1:'#f9e6b3', gold2:'#b88d3d', ink:'#eef0ff', sky1:'#ffcf86', sky2:'#7b5ea7', petals:['#ffb703','#fb8500','#ffd6e8'], ui:['#0e1133','#eef0ff','#f2d593']},
  {name:'Lal Paar', cult:['bengal'], bg:'#b3121f', bg2:'#5e0710', gold1:'#ffffff', gold2:'#f3d9a4', ink:'#fff6ee', sky1:'#fff1d6', sky2:'#e8505b', petals:['#ffffff','#ffd166','#ff8fa3'], ui:['#5e0710','#fff6ee','#ffe3b3']},
  {name:'Bandhani', cult:['gujarat','rajasthan'], bg:'#c2185b', bg2:'#6a0f3a', gold1:'#ffe082', gold2:'#f59e0b', ink:'#fff3e0', sky1:'#ffd180', sky2:'#ff6f00', petals:['#ffeb3b','#ff9800','#ffffff'], ui:['#6a0f3a','#fff3e0','#ffd54f']}]},
 {id:'ticket', name:'Jet Set', vibe:'Boarding pass', track:'lofi', occ:['wedding','birthday','engagement','special','corporate','housewarming'], pal:[
  {name:'Blue Sky', bg:'#a9d4f2', bg2:'#f7efe5', card:'#ffffff', ink:'#14213d', accent:'#1f4e8c', accent2:'#e4572e', muted:'#6b7690', ui:['#eaf3fb','#14213d','#1f4e8c']},
  {name:'Sunset', bg:'#ffc3a0', bg2:'#ff8fab', card:'#fffaf5', ink:'#3d1e2b', accent:'#b4235a', accent2:'#ff6b35', muted:'#8a6470', ui:['#fff1ea','#3d1e2b','#b4235a']},
  {name:'Night Flight', bg:'#0f1b33', bg2:'#33477a', skyInk:'#f3efe4', card:'#fdfaf3', ink:'#0f1b33', accent:'#0f1b33', accent2:'#c9a227', muted:'#5f6b85', ui:['#0f1b33','#f3efe4','#e3c15a']}]},
 {id:'player', name:'Our Song', vibe:'Now playing', track:'piano', occ:['engagement','birthday','special','wedding'], pal:[
  {name:'Dusk', bg1:'#2b1a3d', bg2:'#c0546f', ink:'#ffffff', muted:'rgba(255,255,255,.72)', art:['#ff9a8b','#ff6a88','#ffd3a5'], ui:['#2b1a3d','#ffffff','#ffb3c1']},
  {name:'Ocean', bg1:'#0f2b46', bg2:'#2f8f9d', ink:'#ffffff', muted:'rgba(255,255,255,.72)', art:['#89f7fe','#66a6ff','#d4fc79'], ui:['#0f2b46','#ffffff','#89f7fe']},
  {name:'Forest', bg1:'#16241a', bg2:'#5b7f4a', ink:'#ffffff', muted:'rgba(255,255,255,.72)', art:['#d4fc79','#96e6a1','#f6d365'], ui:['#16241a','#ffffff','#c6f27a']}]},
 {id:'chrome', name:'Y2K Chrome', vibe:'Party pop', track:'party', occ:['birthday','special','corporate','festival'], pal:[
  {name:'Holo', stops:['#ff9ad5','#a0e7ff','#c8b6ff','#fff4a3'], outline:'#2b1d52', sticker:'#ffe14d', ink:'#2b1d52', card:'rgba(255,255,255,.6)', spark:'#ffffff', ui:['#f6eaff','#2b1d52','#8f4dff']},
  {name:'Lime Pop', stops:['#d7ff5a','#5affc8','#8f7bff','#ff7ab8'], outline:'#141414', sticker:'#ff5ac8', ink:'#141414', card:'rgba(255,255,255,.62)', spark:'#ffffff', ui:['#f4ffe0','#141414','#7a3cff']},
  {name:'Club Night', stops:['#1a0b3b','#3a1c71','#0b3d91','#d76d77'], outline:'#05010f', sticker:'#2ef2ff', ink:'#ffffff', card:'rgba(10,4,30,.45)', spark:'#ffe7ff', ui:['#120828','#ffffff','#2ef2ff']}]},
 {id:'kolam', name:'Kolam', vibe:'South Indian', track:'veena', cult:['andhra','tamil','karnataka','kerala'], occ:['housewarming','religious','naming','festival','wedding','babyshower'], pal:[
  {name:'Turmeric', bg:'#fbefc9', bg2:'#f4d98b', ink:'#4a2511', accent:'#b3261e', leaf:'#2e7d32', leaf2:'#689f38', dot:'#4a2511', ui:['#fbefc9','#4a2511','#b3261e']},
  {name:'Kumkum', bg:'#fffaf2', bg2:'#f3e4cf', ink:'#3b1d14', accent:'#c62828', leaf:'#33691e', leaf2:'#7cb342', dot:'#3b1d14', ui:['#fffaf2','#3b1d14','#c62828']},
  {name:'Banana Leaf', bg:'#1f5130', bg2:'#0f3019', ink:'#fdf3d7', accent:'#ffd54f', leaf:'#8bc34a', leaf2:'#c5e1a5', dot:'#fff8e1', ui:['#123620','#fdf3d7','#ffd54f']},
  {name:'Kasavu', cult:['kerala'], bg:'#fbf7ec', bg2:'#efe4c6', ink:'#3a2a12', accent:'#b8892b', leaf:'#2e7d32', leaf2:'#7cb342', dot:'#3a2a12', ui:['#fbf7ec','#3a2a12','#b8892b']}]},
 {id:'cover', name:'Cover Story', vibe:'Magazine', track:'lofi', cult:['christian'], occ:['wedding','engagement','birthday','special','corporate'], pal:[
  {name:'Red Masthead', f1:'#2a2522', f2:'#6b5647', mast:'#e0182d', ink:'#ffffff', accent:'#ffd23f', mono:'#ffffff', ui:['#1c1917','#ffffff','#ff4d5e']},
  {name:'Monochrome', f1:'#101820', f2:'#3e5866', mast:'#ffffff', ink:'#ffffff', accent:'#f0c674', mono:'#ffffff', ui:['#101820','#ffffff','#f0c674']},
  {name:'Blush', f1:'#7a4b56', f2:'#d39a95', mast:'#fff3ea', ink:'#ffffff', accent:'#ffe8a3', mono:'#ffffff', ui:['#5e3640','#fff3ea','#ffd7a8']}]},
 {id:'bloom', name:'Watercolour', vibe:'Soft floral', track:'bansuri', cult:['christian'], occ:['babyshower','naming','engagement','birthday','wedding','special'], pal:[
  {name:'Blush', bg:'#fffaf7', c:['#f4a7b9','#f9cfa8','#e3b9e6'], leaf:'#7f9f80', ink:'#4a3036', accent:'#b85c7a', ui:['#fff6f3','#4a3036','#b85c7a']},
  {name:'Sage', bg:'#f8faf5', c:['#a9cba0','#e8e0a8','#b9d6e6'], leaf:'#5f8a66', ink:'#2f4034', accent:'#4f7d58', ui:['#f4f8f0','#2f4034','#4f7d58']},
  {name:'Lilac', bg:'#fbf8ff', c:['#c6aef0','#f3bdd6','#b2d8f5'], leaf:'#8279b3', ink:'#352d4f', accent:'#7357b0', ui:['#f7f2ff','#352d4f','#7357b0']}]},
 {id:'swiss', name:'Grid', vibe:'Modern minimal', track:'lofi', occ:['corporate','housewarming','birthday','special','engagement'], pal:[
  {name:'Paper', bg:'#f2f0eb', ink:'#111111', accent:'#ff4f1f', muted:'#6b6b6b', line:'#d6d1c7', ui:['#f2f0eb','#111111','#ff4f1f']},
  {name:'Ink', bg:'#111214', ink:'#f4f4f0', accent:'#c6ff3d', muted:'#9a9a94', line:'#2c2d30', ui:['#111214','#f4f4f0','#c6ff3d']},
  {name:'Cobalt', bg:'#1d3fd8', ink:'#ffffff', accent:'#ffd400', muted:'#c9d2ff', line:'#4560e3', ui:['#1a37bd','#ffffff','#ffd400']}]},
 {id:'daily', name:'Front Page', vibe:'Newspaper', track:'dhol', occ:['wedding','birthday','housewarming','babyshower','special','engagement'], pal:[
  {name:'Newsprint', paper:'#f3ecdc', ink:'#1b1712', accent:'#b3261e', bg:'#2b2925', ui:['#f3ecdc','#1b1712','#b3261e']},
  {name:'Pink Press', paper:'#fbe3e8', ink:'#3a1020', accent:'#d6336c', bg:'#5c2a3a', ui:['#fbe3e8','#3a1020','#d6336c']},
  {name:'Blue Edition', paper:'#e8eef7', ink:'#0d1b3d', accent:'#1f5fd1', bg:'#14213d', ui:['#e8eef7','#0d1b3d','#1f5fd1']}]}
];
const COL = Object.fromEntries(COLLECTIONS.map(c => [c.id, c]));
const TEMPLATES = COLLECTIONS.flatMap(c => c.pal.map((p, i) => ({id:`${c.id}-${i}`, col:c.id, pi:i, name:`${c.name} · ${p.name}`, p, c})));
const TPL = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));
const MAST = {wedding:'Vows', engagement:'Yes!', birthday:'Party', housewarming:'Home', babyshower:'Bloom', naming:'Hello', festival:'Festive', religious:'Blessed', corporate:'Summit', special:'Cheers'};
const PAPER = {wedding:'The Wedding Times', engagement:'The Engagement Post', birthday:'The Birthday Gazette', housewarming:'The Homecoming Herald', babyshower:'The Little One Daily', naming:'The Naming Day News', festival:'The Festive Chronicle', religious:'The Blessings Bulletin', corporate:'The Summit Journal', special:'The Good News'};

/* =====================================================================
   RENDERERS  (x: 2d context in base units, W×H format, T template, D data, t seconds)
   ===================================================================== */
const R = {
 cinema(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, z = H > 1500 ? 1 : .84;
  x.fillStyle = p.bg; x.fillRect(0, 0, W, H);
  if (D.photo){
   x.save(); x.globalAlpha = eo(P(t, 0, 1.4)); coverRect(x, D.photo, 0, 0, W, H * .74, .3, 1.12 - .1 * eo(P(t, 0, 7))); x.restore();
   const g = x.createLinearGradient(0, H * .3, 0, H * .74); g.addColorStop(0, hexA(p.bg, 0)); g.addColorStop(1, p.bg); x.fillStyle = g; x.fillRect(0, 0, W, H * .74 + 2);
  } else {
   for (const [px, py, c, r, ph] of [[.2, .2, p.leak, 1, 0], [.85, .72, p.accent, .8, 2.1]]){
    const lx = W * (px + .14 * Math.sin(t * .35 + ph)), ly = H * (py + .05 * Math.cos(t * .3 + ph)), g = x.createRadialGradient(lx, ly, 0, lx, ly, W * r);
    g.addColorStop(0, hexA(c, .34)); g.addColorStop(1, hexA(c, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H);
   }
  }
  const v = x.createRadialGradient(cx, H * .45, W * .3, cx, H * .45, H * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  // anamorphic flare
  const fy = D.photo ? H * .74 : H * .29; x.save(); x.globalAlpha = .55 * eo(P(t, .3, 1.4)); const fg = x.createLinearGradient(0, 0, W, 0); fg.addColorStop(0, hexA(p.accent, 0)); fg.addColorStop(.5, '#fff8e8'); fg.addColorStop(1, hexA(p.accent, 0)); x.fillStyle = fg; x.fillRect(0, fy - 1.5, W, 3); x.restore();
  x.save(); x.globalAlpha = eo(P(t, .3, 1)); put(x, fit(x, D.eyebrow, {fam:F.grot, wt:600, size:30, min:20, w:W * .84, lines:1, up:true, tr:.32}), cx, H * .06, {fill:p.ink}); x.restore();
  const by = H - (H > 1500 ? 250 : 190), shineG = shine(x, W * .06, W * .94, p.accent, p.accent2, t);
  const items = [
   {text:D.title, o:{fam:F.anton, size:Math.round(210 * z), min:80, w:W * .88, lines:3, up:true, tr:.01}, lh:1.02, gap:34, delay:.5, scaleIn:true},
   {text:D.message, o:{fam:F.corm, wt:500, it:true, size:Math.round(52 * z), min:30, w:W * .8, lines:2}, lh:1.18, fill:p.ink, gap:40, delay:1.5}];
  if (di.ok){
   if (D.lang === 'en') items.push({text:'Premieres', o:{fam:F.grot, wt:600, size:26, min:18, w:W, lines:1, up:true, tr:.5}, fill:p.accent, gap:6, delay:2});
   items.push({text:di.dots, o:{fam:F.anton, size:Math.round(104 * z), min:50, w:W * .9, lines:1, tr:.04}, lh:1.05, fill:p.ink, gap:8, delay:2});
   if (di.time) items.push({text:di.time, o:{fam:F.grot, wt:500, size:34, min:22, w:W * .8, lines:1, up:true, tr:.2}, fill:p.ink, delay:2.1});
  }
  const tItem = items[0];
  tItem.draw = (y, h, f) => { const sc = 1.16 - .16 * eo(P(t, .5, 2.4)); x.save(); x.translate(cx, y + h / 2); x.scale(sc, sc); x.translate(-cx, -(y + h / 2)); put(x, f, cx, y, {lh:1.02, fill:shineG}); x.restore(); };
  stack(x, t, items, {top:D.photo ? H * .44 : H * .14, bottom:by - 40 * z, cx});
  // billing block
  x.save(); x.globalAlpha = .9 * eo(P(t, 2.5, 1));
  [D.host, D.venue].filter(Boolean).forEach((s, i) => { x.save(); x.translate(cx, by + i * 54); x.scale(.72, 1); put(x, fit(x, s, {fam:F.anton, size:38, min:22, w:W * .92 / .72, lines:1, up:true, tr:.06}), 0, 0, {fill:p.ink}); x.restore(); });
  x.fillStyle = hexA(p.ink, .5); x.fillRect(cx - 160, by + 128, 320, 2); x.restore();
  grain(x, W, H, .1);
  x.fillStyle = `rgba(0,0,0,${1 - eo(P(t, 0, .9))})`; x.fillRect(0, 0, W, H);
 },

 jharokha(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, z = H > 1500 ? 1 : .8;
  const g = x.createRadialGradient(cx, H * .35, 40, cx, H * .45, H * .9); g.addColorStop(0, p.bg); g.addColorStop(1, p.bg2); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.strokeStyle = hexA(p.gold2, .16); x.lineWidth = 1.5; const s = 84;
  for (let yy = 0, row = 0; yy < H + s; yy += s / 2, row++) for (let xx = (row % 2) * s / 2; xx < W + s; xx += s){ x.beginPath(); x.moveTo(xx, yy - 16); x.lineTo(xx + 16, yy); x.lineTo(xx, yy + 16); x.lineTo(xx - 16, yy); x.closePath(); x.stroke(); }
  x.restore();
  const aw = W * .6, atop = H * (H > 1500 ? .085 : .06), abot = H * (H > 1500 ? .47 : .47);
  x.save(); archPath(x, cx, atop, abot, aw); x.clip();
  if (D.photo) coverRect(x, D.photo, cx - aw / 2, atop, aw, abot - atop, .3, 1.1 - .1 * eo(P(t, 0, 6)));
  else {
   const sg = x.createLinearGradient(0, atop, 0, abot); sg.addColorStop(0, p.sky2); sg.addColorStop(.75, p.sky1); x.fillStyle = sg; x.fillRect(0, 0, W, H);
   const sy = abot - (abot - atop) * .26 - 50 * eo(P(t, .2, 3)), sun = x.createRadialGradient(cx, sy, 0, cx, sy, aw * .5);
   sun.addColorStop(0, 'rgba(255,250,228,1)'); sun.addColorStop(.18, 'rgba(255,240,200,.95)'); sun.addColorStop(.5, 'rgba(255,220,160,.25)'); sun.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = sun; x.fillRect(0, 0, W, H);
   x.fillStyle = hexA(p.bg2, .92); x.beginPath(); x.moveTo(cx - aw / 2, abot);
   [[-.3, .09], [0, .15], [.3, .09]].forEach(([o, rr2]) => { const dx = cx + o * aw, r2 = rr2 * aw; x.lineTo(dx - r2, abot - r2 * .5); x.lineTo(dx - r2, abot - r2 * 1.1); x.bezierCurveTo(dx - r2, abot - r2 * 2.2, dx, abot - r2 * 2.1, dx, abot - r2 * 2.7); x.bezierCurveTo(dx, abot - r2 * 2.1, dx + r2, abot - r2 * 2.2, dx + r2, abot - r2 * 1.1); x.lineTo(dx + r2, abot - r2 * .5); });
   x.lineTo(cx + aw / 2, abot); x.closePath(); x.fill();
  }
  x.restore();
  const gold = x.createLinearGradient(0, atop, 0, abot); gold.addColorStop(0, p.gold1); gold.addColorStop(.5, p.gold2); gold.addColorStop(1, p.gold1);
  const pr = eo(P(t, .1, 2)); x.save(); x.strokeStyle = gold; x.setLineDash([4200 * pr, 4200]);
  x.lineWidth = 7; archPath(x, cx, atop, abot, aw); x.stroke(); x.lineWidth = 2.5; archPath(x, cx, atop - 22, abot + 2, aw + 44); x.stroke(); x.restore();
  x.save(); x.globalAlpha = pr; x.fillStyle = p.gold1; x.beginPath(); x.moveTo(cx, atop - 74); x.quadraticCurveTo(cx + 16, atop - 44, cx, atop - 26); x.quadraticCurveTo(cx - 16, atop - 44, cx, atop - 74); x.fill(); x.fillRect(cx - aw / 2 - 40, abot, aw + 80, 6); x.restore();
  petals(x, W, H, t, p.petals, 24, 9);
  const goldText = shine(x, W * .1, W * .9, p.gold1, p.gold2, t, .18);
  stack(x, t, [
   {text:D.eyebrow, o:{fam:F.corm, wt:700, size:Math.round(32 * z), min:20, w:W * .84, lines:2, up:true, tr:.28}, fill:p.gold1, gap:12, delay:.8},
   {text:D.title, o:{fam:F.vibes, size:Math.round(150 * z), min:64, w:W * .88, lines:2}, lh:1.12, fill:goldText, gap:6, delay:1.1},
   {h:30, draw:(y) => { x.strokeStyle = p.gold2; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 140, y + 15); x.lineTo(cx - 22, y + 15); x.moveTo(cx + 22, y + 15); x.lineTo(cx + 140, y + 15); x.stroke(); x.fillStyle = p.gold1; x.beginPath(); x.arc(cx, y + 15, 8, 0, 7); x.fill(); }, gap:22, delay:1.4},
   {text:D.message, o:{fam:F.corm, wt:500, it:true, size:Math.round(46 * z), min:30, w:W * .82, lines:2}, fill:p.ink, gap:26, delay:1.6},
   {text:when(di), o:{fam:F.corm, wt:700, size:Math.round(40 * z), min:26, w:W * .86, lines:2, up:true, tr:.1}, fill:p.gold1, gap:10, delay:1.9},
   {text:D.venue, o:{fam:F.corm, wt:600, size:Math.round(42 * z), min:26, w:W * .84, lines:2}, fill:p.ink, gap:18, delay:2.1},
   {text:D.host, o:{fam:F.corm, wt:500, it:true, size:Math.round(34 * z), min:22, w:W * .8, lines:2}, fill:hexA(p.ink, .82), delay:2.3}
  ], {top:abot + 34 * z, bottom:H - 50, cx});
  grain(x, W, H, .06);
 },

 ticket(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, z = H > 1500 ? 1 : .82;
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, p.bg); bg.addColorStop(1, p.bg2); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 6; i++){ const ccx = ((i * 290 + t * 16 * (1 + i % 3)) % (W + 500)) - 250, ccy = H * (.05 + .17 * i), r = 46 + (i % 3) * 14; x.beginPath(); x.arc(ccx, ccy, r, 0, 7); x.arc(ccx + r, ccy - r * .45, r * 1.15, 0, 7); x.arc(ccx + r * 2.1, ccy, r * .9, 0, 7); x.fill(); }
  const tw = W * .84, tx = (W - tw) / 2, occ = (OCC[D.occ] || OCCASIONS[0]).label;
  const parts = String(D.title || '').split(/\s*(?:&|\+| and | weds )\s*/i).filter(Boolean), city = (String(D.venue || '').split(',').pop() || '').trim();
  const code = s => ([...String(s).replace(/[^\p{L}]/gu, '')].slice(0, 3).join('') || '—').toUpperCase();
  const A = parts.length > 1 ? code(parts[0]) : 'YOU', B = parts.length > 1 ? code(parts[1]) : code(city || 'JOY');
  const pr = D.photo ? 74 * z : 0, tw2 = tw - 120 - (pr ? pr * 2 + 24 : 0);
  /* content pass: returns the height used below the ticket top (ty) */
  const content = ty => {
   put(x, fit(x, 'Boarding pass', {fam:F.grot, wt:700, size:30, min:20, w:tw * .5, lines:1, up:true, tr:.28}), tx + 56, ty + 52 * z, {align:'left', fill:'#ffffff'});
   put(x, fit(x, occ + ' class', {fam:F.grot, wt:500, size:26, min:18, w:tw * .4, lines:1, up:true, tr:.16}), tx + tw - 56, ty + 56 * z, {align:'right', fill:'rgba(255,255,255,.82)'});
   const ry = ty + 196 * z;
   put(x, fit(x, A, {fam:F.grot, wt:700, size:Math.round(156 * z), min:70, w:tw * .34, lines:1}), tx + 60, ry, {align:'left', fill:p.ink});
   put(x, fit(x, B, {fam:F.grot, wt:700, size:Math.round(156 * z), min:70, w:tw * .34, lines:1}), tx + tw - 60, ry, {align:'right', fill:p.ink});
   const lab = (s, X, Y, al) => put(x, fit(x, s, {fam:F.grot, wt:600, size:24, min:16, w:tw * .3, lines:1, up:true, tr:.18}), X, Y, {align:al, fill:p.muted});
   lab(parts.length > 1 ? 'From' : 'Departing', tx + 62, ry + 166 * z, 'left'); lab(parts.length > 1 ? 'To' : 'Arriving', tx + tw - 62, ry + 166 * z, 'right');
   const a0 = tx + tw * .37, a1 = tx + tw * .63, ay = ry + 84 * z;
   x.save(); x.strokeStyle = p.muted; x.lineWidth = 3; x.setLineDash([2, 12]); x.lineCap = 'round'; x.beginPath(); x.moveTo(a0, ay); x.quadraticCurveTo(cx, ay - 90, a1, ay); x.stroke(); x.restore();
   const q = .5 * eo(P(t, .9, 2.2)) + .5 * eo(P(t, 3.1, 2)), bx = (1 - q) * (1 - q) * a0 + 2 * (1 - q) * q * cx + q * q * a1, byy = (1 - q) * (1 - q) * ay + 2 * (1 - q) * q * (ay - 90) + q * q * ay, ang = Math.atan2(2 * (1 - q) * (-90) + 2 * q * 90, 2 * (1 - q) * (cx - a0) + 2 * q * (a1 - cx));
   x.save(); x.translate(bx, byy); x.rotate(ang); x.fillStyle = p.accent2; x.beginPath(); x.ellipse(0, 0, 30, 7, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(4, 0); x.lineTo(-10, -26); x.lineTo(-2, -26); x.lineTo(14, 0); x.lineTo(-2, 26); x.lineTo(-10, 26); x.closePath(); x.fill(); x.beginPath(); x.moveTo(-22, 0); x.lineTo(-30, -11); x.lineTo(-25, 0); x.lineTo(-30, 11); x.closePath(); x.fill(); x.restore();
   let y = ry + 236 * z;
   x.strokeStyle = hexA(p.ink, .12); x.lineWidth = 2; x.beginPath(); x.moveTo(tx + 56, y); x.lineTo(tx + tw - 56, y); x.stroke(); y += 36 * z;
   const y0 = y;
   y += put(x, fit(x, D.eyebrow, {fam:F.grot, wt:600, size:24, min:16, w:tw2, lines:1, up:true, tr:.18}), tx + 60, y, {align:'left', fill:p.accent2}) + 10;
   y += put(x, fit(x, D.title, {fam:F.grot, wt:700, size:Math.round(84 * z), min:42, w:tw2, lines:2, tr:-.015}), tx + 60, y, {align:'left', lh:1.06, fill:p.ink}) + 12;
   if (pr){ circlePhoto(x, D.photo, tx + tw - 60 - pr, y0 + pr + 6, pr); x.strokeStyle = p.accent2; x.lineWidth = 4; x.beginPath(); x.arc(tx + tw - 60 - pr, y0 + pr + 6, pr + 8, 0, 7); x.stroke(); y = Math.max(y, y0 + pr * 2 + 26); }
   if (D.message) y += put(x, fit(x, D.message, {fam:F.corm, wt:500, it:true, size:Math.round(46 * z), min:28, w:tw - 120, lines:2}), tx + 60, y, {align:'left', fill:p.muted}) + 34 * z;
   const cell = (label, val, X, Y, w, lines = 1) => { put(x, fit(x, label, {fam:F.grot, wt:600, size:22, min:16, w, lines:1, up:true, tr:.18}), X, Y, {align:'left', fill:p.muted}); return 36 + put(x, fit(x, val || '—', {fam:F.grot, wt:700, size:Math.round(44 * z), min:24, w, lines}), X, Y + 36, {align:'left', fill:p.ink}); };
   const cw = (tw - 140) / 2;
   y += Math.max(cell('Date', di.ok ? `${di.day} ${di.mon} ${di.year}` : '', tx + 60, y, cw), cell('Boarding', di.time, tx + 80 + cw, y, cw)) + 30 * z;
   y += Math.max(cell('Gate', D.venue, tx + 60, y, cw, 2), cell('Passenger', D.guest || 'You & family', tx + 80 + cw, y, cw, 2));
   return y - ty;
  };
  x.save(); x.globalAlpha = 0; const used = content(0); x.restore();
  const stub = 280 * z, th = Math.min(H - 80, used + 60 * z + stub), ty = (H - th) / 2 + 90 * (1 - eo(P(t, .1, 1.1)));
  x.save(); x.globalAlpha = eo(P(t, .1, .8));
  x.save(); x.shadowColor = 'rgba(20,30,60,.25)'; x.shadowBlur = 50; x.shadowOffsetY = 20; rr(x, tx, ty, tw, th, 34); x.fillStyle = p.card; x.fill(); x.restore();
  x.save(); rr(x, tx, ty, tw, th, 34); x.clip(); x.fillStyle = p.accent; x.fillRect(tx, ty, tw, 150 * z); x.restore();
  content(ty);
  if (H > 1500 && ty > 300){ x.save(); x.globalAlpha *= eo(P(t, .6, .8));
   put(x, fit(x, D.lang === 'en' ? 'Pack your bags.' : D.eyebrow, {fam:F.grot, wt:700, size:76, min:40, w:tw, lines:1, tr:-.03}), cx, ty - 190, {fill:p.skyInk || p.ink});
   put(x, fit(x, [di.short, city].filter(Boolean).join('  ✈  '), {fam:F.grot, wt:600, size:30, min:20, w:tw, lines:1, up:true, tr:.24}), cx, ty - 92, {fill:hexA(p.skyInk || p.ink, .7)}); x.restore(); }
  const yp = ty + th - stub;
  x.save(); x.strokeStyle = hexA(p.ink, .3); x.lineWidth = 3; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(tx + 50, yp); x.lineTo(tx + tw - 50, yp); x.stroke(); x.restore();
  x.fillStyle = bg; x.beginPath(); x.arc(tx, yp, 34, 0, 7); x.arc(tx + tw, yp, 34, 0, 7); x.fill();
  barcode(x, tx + 60, yp + 50 * z, tw - 120, 120 * z, hash(D.title), p.ink);
  put(x, fit(x, D.host, {fam:F.grot, wt:500, size:26, min:18, w:tw - 120, lines:1}), cx, yp + 190 * z, {fill:p.muted});
  if (t > 2.5){ const k = eo(P(t, 2.5, .45)), sc = 1.7 - .7 * k; x.save(); x.globalAlpha = k * .94; x.translate(tx + tw * .7, yp + 110 * z); x.rotate(-.2); x.scale(sc, sc);
   const st = fit(x, D.lang === 'en' ? 'Confirmed' : '✓', {fam:F.grot, wt:700, size:48, min:30, w:400, lines:1, up:true, tr:.16}); setF(x, st.o, st.s, st.text); const sw = x.measureText(st.L[0]).width + 60;
   x.fillStyle = hexA(p.card, .85); rr(x, -sw / 2, -44, sw, 88, 14); x.fill(); x.strokeStyle = p.accent2; x.lineWidth = 6; x.stroke(); put(x, st, 0, -st.s * .62, {fill:p.accent2}); x.restore(); }
  x.restore();
  grain(x, W, H, .04);
 },

 player(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, story = H > 1500;
  if (D.photo){ x.imageSmoothingEnabled = true; coverRect(x, blurred(D.photo), -40, -40, W + 80, H + 80, .4); x.fillStyle = 'rgba(10,8,20,.5)'; x.fillRect(0, 0, W, H); }
  else { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, p.bg1); g.addColorStop(1, p.bg2); x.fillStyle = g; x.fillRect(0, 0, W, H);
   const b = x.createRadialGradient(W * .8, H * (.2 + .03 * Math.sin(t * .6)), 0, W * .8, H * .2, W * .8); b.addColorStop(0, hexA(p.art[0], .35)); b.addColorStop(1, hexA(p.art[0], 0)); x.fillStyle = b; x.fillRect(0, 0, W, H); }
  const A = Math.min(W * .78, H * (story ? .42 : .4)), ax = (W - A) / 2, ay = H * (story ? .12 : .1);
  const occ = (OCC[D.occ] || OCCASIONS[0]).label;
  put(x, fit(x, 'Now playing', {fam:F.grot, wt:600, size:24, min:18, w:W, lines:1, up:true, tr:.3}), cx, ay - 120 * (story ? 1 : .75), {fill:p.muted});
  put(x, fit(x, `${occ} playlist`, {fam:F.grot, wt:700, size:32, min:22, w:W * .8, lines:1}), cx, ay - 82 * (story ? 1 : .75), {fill:p.ink});
  for (let i = 0; i < 4; i++){ const h = 10 + 26 * Math.abs(Math.sin(t * (3 + i) + i)); x.fillStyle = p.ink; x.fillRect(ax + i * 12, ay - 70 - h, 7, h); }
  const beat = 1 + .01 * Math.max(0, Math.sin(t * 7.6)), ea = eo(P(t, .1, 1));
  x.save(); x.globalAlpha = ea; x.translate(cx, ay + A / 2); x.scale(beat * (.9 + .1 * ea), beat * (.9 + .1 * ea)); x.translate(-cx, -(ay + A / 2));
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 60; x.shadowOffsetY = 26; rr(x, ax, ay, A, A, 28); x.fillStyle = p.art[0]; x.fill(); x.restore();
  x.save(); rr(x, ax, ay, A, A, 28); x.clip();
  if (D.photo) coverRect(x, D.photo, ax, ay, A, A, .35);
  else { const g = x.createLinearGradient(ax, ay, ax + A, ay + A); g.addColorStop(0, p.art[0]); g.addColorStop(.55, p.art[1]); g.addColorStop(1, p.art[2]); x.fillStyle = g; x.fillRect(ax, ay, A, A);
   x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; for (let r = A * .12; r < A * .75; r += A * .055){ x.beginPath(); x.arc(cx, ay + A / 2, r, 0, 7); x.stroke(); }
   put(x, fit(x, initials(D.title), {fam:F.bodoni, wt:700, it:true, size:Math.round(A * .3), min:60, w:A * .8, lines:1}), cx, ay + A * .32, {fill:'#ffffff'}); }
  x.restore(); x.restore();
  let y = ay + A + (story ? 64 : 40);
  x.save(); x.globalAlpha = eo(P(t, .7, .9));
  const tf = fit(x, D.title, {fam:F.grot, wt:700, size:story ? 64 : 54, min:34, w:A - 90, lines:1});
  put(x, tf, ax, y, {align:'left', fill:p.ink});
  const hk = eback(P(t, 1.6, .5)); x.save(); x.translate(ax + A - 30, y + 34); x.scale(hk, hk); x.fillStyle = p.ui[2]; x.beginPath(); x.moveTo(0, 14); x.bezierCurveTo(-34, -8, -18, -34, 0, -16); x.bezierCurveTo(18, -34, 34, -8, 0, 14); x.fill(); x.restore();
  y += hOf(tf) + 4;
  y += put(x, fit(x, D.host ? `feat. ${D.host}` : D.eyebrow, {fam:F.grot, wt:500, size:34, min:22, w:A, lines:1}), ax, y, {align:'left', fill:p.muted}) + (story ? 40 : 26);
  const frac = .12 + .62 * eo(P(t, .9, 3.2));
  x.lineCap = 'round'; x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(ax, y); x.lineTo(ax + A, y); x.stroke();
  x.strokeStyle = p.ink; x.beginPath(); x.moveTo(ax, y); x.lineTo(ax + A * frac, y); x.stroke(); x.fillStyle = p.ink; x.beginPath(); x.arc(ax + A * frac, y, 14, 0, 7); x.fill();
  y += 22;
  put(x, fit(x, D.lang === 'en' ? 'Today' : '•', {fam:F.grot, wt:500, size:26, min:18, w:300, lines:1}), ax, y, {align:'left', fill:p.muted});
  put(x, fit(x, di.ok ? di.short : '', {fam:F.grot, wt:500, size:26, min:18, w:300, lines:1}), ax + A, y, {align:'right', fill:p.muted});
  y += story ? 90 : 72;
  const cy = y + 10;
  x.fillStyle = p.ink; x.strokeStyle = p.ink; x.lineWidth = 5;
  const tri = (X, dir) => { x.beginPath(); x.moveTo(X, cy - 18); x.lineTo(X + 24 * dir, cy); x.lineTo(X, cy + 18); x.closePath(); x.fill(); };
  tri(cx - 150, -1); tri(cx - 176, -1); x.fillRect(cx - 186, cy - 18, 5, 36);
  tri(cx + 150, 1); tri(cx + 176, 1); x.fillRect(cx + 181, cy - 18, 5, 36);
  x.beginPath(); x.arc(cx, cy, 54, 0, 7); x.fill(); x.fillStyle = p.bg1 || '#000'; x.fillRect(cx - 16, cy - 20, 10, 40); x.fillRect(cx + 6, cy - 20, 10, 40);
  x.beginPath(); x.moveTo(ax + 10, cy - 14); x.lineTo(ax + 50, cy + 14); x.moveTo(ax + 10, cy + 14); x.lineTo(ax + 50, cy - 14); x.stroke();
  rr(x, ax + A - 52, cy - 14, 42, 28, 10); x.stroke();
  x.restore();
  y = cy + (story ? 110 : 84);
  const lh = H - y - (story ? 90 : 50);
  if (lh > 150){
   x.save(); x.globalAlpha = eo(P(t, 1.3, 1)); rr(x, ax, y, A, lh, 26); x.fillStyle = 'rgba(255,255,255,.13)'; x.fill();
   stack(x, t, [
    {text:D.lang === 'en' ? 'Lyrics' : '♪', o:{fam:F.grot, wt:700, size:22, min:16, w:A - 80, lines:1, up:true, tr:.24}, fill:p.muted, gap:14},
    {text:D.message, o:{fam:F.corm, wt:500, it:true, size:story ? 46 : 38, min:26, w:A - 80, lines:3}, lh:1.16, fill:p.ink, gap:20},
    {text:when(di), o:{fam:F.grot, wt:700, size:story ? 32 : 28, min:20, w:A - 80, lines:2}, fill:p.ink, gap:8},
    {text:D.venue, o:{fam:F.grot, wt:500, size:story ? 30 : 26, min:18, w:A - 80, lines:2}, fill:p.muted}
   ], {top:y + 30, bottom:y + lh - 30, cx:ax + 40, align:'left'});
   x.restore();
  }
 },

 chrome(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, z = H > 1500 ? 1 : .82, ang = t * .18;
  const g = x.createLinearGradient(cx + Math.cos(ang) * W, H / 2 + Math.sin(ang) * H, cx - Math.cos(ang) * W, H / 2 - Math.sin(ang) * H);
  p.stops.forEach((c, i) => g.addColorStop(i / (p.stops.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++){ const bx = W * (.2 + .6 * ((i * .37 + t * .03) % 1)), by = H * (.2 + .3 * i), b = x.createRadialGradient(bx, by, 0, bx, by, W * .5); b.addColorStop(0, 'rgba(255,255,255,.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(0, 0, W, H); }
  x.strokeStyle = hexA('#ffffff', .18); x.lineWidth = 2; for (let i = 0; i < 9; i++){ const yy = H * .78 + i * i * 9; x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); }
  const r = rng(11); for (let i = 0; i < 24; i++){ const sx = r() * W, sy = r() * H, s = 8 + r() * 24, ph = r() * 6; star4(x, sx, sy, s * (.35 + .65 * Math.abs(Math.sin(t * 1.8 + ph))), p.spark); }
  // pill
  x.save(); x.globalAlpha = eo(P(t, .1, .6)); const pf = fit(x, D.eyebrow, {fam:F.unb, wt:600, size:28, min:18, w:W * .7, lines:1, up:true, tr:.08}); setF(x, pf.o, pf.s, pf.text);
  const pw = x.measureText(pf.L[0]).width + 70, py = H * .06; rr(x, cx - pw / 2, py, pw, pf.s + 40, 40); x.fillStyle = p.outline; x.fill(); put(x, pf, cx, py + 20, {fill:p.stops[1] === '#5affc8' ? '#d7ff5a' : '#ffffff'}); x.restore();
  let y = H * (D.photo ? .15 : .2);
  if (D.photo){ const k = eback(P(t, .3, .7)), pr = 150 * z; x.save(); x.translate(cx, y + pr); x.rotate(-.06 + .02 * Math.sin(t * 1.5)); x.scale(k, k); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, pr + 14, 0, 7); x.fill(); circlePhoto(x, D.photo, 0, 0, pr); x.restore(); y += pr * 2 + 50; }
  const tf = fit(x, D.title, {fam:F.unb, wt:800, size:Math.round(156 * z), min:60, w:W * .84, lines:3, tr:-.02}), th = hOf(tf, 1.04);
  const k = eback(P(t, .5, .8));
  x.save(); x.translate(cx, y + th / 2); x.scale(k, k); x.translate(-cx, -(y + th / 2));
  const cg = x.createLinearGradient(0, y, 0, y + tf.s * 1.04); cg.addColorStop(0, '#ffffff'); cg.addColorStop(.38, '#dfe6ff'); cg.addColorStop(.52, '#7d89b0'); cg.addColorStop(.64, '#f5f7ff'); cg.addColorStop(1, '#aeb9db');
  put(x, tf, cx, y, {lh:1.04, stroke:p.outline, lw:16, shadow:{c:p.outline, dx:8, dy:12}});
  setF(x, tf.o, tf.s, tf.text); x.textAlign = 'center';
  tf.L.forEach((l, i) => { const yy = y + i * tf.s * 1.04; const lg = x.createLinearGradient(0, yy, 0, yy + tf.s * 1.04); [[0, '#ffffff'], [.38, '#dfe6ff'], [.55, '#6f7ba4'], [.66, '#f5f7ff'], [1, '#aeb9db']].forEach(([o, c]) => lg.addColorStop(o, c)); x.fillStyle = lg; x.fillText(l, cx + (tf.o.tr && isLatin(tf.text) ? tf.s * tf.o.tr / 2 : 0), yy + tf.s * .86 + tf.s * .02); });
  x.restore();
  y += th + 50 * z;
  if (di.ok){ const sk = eback(P(t, 1.2, .6)); x.save(); x.translate(cx, y + 80 * z); x.rotate(-.07 + .03 * Math.sin(t * 2.2)); x.scale(sk, sk);
   const l1 = fit(x, `${di.wkS} ${di.day} ${di.mon}`, {fam:F.unb, wt:800, size:Math.round(56 * z), min:32, w:W * .7, lines:1}), l2 = fit(x, [di.time, di.year].filter(Boolean).join(' · '), {fam:F.grot, wt:700, size:34, min:22, w:W * .7, lines:1, up:true});
   setF(x, l1.o, l1.s, l1.text); const sw = Math.max(x.measureText(l1.L[0]).width, 260) + 90, sh = l1.s + l2.s + 76;
   x.fillStyle = p.outline; rr(x, -sw / 2 + 8, -sh / 2 + 10, sw, sh, 30); x.fill(); x.fillStyle = p.sticker; rr(x, -sw / 2, -sh / 2, sw, sh, 30); x.fill(); x.strokeStyle = p.outline; x.lineWidth = 5; x.stroke();
   put(x, l1, 0, -sh / 2 + 28, {fill:p.outline}); put(x, l2, 0, -sh / 2 + 34 + l1.s, {fill:p.outline}); x.restore(); y += 200 * z; }
  const cardTop = Math.max(y + 20, H * .66), cardH = H - cardTop - 70 * z;
  if (cardH > 120){ x.save(); x.globalAlpha = eo(P(t, 1.6, .8)); rr(x, W * .08, cardTop, W * .84, cardH, 34); x.fillStyle = p.card; x.fill(); x.strokeStyle = p.outline; x.lineWidth = 4; x.stroke();
   stack(x, t, [
    {text:D.message, o:{fam:F.grot, wt:500, size:Math.round(38 * z), min:24, w:W * .72, lines:2}, fill:p.ink, gap:16},
    {text:D.venue, o:{fam:F.grot, wt:700, size:Math.round(40 * z), min:24, w:W * .72, lines:2}, fill:p.ink, gap:12},
    {text:D.host, o:{fam:F.grot, wt:500, size:Math.round(30 * z), min:20, w:W * .72, lines:1}, fill:p.ink}
   ], {top:cardTop + 26, bottom:cardTop + cardH - 26, cx}); x.restore(); }
 },

 kolam(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, z = H > 1500 ? 1 : .8;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.bg); g.addColorStop(1, p.bg2); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = hexA(p.accent, .55); x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72); x.lineWidth = 1.2; x.strokeRect(50, 50, W - 100, H - 100);
  // toran
  x.save(); x.strokeStyle = hexA(p.ink, .6); x.lineWidth = 3; x.beginPath(); x.moveTo(0, 28); x.quadraticCurveTo(cx, 96, W, 28); x.stroke();
  for (let i = 0; i < 13; i++){ const u = (i + .5) / 13, lx = u * W, ly = (1 - u) * (1 - u) * 28 + 2 * (1 - u) * u * 96 + u * u * 28;
   x.save(); x.translate(lx, ly); x.rotate(Math.sin(t * 1.4 + i) * .07);
   if (i % 2){ x.fillStyle = '#f39c12'; x.beginPath(); x.arc(0, 26, 17, 0, 7); x.fill(); x.fillStyle = '#e67e22'; x.beginPath(); x.arc(0, 26, 8, 0, 7); x.fill(); }
   else { x.fillStyle = i % 4 ? p.leaf : p.leaf2; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(26, 50, 0, 118); x.quadraticCurveTo(-26, 50, 0, 0); x.fill(); x.strokeStyle = hexA('#ffffff', .35); x.lineWidth = 2; x.beginPath(); x.moveTo(0, 6); x.lineTo(0, 108); x.stroke(); }
   x.restore(); }
  x.restore();
  const kol = (kx, ky, R, pr, ring) => {
   x.save(); x.translate(kx, ky); x.strokeStyle = p.accent; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath();
   const N = 360, end = Math.floor(N * pr);
   for (let i = 0; i <= end; i++){ const th = i / N * Math.PI * 2, r = ring ? R * (1 + .16 * Math.cos(8 * th)) : R * (.55 + .45 * Math.cos(4 * th)) ; const px = Math.cos(th) * r, py = Math.sin(th) * r; i ? x.lineTo(px, py) : x.moveTo(px, py); }
   x.stroke();
   if (!ring){ x.lineWidth = 3.5; x.beginPath(); for (let i = 0; i <= end; i++){ const th = i / N * Math.PI * 2 + Math.PI / 8, r = R * .5 * (.5 + .5 * Math.cos(4 * th)); const px = Math.cos(th) * r, py = Math.sin(th) * r; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
   x.fillStyle = p.dot; x.globalAlpha = pr;
   for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4; x.beginPath(); x.arc(Math.cos(a) * R * (ring ? 1.3 : 1.12), Math.sin(a) * R * (ring ? 1.3 : 1.12), 7, 0, 7); x.fill(); }
   if (!ring){ x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill(); for (let i = 0; i < 4; i++){ const a = i * Math.PI / 2 + Math.PI / 4; x.beginPath(); x.arc(Math.cos(a) * R * .55, Math.sin(a) * R * .55, 6, 0, 7); x.fill(); } }
   x.restore();
  };
  const pr = eo(P(t, .2, 2.6)), ky = H * (H > 1500 ? .19 : .18);
  if (D.photo){ const r2 = 150 * z; circlePhoto(x, D.photo, cx, ky, r2); x.strokeStyle = p.accent; x.lineWidth = 4; x.beginPath(); x.arc(cx, ky, r2 + 8, 0, 7); x.stroke(); kol(cx, ky, r2 + 38, pr, true); }
  else kol(cx, ky, 205 * z, pr, false);
  kol(110, H - 110, 46, pr, false); kol(W - 110, H - 110, 46, pr, false);
  stack(x, t, [
   {text:D.eyebrow, o:{fam:F.corm, wt:700, size:Math.round(32 * z), min:20, w:W * .8, lines:2, up:true, tr:.24}, fill:p.accent, gap:14, delay:.6},
   {text:D.title, o:{fam:F.corm, wt:700, size:Math.round(150 * z), min:58, w:W * .86, lines:3}, lh:1.0, fill:p.ink, gap:24, delay:.9},
   {h:20, draw:(y) => { x.fillStyle = p.accent; for (let i = -3; i <= 3; i++){ x.beginPath(); x.arc(cx + i * 30, y + 10, i ? 5 : 8, 0, 7); x.fill(); } }, gap:24, delay:1.1},
   {text:D.message, o:{fam:F.corm, wt:500, it:true, size:Math.round(54 * z), min:28, w:W * .8, lines:3}, fill:p.ink, gap:36, delay:1.3},
   {text:when(di), o:{fam:F.corm, wt:700, size:Math.round(48 * z), min:26, w:W * .84, lines:2, up:true, tr:.08}, fill:p.accent, gap:12, delay:1.6},
   {text:D.venue, o:{fam:F.corm, wt:600, size:Math.round(48 * z), min:26, w:W * .82, lines:2}, fill:p.ink, gap:24, delay:1.8},
   {text:D.host, o:{fam:F.grot, wt:500, size:Math.round(32 * z), min:20, w:W * .78, lines:2}, fill:hexA(p.ink, .75), delay:2}
  ], {top:ky + (D.photo ? 250 : 270) * z, bottom:H - 170, cx});
  grain(x, W, H, .05);
 },

 cover(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), z = H > 1500 ? 1 : .84;
  if (D.photo){ x.fillStyle = '#000'; x.fillRect(0, 0, W, H); coverRect(x, D.photo, 0, 0, W, H, .3, 1.14 - .12 * eo(P(t, 0, 8))); }
  else { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, p.f1); g.addColorStop(1, p.f2); x.fillStyle = g; x.fillRect(0, 0, W, H);
   x.save(); x.globalAlpha = .2 * eo(P(t, 0, 1.6)); put(x, fit(x, initials(D.title), {fam:F.bodoni, wt:900, it:true, size:Math.round(H * .4), min:200, w:W * 1.2, lines:1}), W * .56, H * .22, {fill:p.mono}); x.restore(); }
  const tg = x.createLinearGradient(0, 0, 0, H * .28); tg.addColorStop(0, 'rgba(0,0,0,.45)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = tg; x.fillRect(0, 0, W, H * .28);
  const bg = x.createLinearGradient(0, H * .42, 0, H); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,.78)'); x.fillStyle = bg; x.fillRect(0, H * .42, W, H * .58);
  const mf = fit(x, MAST[D.occ] || 'Celebrate', {fam:F.bodoni, wt:900, size:Math.round(340 * z), min:140, w:W * .92, lines:1, up:true, tr:-.02});
  x.save(); x.globalAlpha = eo(P(t, .2, .9)); const my = 40 * z - 50 * (1 - eo(P(t, .2, 1))); put(x, mf, W / 2, my, {lh:.95, fill:p.mast}); x.restore();
  x.save(); x.globalAlpha = eo(P(t, .6, .8)); put(x, fit(x, di.ok ? `${di.mon} ${di.year} · Special edition` : 'Special edition', {fam:F.grot, wt:600, size:24, min:16, w:W * .8, lines:1, up:true, tr:.3}), W / 2, my + mf.s * .98, {fill:'#ffffff'}); x.restore();
  const lx = 70, w = W * .8;
  stack(x, t, [
   {text:D.eyebrow, o:{fam:F.grot, wt:700, size:28, min:18, w, lines:1, up:true, tr:.3}, fill:p.accent, gap:16, delay:.9},
   {text:D.title, o:{fam:F.bodoni, wt:600, it:true, size:Math.round(128 * z), min:58, w, lines:3}, lh:1.02, fill:p.ink, gap:18, delay:1.1},
   {text:D.message, o:{fam:F.grot, wt:500, size:Math.round(36 * z), min:24, w, lines:2}, fill:'rgba(255,255,255,.88)', gap:34, delay:1.4},
   ...[['When', when(di)], ['Where', D.venue], ['Hosted by', D.host]].filter(r => r[1]).map(([lab, val], i) => ({h:Math.round(98 * z), gap:10, delay:1.7 + i * .2, draw:(y) => {
    x.fillStyle = p.accent; x.fillRect(lx, y + 6, 6, 74 * z);
    put(x, fit(x, lab, {fam:F.grot, wt:700, size:22, min:16, w, lines:1, up:true, tr:.24}), lx + 26, y, {align:'left', fill:p.accent});
    put(x, fit(x, val, {fam:F.grot, wt:600, size:Math.round(34 * z), min:20, w:w - 30, lines:1}), lx + 26, y + 32, {align:'left', fill:'#ffffff'}); }}))
  ], {top:H * (H > 1500 ? .5 : .42), bottom:H - 60, cx:lx, align:'left'});
  x.save(); x.globalAlpha = eo(P(t, 2.4, .6)); x.fillStyle = '#ffffff'; x.fillRect(W - 210, 60 + mf.s * 1.15, 150, 110); barcode(x, W - 200, 70 + mf.s * 1.15, 130, 66, hash(D.title), '#111'); put(x, fit(x, 'Priceless', {fam:F.grot, wt:700, size:18, min:14, w:130, lines:1, up:true, tr:.2}), W - 135, 140 + mf.s * 1.15, {fill:'#111'}); x.restore();
  grain(x, W, H, .05);
 },

 bloom(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), cx = W / 2, z = H > 1500 ? 1 : .82;
  x.fillStyle = p.bg; x.fillRect(0, 0, W, H);
  const gr = .25 + .75 * eo(P(t, 0, 2.6)), br = 1 + .02 * Math.sin(t * .9);
  const wc = (bx, by, r, col, seed) => { const q = rng(seed); for (let i = 0; i < 11; i++){ const ox = (q() - .5) * r * .9, oy = (q() - .5) * r * .9, rad = r * (.45 + q() * .5) * gr * br; const gg = x.createRadialGradient(bx + ox, by + oy, 0, bx + ox, by + oy, rad); gg.addColorStop(0, hexA(col, .5)); gg.addColorStop(.65, hexA(col, .24)); gg.addColorStop(1, hexA(col, 0)); x.fillStyle = gg; x.fillRect(bx + ox - rad, by + oy - rad, rad * 2, rad * 2); } };
  wc(130, 150, 360, p.c[0], 1); wc(340, 40, 240, p.c[1], 2); wc(40, 420, 220, p.c[2], 3);
  wc(W - 130, H - 150, 360, p.c[0], 4); wc(W - 340, H - 40, 240, p.c[2], 5); wc(W - 40, H - 420, 220, p.c[1], 6);
  const sprig = (sx, sy, a, len, flip, pr) => { x.save(); x.translate(sx, sy); x.rotate(a); x.strokeStyle = p.leaf; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * .25 * flip, -len * .5, 0, -len * pr); x.stroke();
   for (let i = 1; i <= 7; i++){ const u = i / 8; if (u > pr) break; const px = len * .25 * flip * 2 * u * (1 - u), py = -len * u, sd = i % 2 ? 1 : -1, s = 1 - u * .5; x.save(); x.translate(px, py); x.rotate(sd * .9); x.strokeStyle = p.leaf; x.lineWidth = 2.5; x.beginPath(); x.ellipse(sd * 22 * s, 0, 26 * s, 10 * s, 0, 0, 7); x.stroke(); x.restore(); }
   x.restore(); };
  const sp = eo(P(t, .4, 2.2)); sprig(120, 520, .5, 300, 1, sp); sprig(W - 120, H - 520, .5 + Math.PI, 300, 1, sp); sprig(W - 160, 260, -.7, 200, -1, sp);
  const items = [{text:D.eyebrow, o:{fam:F.grot, wt:600, size:Math.round(26 * z), min:18, w:W * .78, lines:2, up:true, tr:.32}, fill:p.accent, gap:22, delay:.6}];
  if (D.photo){ const ph = 300 * z; items.push({h:ph, gap:30, delay:.8, draw:(y) => { x.save(); x.beginPath(); x.ellipse(cx, y + ph / 2, ph * .4, ph / 2, 0, 0, 7); x.clip(); coverRect(x, D.photo, cx - ph * .4, y, ph * .8, ph, .35); x.restore(); x.strokeStyle = p.accent; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, y + ph / 2, ph * .4 + 14, ph / 2 + 14, 0, 0, 7); x.stroke(); }}); }
  items.push(
   {text:D.title, o:{fam:F.vibes, size:Math.round(158 * z), min:66, w:W * .86, lines:2}, lh:1.1, fill:p.ink, gap:16, delay:1},
   {text:D.message, o:{fam:F.corm, wt:500, it:true, size:Math.round(48 * z), min:28, w:W * .76, lines:3}, fill:p.ink, gap:36, delay:1.3},
   {text:[di.wk, di.ok ? `${di.day} ${di.mon} ${di.year}` : '', di.time].filter(Boolean).join('  ·  '), o:{fam:F.grot, wt:500, size:Math.round(32 * z), min:20, w:W * .82, lines:2, up:true, tr:.16}, fill:p.ink, gap:14, delay:1.6},
   {text:D.venue, o:{fam:F.corm, wt:600, size:Math.round(46 * z), min:28, w:W * .8, lines:2}, fill:p.accent, gap:22, delay:1.8},
   {text:D.host, o:{fam:F.corm, wt:500, it:true, size:Math.round(36 * z), min:22, w:W * .76, lines:2}, fill:hexA(p.ink, .8), delay:2});
  stack(x, t, items, {top:H * .1, bottom:H * .9, cx});
  grain(x, W, H, .04);
 },

 swiss(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), z = H > 1500 ? 1 : .8, m = 70;
  x.fillStyle = p.bg; x.fillRect(0, 0, W, H);
  x.strokeStyle = p.line; x.lineWidth = 1.5; for (let i = 1; i < 6; i++){ x.beginPath(); x.moveTo(W * i / 6, 0); x.lineTo(W * i / 6, H); x.stroke(); }
  const big = fit(x, di.ok ? di.day : '★', {fam:F.grot, wt:700, size:Math.round(640 * z), min:300, w:W * .7, lines:1, tr:-.06});
  x.save(); x.globalAlpha = eo(P(t, 0, .8)); put(x, big, -24 - 220 * (1 - eo(P(t, 0, 1.2))), H * .005, {align:'left', lh:.9, fill:p.accent}); x.restore();
  x.save(); x.globalAlpha = eo(P(t, .4, .8)); let ry = H * .045;
  for (const s of [di.mon, di.year, di.wkS].filter(Boolean)){ ry += put(x, fit(x, s, {fam:F.grot, wt:700, size:Math.round(64 * z), min:30, w:W * .3, lines:1}), W - m, ry, {align:'right', lh:1, fill:p.ink}); }
  if (di.time) put(x, fit(x, di.time, {fam:F.grot, wt:500, size:Math.round(40 * z), min:24, w:W * .3, lines:1}), W - m, ry + 10, {align:'right', fill:p.muted});
  x.restore();
  if (D.photo){ const s = 230 * z; x.save(); x.globalAlpha = eo(P(t, .8, .8)); circlePhoto(x, D.photo, W - m - s / 2, H * .37, s / 2); x.restore(); }
  const ruleY = H * .46; x.fillStyle = p.ink; x.fillRect(m, ruleY, (W - 2 * m) * eo(P(t, .6, 1)), 4);
  const pulse = 1 + .18 * Math.sin(t * 3); x.fillStyle = p.accent; x.beginPath(); x.arc(W - m - 10, ruleY - 40, 12 * pulse, 0, 7); x.fill();
  let y = ruleY + 40 * z;
  x.save(); x.globalAlpha = eo(P(t, .9, .8));
  y += put(x, fit(x, D.eyebrow, {fam:F.grot, wt:600, size:28, min:18, w:W - 2 * m, lines:1, up:true, tr:.2}), m, y, {align:'left', fill:p.muted}) + 14;
  y += put(x, fit(x, D.title, {fam:F.grot, wt:700, size:Math.round(116 * z), min:52, w:W - 2 * m, lines:3, tr:-.035}), m, y, {align:'left', lh:1.0, fill:p.ink}) + 22 * z;
  if (D.message) y += put(x, fit(x, D.message, {fam:F.grot, wt:400, size:Math.round(40 * z), min:24, w:W - 2 * m - 60, lines:3}), m, y, {align:'left', lh:1.25, fill:p.muted}) + 34 * z;
  x.restore();
  const rows = [['When', when(di)], ['Where', D.venue], ['Host', D.host]].filter(r => r[1]);
  let iy = Math.max(y, H - rows.length * 128 * z - 70);
  rows.forEach(([lab, val], i) => { x.save(); x.globalAlpha = eo(P(t, 1.3 + i * .2, .7)); x.fillStyle = p.line; x.fillRect(m, iy, W - 2 * m, 2);
   put(x, fit(x, lab, {fam:F.grot, wt:500, size:26, min:18, w:200, lines:1, up:true, tr:.14}), m, iy + 22, {align:'left', fill:p.muted});
   put(x, fit(x, val, {fam:F.grot, wt:600, size:Math.round(36 * z), min:22, w:W - 2 * m - 260, lines:2}), m + 260, iy + 18, {align:'left', fill:p.ink, lh:1.2});
   x.restore(); iy += 128 * z; });
 },

 daily(x, W, H, T, D, t){
  const p = T.p, di = dinfo(D), z = H > 1500 ? 1 : .8, cx = W / 2;
  x.fillStyle = p.bg; x.fillRect(0, 0, W, H);
  const sp = eo(P(t, 0, 1.4)); x.save(); x.translate(cx, H / 2); x.rotate((1 - sp) * -Math.PI * 4); x.scale(.1 + .9 * sp, .1 + .9 * sp); x.translate(-cx, -H / 2);
  const m = 46; x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = p.paper; x.fillRect(m, m, W - 2 * m, H - 2 * m); x.restore();
  const x0 = m + 46, w = W - 2 * m - 92; let y = m + 44 * z;
  y += put(x, fit(x, PAPER[D.occ] || 'The Good News', {fam:F.frak, size:Math.round(118 * z), min:60, w, lines:1}), cx, y, {lh:1.1, fill:p.ink}) + 6;
  const rule = (h = 2) => { x.fillStyle = p.ink; x.fillRect(x0, y, w, h); y += h; };
  rule(5); y += 6; rule(2); y += 12;
  y += put(x, fit(x, `Vol. I  ·  ${di.long || 'Special edition'}  ·  Price: your presence`, {fam:F.mono, wt:500, size:22, min:14, w, lines:1, up:true, tr:.04}), cx, y, {fill:p.ink}) + 10;
  rule(2); y += 26 * z;
  y += put(x, fit(x, D.lang === 'en' ? 'Extra! Extra!' : D.eyebrow, {fam:F.play, wt:700, it:true, size:Math.round(40 * z), min:24, w, lines:1}), cx, y, {fill:p.accent}) + 8;
  y += put(x, fit(x, D.title, {fam:F.play, wt:900, size:Math.round(140 * z), min:56, w, lines:3, up:true, tr:-.01}), cx, y, {lh:1.0, fill:p.ink}) + 14 * z;
  if (D.message) y += put(x, fit(x, D.message, {fam:F.play, wt:700, it:true, size:Math.round(42 * z), min:26, w:w * .92, lines:2}), cx, y, {lh:1.2, fill:p.ink}) + 22 * z;
  const colTop = () => { rule(2); y += 22; };
  if (D.photo){ const ph = Math.round(H * (H > 1500 ? .25 : .2)); x.drawImage(halftone(D.photo, Math.round(w), ph, p.ink), x0, y, w, ph); x.strokeStyle = p.ink; x.lineWidth = 2; x.strokeRect(x0, y, w, ph); y += ph + 10;
   put(x, fit(x, D.eyebrow, {fam:F.play, wt:700, it:true, size:22, min:16, w, lines:1}), x0, y, {align:'left', fill:p.ink}); y += 38; }
  colTop();
  const half = (w - 50) / 2;
  const col = (X, label, val) => { put(x, fit(x, label, {fam:F.mono, wt:500, size:22, min:16, w:half, lines:1, up:true, tr:.16}), X, y, {align:'left', fill:p.accent}); return 36 + put(x, fit(x, val || '—', {fam:F.play, wt:700, size:Math.round(38 * z), min:24, w:half, lines:4}), X, y + 36, {align:'left', lh:1.2, fill:p.ink}); };
  const hh = Math.max(col(x0, 'When', when(di)), col(x0 + half + 50, 'Where', D.venue));
  x.fillStyle = p.ink; x.fillRect(x0 + half + 24, y, 2, hh); y += hh + 24;
  rule(2); y += 18;
  put(x, fit(x, D.host ? `Hosted by ${D.host}` : '', {fam:F.mono, wt:500, size:24, min:16, w, lines:2, up:true, tr:.06}), cx, y, {fill:p.ink});
  grain(x, W, H, .07); x.restore();
 }
};

/* ---------- Plate: image assets + depth-parallax camera (WebGL, with a 2D zoom fallback) ---------- */
const Plate = (() => {
 const imgs = {}; let fire = 0, gl = null, glc = null, prog = null, buf = null, ok;
 const L = {}, texs = new WeakMap();
 function img(src){
  let im = imgs[src];
  if (!im){ im = imgs[src] = new Image(); im.decoding = 'async';
   im.onload = () => { clearTimeout(fire); fire = setTimeout(() => window.dispatchEvent(new Event('vk-asset')), 80); };
   im.src = src; }
  return im.complete && im.naturalWidth ? im : null;
 }
 function initGL(){
  ok = false;
  try {
   glc = document.createElement('canvas'); gl = glc.getContext('webgl', {preserveDrawingBuffer:true, premultipliedAlpha:false, antialias:false});
   if (!gl) return;
   const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
   prog = gl.createProgram();
   gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
   gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D I,Dp;uniform vec2 off,cs,co;uniform float z,zd,dc;varying vec2 v;'+
    'void main(){vec2 u0=(v-.5)/z+.5;float d=texture2D(Dp,clamp(u0,0.,1.)*cs+co).r;vec2 u=(v-.5)/(z*(1.+zd*d))+.5+off*(d-dc);'+
    'gl_FragColor=vec4(texture2D(I,clamp(u,0.,1.)*cs+co).rgb,1.);}'));
   gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
   ['I','Dp','off','cs','co','z','zd','dc'].forEach(n => L[n] = gl.getUniformLocation(prog, n)); L.p = gl.getAttribLocation(prog, 'p');
   buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
   ok = true;
  } catch(e){ console.warn('Parallax disabled:', e.message); ok = false; }
 }
 function tex(im){
  let t = texs.get(im); if (t) return t;
  t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
  texs.set(im, t); return t;
 }
 /* Draws a cover-fitted plate with camera c = {z, zd, ox, oy}; returns false while the image is still loading. */
 function draw(x, W, H, src, depthSrc, c){
  const im = img(src); if (!im) return false;
  const dm = depthSrc ? img(depthSrc) : null;
  const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), fx = W / (im.naturalWidth * k), fy = H / (im.naturalHeight * k);
  if (ok === undefined) initGL();
  if (ok && dm){
   const pw = x.canvas.width, ph = x.canvas.height;
   if (glc.width !== pw || glc.height !== ph){ glc.width = pw; glc.height = ph; }
   gl.viewport(0, 0, pw, ph); gl.useProgram(prog);
   gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex(im)); gl.uniform1i(L.I, 0);
   gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex(dm)); gl.uniform1i(L.Dp, 1);
   gl.uniform2f(L.off, c.ox, c.oy); gl.uniform1f(L.z, c.z); gl.uniform1f(L.zd, c.zd); gl.uniform1f(L.dc, .4);
   gl.uniform2f(L.cs, fx, fy); gl.uniform2f(L.co, (1 - fx) / 2, (1 - fy) / 2);
   gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(L.p); gl.vertexAttribPointer(L.p, 2, gl.FLOAT, false, 0, 0);
   gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
   x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(glc, 0, 0); x.restore();
   return true;
  }
  const w = im.naturalWidth * k * c.z, h = im.naturalHeight * k * c.z;     // fallback: slow zoom (Ken Burns)
  x.drawImage(im, (W - w) / 2 - c.ox * W, (H - h) / 2 - c.oy * H, w, h);
  return true;
 }
 /* Maps a point given as a fraction of the plate to output coordinates (zoom only), for text placed on scene objects. */
 function map(src, W, H, px, py, z){
  const im = img(src); const iw = im ? im.naturalWidth : 1080, ih = im ? im.naturalHeight : 1890;
  const k = Math.max(W / iw, H / ih), fx = W / (iw * k), fy = H / (ih * k);
  const u = (px - (1 - fx) / 2) / fx, v = (py - (1 - fy) / 2) / fy;
  return [((u - .5) * z + .5) * W, ((v - .5) * z + .5) * H];
 }
 return {img, draw, map};
})();

function goldFill(x, y0, y1){ const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff6d6'); g.addColorStop(.42, '#f2c96b'); g.addColorStop(.58, '#c38a2c'); g.addColorStop(1, '#f7dc8c'); return g; }
function putGold(x, f, X, Y, align = 'center', lh = 1.12){ const h = hOf(f, lh); return put(x, f, X, Y, {align, lh, fill:goldFill(x, Y, Y + h), shadow:{c:'rgba(25,12,0,.8)', dx:0, dy:Math.max(2, f.s * .05)}}); }
function embers(x, W, H, t, n, seed, a = 1){
 const r = rng(seed);
 for (let i = 0; i < n; i++){
  const x0 = r() * W, sp = 40 + r() * 90, sz = 2 + r() * 4.5, off = r() * H * 1.2, ph = r() * 6.28;
  const y = H - ((off + t * sp) % (H * 1.2)), xx = x0 + Math.sin(t * .7 + ph) * 30, fl = .5 + .5 * Math.sin(t * 6 + ph);
  const g = x.createRadialGradient(xx, y, 0, xx, y, sz * 4); g.addColorStop(0, `rgba(255,214,140,${.9 * a * fl})`); g.addColorStop(1, 'rgba(255,140,40,0)');
  x.fillStyle = g; x.fillRect(xx - sz * 4, y - sz * 4, sz * 8, sz * 8);
 }
}

R.gopuram = function(x, W, H, T, D, t){
 const c = T.c, p = T.p, di = dinfo(D), cx = W / 2, te = D.lang === 'te', story = H > 1500, z = story ? 1 : .86;
 const SC = c.scenes, dur = c.duration;
 x.fillStyle = '#0b0805'; x.fillRect(0, 0, W, H);
 const ease = v => v < .5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
 const cam = (s, tt) => { const q = ease(clamp((tt - s.a) / (s.b - s.a))), m = s.cam, l = (a, b) => a + (b - a) * q; return {z:l(m.z0, m.z1), zd:l(m.zd0, m.zd1), ox:l(m.ox0, m.ox1), oy:l(m.oy0, m.oy1)}; };
 const src = s => c.assets + s.k + '.jpg', dep = s => c.assets + s.k + '_depth.png';
 let i = SC.findIndex(s => t >= s.a && t < s.b); if (i < 0) i = SC.length - 1;
 const s = SC[i], nx = SC[i + 1], XF = 1.1;
 const drawn = Plate.draw(x, W, H, src(s), dep(s), cam(s, t));
 if (!drawn){ const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a0c'); g.addColorStop(1, '#0b0805'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
 if (nx && t > s.b - XF){ x.save(); x.globalAlpha = clamp((t - (s.b - XF)) / XF); Plate.draw(x, W, H, src(nx), dep(nx), cam(nx, t)); x.restore(); }
 // cinematic grade: vignette + bottom/top fades for legibility
 const v = x.createRadialGradient(cx, H * .45, W * .35, cx, H * .5, H * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
 // particles per scene
 if (s.k === 's1_courtyard' || s.k === 's5_arch') embers(x, W, H, t, 38, 11, 1);
 if (s.k === 's3_golden') petals(x, W, H, t, ['#f39c12', '#f6b93b', '#e67e22', '#ffd36b'], 30, 5);
 if (s.k === 's2_signboard' || s.k === 's4_mandap'){ const r = rng(8); for (let k = 0; k < 26; k++){ const sx = r() * W, sy = r() * H * .8, ph = r() * 6.28; star4(x, sx, sy, (4 + r() * 9) * Math.abs(Math.sin(t * 1.6 + ph)), 'rgba(255,236,190,.85)'); } }
 // overlay text for the current scene
 const oa = clamp((t - s.a - .35) / .9) * clamp((s.b - t - .15) / .6);
 x.save(); x.globalAlpha = oa; const rise = (1 - oa) * 22;
 if (s.k === 's1_courtyard'){
  let y = H * (story ? .065 : .05) + rise;
  y += putGold(x, fit(x, 'శ్రీరస్తు · శుభమస్తు · అవిఘ్నమస్తు', {fam:F.rama, size:Math.round(44 * z), min:26, w:W * .86, lines:1}), cx, y) + 14;
  put(x, fit(x, te ? 'పెద్దల ఆశీర్వాదంతో' : (D.eyebrow || 'With the blessings of our elders'), {fam:F.cinzel, wt:600, size:Math.round(28 * z), min:18, w:W * .8, lines:2, up:!te, tr:te ? 0 : .18}), cx, y, {fill:'#f6e7c4', shadow:{c:'rgba(0,0,0,.7)', dx:0, dy:2}});
 }
 if (s.k === 's2_signboard'){
  const cm = cam(s, t), [bx0, by0] = Plate.map(src(s), W, H, s.board[0], s.board[1], cm.z), [bx1, by1] = Plate.map(src(s), W, H, s.board[2], s.board[3], cm.z);
  const bw = bx1 - bx0, bh = by1 - by0, ink = p.board;
  const items = [
   {text:te ? 'శుభ వివాహ' : 'The', o:{fam:te ? F.rama : F.cinzel, wt:600, size:Math.round(bh * .12), min:16, w:bw * .8, lines:1, up:!te, tr:te ? 0 : .25}, fill:ink, gap:bh * .03},
   {text:te ? 'ఆహ్వానం' : 'Wedding', o:{fam:te ? F.rama : F.cinzel, wt:700, size:Math.round(bh * .26), min:24, w:bw * .86, lines:1, up:!te, tr:te ? 0 : .06}, fill:ink, gap:bh * .02},
   {text:te ? '' : 'Invitation', o:{fam:F.cinzel, wt:700, size:Math.round(bh * .2), min:20, w:bw * .86, lines:1, up:true, tr:.12}, fill:ink, gap:bh * .05},
   {h:Math.max(10, bh * .05), gap:bh * .04, draw:(y0, hh) => { const yy = y0 + hh / 2, mx = (bx0 + bx1) / 2; x.strokeStyle = ink; x.lineWidth = 2; x.beginPath(); x.moveTo(mx - bw * .22, yy); x.lineTo(mx + bw * .22, yy); x.stroke(); x.fillStyle = ink; x.beginPath(); x.moveTo(mx, yy - 7); x.lineTo(mx + 7, yy); x.lineTo(mx, yy + 7); x.lineTo(mx - 7, yy); x.fill(); }},
   {text:D.title, o:{fam:te ? F.vibesTe : F.vibes, size:Math.round(bh * .18), min:20, w:bw * .84, lines:1}, fill:ink}];
  x.save(); x.shadowColor = 'rgba(255,248,230,.55)'; x.shadowOffsetY = 1.5; stack(x, 99, items, {top:by0 + bh * .06, bottom:by1 - bh * .06, cx:(bx0 + bx1) / 2}); x.restore();
 }
 if (s.k === 's3_golden'){
  let y = H * (story ? .14 : .1) + rise;
  const nf = fit(x, D.title, {fam:te ? F.vibesTe : F.vibes, size:Math.round(150 * z), min:64, w:W * .88, lines:2});
  y += putGold(x, nf, cx, y, 'center', 1.08) + 18;
  if (D.message) put(x, fit(x, D.message, {fam:te ? F.rama : F.cinzel, wt:600, size:Math.round(36 * z), min:22, w:W * .82, lines:3, up:false}), cx, y, {lh:1.3, fill:'#fff1d0', shadow:{c:'rgba(40,20,0,.75)', dx:0, dy:2}});
 }
 if (s.k === 's4_mandap'){
  const evs = (D.events && D.events.length ? D.events : [{name:te ? 'ముహూర్తం' : 'Muhurtham', date:D.date, time:D.time, venue:D.venue}]).slice(0, 4);
  const top = H * (story ? .52 : .46), pw = W * .86, px = cx - pw / 2;
  const rows = evs.length, ph = (story ? 150 : 120) + rows * (story ? 92 : 78);
  x.save(); x.globalAlpha *= .82; rr(x, px, top, pw, ph, 28); const bgp = x.createLinearGradient(0, top, 0, top + ph); bgp.addColorStop(0, 'rgba(20,10,4,.82)'); bgp.addColorStop(1, 'rgba(10,5,2,.9)'); x.fillStyle = bgp; x.fill(); x.restore();
  x.save(); x.globalAlpha = oa; x.strokeStyle = 'rgba(233,194,122,.7)'; x.lineWidth = 2; rr(x, px + 10, top + 10, pw - 20, ph - 20, 22); x.stroke();
  let y = top + 34;
  y += putGold(x, fit(x, te ? 'శుభ ముహూర్తం' : 'Muhurtham', {fam:te ? F.rama : F.cinzel, wt:700, size:Math.round(48 * z), min:28, w:pw * .8, lines:1, up:!te, tr:te ? 0 : .12}), cx, y) + 18;
  for (const e of evs){
   const ed = dinfo({date:e.date, time:e.time, lang:D.lang});
   put(x, fit(x, e.name, {fam:te ? F.rama : F.cinzel, wt:700, size:Math.round(32 * z), min:20, w:pw * .8, lines:1, up:!te, tr:te ? 0 : .08}), cx, y, {fill:'#f2c96b'}); y += 40 * z;
   put(x, fit(x, [ed.long, ed.time].filter(Boolean).join('  ·  ') + (e.venue ? '  ·  ' + e.venue : ''), {fam:F.corm, wt:600, size:Math.round(28 * z), min:18, w:pw * .86, lines:1}), cx, y, {fill:'#fff1d0'}); y += (story ? 52 : 40);
  }
  x.restore();
 }
 if (s.k === 's5_arch'){
  let y = H * (story ? .24 : .2) + rise;
  y += putGold(x, fit(x, 'Save the Date', {fam:F.vibes, size:Math.round(128 * z), min:60, w:W * .66, lines:2}), cx, y, 'center', 1.0) + 16;
  if (di.ok) y += putGold(x, fit(x, di.dots, {fam:F.cinzel, wt:700, size:Math.round(64 * z), min:34, w:W * .62, lines:1, tr:.04}), cx, y) + 18;
  y += put(x, fit(x, te ? 'మీ రాకకై ఎదురుచూస్తూ' : 'We look forward to celebrating with you', {fam:te ? F.rama : F.corm, wt:600, it:!te, size:Math.round(34 * z), min:20, w:W * .6, lines:2}), cx, y, {lh:1.25, fill:'#fff1d0', shadow:{c:'rgba(0,0,0,.7)', dx:0, dy:2}}) + 26;
  if (D.host){
   y += put(x, fit(x, te ? 'ఆహ్వానించువారు' : 'With love', {fam:te ? F.rama : F.cinzel, wt:600, size:Math.round(26 * z), min:16, w:W * .6, lines:1, up:!te, tr:te ? 0 : .22}), cx, y, {fill:'#e9c27a'}) + 8;
   const hs = String(D.host).replace(/^\s*with love,?\s*/i, ''), hn = hs.charAt(0).toUpperCase() + hs.slice(1);
  put(x, fit(x, hn, {fam:te ? F.rama : F.corm, wt:600, size:Math.round(32 * z), min:18, w:W * .62, lines:2}), cx, y, {lh:1.2, fill:'#fff1d0', shadow:{c:'rgba(0,0,0,.7)', dx:0, dy:2}});
  }
 }
 x.restore();
 grain(x, W, H, .05);
 if (t < .8){ x.fillStyle = `rgba(0,0,0,${1 - t / .8})`; x.fillRect(0, 0, W, H); }      // fade in from black
 if (t > dur - .8){ x.fillStyle = `rgba(0,0,0,${(t - (dur - .8)) / .8})`; x.fillRect(0, 0, W, H); } // fade out before the loop
};

function renderInvite(cv, T, D, t, fmt){
 const f = FMT[fmt] || FMT.story, x = cv.getContext('2d'), s = cv.width / f.w; if (!(t >= 0)) t = 0;
 if (T.c.duration) t = t % T.c.duration;      // story templates loop
 x.save(); x.setTransform(s, 0, 0, s, 0, 0); x.globalAlpha = 1; x.imageSmoothingQuality = 'high';
 try { R[T.col](x, f.w, f.h, T, D, t); }
 catch(e){ x.setTransform(s, 0, 0, s, 0, 0); x.fillStyle = '#222'; x.fillRect(0, 0, f.w, f.h); x.fillStyle = '#fff'; x.font = '40px sans-serif'; x.fillText('Render error', 60, 120); console.error(e); }
 x.restore();
 if ('letterSpacing' in x) x.letterSpacing = '0px';
}
