// التعرّف على التلاوة على الجهاز نفسه: نموذج أصوات القرآن من Quran-Lab (رخصة NPL-1.2: لا يُباع ولا يوضع خلف دفع أو إعلانات). لا يُرسَل الصوت إلى أي مكان.
// يعمل متصلاً: كل نصف ثانية من الصوت تُعطي أصواتها فوراً، ولا يعود النموذج عمّا سمعه
import * as ort from './ort.wasm.min.mjs';
const base = new URL('./', self.location.href).href, CACHE = 'asr-offline-2';
const hit = async p => { if (self.location.hostname === 'appassets.androidplatform.net') return fetch(base + p); const r = await (await caches.open(CACHE)).match(base + p); if (!r) throw Error('missing'); return r; };
const F = 512, WIN = 400, HOP = 160, B = 80, T = 61, STEP = 48;
const win = Float32Array.from({ length: WIN }, (_, i) => Math.pow(.5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1)), .85));
const bank = (() => { const mel = f => 1127 * Math.log(1 + f / 700), lo = mel(20), d = (mel(7600) - lo) / (B + 1), o = [];
  for (let b = 0; b < B; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; for (let i = 0; i < 256; i++) { const m = mel(i * 16000 / F); if (m > l && m < r) w.push([i, m <= c ? (m - l) / d : (r - m) / d]); } o.push(w); } return o; })();
