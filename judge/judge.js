// فاحص الحروف: نموذج «المعلّم القرآني» (Quran Muaalem، obadx، رخصة QML 1.1: بلا إعلانات، مع تنبيه أنه ذكاء اصطناعي قد يخطئ). يعمل على الجهاز ولا يُرسَل الصوت إلى أي مكان.
// يسمع الصوت نفسه مع النموذج الأساسي، ويعيد ما نُطق من حروف كل نصف ثانية تقريباً
const base = new URL('./', self.location.href).href, PC = 8560, PS = 8320, PF = 55, MF = 57;
let core, proc, model, caps, voc, ready;
const get = async f => { try { const m = await (await caches.open('judge-1')).match(base + f); if (m) return m; } catch { } return fetch(base + f); };
const bin = async f => {
  // على الرابط الملف الكبير قطعتان
  if (f.startsWith('muaalem') && self.location.hostname !== 'appassets.androidplatform.net') { const a = await get(f + '.a'); if (a.ok) { const x = new Uint8Array(await a.arrayBuffer()), y = new Uint8Array(await (await get(f + '.b')).arrayBuffer()), o = new Uint8Array(x.length + y.length); o.set(x); o.set(y, x.length); return o; } }
  return new Uint8Array(await (await get(f)).arrayBuffer());
};
const load = () => ready ||= (async () => {
  core = await import(base + 'core.mjs'); await core.loadLiteRt(base, { threads: false });
  const o = { accelerator: 'wasm', cpuOptions: { numThreads: 1 } };
  proc = await core.loadAndCompile(await bin('mel.tflite'), o); model = await core.loadAndCompile(await bin('muaalem-int8.tflite'), o);
  caps = model.getInputDetails().slice(1); voc = []; for (const [c, i] of Object.entries((await (await get('vocab.json')).json()).phonemes)) voc[i] = c;
})();
// تحويل معدّل الصوت إلى ١٦ ألفاً على دفعات متصلة
function resampler(rate) {
  if (rate === 16000) return x => x;
  const q = rate / 16000, H = Math.ceil(16 * q); let buf = new Float32Array(H), pos = H;
  const tab = new Map(), taps = f => { const k = Math.round(f * 480); if (!tab.has(k)) { const c = k / 480, a = new Float32Array(2 * H + 1); let s = 0; for (let i = -H; i <= H; i++) { const t = (i - c) / q * .94, w = .5 + .5 * Math.cos(Math.PI * (i - c) / (H + 1)); s += a[i + H] = (t ? Math.sin(Math.PI * t) / (Math.PI * t) : 1) * w; } for (let i = 0; i < a.length; i++) a[i] /= s; tab.set(k, a); } return tab.get(k); };
  return x => { const b = new Float32Array(buf.length + x.length); b.set(buf); b.set(x, buf.length); const o = [];
    for (; pos + H + 1 < b.length; pos += q) { const c = Math.floor(pos), a = taps(pos - c); let v = 0; for (let i = -H; i <= H; i++) v += b[c + i] * a[i + H]; o.push(v); }
    const cut = Math.max(0, Math.floor(pos) - H); buf = b.slice(cut); pos -= cut; return Float32Array.from(o); };
}
let pcm, mel, mem, last, first, rs, sid = -1;
function reset() { mem?.forEach(t => t.delete()); mem = null; pcm = new Float32Array(0); mel = Array.from({ length: 8 }, () => new Float32Array(80)); last = -1; first = true; hist = []; ra = null; seen = 0; }
// الزاي صفيرها قوي والذال لا صفير لها، والنموذج يكتب الذال لمن قال «اعوز». فيُقاس الصفير من الصوت نفسه حول الحرف
const BUZZ = 2.6; // وبينه وبين ١٫٧ شك فقط
 let hist = [];
