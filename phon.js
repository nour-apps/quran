// مطابقة التلاوة بالأصوات: النموذج يعيد أصواتاً لا كلمات، فيُحسب نطق كل كلمة من رسم المصحف نفسه ويُقارن به
(function (root) {
  const HMZ = 'أإؤئءٔ', LET = /[\u0621-\u064A\u0671]/;
  const NAMES = { 'ا': 'ءلف', 'ل': 'لام', 'م': 'ميم', 'ص': 'صاد', 'ر': 'را', 'ك': 'كاف', 'ه': 'ها', 'ي': 'يا', 'ع': 'عين', 'ط': 'طا', 'س': 'سين', 'ح': 'حا', 'ق': 'قاف', 'ن': 'نون' };
  // صوت: c الحرف، a بديل صحيح عند الوقف، o قد لا يُنطق بحسب الوصل والإدغام، l مدّ
  const snd = (c, x) => ({ c, a: '', o: false, l: false, ...x });
  function word(x, muq) {
    x = x.replace(/<[^>]*>/g, '').split(' ').find(y => LET.test(y)) || ''; x = x.replace(/\u0640/g, '').replace(/((?:\u0671|\u0644\u0650\u0651?|\u0644\u0651\u0650)\u0644(?:\u064E\u0651|\u0651\u064E)|\u0671\u0644\u0644(?:\u064E\u0651|\u0651\u064E))\u0647(?!\u0652|\u064E\u0628)/, '$1\u0670\u0647'); // ألف لفظ الجلالة
    if (muq) return [...muq].flatMap(c => [...NAMES[c]]).map(c => snd(c, { l: 'اوي'.includes(c) }));
    const out = [], u = []; // حرف وما عليه من علامات
    for (const ch of x) { if (LET.test(ch)) u.push([ch, '']); else if (/[\u06E5\u06E6]/.test(ch)) u.push([ch, '']); else if (ch === '\u0654' && u.length) u.push(['ء', '']); else if (ch === '\u0670' && u.length && u[u.length - 1][0] !== 'ٰ') u.push(['ٰ', '']); else if (ch === '\u06E7' || ch === '\u06E8') u.push([ch === '\u06E7' ? 'ي' : 'ن', '\u0652']); else if (u.length) u[u.length - 1][1] += ch; }
    let v = ''; // الحركة السابقة
    u.forEach(([c, m], i) => {
      const nx = u[i + 1]?.[0], vow = /\u064E/.test(m) ? 'a' : /\u064F/.test(m) ? 'u' : /\u0650/.test(m) ? 'i' : '', tan = /[\u064B-\u064D\u08F0-\u08F2]/.test(m), sk = /[\u0652\u06E1]/.test(m), sh = /\u0651/.test(m), mute = /\u06DF/.test(m), last = u.slice(i + 1).every(z => /\u06DF/.test(z[1]) || z[0] === 'ا' && !z[1] && c === 'و' && !vow);
      if (mute) return;
      if (c === 'ٱ') { out.push(snd('ء', { o: true })); v = ''; return; }
      if (c === 'ٰ') { out.push(snd('ا', { l: true })); v = ''; return; }
      if (c === '\u06E5') { out.push(snd('و', { l: true, o: last })); v = ''; return; }
      if (c === '\u06E6') { out.push(snd('ي', { l: true, o: last })); v = ''; return; }
      if (nx === 'ٰ' && 'وىي'.includes(c) && !vow && !sh) return;                    // كرسي الألف الصغيرة
      if (c === 'آ') { out.push(snd('ء'), snd('ا', { l: true })); v = ''; return; }
      if (c === 'ا') { if (v === 'a' || v === '') { if (v === 'a') out.push(snd('ا', { l: true, o: last })); } v = ''; return; }
      if (c === 'ى' && !vow && !sh && !sk && !tan) { if (v === 'a') out.push(snd('ا', { l: true, o: last })); else if (v === 'i') out.push(snd('ي', { l: true, o: last })); v = ''; return; }
      if (!vow && !sh && !sk && !tan && (c === 'و' && v === 'u' || c === 'ي' && v === 'i')) { out.push(snd(c, { l: true, o: last })); v = ''; return; }
      const b = HMZ.includes(c) ? 'ء' : c === 'ى' ? 'ي' : c, bare = !vow && !sh && !sk && !tan;
      out.push(b === 'ة' ? snd('ت', { a: 'ه', o: false }) : snd(b, { o: bare, a: b === 'ن' && bare ? 'م' : '' }));
      if (tan) out.push(snd('ن', { a: /[\u064B\u08F0]/.test(m) ? 'ام' : 'م', o: true }));
      v = tan ? 't' : vow;
    });
    return out;
  }
  const FIX = { 'ۥ': 'و', 'ۦ': 'ي', '۾': 'م', 'ں': 'ن', 'ٲ': 'ا' };
  // رموز النموذج إلى حروف: بلا حركات ولا مقدار المد والغنة
  const heard = p => p.map(t => { const c = t[0]; return t[0] === '<' ? '' : FIX[c] || (/[\u0621-\u064A]/.test(c) && c !== 'ـ' ? c : ''); }).filter(Boolean);
  // حروف يقترب نطقها عند العامة وغير العرب: نصف خطأ
  const KIN = {}; for (const g of ['صسث', 'طت', 'ضظد', 'ذزظ', 'حهخ', 'قكغ', 'عءا', 'دت']) for (const a of g) for (const b of g) if (a !== b) KIN[a + b] = 1;
  const eq = (r, c) => r.c === c || r.a.includes(c) && r.a !== '';
  const soft = c => 'اويء'.includes(c);
  const flat = (W, a, b) => { const r = [], ix = [], end = []; for (let k = a; k < b; k++) { for (const x of W[k].p) { r.push(x); ix.push(k); } end[k] = r.length; } return { r, ix, end }; };
  /* محاذاة موضعية: h المسموع، وR مرجع يُسمح أن يبدأ عند أول أي كلمة. bias(k) ترجيح البداية عند الكلمة k */
  function fit(h, { r, ix }, bias) {
    const n = h.length, m = r.length, w = m + 1, sc = new Float32Array((n + 1) * w), mv = new Uint8Array((n + 1) * w); // 1 معاً، 2 نقص من المقروء، 3 زيادة
    const st = new Float32Array(w).fill(-99); for (let j = 0; j < m; j++) if (!j || ix[j] !== ix[j - 1]) st[j] = bias(ix[j]);
    let best = 0, bi = 0, bj = 0;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const q = i * w + j; let v = st[j], d = 0;
      if (j) { const x = r[j - 1]; let t;
        if (i) { t = sc[q - w - 1] + (eq(x, h[i - 1]) ? x.o ? 1 : x.l ? 1.5 : 2 : KIN[x.c + h[i - 1]] ? 0 : -2); if (t > v) { v = t; d = 1; } }
        t = sc[q - 1] - (x.o ? 0 : x.l ? .5 : 1.5); if (t > v) { v = t; d = 2; } }
      if (i) { const t = sc[q - w] - (soft(h[i - 1]) ? .5 : 1.5); if (t > v) { v = t; d = 3; } }
      sc[q] = v; mv[q] = d;
      if (d === 1) { const t = v - .3 * (n - i); if (t > best) { best = t; bi = i; bj = j; } }
    }
    const got = {}, need = {}, at = {}, fr = {}; let i = bi, j = bj, hits = 0; if (!best) return null;
    while (mv[i * w + j]) { const d = mv[i * w + j], k = j ? ix[j - 1] : -1;
      if (d === 1) { const x = r[j - 1], z = x.o ? 0 : x.l ? .5 : 1, e = eq(x, h[i - 1]); got[k] = (got[k] || 0) + (e ? z : KIN[x.c + h[i - 1]] ? z / 2 : 0); if (e && !x.o) hits++; at[k] = Math.max(at[k] || 0, i); fr[k] = i - 1; i--; j--; }
      else if (d === 2) { at[k] = Math.max(at[k] || 0, i); j--; }
      else { const y = j === m || !j || ix[j - 1] !== ix[j] ? 0 : soft(h[i - 1]) ? .25 : .5; got[k] = (got[k] || 0) - y; i--; } }
    return { score: best, i0: i, i1: bi, j1: bj, k0: ix[j], got, at, fr, hits };
  }
  const need = p => p.reduce((n, x) => n + (x.o ? 0 : x.l ? .5 : 1), 0) || .5;
  const pre = t => t.split(' ').map(x => ({ p: word(x) }));
  const ISTI = pre('أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيْطَـٰنِ ٱلرَّجِيمِ'), BASM = pre('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ'), SADQ = pre('صَدَقَ ٱللَّهُ ٱلْعَظِيمُ');
  /* أين وصل القارئ: h المسموع منذ آخر كلمة ثابتة، وW كلمات المقطع، وpos الكلمة المنتظرة
     ok كلمات ثبتت، soft قُبلت وفيها حرف مختلف، skip تُركت وما بعدها صحيح، live كلمة بدأ نطقها، used ما استُهلك من h */
  function track(h, W, pos, again) {
    const a = Math.max(0, pos - 25), b = Math.min(W.length, pos + 14), head = W[0].g === 0 && pos < 4 ? ISTI : [...SADQ, ...ISTI, ...BASM], V = [...head, ...W.slice(a, b)], P = head.length + pos - a, F = flat(V, 0, V.length);
    const f = fit(h, F, k => k === P ? 1 : k < P ? 0 : -1.5 * (k - P)), out = { ok: [], soft: [], skip: [], chk: [], pos, live: null, miss: false, used: 0, stray: h.length, rest: '' };
    if (!f) return out;
    out.stray = h.length - f.i1 + f.i0;
    const rate = k => { const p = V[k].p, z = F.end[k], full = f.j1 >= z || F.r.slice(f.j1, z).every((x, i) => x.o || x.l && i === z - f.j1 - 1); return k < f.k0 || k > F.ix[f.j1 - 1] ? [-1, false] : [(f.got[k] || 0) / need(p), full]; };
    const good = k => { const [x, full] = rate(k); return full && x >= .74; }, chars = (k, n) => { let c = 0; for (let i = 0; i < n; i++) c += need(V[k + i].p); return c; };
    /* كلمة ضاع أول صوتها وحده: باقيها سُمع بترتيبه بلا حرف غريب. فهي للتأكد، وليست خطأ.
       أما حرف العطف ونحوه في أولها فقد يُسقطه القارئ نفسه، فيبقى خطأ */
    const faint = k => {
      const [x, ...R] = V[k].p.filter(x => !x.o); if (!x || !R.length || x.l || soft(x.c) || 'فبلس'.includes(x.c)) return false;
      const G = h.slice(f.at[k - 1] ?? f.i0, f.fr[k + 1] ?? f.at[k]), g = G.filter(c => !soft(c)).join(''); let j = 0;
      if (!g || (V[k - 1]?.p || []).filter(y => !y.o && !soft(y.c)).map(y => y.c).join('').endsWith(g)) return false; // بقية الكلمة السابقة
      for (const c of G) { if (j < R.length && eq(R[j], c)) j++; else if (!soft(c)) return false; }
      return R.slice(j).every(y => y.l && y.o);
    };
    let k = P;
    const lead = f.k0 >= P ? f.i0 : 0; // كلمة قصيرة بعد كلام آخر لا تكفي وحدها
    if (f.hits >= (lead > 2 ? 6 : lead ? 3 : 2)) for (; k < V.length;) {
      const [x, full] = rate(k);
      if (full && x >= .74) { out.ok.push(k++); continue; }
      let q = k, n = 0; while (q < V.length && q - k < 3 && !good(q)) q++; while (q + n < V.length && good(q + n)) n++;
      const sure = n >= 3 || n > 0 && chars(q, n) >= 7;
      if (q - k <= 2 && sure) { const one = q - k === 1; for (; k < q; k++) { if (one && faint(k)) out.chk.push(k); if (rate(k)[0] >= .5) { out.soft.push(k); out.ok.push(k); } else out.skip.push(k); } continue; }
      if (full && again && x >= .5) { if (faint(k)) out.chk.push(k); out.soft.push(k); out.ok.push(k++); continue; }
      if (sure || n > 1) out.miss = true;
      if (!full && x >= .5 && need(V[k].p) * x >= 1.5) out.live = k;
      break;
    }
    const d = pos - P; for (const z of ['ok', 'soft', 'skip', 'chk']) out[z] = out[z].map(x => x + d); if (out.live != null) out.live += d;
    out.pos = k + d; if (k > P) out.used = f.at[k - 1] || 0; else if (f.k0 < P && out.stray < 4) out.back = true;
    return out;
  }
  /* بداية آية في المصحف توافق آخر المسموع. L: لكل آية أول أصواتها، ومعها ما بعدها إن كانت قصيرة، وown طول الآية نفسها */
  function book(all, next) { return all.map((a, g) => { const r = []; let own = 0; for (let k = g; k < all.length && r.length < 30; k++) { if (k > g && !next(k)) break; for (const w of all[k]) { r.push(...w); if (r.length >= 30) break; } if (k === g) own = r.length; } return { r, own, m: r.filter(x => !x.o && !soft(x.c)).map(x => x.c) }; }); }
  function locate(h, L) {
    const t = h.slice(-34), C = t.filter(c => !soft(c)), tri = new Set(); for (let i = 0; i + 2 < C.length; i++) tri.add(C[i] + C[i + 1] + C[i + 2]);
    let top = 0, l = [];
    L.forEach(({ r, m, own }, g) => {
      if (!(tri.has(m[0] + m[1] + m[2]) || tri.has(m[1] + m[2] + m[3]) || tri.has(m[2] + m[3] + m[4]))) return;
      const f = fit(t, { r, ix: r.map(() => 0) }, () => 0); if (!f || t.length - f.i1 > 2 && f.j1 < r.length - 2) return;
      const span = f.i1 - f.i0; if (f.hits < 8 || f.hits / Math.max(span, f.j1 - r.slice(0, f.j1).filter(x => x.o).length) < .8) return;
      const e = { g, s: f.score, i0: h.length - t.length + f.i0, n: f.hits, all: f.j1 >= own - 1 };
      top = Math.max(top, e.s); l.push(e);
    });
    return l.filter(x => x.s >= top - 1.2);
  }
  /* البحث بالحروف اللاتينية كما تُسمع الآية: يُختصر الطرفان إلى أصناف حروف بلا حركات، ويُسمح بفرق يسير */
  const CLS = { 'ب': 'b', 'ت': 't', 'ط': 't', 'س': 's', 'ص': 's', 'ث': 's', 'ش': 'c', 'ج': 'j', 'ح': 'h', 'ه': 'h', 'خ': 'h', 'د': 'd', 'ض': 'd', 'ذ': 'z', 'ز': 'z', 'ظ': 'z', 'ر': 'r', 'غ': 'g', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'w', 'ي': 'y' };
  function latin(q) {
    return [...q.toLowerCase().replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/ğ/g, 'gh').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '')
      .replace(/sh|ch/g, 'C').replace(/kh|x/g, 'H').replace(/gh/g, 'G').replace(/dh/g, 'Z').replace(/th/g, 'S').replace(/([a-zA-Z])\1+/g, '$1').replace(/[aeiou]/g, '').replace(/c/g, 'j').replace(/v/g, 'w').replace(/q/g, 'k').toLowerCase()];
  }
  function latinBook(all) {
    return all.map(a => { const r = [], ix = []; a.forEach((w, i) => w.forEach(x => { const c = CLS[x.c]; if (c && !x.l && !(x.o && x.c !== 'ن')) { r.push({ c, a: x.c === 'ث' ? 'z' : x.c === 'ذ' ? 's' : x.a ? 'h' : '', o: x.o, l: false }); ix.push(i); } })); return { r, ix, t: r.filter(x => !x.o).map(x => x.c).join('') }; });
  }
  function findLatin(q, L) {
    const tri = []; for (let i = 0; i + 2 < q.length; i++) tri.push(q[i] + q[i + 1] + q[i + 2]); const out = [];
    L.forEach(({ r, ix, t }, g) => { let k = 0; for (const x of tri) if (t.includes(x)) k++; if (!k || k < tri.length * .3) return;
      const f = fit(q, { r, ix }, () => 0); if (!f || f.i1 - f.i0 < q.length * .8 || f.score < q.length * 2 * .72) return;
      out.push({ g, s: f.score + (f.k0 === 0 ? 1 : 0) + (f.j1 >= r.length - 1 ? .5 : 0), h: new Set(Object.keys(f.got).filter(k => f.got[k] > 0).map(Number)) }); });
    out.sort((a, b) => b.s - a.s || a.g - b.g); return out.filter(x => x.s >= out[0].s - 3);
  }
  root.Phon = { latin, latinBook, findLatin, word, heard, track, locate, book, flat, fit };
})(typeof window !== 'undefined' ? window : globalThis);