const cs = Float64Array.from({ length: F / 2 }, (_, k) => Math.cos(2 * Math.PI * k / F)), sn = Float64Array.from({ length: F / 2 }, (_, k) => -Math.sin(2 * Math.PI * k / F));
const re = new Float64Array(F), im = new Float64Array(F);
function fft() {
  for (let i = 1, j = 0; i < F; i++) { let b = F >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (let l = 2; l <= F; l <<= 1) for (let i = 0; i < F; i += l) for (let k = 0, h = l / 2, s = F / l; k < h; k++) { const c = cs[k * s], z = sn[k * s], a = i + k, b = a + h, x = re[b] * c - im[b] * z, y = re[b] * z + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; }
}
function frame(x, at, out, o) {
  let m = 0; re.fill(0); im.fill(0); for (let i = 0; i < WIN; i++) m += re[i] = x[at + i]; m /= WIN;
  for (let i = 0; i < WIN; i++) re[i] -= m; for (let i = WIN - 1; i > 0; i--) re[i] -= .97 * re[i - 1]; re[0] *= .03;
  for (let i = 0; i < WIN; i++) re[i] *= win[i]; fft();
  for (let b = 0; b < B; b++) { let e = 0; for (const [i, w] of bank[b]) e += w * (re[i] * re[i] + im[i] * im[i]); out[o + b] = Math.log(Math.max(e, 1.1920929e-7)); }
}
// تحويل معدّل الصوت إلى ١٦ ألفاً على دفعات متصلة
function resampler(rate) {
  if (rate === 16000) return x => x;
  const q = rate / 16000, H = Math.ceil(16 * q); let buf = new Float32Array(H), pos = H;
  const tab = new Map(), taps = f => { const k = Math.round(f * 480); if (!tab.has(k)) { const c = k / 480, a = new Float32Array(2 * H + 1); let s = 0; for (let i = -H; i <= H; i++) { const t = (i - c) / q * .94, w = .5 + .5 * Math.cos(Math.PI * (i - c) / (H + 1)); s += a[i + H] = (t ? Math.sin(Math.PI * t) / (Math.PI * t) : 1) * w; } for (let i = 0; i < a.length; i++) a[i] /= s; tab.set(k, a); } return tab.get(k); };
  return x => { const b = new Float32Array(buf.length + x.length); b.set(buf); b.set(x, buf.length); const o = [];
    for (; pos + H + 1 < b.length; pos += q) { const c = Math.floor(pos), a = taps(pos - c); let v = 0; for (let i = -H; i <= H; i++) v += b[c + i] * a[i + H]; o.push(v); }
    const cut = Math.max(0, Math.floor(pos) - H); buf = b.slice(cut); pos -= cut; return Float32Array.from(o); };
}
let S, tok, meta, ready;
const load = () => ready ||= (async () => {
  Object.assign(ort.env.wasm, { numThreads: self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1, proxy: false, wasmPaths: { mjs: base + 'ort-wasm-simd-threaded.mjs', wasm: base + 'ort-wasm-simd-threaded.wasm' }, wasmBinary: await (await hit('ort-wasm-simd-threaded.wasm')).arrayBuffer() });
  tok = {}; for (const l of (await (await hit('tokens.txt')).text()).split('\n')) { const p = l.trim().split(/\s+/); if (p.length > 1) tok[+p[1]] = p[0]; }
  S = await ort.InferenceSession.create(new Uint8Array(await (await hit('quran-phonemes.onnx')).arrayBuffer()), { executionProviders: ['wasm'] }); meta = S.inputMetadata.filter(m => m.name !== 'x');
})();
const zero = () => Object.fromEntries(meta.map(m => { const d = m.shape.map(v => typeof v === 'number' && v > 0 ? v : 1), n = d.reduce((p, q) => p * q, 1); return [m.name, m.type === 'int64' ? new ort.Tensor('int64', new BigInt64Array(n), d) : new ort.Tensor('float32', new Float32Array(n), d)]; }));
let st, last, pcm, feat, nf, rs, sid = -1;
function reset() { st = null; last = -1; pcm = new Float32Array(4800); feat = new Float32Array(B * 4096); nf = 0; bands = []; b0 = 0; }
/* فحص صوت السين والشين نفسه: النموذج يحفظ القرآن فقد يكتب «الناس» لمن قال «الناش».
   يُقارن توزيع الصوت على ١٦ نطاقاً في أشد جزء صفيراً، بأوزان ضُبطت على تسجيلات ٧٦ قارئاً */
const SW = [-0.014,-0.222,-0.075,-0.105,0.168,-0.141,-0.051,0.059,0.215,0.322,0.493,-0.01,-0.203,-0.14,-0.029,-0.113,-0.183,0.037,0.003,-0.013,0.083,-0.171,0.122,-0.209,0.135,0.253,0.399,-0.093,-0.129,0.033,0.001,-0.121], SB = -1.896, SURE = .5;
let bands = [], b0 = 0; // نطاقات كل إطار، ورقم أولها
const band = o => Float32Array.from({ length: 16 }, (_, z) => { let v = 0; for (let q = 0; q < 5; q++) v += Math.exp(feat[o + z * 5 + q]); return Math.log(v + 1e-9); });
function hiss(t) {
  const lse = (f, a, b) => { let v = 0; for (let z = a; z <= b; z++) v += Math.exp(f[z]); return Math.log(v + 1e-9); }, avg = (m, z) => m.reduce((p, f) => p + f[z], 0) / m.length;
  const w = bands.slice(Math.max(0, t - 45 - b0), t + 16 - b0), at = Math.max(0, t - 45 - b0) + b0, hi = Math.min(w.length, t + 4 - at); let best = null, top = -1e9;
  for (let a = Math.max(0, t - 38 - at); a + 6 <= hi; a++) { let s = 0; for (const f of w.slice(a, a + 6)) s += lse(f, 9, 15) * 1.3 - lse(f, 1, 7); if (s > top) { top = s; best = a; } }
  if (best == null) return 0;
  const m = w.slice(best, best + 6), x = Array.from({ length: 16 }, (_, z) => avg(m, z)), y = Array.from({ length: 16 }, (_, z) => avg(w, z)), g = x.reduce((p, q) => p + q) / 16, h = y.reduce((p, q) => p + q) / 16;
  let r = SB; for (let z = 0; z < 16; z++) r += SW[z] * (x[z] - g) + SW[z + 16] * (x[z] - g - y[z] + h); return r;
}
const check = (c, t) => { if (!/^[سشص]/.test(c)) return c; const r = hiss(t); return c[0] !== 'ش' && r > SURE ? c.replace(/[سص]/g, 'ش') : c[0] === 'ش' && r < -2 ? c.replace(/ش/g, 'س') : c; };
async function run(out) {
  // إطارات جديدة ثم تشغيل النموذج على كل ٤٨ إطاراً
  let at = 0; for (; at + WIN <= pcm.length; at += HOP) { if ((nf + 1) * B > feat.length) { const f = new Float32Array(feat.length * 2); f.set(feat); feat = f; } frame(pcm, at, feat, nf * B); bands.push(band(nf++ * B)); } pcm = pcm.slice(at);
  let t = 0; const n0 = nf;
  for (; t + T <= nf; t += STEP) {
    st ||= zero(); const r = await S.run({ x: new ort.Tensor('float32', feat.slice(t * B, (t + T) * B), [1, T, B]), ...st }), L = r[S.outputNames[0]], n = L.dims[1], V = L.dims[2], d = L.data;
    for (let i = 0; i < n; i++) { let k = 0; for (let v = 1; v < V; v++) if (d[i * V + v] > d[i * V + k]) k = v; if (tok[k][0] !== '<' && k !== last) out.push(check(tok[k], b0 + bands.length - n0 + t + Math.round(i * STEP / n))); last = k; }
    st = Object.fromEntries(meta.map(m => [m.name, r['new_' + m.name]]));
  }
  if (bands.length > 400) { b0 += bands.length - 200; bands = bands.slice(-200); }
  if (t) { feat.copyWithin(0, t * B, nf * B); nf -= t; }
}
let q = Promise.resolve();
self.onmessage = ({ data: d }) => q = q.then(async () => {
  try {
    await load(); const t0 = performance.now(), p = [];
    if (d.warm) { reset(); pcm = new Float32Array(16000); await run(p); reset(); sid = -1; return postMessage({ id: d.id, p: [], ms: performance.now() - t0 }); }
    if (d.audio) {
      if (d.sid !== sid) { sid = d.sid; rs = resampler(d.rate); reset(); } else if (d.fresh) reset();
      const x = rs(d.audio), a = new Float32Array(pcm.length + x.length + (d.flush ? 11200 : 0)); a.set(pcm); a.set(x, pcm.length); pcm = a; await run(p); if (d.flush) reset();
    }
    postMessage({ id: d.id, p, ms: performance.now() - t0 });
  } catch (e) { ready = null; postMessage({ id: d.id, error: String(e && e.message || e) }); }
});
