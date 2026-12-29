// منطق المطابقة والتسميع: يعمل في المتصفح وفي Node
(function (root) {
  // هيكل الكلمة: بلا تشكيل ولا ألف ولا همزات، ليتطابق الرسم العثماني والإملائي
  function norm(s) {
    return s
      .replace(/ى\u0670/g, 'ي').replace(/و\u0670/g, '')
      .replace(/\u06E7/g, 'ي').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\uFEFF]/g, '')
      .replace(/[اأإآٱءؤئ]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064A]/g, '');
  }
  // الرسم الإملائي مع إبقاء الألف، للتفريق بين «قل» و«قال»
  const rough = s => s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\uFEFF]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ءؤئ]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, '');
  function lev(a, b) {
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++)
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  }
  // strict: تطابق تام. غير ذلك يُقبل حرف واحد مختلف في الكلمات الطويلة
  function same(a, b, strict) {
    if (a === b) return true;
    if (strict || !a || !b) return false;
    const n = Math.max(a.length, b.length);
    return n >= 4 && lev(a, b) <= (n >= 8 ? 2 : 1);
  }
  const NAMES = { 'ا': 'ألف', 'ل': 'لام', 'م': 'ميم', 'ص': 'صاد', 'ر': 'را', 'ك': 'كاف', 'ه': 'ها', 'ي': 'يا', 'ع': 'عين', 'ط': 'طا', 'س': 'سين', 'ح': 'حا', 'ق': 'قاف', 'ن': 'نون' };
  const MUQ = new Set(['الم', 'المص', 'الر', 'المر', 'كهيعص', 'طه', 'طسم', 'طس', 'يس', 'ص', 'حم', 'عسق', 'ق', 'ن']);
  const muqName = w => MUQ.has(w) ? norm([...w].map(c => NAMES[c]).join('')) : null;

  const tok = s => s.trim().split(/\s+/).map(norm).filter(Boolean);
  const rtok = s => s.trim().split(/\s+/).filter(x => norm(x)).map(rough).map(x => VAR[x] || x);
  // صور إملائية مختلفة للكلمة نفسها قد يكتبها المتعرّف على الصوت
  const VAR = { 'الرحمان': 'الرحمن', 'هاذا': 'هذا', 'هاذه': 'هذه', 'ذالك': 'ذلك', 'لاكن': 'لكن', 'السموات': 'السماوات', 'والسموات': 'والسماوات', 'اللاه': 'الله', 'الاه': 'اله' };
  // ما يُنطق سواءً بالإدغام وقد يكتبه المتعرّف مفصولاً أو موصولاً
  const JOIN = { 'من ما': 'مما', 'من من': 'ممن', 'عن ما': 'عما', 'عن من': 'عمن', 'ان لا': 'الا', 'ان ما': 'اما', 'ان لم': 'الم', 'ان لن': 'الن' };
  const ISTI = tok('أعوذ بالله من الشيطان الرجيم'), BASM = tok('بسم الله الرحمن الرحيم');
  function dropPrefix(t, pre) {
    // قد يسقط المتعرف كلمة، فنكتفي بأول كلمتين ونحذف ما يطابق البقية
    if (!(same(t[0] || '', pre[0]) && same(t[1] || '', pre[1]))) return t;
    let i = 2, j = 2;
    while (i < t.length && j < pre.length) { if (same(t[i], pre[j])) i++; j++; }
    return t.slice(i);
  }

  // تشابه السمع: 1 حرف أو حرفان بحسب الطول، 2 حتى نصف الكلمة
  const near = (a, b, lv) => { const n = Math.max(a.length, b.length), d = a === b ? 0 : lev(a, b); return n > 1 && d <= (lv > 1 ? n >> 1 : n >= 7 ? 2 : n >= 3 ? 1 : 0); };

  /* words: [{n: هيكل, m: اسم الحروف المقطعة أو null}]
     يعيد marks: {index:'ok'|'bad'} والموضع الجديد، دون تعديل المدخلات */
  function align(text, words, start, opt) {
    opt = opt || {};
    const strict = !!opt.strict;
    let t = tok(text), R = rtok(text), p = start, i = 0;
    const marks = {}, soft = [], raw = text.trim().split(/\s+/).filter(x => norm(x)); let run = 0, runI = -1, runP = -1;
    if (opt.atStart) { if (t[0] === 'مين') t = t.slice(1); if (same(t[0] || '', 'صدق') && same(t[1] || '', tok('الله')[0])) t = dropPrefix(t, tok('صدق الله العظيم')); t = dropPrefix(t, ISTI); if (!opt.basmalaIsText) t = dropPrefix(t, BASM); R = R.slice(R.length - t.length); }
    const eq = (k, w) => k < t.length && w < words.length && same(t[k], words[w].n, strict)
      && (R[k] === words[w].r || words[w].m || !(strict || words[w].n.length <= 3));
    while (i < t.length && p < words.length) {
      const w = words[p];
      if (w.m) {
        let hit = 0, acc = '';
        for (let k = 0; k < 7 && i + k < t.length; k++) { acc += t[i + k]; if (acc === w.n || acc === w.m || (acc.length >= 5 && lev(acc, w.m) <= 2 && Math.abs(acc.length - w.m.length) <= 1)) hit = k + 1; }
        if (hit) { marks[p++] = 'ok'; i += hit; continue; }
      }
      if (eq(i, p)) { marks[p++] = 'ok'; i++; continue; }
      if (!w.n) { marks[p++] = 'ok'; continue; }                               // كلمة بلا هيكل مثل «آء»
      if (i + 1 < t.length && t[i] + t[i + 1] === w.n && (!strict || R[i] + R[i + 1] === w.r)) { marks[p++] = 'ok'; i += 2; continue; }
      if (i + 2 < t.length && t[i] + t[i + 1] + t[i + 2] === w.n && (!strict || R[i] + R[i + 1] + R[i + 2] === w.r)) { marks[p++] = 'ok'; i += 3; continue; }
      if (p + 1 < words.length && t[i] === w.n + words[p + 1].n && (!strict || R[i] === w.r + words[p + 1].r)) { marks[p] = marks[p + 1] = 'ok'; p += 2; i++; continue; }
      if (i + 1 < t.length && JOIN[R[i] + ' ' + R[i + 1]] === w.r && w.r) { marks[p++] = 'ok'; i += 2; continue; }
      if (p + 1 < words.length && w.r && JOIN[w.r + ' ' + words[p + 1].r] === R[i]) { marks[p] = marks[p + 1] = 'ok'; p += 2; i++; continue; }
      // إعادة: رجع القارئ كلمات إلى الوراء ليصل الآية
      let back = 0;
      for (let b = 1; b <= 30 && p - b >= 0; b++) {
        if (!same(t[i], words[p - b].n, true)) continue;
        let k = 0; while (k < b && i + k < t.length && same(t[i + k], words[p - b + k].n)) k++;
        if (k === b || i + k >= t.length || k >= 3) { back = k; break; }
      }
      if (back >= 2 || (back === 1 && (i + 1 >= t.length || eq(i + 1, p)))) { i += back; continue; }
      // إبدال كلمة بكلمة
      // كلمة قريبة جداً سُمعت بحرف مختلف وما بعدها صحيح، أو أُعيدت في موضعها: تُقبل وتُعلَّم للمراجعة
      if (opt.near && w.n && !w.m && !eq(i, p + 1)) {
        const ctx = eq(i + 1, p + 1) && (eq(i + 2, p + 2) || i + 2 >= t.length), again = p === start ? opt.near - 1 : 0;
        if (near(t[i], w.n, Math.max(1, again)) && (ctx || again)) { soft.push(p); marks[p++] = 'ok'; i++; continue; }
        if (again && p + 1 < words.length && t[i].length > 4 && near(t[i], w.n + words[p + 1].n, 1)) { soft.push(p, p + 1); marks[p] = marks[p + 1] = 'ok'; p += 2; i++; continue; }
      }
      if (eq(i + 1, p + 1)) { marks[p++] = 'bad'; i++; continue; }
      // إسقاط كلمات أو آية
      let jump = 0;
      for (let k = 1; k <= 25; k++) {
        const need = k <= 3 ? 2 : 3; let r = 0;
        while (r < need && eq(i + r, p + k + r)) r++;
        if (r === need) { jump = k; break; }
      }
      if (jump) { for (let k = 0; k < jump; k++) marks[p + k] = 'bad'; p += jump; continue; }
      run = runI === i && runP === p ? run + 1 : 1; runI = ++i; runP = p;        // كلمة زائدة أو ضجيج
    }
    // left: كلمات في آخر المسموع لم تطابق شيئاً، rest: ما قيل بعد نهاية المقطع
    let stray = runI === i && runP === p ? run : 0;
    const end = t.slice(i - stray); if (same(end[0] || '', 'صدق') && same(end[1] || '', tok('الله')[0])) stray = 0;
    return { marks, soft, pos: p, left: p < words.length ? stray : 0, empty: !t.length, rest: p >= words.length ? raw.slice(raw.length - t.length + i).join(' ') : '' };
  }
  // ما قبل أول خطأ فقط هو المقبول: لا تنكشف كلمة بعد موضع الخطأ حتى يُصحَّح
  function accept(r, start) {
    const ok = []; let p = start;
    const skip = [];
    // كلمة أو كلمتان لم تُسمعا وما بعدهما ثلاث صحيحة: يُتابَع مع القارئ وتُعلَّم الناقصة
    for (;;) {
      while (r.marks[p] === 'ok') ok.push(p++);
      let q = p, n = 0; while (r.marks[q] === 'bad') q++; while (r.marks[q + n] === 'ok') n++;
      if (q > p && q - p <= 2 && n >= 3) { while (p < q) skip.push(p++); } else break;
    }
    return { ok, skip, soft: (r.soft || []).filter(k => k < p), pos: p, miss: r.marks[p] === 'bad', left: r.left, empty: r.empty, rest: r.rest };
  }
  /* موضع بداية آية توافق آخر المسموع. Q: تيار كلمات المصحف {n, g, first} وfrom أول لفظ لم يُطابَق
     يعيد {g, o, len} أو null إن لم يكن الموضع وحيداً */
  function locate(text, Q, from, near_) {
    const t = tok(text); let best = null;
    for (let o = Math.max(0, from); o <= t.length - 3; o++) {
      const seen = new Set(), c = [...(Q.idx.get(t[o]) || []), ...(Q.idx.get(t[o] + t[o + 1]) || [])]; let top = 0, l = [];
      for (const k of c) {
        let i = o, w = k, m = 0;
        while (i < t.length && w < Q.n.length) {
          if (!Q.n[w]) { w++; continue; }
          if (t[i] === Q.n[w]) i++; else if (i + 1 < t.length && t[i] + t[i + 1] === Q.n[w]) i += 2; else if (i === t.length - 1 && m >= 3 && near(t[i], Q.n[w], 1)) i++; else break;
          w++; m++;
        }
        if (i < t.length || m < 3 || seen.has(k)) continue; seen.add(k);
        if (m > top) { top = m; l = [k]; } else if (m === top) l.push(k);
      }
      if (l.length) { best = { o, len: top, l: l.map(k => Q.g[k]) }; break; }
    }
    if (!best) return null;
    const g = best.l.length === 1 ? best.l[0] : near_(best.l);
    return g == null ? null : { g, o: best.o, len: best.len };
  }
  // ما قبل التلاوة من استعاذة وبسملة
  const opening = text => { let t = tok(text); const n = t.length; t = dropPrefix(dropPrefix(t, ISTI), BASM); return n - t.length; };
  root.Core = { locate, opening, accept, norm, rough, same, align, muqName, tok, lev };
})(typeof window !== 'undefined' ? window : globalThis);