const part = (f, a, b) => { let v = 0; for (let i = a; i < b; i++) v += f[i]; return v / (b - a); };
const buzz = w => w.map(f => part(f, 70, 80) - part(f, 20, 60)).sort((a, b) => b - a)[4] ?? -9; // قيس على ثمانية عشر قارئاً
// الراء المشددة يجري فيها الصوت، والدال المشددة ينحبس معها الصوت نحو ربع ثانية. والنموذج يكتب «شرّ» لمن قال «شدّ»، فيُقاس الانحباس من الصوت نفسه
const HUSH = 1.8; let ra = null, seen = 0;
const hush = w => { const lo = w.map(f => part(f, 0, 15)), n = w.length; let best = -9; for (let s = 10; s + 16 <= Math.min(n - 3, 40); s++) best = Math.max(best, Math.min(Math.max(...lo.slice(s - 10, s)), Math.max(...lo.slice(s + 16, s + 26))) - Math.max(...lo.slice(s, s + 16))); return best; };
let alt = []; // بدائل ما في out بترتيبه
async function run(out) {
  alt = [];
  let at = 0;
  for (; at + PC < pcm.length; at += PS) {
    const x = new Float32Array(PC + 120); x.set(pcm.subarray(at, at + PC), 120);
    const a = new core.Tensor(x, [1, PC + 120]), n = new core.Tensor(new Int32Array([PC + 120]), [1]), r = await proc.run([a, n]); a.delete(); n.delete();
    const d = await r[0].data(); for (let t = first ? 0 : 2; t < PF - 1; t++) mel.push(Float32Array.from({ length: 80 }, (_, b) => d[b * PF + t])); first = false; r.forEach(t => t.delete());
  }
  if (at) pcm = pcm.slice(at);
  while (mel.length >= MF) {
    const x = new Float32Array(80 * MF); for (let t = 0; t < MF; t++) for (let b = 0; b < 80; b++) x[b * MF + t] = mel[t][b];
    mem ||= caps.map(c => { const n = c.shape.reduce((p, q) => p * q, 1); return new core.Tensor(c.dtype === 'int32' ? new Int32Array(n) : new Float32Array(n), Array.from(c.shape)); });
    const m = new core.Tensor(x, [1, 80, MF]), r = await model.run([m, ...mem]); m.delete(); mem.forEach(t => t.delete()); mem = r.slice(12, 15);
    hist.push(...(hist.length ? mel.slice(5, MF) : mel.slice(0, MF))); if (hist.length > 160) hist = hist.slice(-120); const n0 = hist.length - 52; seen += 52;
    const V = r[4].shape[2], d = await r[4].data();
    for (let i = 0; i < 13; i++) { let k = 0; for (let v = 1; v < V; v++) if (d[i * V + v] > d[i * V + k]) k = v; if (k > 1 && k !== last) out.push(voc[k]);
      // ثاني أقرب حرف لكل صوت ودرجته من واحد
      if (k > 1) { let z = 0, a = 0, m = -1e9; for (let v = 0; v < V; v++) z += Math.exp(d[i * V + v] - d[i * V + k]); for (let v = 2; v < V; v++) if (v !== k && d[i * V + v] > m) { m = d[i * V + v]; a = v; } const q = Math.exp(m - d[i * V + k]) / z; if (k !== last) alt.push([voc[a], q, 1 / z]); else { const l = alt[alt.length - 1]; if (l && q > l[1]) { l[0] = voc[a]; l[1] = q; } } }
      if (k !== last && voc[k] === 'ذ') { const b = buzz(hist.slice(Math.max(0, n0 + i * 4 - 28), Math.max(0, n0 + i * 4 - 16))); if (b > 1.7) alt[alt.length - 1] = b > BUZZ ? ['ز', 1, 0] : ['ز', .12, .88]; alt[alt.length - 1][3] = b; }
      // عند الراء الثانية من المشددة يُنظر في الصوت حول الأولى
      if (k > 1 && k !== last) { const at = seen - 52 + i * 4; if (voc[k] === 'ر' && ra != null && at - ra < 40) { const e = hist.length - (seen - ra), w = hist.slice(Math.max(0, e - 48), e + 12); const h = w.length === 60 ? hush(w) : -9; if (h > 1.1) alt[alt.length - 1] = h > HUSH ? ['د', 1, 0] : ['د', .12, .88]; alt[alt.length - 1][3] = h; ra = null; } else { if (ra != null && at - ra < 40) { const e = hist.length - (seen - ra), w = hist.slice(Math.max(0, e - 48), e + 12); if (w.length === 60) alt[alt.length - 1][3] ??= hush(w); } /* راء واحدة: للسجل فقط، بلا حكم */ ra = voc[k] === 'ر' ? at : null; } }
      last = k; }
    for (let i = 0; i < 12; i++) r[i].delete(); mel = mel.slice(MF - 5);
  }
}
// آخر الصوت يُسمع مرة ثانية بتقطيع مختلف: مع الضجيج قد يتغير حكم النموذج على آخر حرف بحسب موضع القطع
let tail = new Float32Array(0);
async function again() {
  const k = [pcm, mel, mem, last, first, hist, alt, ra, seen], p = []; mem = null; reset();
  try { pcm = new Float32Array(tail.length + 3700 + 17600); pcm.set(tail, 3700); await run(p); return [p, alt]; }
  finally { mem?.forEach(t => t.delete()); [pcm, mel, mem, last, first, hist, alt, ra, seen] = k; }
}
let q = Promise.resolve();
self.onmessage = ({ data: d }) => q = q.then(async () => {
  try {
    await load(); const t0 = performance.now(), p = [];
    if (d.warm) { reset(); pcm = new Float32Array(16000); await run(p); reset(); sid = -1; return postMessage({ id: d.id, p: [], ms: performance.now() - t0 }); }
    if (d.again) { const [p2, a2] = await again(); return postMessage({ id: d.id, p: p2, alt: a2, ms: performance.now() - t0 }); }
    if (d.audio) {
      if (d.sid !== sid) { sid = d.sid; rs = resampler(d.rate); reset(); tail = new Float32Array(0); }
      const x = rs(d.audio), b = new Float32Array(tail.length + x.length); b.set(tail); b.set(x, tail.length); tail = b.slice(-48000);
      const a = new Float32Array(pcm.length + x.length + (d.flush ? 17600 : 0)); a.set(pcm); a.set(x, pcm.length); pcm = a; await run(p); if (d.flush) { reset(); sid = -1; }
    }
    postMessage({ id: d.id, p, alt, ms: performance.now() - t0 });
  } catch (e) { ready = null; postMessage({ id: d.id, error: String(e && e.message || e) }); }
});
