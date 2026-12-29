// التسميع الذكي على الجهاز: تنزيل النموذج مرة، ثم سماع متصل بلا تقطيع
(function () {
  const CACHE = 'asr-offline-2', DIR = 'asr/';
  const FILES = { 'ort.wasm.min.mjs': 48218, 'ort-wasm-simd-threaded.mjs': 20856, 'ort-wasm-simd-threaded.wasm': 11210254, 'tokens.txt': 2597, 'quran-phonemes.onnx': 72705392 };
  // فاحص الحروف: ملفه الكبير قطعتان، لأن الاستضافة لا تقبل ملفاً فوق ١٠٠ ميغابايت
  const JC = 'judge-1', JF = { 'core.mjs': 49522, 'utils.mjs': 1032, 'vocab.json': 1709, 'mel.tflite': 1187284, 'litert_wasm_internal.js': 278825, 'litert_wasm_internal.wasm': 11131135, 'litert_wasm_compat_internal.js': 279036, 'litert_wasm_compat_internal.wasm': 10948854, 'muaalem-int8.tflite.a': 60096192, 'muaalem-int8.tflite.b': 60096192 };
  // تطبيق أندرويد: الملفات داخل التطبيق نفسه، فلا تنزيل
  const INAPP = location.hostname === 'appassets.androidplatform.net';
  const url = f => new URL(DIR + f, location.href).href, jurl = f => new URL('judge/' + f, location.href).href, WEB = !INAPP && window.JUDGE !== true;
  const ALL = [...Object.entries(FILES).map(([f, n]) => [CACHE, url(f), n]), ...(WEB ? Object.entries(JF).map(([f, n]) => [JC, jurl(f), n]) : [])], total = ALL.reduce((a, b) => a + b[2], 0);
  const can = () => isSecureContext && 'caches' in window && !!window.Worker && !!navigator.mediaDevices;
  async function has() { if (!can()) return false; if (INAPP) return true; for (const [n, u] of ALL) if (!await (await caches.open(n)).match(u)) return false; return true; }
  async function download(tick) {
    await caches.delete('asr-offline-1'); // النموذج السابق
    let done = 0;
    try { navigator.storage?.persist?.(); } catch { }
    for (const [name, f, size] of ALL) {
      const c = await caches.open(name);
      if (await c.match(f)) { done += size; tick(done / total); continue; } // يُكمل من حيث توقف
      // إن انقطع الاتصال تُعاد المحاولة وحدها
      for (let go = 1; ; go++) try {
        const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw Error('http ' + r.status);
        const rd = r.body.getReader(), parts = []; let n = 0;
        for (; ;) { const x = await rd.read(); if (x.done) break; parts.push(x.value); n += x.value.length; tick(Math.min(1, (done + n) / total)); }
        if (size && n !== size) throw Error('size ' + f);
        await c.put(f, new Response(new Blob(parts), { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } })); break;
      } catch (e) { if (go >= 5) throw e; await new Promise(r => setTimeout(r, 2000 * go)); }
      done += size;
    }
  }
  // فاحص الحروف (المعلّم القرآني): نموذج ثانٍ يسمع الصوت نفسه. إن تعذّر تشغيله بقي التسميع يعمل من دونه
  // إن أُغلقت الصفحة قسراً أثناء تجهيزه مرة فالجهاز لا يتحمّله، فيُترك
  const JG = 'tasmee-judge-loading', JX = 'tasmee-judge-off'; if (localStorage.getItem(JG)) { localStorage.removeItem(JG); localStorage.setItem(JX, '1'); }
  addEventListener('pagehide', () => localStorage.removeItem(JG));
  let jw = null, jid = 0, joff = !!localStorage.getItem(JX); const jwait = new Map();
  function jask(m) {
    if (joff) return Promise.reject(Error('off'));
    if (!jw) { jw = new Worker('judge/judge.js'); jw.onmessage = ({ data: d }) => { const p = jwait.get(d.id); jwait.delete(d.id); if (p) d.error ? p[1](Error(d.error)) : p[0](d); }; jw.onerror = () => jdrop(true); }
    if (m.warm) localStorage.setItem(JG, '1');
    const r = new Promise((ok, no) => { jwait.set(++jid, [ok, no]); jw.postMessage({ id: jid, ...m }, m.audio ? [m.audio.buffer] : []); });
    if (m.warm) { const e = () => localStorage.removeItem(JG); r.then(e, e); }
    if (JOK && jwait.size > 24) { jdrop(true); return Promise.reject(Error('slow')); } // جهاز أبطأ من القراءة: نحو ست ثوانٍ تأخير
    if (!JOK) r.then(() => { JOK = true; }, () => { });
    return r;
  }
  let JOK = false; // جهز وردّ مرة
  function jdrop(bad) { if (bad) joff = true; if (jw) jw.terminate(); jw = null; for (const p of jwait.values()) p[1](Error('stopped')); jwait.clear(); }
  let w = null, id = 0; const wait = new Map();
  function ask(m) {
    if (!w) {
      w = new Worker(DIR + 'worker.js', { type: 'module' });
      w.onmessage = ({ data: d }) => { const p = wait.get(d.id); wait.delete(d.id); if (p) d.error ? p[1](Error(d.error)) : p[0](d); };
      w.onerror = () => { drop(); };
    }
    return new Promise((ok, no) => { wait.set(++id, [ok, no]); w.postMessage({ id, ...m }, m?.audio ? [m.audio.buffer] : []); });
  }
  function drop() { jdrop(); if (w) w.terminate(); w = null; for (const p of wait.values()) p[1](Error('stopped')); wait.clear(); }
  async function remove() { drop(); await caches.delete(CACHE); await caches.delete(JC); }
  // يُستدعى من ضغطة الزر مباشرة، لأن الآيفون لا يفتح الصوت إلا بها
  // cb.heard(أصوات، وقفة): كل نصف ثانية تقريباً، والوقفة سكوت القارئ
  let SID = 0;
  // cb.judged(أصوات، سكوت، رقم الدفعة): من فاحص الحروف، وقد يتأخر قليلاً عن الأول
  function listen(cb) {
    const X = new (window.AudioContext || window.webkitAudioContext)(), sid = ++SID; X.resume?.();
    const rate = X.sampleRate, PACK = Math.round(rate * .24), PAUSE = 3, IDLE = 12; // عدد الدفعات الساكنة
    let st, node, dead = false, buf = [], n = 0, still = 0, hist = [], idle = false, tail = null, wait_ = 0, fresh = false, no = 0;
    const join = a => { const o = new Float32Array(a.reduce((k, x) => k + x.length, 0)); let k = 0; for (const x of a) { o.set(x, k); k += x.length; } return o; };
    const send = (audio, m) => { const t = ++no, quiet = still >= PAUSE || !!m.flush; if (!joff && cb.judged) jask({ audio: audio.slice(), sid, rate, flush: m.flush }).then(r => cb.judged(r.p, quiet, t, r.alt), () => { if (jw) jdrop(true); }); wait_++; ask({ audio, sid, rate, ...m }).then(r => { wait_--; cb.heard(r.p, !!m.pause, t); }, e => { wait_--; if (!dead) cb.error('model', e); }); };
    function take(x) {
      buf.push(x); n += x.length; if (n < PACK) return;
      const a = join(buf); buf = []; n = 0;
      // أعلى جزء في الدفعة مقابل ضجيج المكان: أهدأ ما سُمع مؤخراً
      let e = 0; const Q = a.length >> 3; for (let k = 0; k < 8; k++) { let v = 0; for (let i = k * Q; i < (k + 1) * Q; i++) v += a[i] * a[i]; v = Math.sqrt(v / Q); hist.push(v); e = Math.max(e, v); }
      if (hist.length > 240) hist = hist.slice(-240); const floor = hist.slice().sort((p, q) => p - q)[hist.length * .08 | 0];
      if (e > Math.max(.0035, Math.min(.02, floor * 2.5))) still = 0; else still++;
      if (still > IDLE) { idle = true; tail = [...(tail || []), a].slice(-4); return; } // سكوت طويل: لا حاجة لتشغيل النموذج، وآخر ثانية تُحفظ لبداية الكلمة القادمة
      if (idle) { idle = false; fresh = true; const t = tail; tail = null; if (t) { send(join(t), { fresh: true }); fresh = false; } }
      send(a, { pause: still === PAUSE, fresh }); fresh = false;
    }
    const stop = flush => { if (dead) return; if (flush && !idle) send(buf.length ? join(buf) : new Float32Array(256), { flush: true, pause: true }); dead = true; X.onstatechange = null; if (node) { node.disconnect(); if (node.port) node.port.onmessage = null; } st?.getTracks().forEach(t => t.stop()); setTimeout(() => X.close?.().catch?.(() => { }), 0); };
    (async () => {
      try { st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); }
      catch (e) { if (!dead) { cb.error(e.name === 'NotFoundError' ? 'nomic' : 'denied', e); } return; }
      if (dead) return st.getTracks().forEach(t => t.stop());
      // السماع يبدأ فوراً، وما يُقرأ أثناء تجهيز النموذج يُحفظ في طابوره
      const src = X.createMediaStreamSource(st), on = x => { if (!dead) take(x); };
      // السماع في خيط مستقل، فلا يضيع منه شيء مهما انشغلت الصفحة
      try {
        const u = URL.createObjectURL(new Blob(["registerProcessor('take',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const x=i[0][0];if(x){this.b.set(x,this.n);this.n+=x.length;if(this.n>=2048){this.port.postMessage(this.b.slice());this.n=0}}return true}})"], { type: 'text/javascript' }));
        await X.audioWorklet.addModule(u); URL.revokeObjectURL(u); node = new AudioWorkletNode(X, 'take'); node.port.onmessage = e => on(e.data);
      } catch { node = X.createScriptProcessor(2048, 1, 1); node.onaudioprocess = e => on(e.inputBuffer.getChannelData(0).slice()); }
      if (dead) return node.disconnect();
      src.connect(node); node.connect(X.destination); cb.ready();
      // إن أوقف الجوال الصوت (مكالمة أو تنبيه) يعود السماع وحده
      X.onstatechange = () => { if (!dead && X.state !== 'running' && X.state !== 'closed') X.resume?.().catch(() => { }); };
      st.getTracks()[0].onended = () => { if (!dead) { stop(true); cb.lost?.(); } };
    })();
    return { stop, lag: () => wait_ };
  }
  // نسخة التجربة فقط: آخر ما سمعه النموذجان، حروفاً بلا صوت، على الجهاز وحده لمعرفة سبب خطأ لم يُنبَّه عليه
  const trace = INAPP ? (() => { let s = localStorage.getItem('tasmee-trace') || '', t = 0; return x => { s = (s + x).slice(-6000); clearTimeout(t); t = setTimeout(() => localStorage.setItem('tasmee-trace', s), 1000); }; })() : null;
  window.Off = { trace, can, has, download, remove, listen, ask, drop, jask, again: () => jask({ again: true }), judge: () => !joff, mb: Math.round(total / 1e6) };
})();
