'use strict';
/* ---------- البيانات ---------- */
const $ = id => document.getElementById(id), view = $('view'), sheet = $('sheet'), audio = $('audio');
const NA = n => Number(n).toLocaleString('ar-EG', { useGrouping: false }), N = LANG === 'ar' ? NA : String; // أرقام الآيات داخل المصحف عربية دائماً
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
// w نص مصحف المدينة من مجمع الملك فهد كما هو، للعرض. وu النص نفسه بترميز تنزيل، لفحص النطق والبحث فقط
const nb = w => w.includes(' ') ? `<span class="nb">${w}</span>` : w; // علامة الوقف لا تنفصل عن كلمتها، والنص نفسه بلا تعديل
const A = [], S = QURAN.map((s, si) => {
  const o = { i: si + 1, name: LANG === 'ar' ? s.n : SNAMES[LANG][si], ar: s.n, first: A.length, len: s.a.length };
  s.a.forEach((a, ai) => A.push({ s: si + 1, a: ai + 1, w: HAFS[si][ai].split('|').map(nb), u: a[0].split('|'), c: a[1].split(' ').map(x => x.replace(/_/g, ' ')), page: a[2], juz: a[3], sajda: a[4] }));
  return o;
});
const gid = (s, a) => S[s - 1].first + a - 1;
const PAGES = [], JUZ = [];
A.forEach((x, g) => { (PAGES[x.page] ||= []).push(g); JUZ[x.juz] ??= g; });
const BASM = A[0].w.join(' ');
const UNIT = { 'آية واحدة': ['verse', 'verses', 'ayet'], 'مرة واحدة': ['time', 'times', 'kez'], 'مقطع واحد': ['passage', 'passages', 'bölüm'], 'خطأ واحد': ['mistake', 'mistakes', 'hata'] };
const plural = (n, one, two, few, many) => LANG !== 'ar' ? `${n} ${LANG === 'tr' ? UNIT[one][2] : UNIT[one][+n === 1 ? 0 : 1]}` : n === 1 ? one : n === 2 ? two : N(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many);
const ayat = n => plural(n, 'آية واحدة', 'آيتان', 'آيات', 'آية');
const label = (f, t) => LANG === 'en' ? `${S[A[f].s - 1].name}, ` + (f === t ? `verse ${A[f].a}` : `verses ${A[f].a} to ${A[t].a}`) : LANG === 'tr' ? `${S[A[f].s - 1].name}, ` + (f === t ? `${A[f].a}. ayet` : `${A[f].a} - ${A[t].a}. ayetler`) : `${S[A[f].s - 1].name}، ` + (f === t ? `الآية ${N(A[f].a)}` : `الآيات ${N(A[f].a)} إلى ${N(A[t].a)}`);
const RECITERS = { Husary_128kbps: 'محمود خليل الحصري', Husary_Muallim_128kbps: 'الحصري، المصحف المعلّم', Minshawy_Murattal_128kbps: 'محمد صديق المنشاوي', Abdul_Basit_Murattal_192kbps: 'عبد الباسط عبد الصمد', Alafasy_128kbps: 'مشاري العفاسي', Ayman_Sowaid_64kbps: 'أيمن رشدي سويد' };
const STEP = [0, 1, 3, 7, 14, 30, 60, 90];

const P = {
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z',
  search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zm5 11.500L21 21', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.500-6 8-6s8 2 8 6', check: 'M4 12l6 6L20 6',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
  bed: 'M3 6v13M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 10a1.8 1.8 0 1 0 0 3.6A1.8 1.8 0 0 0 7 10z',
  heart: 'M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z',
  beads: 'M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm14 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.8.800 1 1.500 1 2.500h6c0-1 .2-1.700 1-2.500A6 6 0 0 0 12 3z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', book: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zm0 0v14', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3', quiz: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', chart: 'M5 20V11m7 9V4m7 16v-6', gear: 'M4 7h9m5 0h2M4 17h2m5 0h9M15.500 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.500 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', play: 'M7 4l13 8-13 8z', pause: 'M8 5v14M16 5v14', stop: 'M6 6h12v12H6z', x: 'M6 6l12 12M18 6L6 18', heart: 'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3.500-2 6.500-9 11.500z', prev: 'M9 5l7 7-7 7', next: 'M15 5l-7 7 7 7', loop: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3m13-2v2a3 3 0 0 1-3 3H4', twin: 'M8 8h12v12H8zM4 16V4h12', mark: 'M6 4h12v17l-6-4-6 4z', rec: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'
};
const I = n => `<svg ${n === 'prev' || n === 'next' ? 'class="fl" ' : ''}viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- الحفظ على الجهاز ---------- */
const DEF = { set: { name: '', size: 34, ui: 20, helped: false, font: 'clear', paper: 'ivory', theme: 'auto', flow: true, reciter: 'Husary_128kbps', goal: 5, start: 114, dir: 'up', lines: false, each: 3, range: 1, lang: 'ar', gap: 0, speed: 1, aid: 'none', ready: false, words: true, stop: true, haraka: true, ai: false }, mem: {}, miss: {}, log: {}, notes: {}, page: 1, mark: null };
let D;
const merge = o => ({ ...DEF, ...o, set: { ...DEF.set, ...(o && o.set) } });
try { D = merge(JSON.parse(localStorage.tasmee || '{}')); } catch { D = merge({}); }
D = structuredClone(D);
function save() { try { localStorage.tasmee = JSON.stringify(D); } catch { toast('تعذّر حفظ التقدّم على هذا الجهاز'); } }
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const dayLog = () => D.log[today()] ||= { rev: 0, new: 0, listen: 0 };
const isMem = g => D.mem[g] && D.mem[g][0] > 0;
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); }
function applySet() {
  const r = document.documentElement, t = D.set.theme;
  r.style.fontSize = D.set.ui + 'px';
  r.style.setProperty('--q', D.set.size + 'px');
  const sch = true;
  r.style.setProperty('--qf', '"KFGQPC Hafs"'); r.style.setProperty('--qs', sch ? '0px' : '.35px');
  r.dataset.paper = D.set.paper;
  r.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : t;
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applySet);

/* ---------- الخطة والمراجعة ---------- */
function groups(list, max) {
  const out = [];
  list.forEach(g => { const l = out[out.length - 1]; if (l && l[1] === g - 1 && A[g].s === A[l[0]].s && g - l[0] < max) l[1] = g; else out.push([g, g]); });
  return out;
}
const dueList = () => Object.keys(D.mem).map(Number).filter(g => isMem(g) && D.mem[g][1] <= today()).sort((a, b) => a - b);
function newWird() {
  const up = D.set.dir === 'up';
  for (let k = 0, s = D.set.start; k < 114; k++, s = up ? (s + 112) % 114 + 1 : s % 114 + 1) {
    const x = S[s - 1];
    for (let g = x.first; g < x.first + x.len; g++) if (!isMem(g)) {
      let t = g; while (t + 1 < x.first + x.len && t - g + 1 < D.set.goal && !isMem(t + 1)) t++;
      if (x.first + x.len - 1 - t <= 2) while (t + 1 < x.first + x.len && !isMem(t + 1)) t++; // لا نترك آية أو آيتين ليوم وحدهما
      return [g, t];
    }
  }
  return null;
}
function grade(g, errs) {
  const m = D.mem[g] || [0, 0], t = today(), early = m[0] && m[1] > t, ratio = errs / A[g].w.length;
  let l = m[0];
  if (!errs) l = early ? l : Math.min(7, l + 1); else l = ratio <= .2 ? Math.max(1, l - 1) : 1;
  D.mem[g] = [l, t + (errs ? 1 : STEP[l])];
  dayLog()[m[0] ? 'rev' : 'new']++;
}
const active = d => { const l = D.log[d]; return !!l && l.rev + l.new + l.listen > 0; };
function streak() { let d = today(), n = 0; if (!active(d)) d--; while (active(d)) { n++; d--; } return n; }
function setSurah(s, on) {
  const x = S[s - 1]; let n = Object.keys(D.mem).length;
  for (let g = x.first; g < x.first + x.len; g++) if (on) { if (!isMem(g)) D.mem[g] = [4, today() + 1 + Math.floor(n++ / 10) % 14]; } else delete D.mem[g];
  save();
}

/* ---------- المشغّل ---------- */
let PL = null;
const src = g => `https://everyayah.com/data/${D.set.reciter}/${String(A[g].s).padStart(3, 0)}${String(A[g].a).padStart(3, 0)}.mp3`;
/* تلوين الكلمة مع صوت القارئ. التوقيت من مشروع quran-align. وما لا توقيت له تبقى آيته كلها معلّمة */
const TIMED = ['Husary_128kbps', 'Husary_Muallim_128kbps', 'Minshawy_Murattal_128kbps', 'Abdul_Basit_Murattal_192kbps', 'Alafasy_128kbps'];
const WT = {}; let wraf = 0, WG = null;
function wordTimes(g) {
  const r = D.set.reciter; if (!D.set.words || !TIMED.includes(r)) return null;
  if (!WT[r]) { WT[r] = []; fetch('data/words/' + r + '.json').then(x => x.ok ? x.json() : Promise.reject()).then(j => WT[r] = j).catch(() => { delete WT[r]; }); }
  if (WG && WG.g === g && WG.r === r) return WG.l;
  const s = WT[r][g]; if (!s) return null;
  let e = 0, p = 0; // كل مقطع: [الكلمة:]الفرق عن السابق بوحدة ٢٠ جزءاً من ألف من الثانية[+عدد الكلمات]
  const l = s.split(' ').map(x => { const m = /^(?:(\w+):)?(\w+)(?:\+(\w+))?$/.exec(x), n = m[3] ? parseInt(m[3], 36) : 1; if (m[1]) e = parseInt(m[1], 36); p += parseInt(m[2], 36); const o = [p / 50, e, e + n]; e += n; return o; });
  WG = { g, r, l }; return l;
}
const wordClear = () => document.querySelectorAll('.cw').forEach(e => e.classList.remove('cw'));
function wordTick() {
  wraf = 0; if (!PL) return wordClear();
  const el = document.querySelector(`.ay[data-g="${PL.g}"]`), l = el && !PL.wait && wordTimes(PL.g);
  if (l) { let c = null; for (const x of l) { if (x[0] > audio.currentTime + .03) break; c = x; }
    const on = c ? [...el.children].slice(c[1], c[2]) : []; document.querySelectorAll('.cw').forEach(e => on.includes(e) || e.classList.remove('cw')); on.forEach(e => e.classList.add('cw')); }
  else wordClear();
  if (!audio.paused) wraf = requestAnimationFrame(wordTick);
}
audio.addEventListener('playing', () => { if (!wraf) wraf = requestAnimationFrame(wordTick); });
audio.addEventListener('seeked', () => { if (!wraf) wraf = requestAnimationFrame(wordTick); });
function play(f, t, each = 1, range = 1, gap = 0) { if (SS && !SS.done) stopSession(); PL = { f, t, g: f, each, range, gap, e: 1, r: 1 }; load(); }
function load() {
  clearTimeout(PL.timer); PL.wait = false; wordClear();
  audio.src = src(PL.g); audio.playbackRate = D.set.speed; audio.play().catch(() => { }); drawPlayer();
  document.querySelectorAll('.ay').forEach(e => e.classList.toggle('now', +e.dataset.g === PL.g));
  const el = document.querySelector(`.ay[data-g="${PL.g}"]`);
  if (el) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  else if (tab === 'mushaf' && !A_session()) { D.page = A[PL.g].page; save(); render(); }
}
audio.onended = () => {
  if (!PL) return;
  dayLog().listen++; save();
  const wait = PL.gap * (audio.duration || 0) * 1000 / D.set.speed;
  if (PL.e < PL.each) PL.e++;
  else { PL.e = 1; if (PL.g < PL.t) PL.g++; else if (PL.r < PL.range) { PL.r++; PL.g = PL.f; } else return stopPlay(); }
  if (wait) { PL.wait = true; drawPlayer(); PL.timer = setTimeout(load, wait); } else load();
};
audio.onerror = () => { if (PL) { stopPlay(); toast('تعذّر تشغيل التلاوة. يلزم اتصال بالإنترنت للصوت'); } };
audio.onplay = audio.onpause = () => PL && drawPlayer();
// يحدّث زر الاستماع وحده دون إعادة رسم الصفحة
function refreshTool() { const b = document.querySelector('[data-do=ppage]'); if (!b) return; b.classList.toggle('on', !!PL); b.innerHTML = I(PL ? 'stop' : 'play') + `<span><b>${PL ? 'إيقاف' : 'استماع'}</b><small>${PL ? 'التلاوة تعمل' : 'لهذه الصفحة'}</small></span>`; }
function stopPlay() { if (PL) clearTimeout(PL.timer); PL = null; audio.pause(); $('player').hidden = true; document.querySelectorAll('.now').forEach(e => e.classList.remove('now')); wordClear(); refreshTool(); }
function drawPlayer() {
  const p = $('player'); p.hidden = false; refreshTool();
  const info = PL.wait ? 'دورك الآن: ردّد الآية' : [PL.each > 1 && `التكرار ${N(PL.e)} من ${N(PL.each)}`, PL.range > 1 && `الجولة ${N(PL.r)} من ${N(PL.range)}`].filter(Boolean).join('، ') || RECITERS[D.set.reciter];
  p.innerHTML = `<div class="row nw"><div class="grow"><b>${label(PL.g, PL.g)}</b><div class="small soft">${info}</div></div>
  <button class="i" data-do="pprev" aria-label="الآية السابقة">${I('prev')}</button><button class="i p" data-do="ptoggle" aria-label="${audio.paused ? 'تشغيل' : 'إيقاف مؤقت'}">${I(audio.paused ? 'play' : 'pause')}</button><button class="i" data-do="pnext" aria-label="الآية التالية">${I('next')}</button><button class="i g" data-do="pstop" aria-label="إغلاق المشغّل">${I('x')}</button></div>`;
}

/* ---------- الشاشات ---------- */
let tab = 'today', SS = null;
const A_session = () => !!SS;
const TABS = [['today', 'الرئيسية', 'home'], ['mushaf', 'المصحف', 'book'], ['recite', 'التسميع', 'mic'], ['twins', 'المتشابه', 'twin'], ['progress', 'تقدّمي', 'chart']];
const VIEWS = {};
function render() {
  $('mta')?.pause(); // صوت المتن يقف عند مغادرة بابه
  $('nav').hidden = !!SS;
  $('nav').innerHTML = TABS.map(t => `<button data-do="tab" data-v="${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${I(t[2])}${t[0] === 'recite' && tab === 'recite' ? 'ابدأ' : t[1]}</button>`).join('');
  SS ? drawSession() : VIEWS[tab]();
  track();
}
/* زر الرجوع في الجوال: كل صفحة تُفتح تُسجَّل في سجل المتصفح، فيعود الزر خطوة داخل التطبيق */
let NOW = null, POP = false, BACK = false, HOLD = false, lastY = 0;
const route = () => [tab, tab === 'dhikr' ? DK : tab === 'hadith' ? HD : tab === 'mutun' ? MU : tab === 'signs' ? SG : tab === 'quiz' ? +!!QZ : 0, +!!SS];
const put = (s, push) => { NOW = s; history[push ? 'pushState' : 'replaceState'](s, ''); };
function track() {
  if (BACK) return;
  const k = route();
  if (!NOW) return put({ k, p: '' });
  if (String(NOW.k) === String(k)) return;
  if (POP) return put({ ...NOW, k });
  if (NOW.p === String(k)) { BACK = true; return history.back(); }
  if (NOW.k[2]) return put({ k, p: NOW.p }); // التسميع انتهى: لا يبقى في السجل
  put({ ...NOW, y: lastY }); put({ k, p: String(NOW.k) }, true);
}
document.addEventListener('click', () => { lastY = scrollY; }, true);
addEventListener('popstate', e => {
  if (!e.state?.k) return;
  if (BACK) { BACK = false; NOW = e.state; return track(); }
  if (HOLD) { HOLD = false; NOW = e.state; return; }
  if (SS) { if (onBack()) { HOLD = true; return history.forward(); } stopSession(); } // البقاء بالتقدم لا بسجل جديد، حتى لا يتخطى المتصفح الصفحة في المرة التالية
  if (sheet.open) { sheet.close(); return put(NOW, true); }
  const [t, v] = e.state.k; NOW = e.state; tab = t; QZ = null;
  if (t === 'dhikr') DK = v; else if (t === 'hadith') HD = v; else if (t === 'mutun') MU = v; else if (t === 'signs') SG = v;
  POP = true; try { render(); } finally { POP = false; }
  scrollTo(0, e.state.y || 0);
});
history.scrollRestoration = 'manual';
function go(t) { tab = t; QZ = null; render(); scrollTo(0, 0); if (t === 'mushaf') toStop(); }
// خط «وصلت إلى هنا» في أول الشاشة، وتحته مباشرة ما يُقرأ بعده
const toStop = () => $('stop')?.scrollIntoView({ block: 'start' });
const gear = `<button class="i g lang" data-do="lang" aria-label="${LANGS[LANG]}" title="Language">${I('globe')}</button><button class="i g" data-do="settings" aria-label="الإعدادات">${I('gear')}</button>`;
const surahOpts = v => S.map(s => `<option value="${s.i}" ${s.i === v ? 'selected' : ''}>${N(s.i)}. ${s.name}</option>`).join('');
const ayOpts = (s, v) => Array.from({ length: S[s - 1].len }, (_, i) => `<option value="${i + 1}" ${i + 1 === v ? 'selected' : ''}>${N(i + 1)}</option>`).join('');
const opts = (o, v) => o.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');

const tile = (d, i, t, a) => `<button class="tile" data-do="${d}" ${a}>${I(i)}<span>${t}</span></button>`;
VIEWS.today = () => {
  const due = groups(dueList(), 15), w = newWird(), l = D.log[today()] || { new: 0, rev: 0 };
  const weak = Object.entries(D.miss).reduce((m, [k, v]) => { const g = k.split(':')[0]; m[g] = (m[g] || 0) + v; return m; }, {});
  const wk = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const dn = l.new + l.rev, all = dn + dueList().length + Math.max(0, D.set.goal - l.new), pr = all ? Math.round(100 * dn / all) : 100, nx = due[0] || w;
  view.innerHTML = `<div class="hero mini"><div class="row nw"><div class="ring" style="--p:${pr}" role="img" aria-label="إنجاز اليوم ${N(pr)} بالمئة">${N(pr)}٪</div><div class="grow"><h1>إنجاز اليوم</h1><p>${nx ? (due.length ? 'مراجعة: ' : 'حفظ: ') + label(...nx) : 'اكتمل الحفظ'}</p></div>${gear}</div>
  ${nx ? `<button class="go" data-do="start" data-f="${nx[0]}" data-t="${nx[1]}">${I('mic')}بدء التسميع</button>` : ''}</div>
  ${markBtn()}<div class="tiles">${tile('golistenw', 'loop', 'استماع وتكرار', w ? `data-f="${w[0]}" data-t="${w[1]}"` : 'data-f="0" data-t="6"')}${tile('tab', 'book', 'قراءة المصحف', 'data-v="mushaf"')}${tile('tab', 'twin', 'الآيات المتشابهة', 'data-v="twins"')}${tile('tab', 'quiz', 'اختبر حفظك', 'data-v="quiz"')}${tile('dhikr', 'beads', 'الأذكار', 'data-v="-2"')}${tile('hadith', 'heart', 'الأحاديث', 'data-v="-1"')}${tile('mutun', 'mic', 'متون التجويد', 'data-v=""')}${tile('signs', 'bulb', 'علامات المصحف', 'data-v=""')}</div>
  ${D.set.ready ? '' : `<div class="card"><h2>تجهيز خطة الحفظ</h2><p class="soft">اختيار سورة البداية ومقدار الحفظ اليومي، ثم تحديد السور المحفوظة سابقاً لتدخل في المراجعة.</p><button class="p" data-do="settings">إعداد الخطة</button></div>`}
  <div class="card"><h2>المراجعة</h2>${due.length ? `<p class="soft">${ayat(dueList().length)} حان وقت تسميعها</p>` + due.slice(0, 4).map(r => `<div class="item"><span>${label(...r)}</span><button class="p" data-do="start" data-f="${r[0]}" data-t="${r[1]}">تسميع</button></div>`).join('') + (due.length > 4 ? `<p class="soft small">تبقّى بعدها ${plural(due.length - 4, 'مقطع واحد', 'مقطعان', 'مقاطع', 'مقطعاً')}</p>` : '') : `<p class="soft">${Object.keys(D.mem).length ? 'لا مراجعة مستحقّة اليوم.' : 'تظهر هنا الآيات المحفوظة حين يأتي موعد مراجعتها.'}</p>`}</div>
  <div class="card"><h2>الحفظ الجديد</h2>${w ? `<p class="soft">${l.new >= D.set.goal ? 'اكتمل ورد اليوم، بارك الله في هذا الحفظ. الورد التالي:' : 'ورد اليوم:'}</p><p>${label(...w)}</p><p class="q sm">${A[w[0]].w.slice(0, 8).join(' ')}${A[w[0]].w.length > 8 ? ' …' : ''}</p><div class="row"><button class="p" data-do="listen" data-f="${w[0]}" data-t="${w[1]}">استماع وتكرار</button><button data-do="start" data-f="${w[0]}" data-t="${w[1]}">تسميع</button><button class="g" data-do="open" data-g="${w[0]}">قراءة</button></div>` : '<p>اكتمل حفظ القرآن كاملاً، هنيئاً.</p>'}</div>
  <button class="g" style="width:100%;margin-top:16px" data-do="help">${I('quiz')} كيف أستخدم التطبيق؟</button>

  ${wk.length ? `<div class="card"><h2>مواضع تحتاج تثبيتاً</h2>${wk.map(([g, n]) => `<div class="item"><span>${label(+g, +g)}<br><span class="small soft">${plural(n, 'خطأ واحد', 'خطآن', 'أخطاء', 'خطأً')}</span></span><button data-do="ayah" data-g="${g}">فتح</button></div>`).join('')}</div>` : ''}`;
};

const times = n => plural(n, 'مرة واحدة', 'مرتان', 'مرات', 'مرة');
let HIDE = false, FOUND = null;
/* ---------- البحث في الآيات ---------- */
let SQ = '', SN = 20;
const toks = g => A[g].t ||= A[g].c.flatMap((x, i) => x.split(' ').map(Core.rough).filter(Boolean).map(t => [t, i]));
const digits = q => q.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function search(q) {
  q = digits(q).trim();
  const ref = /^(\d+)\s*[:\/]\s*(\d+)$/.exec(q), nm = /^(?:سورة\s+)?(.+?)(?:\s*(?:آية|اية|الآية|الاية|:|،)?\s*(\d+))?$/.exec(q), go = [];
  const sura = (i, a) => { const x = S[i - 1]; if (x && (!a || (a >= 1 && a <= x.len))) go.push({ g: x.first + (a ? a - 1 : 0), whole: !a }); };
  // رقم وحده أو «صفحة ٥٠»: صفحة المصحف، ومعها السورة التي ترتيبها هذا الرقم
  const pg = /^(?:(?:ال)?صفح[ةه]|ص|page|p|sayfa|s)?\s*\.?\s*(\d+)$/i.exec(q), page = pg && PAGES[+pg[1]] ? +pg[1] : 0;
  if (pg) { if (/^\d+$/.test(q)) sura(+pg[1], 0); return { page, go, hits: [] }; }
  if (ref) sura(+ref[1], +ref[2]);
  else if (nm && !/^\d+$/.test(q)) { const k = Core.rough(nm[1].replace(/\s/g, '')), all = S.map(x => Core.rough(x.ar.replace(/\s/g, ''))); if (k) all.forEach((x, i) => { if (x === k || x === 'ال' + k || (!nm[2] && k.length > 2 && x.startsWith(k))) sura(i + 1, +nm[2] || 0); }); }
  // أسماء السور بالحروف اللاتينية
  const lt = /^([^\d:]+?)[\s:,]*(\d+)?$/.exec(q), fold = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/[^a-z]/g, '');
  if (lt && /[a-z]/i.test(q)) { const k = fold(lt[1]).replace(/^surah?/, ''); if (k.length > 1) S.forEach((x, i) => { if ([SNAMES.en[i], SNAMES.en[i].replace(/^[A-Z][a-z]{1,2}-/, ''), SNAMES.tr[i]].some(n => fold(n).startsWith(k))) sura(i + 1, +lt[2] || 0); }); }
  if (/[a-zçğışöü]/i.test(q)) { const x = Phon.latin(q), l = x.length < 4 ? [] : Phon.findLatin(x, lbook()); const fm = FAMOUS.filter(f => f[0].test(fold(q))).map(f => ({ g: gid(f[1], f[2]) })); return { go: [...fm, ...go].slice(0, 6), hits: fm.length || go.length && x.length < 6 ? [] : l.map(e => ({ g: e.g, h: e.h, exact: true })) }; }
  const w = q.split(/\s+/).map(Core.rough).filter(Boolean), hits = [];
  const scan = f => { const v = w.map(f).filter(Boolean); if (!v.length || v.join('').length < 2) return;
    A.forEach((_, g) => { const t = toks(g).map(x => f(x[0])), h = new Set(); let exact = false;
      for (let i = 0; i + v.length <= t.length; i++) {
        const ok = v.length === 1 ? t[i].includes(v[0]) : t[i].endsWith(v[0]) && v.slice(1, -1).every((x, k) => t[i + 1 + k] === x) && t[i + v.length - 1].startsWith(v[v.length - 1]);
        if (ok) { for (let k = 0; k < v.length; k++) h.add(toks(g)[i + k][1]); exact ||= v.every((x, k) => t[i + k] === x); }
      }
      if (h.size) hits.push({ g, h, exact }); }); };
  scan(x => x);
  if (!hits.length) scan(x => x.replace(/ا/g, ''));                     // يتسامح مع فروق كتابة الألف
  return { go: go.slice(0, 6), hits: [...hits.filter(x => x.exact), ...hits.filter(x => !x.exact)] };
}
// أسماء شائعة لآيات بعينها
const FAMOUS = [[/^aya(t|h|)?(ul|al|tul|tal)?kurs/, 2, 255], [/^ayetel?kurs/, 2, 255], [/^amenerras|^amanarras/, 2, 285]];
let LB = null;
const lbook = () => LB ||= Phon.latinBook(A.map((a, g) => a.w.map((_, i) => phons(g, i))));
function drawSearch() {
  const on = SQ.trim().length > 1 || /\d|[٠-٩]/.test(SQ); $('mbody').hidden = on; $('sclear').hidden = !SQ; const box = $('sres'); box.hidden = !on; if (!on) return;
  const r = search(SQ);
  const pn = g => `<span class="small soft">صفحة ${N(A[g].page)}</span>`;
  box.innerHTML = (r.page ? `<button class="opt" data-do="gopage" data-v="${r.page}">${I('book')} <span>صفحة ${N(r.page)}</span> <span class="small soft">${S[A[PAGES[r.page][0]].s - 1].name}</span></button>` : '') + r.go.map(x => `<button class="opt" data-do="open" data-g="${x.g}">${I('book')} ${x.whole ? 'سورة ' + S[A[x.g].s - 1].name : label(x.g, x.g)} ${pn(x.g)}</button>`).join('')
    + (r.hits.length ? `<p class="soft" role="status">النتائج: ${ayat(r.hits.length)}</p>` + r.hits.slice(0, SN).map(x => `<div class="card" style="margin-top:10px"><div class="row nw sp"><span><b>${label(x.g, x.g)}</b><br>${pn(x.g)}</span><button class="i" data-do="play1" data-g="${x.g}" aria-label="استماع">${I('play')}</button></div><div class="q sm">${A[x.g].w.map((w, i) => x.h.has(i) ? `<mark>${w}</mark>` : w).join(' ')}</div><button data-do="open" data-g="${x.g}">فتح في المصحف</button></div>`).join('') + (r.hits.length > SN ? '<button class="p" style="width:100%;margin-top:14px" data-do="smore">عرض المزيد</button>' : '')
      : r.go.length || r.page ? '' : '<div class="card"><p>لا توجد نتيجة. جرّب كلمة من الآية، أو السورة مع رقم الآية مثل: البقرة ٢٥٥، أو رقم الصفحة من ١ إلى ٦٠٤</p></div>');
}
const ayHTML = g => `<span class="ay ${PL && PL.g === g ? 'now' : ''} ${FOUND === g ? 'found' : ''}" data-do="ayah" data-g="${g}" role="button" tabindex="0">${A[g].w.map((w, i) => `<span${D.miss[g + ':' + i] ? ' class="miss"' : ''}>${w}</span>`).join(' ')} <span class="end">\u06DD${NA(A[g].a)}</span></span> `;
/* أسطر مصحف المدينة: كل سطر يبدأ وينتهي حيث يبدأ وينتهي في المطبوع، والخط يصغر ليسع السطر */
function linePage(p, gs) {
  const cut = new Set(); let n = 0; for (const c of LINES[p - 1]) { const k = parseInt(c, 36); if (k) cut.add(n += k); }
  let i = 0, h = '';
  const end = () => cut.has(++i) ? '<br>' : '';
  gs.forEach((g, q) => {
    const a = A[g]; if (a.a === 1) h += `${h ? '</div>' : ''}<div class="sname">سورة ${S[a.s - 1].name}</div>${a.s !== 1 && a.s !== 9 ? `<div class="q basm">${BASM}</div>` : ''}<div class="q l15">`; else if (!h) h = '<div class="q l15">';
    h += `<span class="ay ${PL && PL.g === g ? 'now' : ''} ${FOUND === g ? 'found' : ''}" data-do="ayah" data-g="${g}" role="button" tabindex="0">${a.w.map((w, k) => `<span class="t${D.miss[g + ':' + k] ? ' miss' : ''}">${w}${end()}</span>`).join(' ')} <span class="end t${D.mark === g ? ' stopm' : ''}">\u06DD${NA(a.a)}${end()}</span></span> `;
  });
  return h + '</div>';
}
function fitLines() {
  const pg = $('page'); if (!pg || !pg.querySelector('.l15')) return;
  const box = [...pg.querySelectorAll('.l15')], W = box[0].clientWidth - 8, rows = []; if (!W) return;
  pg.classList.add('fit'); pg.style.setProperty('--lq', '30px'); box.forEach(b => b.querySelectorAll('.t').forEach(t => { t.style.paddingInline = t.style.fontSize = ''; }));
  box.forEach(b => { let r = []; b.querySelectorAll('.t').forEach(t => { r.push(t); if (t.querySelector('br')) { rows.push(r); r = []; } }); if (r.length) rows.push(r); });
  const wide = rows.map(r => r[0].getBoundingClientRect().right - r[r.length - 1].getBoundingClientRect().left), top = wide.slice().sort((a, b) => a - b)[Math.floor((wide.length - 1) * .7)], f = Math.min(D.set.size, 30 * (W - 2) / top);
  pg.classList.remove('fit'); pg.style.setProperty('--lq', f + 'px');
  // آخر السورة والصفحتان الأوليان: السطر القصير يتوسط
  rows.forEach((r, i) => { const w = wide[i] * f / 30, z = w > W - 2 ? (f * (W - 2) / w / 1.025).toFixed(2) + 'px' : ''; r.forEach(t => { t.style.fontSize = z; }); if (w < W * .74 || D.page < 3) { const m = Math.max(0, (W - w * 1.04) / 2) + 'px'; r[0].style.paddingInlineStart = m; r[r.length - 1].style.paddingInlineEnd = m; } });
}
document.fonts?.ready.then(fitLines); addEventListener('resize', () => fitLines());
const markBtn = () => D.mark == null ? '' : `<button class="tool resume" data-do="resume">${I('mark')}<span><b>متابعة القراءة</b><small>${label(D.mark, D.mark)}</small></span></button>`;
const STOP = `<span class="stop" id="stop">${I('mark')}وصلت إلى هنا</span>`;
const madani = s => MADANI[s - 1] ? 'مدنية' : 'مكية';
VIEWS.mushaf = () => {
  const p = D.page, gs = PAGES[p], s = A[gs[0]].s; let h = '';
  gs.forEach(g => { if (A[g].a === 1) h += `${h ? '</div>' : ''}<div class="sname">سورة ${S[A[g].s - 1].name}<small>${madani(A[g].s)}، ${ayat(S[A[g].s - 1].len)}</small></div>${A[g].s !== 1 && A[g].s !== 9 ? `<div class="q basm">${BASM}</div>` : ''}<div class="q">`; else if (!h) h = '<div class="q">'; h += ayHTML(g) + (D.mark === g ? STOP : ''); });
  if (D.set.lines) h = linePage(p, gs);
  if (D.mark != null && D.mark === gs[0] - 1) h = STOP + h; // العلامة على آخر الصفحة السابقة
  const tool = (d, i, t, v, on) => `<button class="tool ${on ? 'on' : ''}" data-do="${d}">${I(i)}<span><b>${t}</b><small>${v}</small></span></button>`;
  view.innerHTML = `${markBtn()}<div class="sbox">${I('search')}<input id="sq" type="search" enterkeyhint="search" autocomplete="off" aria-label="البحث في القرآن" placeholder="آية أو سورة أو رقم صفحة" value="${esc(SQ)}"><button class="i" id="sclear" data-do="sclear" aria-label="مسح البحث" hidden>${I('x')}</button></div><div id="sres" hidden></div><div id="mbody"><div class="grid"><label>السورة<select data-ch="jsurah">${surahOpts(s)}</select></label><label>الجزء<select data-ch="jjuz">${opts(Array.from({ length: 30 }, (_, i) => [i + 1, 'الجزء ' + N(i + 1)]), A[gs[0]].juz)}</select></label></div>
  <div class="tools">${tool('ppage', PL ? 'stop' : 'play', PL ? 'إيقاف' : 'استماع', PL ? 'التلاوة تعمل' : 'لهذه الصفحة', PL)}${tool('reciter', 'user', 'القارئ', RECITERS[D.set.reciter])}${tool('repeat', 'loop', 'تكرار', 'كل آية ' + times(D.set.each))}${tool('hide', 'eye', HIDE ? 'إظهار النص' : 'إخفاء النص', HIDE ? 'اضغط الآية لكشفها' : 'لاختبار الحفظ', HIDE)}</div>
  <div class="card ${HIDE ? 'hid' : ''}" id="page">${h}</div></div>
  <div class="row nw sp" style="margin-top:14px"><button data-do="page" data-v="${p - 1}" ${p < 2 ? 'disabled' : ''}>السابقة</button><label style="width:110px"><input aria-label="رقم الصفحة" inputmode="numeric" data-ch="jpage" value="${N(p)}" style="text-align:center;margin:0"></label><button data-do="page" data-v="${p + 1}" ${p > 603 ? 'disabled' : ''}>التالية</button></div>
  <div class="row" style="margin-top:12px"><button data-do="start" data-f="${gs[0]}" data-t="${gs[gs.length - 1]}">تسميع الصفحة</button><button class="g" data-do="lines">${D.set.lines ? 'خط كبير' : 'أسطر المصحف'}</button><button class="g" data-do="signs" data-v="">${I('bulb')} معاني العلامات</button></div>
  <p class="soft small">لحفظ مكان الوقوف: الضغط على آخر آية قُرئت، ثم «وصلت إلى هنا». والضغط على أي آية يفتح أيضاً التفسير والاستماع والمتشابهات. الكلمات الحمراء أخطأ التسميع فيها سابقاً، ويزول لونها حين تُقرأ صحيحة.</p></div>`;
  drawSearch(); fitLines();
};
let tx = null;
view.addEventListener('touchstart', e => { tx = e.target.closest('#page') && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
view.addEventListener('touchend', e => { if (!tx) return; const dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1]; tx = null; if (Math.abs(dx) > 80 && Math.abs(dx) > 2 * Math.abs(dy)) turn(D.page + (dx > 0 ? 1 : -1)); });
function turn(p) { if (p < 1 || p > 604) return; FOUND = null; D.page = p; save(); render(); scrollTo(0, 0); }

let RC = null;
const modeText = () => D.set.stop ? 'يُسمع تنبيه، ولا يتقدّم التسميع حتى تُقرأ الكلمة صحيحة' : 'تتلوّن الكلمة بالأحمر، وتكمل القراءة بلا توقف';
const rangeForm = r => `<div class="grid"><label class="wide">السورة<select data-ch="rs">${surahOpts(r.s)}</select></label><label>من الآية<select data-ch="rf">${ayOpts(r.s, r.f)}</select></label><label>إلى الآية<select data-ch="rt">${ayOpts(r.s, r.t)}</select></label></div>`;
VIEWS.recite = () => {
  setTimeout(prewarm, 300);
  if (!RC) RC = { s: 1, f: 1, t: S[0].len }; // الفاتحة كاملة، والتغيير حر
  view.innerHTML = `<div class="rcv"><div class="rch"><h1>التسميع</h1><button class="g" data-do="help" aria-label="كيف يعمل التسميع؟">${I('quiz')}</button><button class="g" data-do="tab" data-v="miss">${I('mark')}<span>أخطائي</span>${missList().length ? `<span>(${N(missList().length)})</span>` : ''}</button></div>
  ${offCard()}<div class="card">${rangeForm(RC)}
  <h2 style="margin-top:10px" id="stl">عند الخطأ</h2><div class="modes" role="group" aria-labelledby="stl">${[[1, 'الوقوف عند الخطأ'], [0, 'تعليم الخطأ']].map(([v, t]) => `<button data-do="setstop" data-v="${v}" aria-pressed="${!!v === D.set.stop}"><b>${t}</b></button>`).join('')}</div><p class="modep" id="modep" aria-live="polite">${modeText()}</p>
  <button class="p" style="width:100%;margin-top:12px" data-do="startrc">${I('mic')}بدء التسميع</button>
  <label class="chk"><input type="checkbox" data-ch="aid" ${D.set.aid === 'first' ? 'checked' : ''}>إظهار أول كلمة من كل آية للمساعدة</label>
  <label class="chk"><input type="checkbox" data-ch="flow" ${D.set.flow ? 'checked' : ''}>الانتقال وحده إلى السورة التالية</label>
  ${Off.judge() ? `<label class="chk"><input type="checkbox" data-ch="haraka" ${D.set.haraka ? 'checked' : ''}>فحص الحركات (تجريبي)</label>` : ''}</div>
  ${clip ? `<div class="card"><h2>تسجيلك</h2><audio controls src="${clip}" style="width:100%;margin-top:10px"></audio></div>` : ''}
  ${!isSecureContext ? `<p class="soft">${NOSAFE}</p>` : Off.can() ? '' : `<p style="color:var(--bad)">هذا المتصفح لا يدعم التسميع بالصوت. جرّب ${BR}.</p>`}</div>`;
};

/* ---------- التسميع بالصوت: نموذج يعمل على الجهاز نفسه ---------- */
let OFFP = null, OFFH = null; // نسبة التنزيل، وهل الملفات محفوظة على الجهاز
// إن نقصت الملفات (أول مرة أو تنزيل لم يكتمل) تظهر بطاقة تنزيلها
const offCheck = () => Off.has().then(h => { const was = OFFH; OFFH = h; if (was !== h && !SS && $('offc')) render(); return h; }, () => { });
setTimeout(() => Off.can() && offCheck());
const offCard = () => `<div id="offc">${Off.can() && (OFFH === false || OFFP !== null) ? `<div class="card"><h2>التسميع بالصوت</h2>${OFFP !== null ? `<p class="soft">جارٍ التنزيل. تبقى هذه الصفحة مفتوحة حتى يكتمل.</p><div class="bar"><i id="offb" style="width:${OFFP}%"></i></div>` : `<p class="soft">${DLTEXT}</p><button class="p" style="width:100%;margin-top:10px" data-do="offget">تنزيل ملفات التسميع</button>`}</div>` : ''}</div>`;
const DLTEXT = 'تُنزَّل ملفاته مرة واحدة، ثم يعمل بلا إنترنت. الحجم نحو ٢٣٠ ميغابايت، والأفضل على الواي فاي.';
// إن أُغلقت الصفحة قسراً أثناء تحميل النموذج فقد لا يتحمّله الجهاز، فلا يُحمَّل وحده بعدها، بل عند ضغط الميكروفون
const GUARD = 'tasmee-smart-loading';
let WARM = false, WEAK = false; // أول تشغيل للنموذج أبطأ، فيُشغَّل مرة على صمت قبل القراءة
function smartLoad() { localStorage.setItem(GUARD, '1'); const done = () => localStorage.removeItem(GUARD); return Off.ask({ warm: !WARM }).then(() => { if (!WARM) Off.jask({ warm: true }).catch(() => { }); WARM = true; done(); }, e => { done(); throw e; }); }
const prewarm = () => { if (OFFH && !WARM && !WEAK) smartLoad().catch(() => { }); };
addEventListener('pagehide', () => localStorage.removeItem(GUARD));

/* ---------- جلسة التسميع ---------- */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const BR = IOS ? 'سفاري' : 'كروم';
const NOSAFE = 'الميكروفون لا يعمل على هذا الرابط التجريبي، ويحتاج رابطاً آمناً (https). يمكن التسميع الآن بزر «إظهار الآية»';
const phons = (g, i) => Phon.word(A[g].u[i], A[g].a <= 2 && Core.muqName(A[g].c[i].replace(/ /g, '')) ? A[g].c[i].replace(/ /g, '') : null);
const sessWords = (f, t) => {
  const W = [];
  for (let g = f; g <= t; g++) A[g].w.forEach((x, i) => W.push({ g, i, x, p: phons(g, i) }));
  return W;
};
function startSession(f, t, flow) {
  stopPlay(); sheet.close(); clip = null;
  const W = sessWords(f, t);
  SS = { f, t, f0: f, t0: t, flow: !!flow, W, st: Array(W.length).fill(''), err: new Set(), chk: new Set(), pos: 0, tries: 0, res: [], words: 0, voice: false, on: false, done: false, h: [], hp: 0, jh: [], jk: 0, no: 0, jno: 0, fin: null };
  prewarm(); // تجهيز النموذج قبل الضغط على الميكروفون
  render(); scrollTo(0, 0); setTimeout(pbook, 600);
  // تنبيه الذكاء الاصطناعي يظهر قبل أول استعمال، ويبقى في صفحة المساعدة
  if (!D.set.helped || Off.judge() && !D.set.ai) { D.set.helped = D.set.ai = true; save(); SH.help(); }
}
// نص التنبيه من أصحاب نموذج المعلّم القرآني كما كتبوه، ورخصته توجب العربية مع لغة الواجهة
const aiNote = () => !Off.judge() ? '' : `<div class="ainote"><p lang="ar" dir="rtl">هذا المعلّم القرآني نموذج ذكاء اصطناعي قد يخطئ؛ فهو للإعانة فقط ولا يُعتمد عليه، وليس بديلاً عن معلّمٍ مُتقِنٍ مُجاز؛ لأنّ القرآن لا يُؤخذ إلا بالمشافهة.</p>${LANG === 'en' ? '<p lang="en" dir="ltr">This Quranic Teacher is an artificial-intelligence model that may make mistakes. It is intended for assistance only and must not be relied upon. It is not a replacement for a proficient, authorized teacher, because the Quran is only received through oral transmission (mushafahah).</p>' : LANG === 'tr' ? '<p lang="tr" dir="ltr">Bu Kur’an Öğretmeni, hata yapabilecek bir yapay zekâ modelidir. Yalnızca yardım amaçlıdır ve ona güvenilmemelidir. Kur’an yalnızca sözlü aktarım (müşafehe) yoluyla alındığından, ehil ve icazetli bir öğretmenin yerini tutmaz.</p>' : ''}</div>`;
// الوضع المختار ظاهر أثناء التسميع، والضغط عليه يبدّله
const modeName = () => `<span>عند الخطأ:</span> <b>${D.set.stop ? 'الوقوف مع تنبيه' : 'تعليم بالأحمر فقط'}</b> <u>تغيير</u>`;
function drawSession() {
  const s = SS;
  let h = '', g = -1, p = 0; s.pg = 0;
  // كل صفحة من المصحف في بطاقة وحدها، والتالية لا تُفتح حتى تنتهي التي قبلها
  const top = x => `<div class="card sheetpage" data-pg="${x.page}" hidden><div class="row nw sp chips"><span>سورة ${S[x.s - 1].name}</span><span class="pgn">صفحة ${N(x.page)}</span><span>الجزء ${N(x.juz)}</span></div><div class="q">`;
  s.W.forEach((w, k) => {
    if (A[w.g].page !== p) { h += (p ? '</div></div>' : '') + top(A[w.g]); p = A[w.g].page; }
    if (w.g !== g) { g = w.g; if (A[g].a === 1) h += `</div><div class="sname">سورة ${S[A[g].s - 1].name}</div>${A[g].s !== 1 && A[g].s !== 9 ? `<div class="q basm">${BASM}</div>` : ''}<div class="q">`; }
    h += `<span class="w" id="w${k}" data-do="word" data-k="${k}">${w.x}</span> `;
    if (k === s.W.length - 1 || s.W[k + 1].g !== g) h += `<span class="end">\u06DD${NA(A[g].a)}</span> `;
  });
  view.innerHTML = `<div class="row nw sp"><h1 style="font-size:1.15rem">${label(s.f, s.t)}</h1><button class="g" data-do="quit">إنهاء</button></div><button class="g modeb" data-do="flipstop" id="modeb">${modeName()}</button><div class="bar" style="margin-top:8px"><i id="sbar"></i></div><div class="row nw snav"><button class="g" data-do="spage" data-v="-1">${I('prev')}السابق</button><button class="g" data-do="peek" id="peekb"></button><button class="g" data-do="spage" data-v="1">التالي${I('next')}</button></div>${h}</div></div>
  <div class="row"><button class="g" style="margin:14px auto 0" data-do="record" id="rec">تسجيل صوتي</button></div>
  <div style="height:130px"></div><div class="dock"><div>${s.back ? `<div class="jumped" id="jumped"><span>انتقلت إلى ${label(s.f, s.f)}</span><button data-do="goback">${I('prev')}<b>رجوع إلى ${label(s.back.g, s.back.g)}</b></button></div>` : ''}<div class="heard" id="heard" role="status"></div><div class="row nw" style="align-items:flex-end">
  <button class="grow big" data-do="hintw">${I('bulb')}كلمة مساعدة</button>
  <div class="micbox"><button class="mic" id="mic" data-do="mic" aria-label="بدء الاستماع">${I('mic')}</button><span id="mict">اضغط واقرأ</span></div>
  <button class="grow big" data-do="showa">${I('eye')}إظهار الآية</button></div></div></div>`;
  peekUI(); paint(); heard(isSecureContext && Off.can() ? 'اضغط الميكروفون ثم اقرأ' : 'القراءة غيباً، ثم «إظهار الآية» للمقارنة');
}
// إظهار الصفحة باختيار القارئ: النص يبقى خفيفاً، والكلمة تثبت حين تُقرأ
function peekUI() { const b = $('peekb'); if (!b) return; b.innerHTML = I('eye') + (SS.peek ? 'إخفاء الصفحة' : 'إظهار الصفحة'); b.setAttribute('aria-pressed', !!SS.peek); view.querySelectorAll('.sheetpage').forEach(e => e.classList.toggle('peek', !!SS.peek)); view.querySelectorAll('.w.h').forEach(e => SS.peek ? e.removeAttribute('aria-hidden') : e.setAttribute('aria-hidden', 'true')); }
// الصفحة السابقة أو التالية قبل إتمام الحالية. وما قُرئ من صفحة لم تكتمل يعود كما كان عند الرجوع إليها
function sessPage(d) {
  const s = SS, at = Math.min(s.pos, s.W.length - 1), p = A[s.W[at].g].page, q = p + d > 604 ? 1 : p + d < 1 ? 604 : p + d;
  book(); save(); s.keep ||= new Map(); s.keep.delete(p);
  const now = leaveAt(snap()); if (s.pos < s.W.length && s.st.some((x, k) => x && A[s.W[k].g].page === p)) s.keep.set(p, now);
  const b = s.keep.get(q), g = PAGES[q][0], l = PAGES[q][PAGES[q].length - 1], e = S[A[l].s - 1];
  if (b) restore(b);
  else passage(g, g >= s.f && g <= s.t ? s.t : e.first + e.len - 1);
  s.flow = true; s.turn = 0; s.jno = (s.no || 0) + 2; s.deaf = performance.now() + 700;
  if (sheet.open) sheet.close();
  render(); if (!b) scrollTo(0, 0); micUI(); heard(s.on ? 'أسمعك، تابع القراءة' : isSecureContext && Off.can() ? 'اضغط الميكروفون ثم اقرأ' : 'القراءة غيباً، ثم «إظهار الآية» للمقارنة');
}
const heard = t => { const e = $('heard'); if (e) e.textContent = t; };
function paint(live, soft, soon) {
  const s = SS, seen = new Set(live || []), sf = new Set(soft || []), pos = s.pos + seen.size;
  s.W.forEach((w, k) => {
    const e = $('w' + k); if (!e) return;
    const v = s.st[k] === 'skip' ? '' : s.st[k] ? (s.err.has(k) ? 'bad' : s.st[k]) : seen.has(k) ? sf.has(k) ? 'bad' : 'ok' : '', aid = D.set.aid === 'first' && w.i === 0;
    const cls = 'w ' + (v ? v + ' tap' : aid ? '' : 'h') + (s.chk.has(k) || s.vw?.has(k) && v && v !== 'bad' ? ' chk' : !v && s.err.has(k) ? ' miss' : '') + (s.st[k] === 'skip' && !v ? ' tap' : '') + (k === soon && !v ? ' soon' : k === pos && !v && !aid ? ' cur' : '');
    // الكلمة في مكانها من السطر من أول الجلسة، شفافة إلى أن تُقرأ، فلا تتحرك السطور
    if (e.className !== cls) { e.className = cls; v || aid || k === soon || s.peek ? e.removeAttribute('aria-hidden') : e.setAttribute('aria-hidden', 'true'); }
  });
  // تابع القراءة في الموضع الجديد: اختاره، فيختفي زر الرجوع
  if (s.back && s.pos < s.W.length && (s.pos >= 12 || s.pos >= 8 && s.W[s.pos].g !== s.f)) { s.back = null; $('jumped')?.remove(); }
  $('sbar').style.width = 100 * pos / s.W.length + '%';
  const at = Math.min(pos, s.W.length - 1), pg = A[s.W[at].g].page;
  if (pg > s.pg) { // صفحة جديدة: تظهر من أولها
    const was = s.pg; s.pg = pg; view.querySelectorAll('[data-pg]').forEach(e => { e.hidden = +e.dataset.pg > pg; });
    if (was) { const e = view.querySelector(`[data-pg="${pg}"]`); e.classList.add('fresh'); s.turn = performance.now() + 1300; setTimeout(() => { if (SS === s && e.isConnected) scrollBy({ top: e.getBoundingClientRect().top - 66, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 500); }
  }
  if (performance.now() < s.turn) return;
  const c = $('w' + at), r = c.getBoundingClientRect();
  if (r.top > innerHeight - ($('mic')?.closest('.dock').offsetHeight || 130) - 90 || r.top < 100) scrollBy({ top: r.top - innerHeight * .35 });
}
// كشف كلمات بطلب من القارئ (تلميح أو إظهار الآية)
function reveal(n, kind) { while (n-- > 0 && SS.pos < SS.W.length) SS.st[SS.pos++] = kind; SS.tries = 0; SS.sus = null; SS.jh = []; SS.jr = []; SS.jk = SS.pos; if (SS.on && SS.held != null) heard('أسمعك، تابع القراءة'); if (SS.pos >= SS.W.length && SS.voice) return advance(); paint(); }
// ما ثبت نطقه صحيحاً ينكشف من نص المصحف، ويتوقف التسميع عند أول خطأ حتى يُعاد صحيحاً
// الخطأ المؤكد أحمر ويُحسب، والكلمة التي لم يُسمع بعضها منقّطة للتأكد ولا تُحسب
function mark(s, r) {
  const c = new Set(r.chk || []); r.ok.forEach(k => { s.st[k] = 'ok'; if (s.peek) (s.eyes ||= new Set()).add(s.W[k].g); }); r.skip.forEach(k => s.st[k] = 'skip');
  [...r.soft, ...r.skip].forEach(k => c.has(k) && !s.err.has(k) ? s.chk.add(k) : s.err.add(k));
}
// تنبيه قصير عند الخطأ، ولا يُسمع أثناءه حتى لا يدخل صوته في التلاوة
let BX = null;
function beep() {
  navigator.vibrate?.(120);
  try {
    BX ||= new (window.AudioContext || window.webkitAudioContext)(); BX.resume?.();
    const o = BX.createOscillator(), g = BX.createGain(), t = BX.currentTime; o.frequency.value = 440; o.connect(g); g.connect(BX.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .02); g.gain.setValueAtTime(.35, t + .14); g.gain.linearRampToValueAtTime(0, t + .18); o.start(t); o.stop(t + .2);
  } catch { }
}
/* وضعان يختارهما القارئ: «الوقوف عند الخطأ»، و«تعليم الخطأ» الذي يلوّن الكلمة ويترك القراءة تمضي */
const flag = k => { const s = SS; s.err.add(k); s.chk.delete(k); heard('عُلّمت الكلمة بالأحمر. تابع القراءة'); };
/* الوقوف عند الخطأ: يُسمع التنبيه ولا يتقدّم التسميع حتى تُقرأ الكلمة صحيحة، أو تُطلب «كلمة مساعدة».
   وما قاله القارئ قبل أن ينتبه يُترك، ولا يتكرر التنبيه له */
function hold(k) {
  const s = SS, now = performance.now(), again = s.held === k;
  for (let i = k; i < s.W.length && (i === k || s.st[i]); i++) { s.st[i] = ''; if (i > k) { s.err.delete(i); s.chk.delete(i); } } // ما ظهر بعد الخطأ قبل أن يلحق به الفاحص
  if (Off.trace) Off.trace('[' + s.W[k].x + ']');
  s.vb = s.va = null; s.vp = null; for (const i of s.vw || []) if (i >= k) s.vw.delete(i);
  s.sus = null; s.jq = 0; s.fin = null; s.jh = []; s.jr = []; s.jk = k; s.jno = (s.no || 0) + 2;
  s.pos = k; s.err.add(k); s.chk.delete(k); s.tries = 0; s.h = []; s.hp = 0; s.cand = null;
  if (!again) { s.held = k; s.heldN = 0; }
  if (!again || now - s.heldT > 2200) { s.heldN++; s.heldT = now; s.deaf = now + 450; beep(); }
  heard(s.heldN > 2 ? 'إن كانت قراءتك صحيحة ولم تُسمع، فاضغط «كلمة مساعدة» ثم اضغط الكلمة لإزالة الخطأ' : 'هنا خطأ. أعد القراءة من الموضع الأحمر، أو اضغط «كلمة مساعدة»');
  paint();
}
function commit(r, unsure) {
  const s = SS, moved = r.ok.length > 0;
  mark(s, r); s.pos = r.pos; if (moved) s.tries = 0;
  if (s.pos >= s.W.length && s.voice) {
    if (!Off.judge() || s.jk >= s.W.length) { s.fin = {}; return past(); }
    // آخر كلمة في السورة: لا تُفتح التالية حتى يفحصها الفاحص، وأقصى الانتظار ثلاث ثوان
    const w = s.W, z = s.fin = {}; setTimeout(() => { if (SS === s && s.W === w && s.fin === z && !s.done) past(); }, 3000); paint(); return;
  }
  // خطأ مؤكد: كلمة مكان كلمة أو إسقاط. وما لم يتضح يُطلب إعادته مرة قبل أن يُعدّ خطأ
  const stray = !r.miss && r.left > 0; let bad = r.miss && !unsure;
  if (!bad && (r.miss || stray)) bad = ++s.tries >= 2 || (stray && moved && r.left >= 3);
  if (bad && D.set.stop) return hold(s.pos);
  if (bad) { flag(s.pos); s.tries = 0; }
  else if (r.miss || stray) heard('لم تتضح الكلمة. أعد من الموضع المحدّد');
  else if (r.chk?.length && [...r.soft, ...r.skip].every(k => r.chk.includes(k))) heard('تابع القراءة. الكلمة المنقّطة لم تُسمع بوضوح، وقد تكون صحيحة');
  else heard('أسمعك، تابع القراءة');
  paint();
}
/* الانتقال مع القارئ: إن قرأ بداية آية أو سورة أخرى فُتحت له، ومعها زر يرجعه إلى موضعه */
// بين آيات متطابقة البداية: التي في السورة نفسها بعد الموضع، وإلا بداية سورة وحيدة، وإلا ينتظر كلمة أخرى
const nearest = l => { const s = SS, c = s.W[s.pos].g, same = l.filter(g => A[g].s === A[c].s), f = same.find(g => g > c), st = l.filter(g => A[g].a <= 2); return f ?? (same.length === 1 ? same[0] : st.length === 1 ? st[0] : null); };
function jump(g, r) {
  const s = SS; mark(s, r); s.pos = r.pos;
  const b = snap(), back = s.back || b;
  book(); save();
  leaveAt(b); passage(g, S[A[g].s - 1].first + S[A[g].s - 1].len - 1); s.back = back;
  if (sheet.open) sheet.close();
  render(); scrollTo(0, 0); micUI(); heard('أسمعك، تابع القراءة');
}
function passage(f, t) { Object.assign(SS, { vb: null, va: null, vw: null, vp: null, old: null, eyes: null, seen: 0, re: 0, sus: null, fin: null, jh: [], jr: [], jk: 0, f, t, W: sessWords(f, t), err: new Set(), chk: new Set(), pos: 0, tries: 0, cand: null, back: null, held: null, h: [], hp: 0 }); SS.st = Array(SS.W.length).fill(''); }
// حال الموضع كما هو: ما ظهر من الصفحة وما عليه من علامات، ومعه الآيات التي حُسبت فلا تُحسب مرتين
function snap() { const s = SS, old = new Set(s.old); s.W.forEach((w, k) => { if (k < s.pos && (k === s.W.length - 1 || s.W[k + 1].g !== w.g)) old.add(w.g); }); return { g: s.W[Math.min(s.pos, s.W.length - 1)].g, f: s.f, t: s.t, st: s.st, err: s.err, chk: s.chk, vw: s.vw, pos: s.pos, old, eyes: s.eyes }; }
function restore(b) { const s = SS; passage(b.f, b.t); s.st = b.st.slice(); s.err = new Set(b.err); s.chk = new Set(b.chk); s.vw = new Set(b.vw || []); s.pos = s.jk = b.pos; s.old = new Set(b.old); s.eyes = b.eyes && new Set(b.eyes); }
// الأماكن التي تركها القارئ بالترتيب، ويعود إليها زر الرجوع واحداً واحداً
const leaveAt = b => { const l = SS.trail ||= []; l.push(b); if (l.length > 40) l.shift(); return b; };
function goBack(b) {
  const s = SS, l = s?.trail || []; b = b?.st ? b : s?.back; if (!b) return; book(); save();
  const i = l.indexOf(b); if (i >= 0) l.length = i;
  s.keep?.delete(A[b.g].page); restore(b); s.turn = 0; s.jno = (s.no || 0) + 2; s.deaf = performance.now() + 700; // بقية ما قُرئ قبل الضغط
  if (sheet.open) sheet.close();
  render(); micUI(); heard(s.on ? 'أسمعك، تابع القراءة' : 'التسميع متوقف مؤقتاً');
}
// زر الرجوع في الجوال أثناء التسميع. يعيد نعم إن بقي القارئ في التسميع
function onBack() {
  if (!SS) return false;
  if (sheet.open) { sheet.close(); return true; }
  if (SS.trail?.length) { goBack(SS.trail[SS.trail.length - 1]); return true; }
  if (SS.pos || SS.res.length) { DO.quit(); return true; }
  return false;
}
/* النموذج يعيد أصواتاً متصلة، فتُتابَع التلاوة صوتاً صوتاً. الكلمة تظهر خفيفة عند نطقها وتثبت حين تكتمل صحيحة */
let PB = null;
const pbook = () => PB ||= Phon.book(A.map((a, g) => a.w.slice(0, 16).map((_, i) => phons(g, i))), g => A[g].a > 1);
function ptarget(r) {
  const s = SS, w = s.W[s.pos], c = w.g, l = Phon.locate(s.h, pbook()).filter(x => x.g !== c && !(s.held === s.pos && x.g > c && x.g <= c + 5) && !(x.g === c + 1 && w.i > 0) && (A[x.g].a <= 2 || x.n >= 12 || x.all));
  const g = l.length === 1 ? l[0].g : l.length ? nearest(l.map(x => x.g)) : null; if (g == null) return null;
  const x = l.find(y => y.g === g); let i0 = x.i0;
  // الآية الأولى القصيرة قبلها (الحروف المقطعة أو البسملة) تُعرض معها إن قُرئت
  if (A[g].a === 2) { const W = sessWords(g - 1, g - 1); if (Phon.track(s.h.slice(0, i0), W, 0).pos >= W.length) return { g: g - 1, i0: 0 }; }
  return { g, i0 };
}
// انتهى فحص آخر السورة: تُفتح التالية، وما سُمع من أولها يُحفظ لها
function past() { if (SS.sus) for (const k of SS.sus.keys()) SS.sus.set(k, -9e9);
  if (suspects(null)) return;
  // آخر كلمة لا يأتي بعدها ما يؤكدها، فتُسمع مرة ثانية قبل الانتقال
  { const s = SS, W = s.W, e = W.length - 1;
    if (Off.judge() && !s.re && s.st[e] === 'ok' && !s.err.has(e)) {
      s.re = 1; const go = r => { if (SS !== s || s.W !== W || s.done || s.re !== 1) return; s.re = 2;
        if (r) { const h = [], z = []; r.p.forEach((c, i) => { const x = Phon.heard([c])[0]; if (x) { h.push(x); z.push([Phon.heard([r.alt[i]?.[0] || '<'])[0] || '', r.alt[i]?.[1] || 0]); } });
          if (Off.trace) Off.trace('R' + r.p.join('') + ' ');
          if (h.length && Phon.judge(h, W, Math.max(0, e - 2), true, z).bads.includes(e)) { if (D.set.stop) return hold(e); flag(e); } }
        past(); };
      Off.again().then(go, () => go()); setTimeout(go, 3000); return;
    }
    if (s.re === 1) return; }
  // خطأ في آخر كلمة: تبقى حمراء أمام القارئ لحظة قبل فتح السورة التالية
  const s = SS, now = performance.now(); if (!D.set.stop && s.err.has(s.W.length - 1)) {
    if (!s.seen) { s.seen = now; paint(); heard('خطأ في آخر كلمة، وعُلّمت بالأحمر'); const w = s.W; setTimeout(() => { if (SS === s && s.W === w && !s.done) past(); }, 2600); return; }
    if (now - s.seen < 2500) return;
  }
  const h = SS.h, j = SS.jh, z = SS.ja; advance(); if (SS && !SS.done) { SS.h = h; SS.jh = j; SS.ja = z; onPhones([], false); } }
/* فاحص الحروف: النموذج الأول يتابع القراءة ويُظهر الكلمات، وهذا يتأكد من حروفها. حرف بيّن الإبدال يوقف القارئ، والشك الخفيف نقاط ذهبية */
// يعيد نعم إن أوقف التسميع عند كلمة
function suspects(r) {
  const s = SS; if (!s.sus) return false;
  for (const [k, t] of [...s.sus].sort((a, b) => a[0] - b[0])) {
    if (r?.clean.includes(k)) s.sus.delete(k);
    else if (r && r.to > k || performance.now() - t > 2500) { s.sus.delete(k); if (s.err.has(k)) continue; if (r?.light.includes(k) && !r.bads.includes(k) || s.chk.has(k)) { s.chk.add(k); paint(); continue; } /* كلا النموذجين متردد: للتأكد لا خطأ */ if (D.set.stop) { hold(k); return true; } flag(k); paint(); }
  }
  return false;
}
function onJudge(p, quiet, no, alt = []) {
  const s = SS; if (!s || s.done || no <= (s.jno || 0)) return;
  if (Off.trace) Off.trace('J' + p.map((c, i) => c + (alt[i]?.[1] > .08 ? '(' + alt[i][0] + Math.round(alt[i][1] * 100) + ')' : '') + (alt[i]?.[3] != null ? '{' + alt[i][3].toFixed(1) + '}' : '')).join('') + (quiet ? '.' : '_'));
  // مع ضجيج المكان لا يظهر السكوت في الصوت، فيُعرف من أن الفاحص لم يسمع حرفاً جديداً نحو ثانية
  s.jq = p.length ? 0 : (s.jq || 0) + 1; quiet = quiet && !p.length || s.jq >= 4;
  if (!s.jh.length) s.ja = [];
  p.forEach((c, i) => { const h = Phon.heard([c])[0]; if (h) { s.jh.push(h); s.ja.push([Phon.heard([alt[i]?.[0] || '<'])[0] || '', alt[i]?.[1] || 0]); } });
  if (s.jh.length > 90) { s.jh = s.jh.slice(-60); s.ja = s.ja.slice(-60); s.jk = Math.max(s.jk, Math.min(s.pos, s.W.length) - 6, 0); }
  // كلمة مضت ثم أعادها القارئ وغلط فيها: يُفحص كل ما قيل بين سكتتين على ما مضى أيضاً
  if (D.set.haraka) onVowels(p, alt, quiet);
  s.jr ||= []; if (!s.jr.length) s.j0 = s.jk;
  p.forEach((c, i) => { const h = Phon.heard([c])[0]; if (h) s.jr.push([h, [Phon.heard([alt[i]?.[0] || '<'])[0] || '', alt[i]?.[1] || 0]]); }); s.jr = s.jr.slice(-60);
  if (quiet && s.jr.length) {
    const k = Phon.again(s.jr.map(x => x[0]), s.W, s.j0, s.jr.map(x => x[1])); s.jr = [];
    if (k != null && k < s.pos && s.st[k] === 'ok' && !s.err.has(k)) { if (D.set.stop) return hold(k); flag(k); paint(); }
  }
  if (!s.jh.length || s.jk >= s.W.length) return void suspects(null);
  const r = Phon.judge(s.jh, s.W, s.jk, quiet, s.ja);
  if (D.set.stop && r.bad != null && r.bad <= s.pos && r.bad < s.W.length && !['hint', 'shown'].includes(s.st[r.bad])) return hold(r.bad);
  if (!D.set.stop) for (const k of r.bads) if (k < s.pos && s.st[k] === 'ok' && !s.err.has(k)) { flag(k); paint(); }
  if (suspects(r)) return;
  for (const k of r.light) if (k < s.pos && s.st[k] === 'ok' && !s.err.has(k)) s.chk.add(k);
  // لا يسبق الفاحص المتابعة إلا بكلمة
  if (r.to > s.jk && r.to <= s.pos) { s.jk = r.to; s.jh = s.jh.slice(r.used); s.ja = s.ja.slice(r.used); }
  if (r.light.length) paint();
  if (s.fin && s.jk >= s.W.length) past();
}
/* فحص الحركات (خيار): كلمة قُرئت فيها فتحة أو ضمة أو كسرة مكان غيرها تُعلّم بنقاط ذهبية للتأكد، بلا تنبيه ولا توقف */
const VFREE = new Set([gid(30, 54)]); // ﴿ضَعۡفٖ﴾ في الروم: لحفص فيها الفتح والضم
function onVowels(p, alt, quiet) {
  const s = SS; s.vb ||= []; s.va ||= []; s.vw ||= new Set(); s.vp ||= new Set();
  s.vb.push(...p); s.va.push(...p.map((_, i) => alt[i] || null)); if (s.vb.length > 110) { s.vb = s.vb.slice(-80); s.va = s.va.slice(-80); }
  if (p.length || s.vp.size) {
    const r = p.length ? Phon.vowels(s.vb, s.va, s.W, s.pos - 14, s.pos + 4) : { bad: [], ok: [] };
    r.ok.forEach(k => { s.vp.delete(k); if (s.vw.delete(k)) paint(); }); // أعادها صحيحة
    r.bad.forEach(k => { if (!VFREE.has(s.W[k].g)) s.vp.add(k); });
    let n = 0; for (const k of [...s.vp]) if (k < s.pos) { s.vp.delete(k); if (s.st[k] === 'ok' && !s.err.has(k) && !s.vw.has(k)) { s.vw.add(k); n++; } }
    if (n) { paint(); heard('تأكّد من الحركة في الكلمة المنقّطة، ثم تابع'); }
  }
  if (quiet) { s.vb = []; s.va = []; }
}
function onPhones(p, pause, no) {
  let s = SS; if (!s || s.done) return; if (no) s.no = no; if (performance.now() < s.deaf) return;
  if (Off.trace && no) Off.trace(p.join('') + (pause ? '.' : ' '));
  s.h.push(...Phon.heard(p)); if (s.fin) return; if (s.h.length > 160) { const n = s.h.length - 110; s.h = s.h.slice(n); s.hp = Math.max(0, s.hp - n); }
  if (!s.h.length) return;
  let r = Phon.track(s.h, s.W, s.pos, s.tries > 0);
  // إعادة بعد سكتة: ما قيل قبلها لا يمنع قبول الصحيح بعدها
  if (r.pos === s.pos && s.hp && s.hp < s.h.length) { const x = Phon.track(s.h.slice(s.hp), s.W, s.pos, s.tries > 0); if (x.pos > s.pos) { s.h = s.h.slice(s.hp); r = x; } }
  if (r.pos > s.pos) {
    const wrong = [...r.soft, ...r.skip].filter(k => !r.chk.includes(k));
    // ما شك فيه النموذج الأول يحكم فيه الفاحص حين يصل إليه، فلا يُنبَّه على كلمة سمعها الفاحص كاملة صحيحة
    if (wrong.length && Off.judge() && s.jk <= Math.min(...wrong)) {
      const now = performance.now(), no = new Set(wrong); s.sus ||= new Map(); wrong.forEach(k => s.sus.set(k, now));
      r = { ...r, ok: [...new Set([...r.ok, ...wrong])], soft: r.soft.filter(k => !no.has(k)), skip: r.skip.filter(k => !no.has(k)) }; wrong.length = 0;
    }
    if (wrong.length && D.set.stop) { const e = Math.min(...wrong), cut = l => l.filter(k => k < e); mark(s, { ok: cut(r.ok), soft: cut(r.soft), skip: cut(r.skip), chk: cut(r.chk) }); return hold(e); }
    const h = s.h.slice(r.used); s.cand = null;
    commit({ ...r, miss: false, left: 0 }, true); if (wrong.length && SS === s && !s.done) heard('عُلّمت الكلمة بالأحمر. تابع القراءة');
    if (!SS || SS.done) return;
    SS.h = h; SS.hp = 0; if (SS.pos && r.live != null) paint(null, null, r.live); return;
  }
  if (!r.back && (r.stray >= 8 || r.miss)) {
    const x = ptarget(r), was = s.cand; s.cand = x ? x.g : null;
    if (x && (pause || was === x.g)) { const h = s.h.slice(x.i0); jump(x.g, { ok: [], soft: [], skip: [], pos: s.pos }); SS.h = h; return onPhones([], false); }
  }
  if (pause) { // سكت القارئ ولم تكتمل الكلمة المنتظرة
    const n = s.h.length - s.hp, last = s.h.slice(s.hp); s.hp = s.h.length;
    if (!r.back && Phon.slip(last, s.W[s.pos].p)) {
      if (D.set.stop) return hold(s.pos);
      const k = s.pos; s.h = []; s.hp = 0; return commit({ ok: [k], soft: [k], skip: [], chk: [], pos: k + 1, miss: false, left: 0 }, true);
    }
    if (!r.back && n >= 4) return commit({ ok: [], soft: [], skip: [], pos: s.pos, miss: r.miss, left: 1 }, true);
  }
  paint(null, null, r.live);
}
// نهاية المقطع: تُحفظ نتيجته، ثم تُفتح السورة التالية وحدها والميكروفون يعمل
function advance() {
  const s = SS, f = s.t + 1 < A.length ? s.t + 1 : 0; // بعد الناس يعود إلى الفاتحة، فلا ينقطع التسميع
  if (!s.flow) return finish();
  book(); save();
  passage(f, S[A[f].s - 1].first + S[A[f].s - 1].len - 1);
  if (sheet.open) sheet.close();
  render(); scrollTo(0, 0); micUI(); heard(A[f].a === 1 ? 'أحسنت. الآن سورة ' + S[A[f].s - 1].name : 'أسمعك، تابع القراءة');
}
let rec = null, WL = null;
// تبقى الشاشة مضاءة ما دام التسميع يعمل، فإن انطفأت يتوقف الميكروفون
async function awake() { try { if (window.Native) return Native.awake(!!(SS && SS.on)); if (!WL) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', () => { WL = null; }); } if (!SS || !SS.on) WL?.release(); } catch { } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && SS && SS.on) awake(); });
function micOn() {
  if (!isSecureContext) { heard(NOSAFE); return; }
  if (!Off.can()) return toast('التسميع بالصوت غير مدعوم في هذا المتصفح. جرّب ' + BR);
  if (OFFP !== null) return heard('جارٍ التنزيل. تبقى هذه الصفحة مفتوحة حتى يكتمل.');
  if (OFFH === false) return SH.smart();
  if (OFFH === null) return void offCheck().then(h => { if (h !== undefined && SS && !SS.on) micOn(); });
  if (MR) stopRecord();
  const s = SS; s.on = s.voice = true; s.h = []; s.hp = 0; s.sus = null; s.jh = []; s.jr = []; s.jk = s.pos; s.no = s.jno = 0; micUI(); heard('جارٍ التجهيز، لحظات'); awake();
  const mine = () => SS === s && !s.done;
  const r = rec = Off.listen({
    ready: () => rec === r && heard('أسمعك، تفضّل بالقراءة'),
    lost: () => { if (rec === r && mine() && s.on) micOn(); },
    heard: (p, pause, no) => { if (mine()) onPhones(p, pause, no); },
    judged: (p, quiet, no, alt) => { if (mine()) onJudge(p, quiet, no, alt); },
    error: k => { if (!mine()) return; toast(k === 'denied' ? 'لم يُسمح باستخدام الميكروفون. يمكن السماح به من إعدادات المتصفح' : k === 'nomic' ? 'لا يوجد ميكروفون موصول' : 'تعذّر تشغيل التسميع بالصوت على هذا الجهاز. يمكن التسميع بزر «إظهار الآية»'); if (rec === r) micOff(); }
  });
}
function micOff() { if (window.Native) Native.awake(false); const r = rec; rec = null; WL?.release().catch(() => { }); if (SS) SS.on = false; if (r) try { r.abort ? r.abort() : r.stop(true); } catch { } micUI(); if (SS && !SS.done && $('heard')) { paint(); heard('التسميع متوقف مؤقتاً'); } }
function micUI() { const m = $('mic'); if (!m) return; m.classList.toggle('on', SS.on); m.innerHTML = I(SS.on ? 'pause' : 'mic'); $('mict').textContent = SS.on ? 'اضغط للتوقف' : 'اضغط واقرأ'; m.setAttribute('aria-label', SS.on ? 'إيقاف الاستماع' : 'بدء الاستماع'); }
let MR = null, clip = null;
async function record() {
  if (MR) return stopRecord();
  if (!isSecureContext) return heard(NOSAFE);
  if (SS.on) micOff();
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = [];
    if (!SS || SS.done) return st.getTracks().forEach(t => t.stop());
    MR = new MediaRecorder(st); MR.ondataavailable = e => ch.push(e.data);
    MR.onstop = () => { st.getTracks().forEach(t => t.stop()); if (clip) URL.revokeObjectURL(clip); clip = URL.createObjectURL(new Blob(ch, { type: MR?.mimeType || ch[0]?.type })); MR = null; if (SS) { $('rec').textContent = 'تسجيل صوتي'; heard('حُفظ التسجيل، ويظهر في صفحة التسميع'); } else if (tab === 'recite') render(); };
    MR.start(); $('rec').textContent = 'إيقاف التسجيل'; heard('جارٍ التسجيل');
  } catch { toast('تعذّر الوصول إلى الميكروفون'); }
}
function stopRecord() { if (MR && MR.state !== 'inactive') MR.stop(); }
function stopSession() { if (!SS) return; micOff(); stopRecord(); SS = null; }
// تقييم ما اكتمل من آيات المقطع الحالي
function book() {
  const s = SS;
  const by = {}; s.W.forEach((w, k) => (by[w.g] ||= []).push(s.st[k] && s.err.has(k) ? 'bad' : s.st[k] && (s.chk.has(k) || s.vw?.has(k)) ? 'chk' : s.st[k]));
  const full = Object.entries(by).filter(([g, v]) => v.every(Boolean) && !s.old?.has(+g));
  const x0 = v => v !== 'chk'; // ما لم يُسمع بوضوح لا يزيد خطأ ولا يزيل خطأ سابقاً
  const wrong = v => v === 'bad' || v === 'hint' || (v === 'shown' && s.voice);
  s.res.push(...full.map(([g, v]) => { const e = v.map((x, i) => wrong(x) ? i : -1).filter(i => i >= 0); 
    v.forEach((_, i) => { const k = g + ':' + i; if (e.includes(i)) D.miss[k] = (D.miss[k] || 0) + 1; else if (x0(v[i]) && !s.eyes?.has(+g)) delete D.miss[k]; }); // قُرئت صحيحة: يزول أثر الخطأ القديم
    if (!s.eyes?.has(+g)) grade(+g, e.length); // ما قُرئ والنص ظاهر لا يُحسب حفظاً
    return { g: +g, e }; }));
  s.words += full.reduce((n, [, v]) => n + v.length, 0);
}
function finish() {
  sheet.close();
  const s = SS; if (s.on) micOff(); stopRecord();
  const any = s.res.length || s.W.some((w, k) => s.st[k] && (k === s.W.length - 1 || s.W[k + 1].g !== w.g));
  // خطأ في آية لم تكتمل: يُحفظ أيضاً ليراجعه القارئ
  let left = 0; s.W.forEach((w, k) => { if (s.err.has(k) && s.W.some((x, i) => x.g === w.g && !s.st[i])) { const m = w.g + ':' + w.i; D.miss[m] = (D.miss[m] || 0) + 1; left++; } });
  if (any) book(); if (any || left) save();
  s.done = true; SS = null; RC = null; go(tab === 'miss' ? 'miss' : 'recite');
  toast(any || left ? 'حُفظ التسميع' : 'لم تكتمل أي آية بعد');
}
// أخطائي: آخر ما أخطأ فيه القارئ، ويزول الموضع وحده حين يُقرأ صحيحاً
const missList = () => { const o = {}; for (const k in D.miss) { const [g, i] = k.split(':').map(Number); (o[g] ||= []).push(i); } return Object.keys(o).map(Number).sort((a, b) => a - b).map(g => [g, o[g]]); };
let MN = 20;
VIEWS.miss = () => {
  const l = missList();
  view.innerHTML = `<button class="g" data-do="tab" data-v="recite">${I('prev')} التسميع</button><h1 class="dt">أخطائي</h1>` + (l.length ? `<p class="soft">الكلمات الحمراء تحتاج مراجعة، وتزول من هنا حين تُقرأ صحيحة.</p>` + l.slice(0, MN).map(([g, e]) => `<div class="card"><b>${label(g, g)}</b><div class="q sm">${A[g].w.map((w, i) => e.includes(i) ? `<span class="w bad">${w}</span>` : w).join(' ')}</div><div class="row" style="margin-top:10px"><button class="p" data-do="start" data-f="${g}" data-t="${g}" data-one="1">تسميع</button><button data-do="open" data-g="${g}">فتح</button></div></div>`).join('') + (l.length > MN ? '<button class="g" style="width:100%;margin-top:14px" data-do="mmore">عرض المزيد</button>' : '') : '<p class="soft">لا أخطاء مسجّلة.</p>');
};

/* ---------- الاختبار ---------- */
let QZ = null, qsrc = 'mem';
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pool = () => { const m = Object.keys(D.mem).map(Number).filter(isMem); return qsrc === 'mem' && m.length >= 12 ? m : A.map((_, g) => g).filter(g => qsrc === 'all' || A[g].juz === (qsrc === 'mem' ? 30 : +qsrc)); };
// سؤال السورة يحتاج سوراً كثيرة، وإلا تكرّر الجواب نفسه: عشر سور على الأقل
const surahsOf = p => [...new Set(p.map(g => A[g].s))];
let ASKED = new Set(); // سور سُئل عنها، فلا تعود حتى تنتهي بقية السور
function surahPool() {
  const p = pool(); if (surahsOf(p).length >= 10) return p;
  const amma = qsrc === 'mem'; toast(amma ? 'السور المحفوظة قليلة بعد، فالأسئلة من جزء عمّ' : 'سور هذا الجزء قليلة، فالأسئلة من القرآن كاملاً');
  return A.map((_, g) => g).filter(g => !amma || A[g].juz === 30);
}
const cut = (g, n = 12) => A[g].w.length > n ? A[g].w.slice(0, n).join(' ') + ' …' : A[g].w.join(' ');
const bare = g => A[g].c.join(' ');
VIEWS.quiz = () => {
  if (QZ) return drawQ();
  const m = Object.keys(D.mem).filter(isMem).length;
  view.innerHTML = `<h1>الاختبار</h1><div class="card"><label>الاختبار في<select data-ch="qsrc">${opts([['mem', m >= 12 ? 'محفوظاتي' : 'جزء عمّ (حتى يكتمل حفظ ١٢ آية)'], ['all', 'القرآن كاملاً'], ...Array.from({ length: 30 }, (_, i) => [30 - i, 'الجزء ' + N(30 - i)])], qsrc)}</select></label>
  ${[['gap', 'الكلمة الناقصة'], ['surah', 'من أي سورة هذه الآية؟']].map(x => `<button class="opt" data-do="qstart" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
};
function makeQ() {
  const type = QZ.type, p = QZ.pool;
  for (let tr = 0; tr < 400; tr++) {
    if (type === 'book') {
      const k = pick(p); if (QZ.used?.has(k) && QZ.used.size < p.length) continue; const q = bookQ(QZ.kind, k); if (!q) continue; (QZ.used ||= new Set()).add(k);
      return { type, ...q };
    }
    if (type === 'twin') {
      const e = pick(p), q = twinQ(e), src = SIM[e][0]; if (!q || QZ.used?.has(e) && QZ.used.size < p.length) continue; (QZ.used ||= new Set()).add(e);
      return { type, t: 'ما الصحيح في ' + label(src[0], src[src.length - 1]) + '؟', g: src[0], q: q.q, o: shuffle([{ h: noStop(q.own), ok: true }, ...q.o.map(h => ({ h: noStop(h) }))]), q2: true };
    }
    if (type === 'gap') {
      const g = pick(p); if (A[g].w.length < 4 || QZ.used?.has(g) && tr < 300) continue;
      const i = 1 + rnd(A[g].w.length - 1), n = Core.norm(A[g].c[i]); if (n.length < 3 || !A[g].w[i]) continue; (QZ.used ||= new Set()).add(g);
      // بلا خيارات: وضع كلمة من موضع آخر مكانها قد يعطي معنى لا يليق بالقرآن
      return { type, t: 'ما الكلمة الناقصة؟', g, q: A[g].w.map((w, k) => k === i ? '<span class="w h"></span>' : w).join(' '), full: A[g].w.map((w, k) => k === i ? `<mark class="fill">${w}</mark>` : w).join(' ') };
    }
    if (type === 'surah') {
      const own = QZ.own ||= surahsOf(p), shown = QZ.shown ||= {};
      let left = own.filter(x => !ASKED.has(x)); if (!left.length) { const now = QZ.now || []; own.forEach(x => now.includes(x) || ASKED.delete(x)); left = own.filter(x => !now.includes(x)); if (!left.length) left = own; }
      const sn = pick(left), g = pick(p.filter(x => A[x].s === sn));
      if (A[g].w.length < 3 || A.some((x, k) => x.s !== sn && bare(k) === bare(g))) { if (tr > 60) ASKED.add(sn); continue; }
      // الخيارات من السور القريبة في ترتيب المصحف، والأقل ظهوراً أولاً
      const near = own.filter(x => x !== sn).sort((a, b) => Math.abs(a - sn) - Math.abs(b - sn)).slice(0, 14);
      const o = shuffle(near).sort((a, b) => (shown[a] || 0) - (shown[b] || 0)).slice(0, 3);
      ASKED.add(sn); (QZ.now ||= []).push(sn); [sn, ...o].forEach(x => shown[x] = (shown[x] || 0) + 1);
      return { type, t: 'من أي سورة هذه الآية؟', g, q: A[g].w.join(' '), o: shuffle([sn, ...o]).map(x => ({ h: 'سورة ' + S[x - 1].name, ok: x === sn })) };
    }
  }
  return null;
}
function nextQ() { if (QZ.n >= 10) QZ.end = true; else { QZ.n++; QZ.c = makeQ(); if (!QZ.c) { QZ = null; toast('لا توجد آيات كافية لهذا النوع في النطاق المختار'); } } render(); scrollTo(0, 0); }
function drawQ() {
  if (QZ.end) { view.innerHTML = `<h1>انتهى الاختبار</h1><div class="card stats"><div class="wide" style="grid-column:1/-1"><b>${N(QZ.ok)} من ١٠</b><span class="soft">إجابات صحيحة</span></div></div><div class="row" style="margin-top:16px"><button class="p" data-do="${QZ.type === 'twin' || QZ.type === 'book' ? 'twquiz' : 'qstart'}" data-v="${QZ.type}">اختبار جديد</button><button data-do="qquit">رجوع</button></div>`; return; }
  const c = QZ.c, done = c.sel != null;
  const body = c.full ? (done ? '' : c.shown ? '<div class="grid" style="margin-top:16px"><button class="p" data-do="qself" data-v="1">عرفتها</button><button data-do="qself" data-v="0">لم أعرفها</button></div>' : '<p class="soft">تُقال الكلمة أولاً، ثم تظهر للتأكد منها.</p><button class="p" style="width:100%" data-do="qshow">إظهار الكلمة</button>')
    : c.o.map((o, i) => `<button class="opt ${done && o.ok ? 'r' : ''} ${done && c.sel === i && !o.ok ? 'x' : ''}" data-do="qans" data-i="${i}" ${done ? 'disabled style="opacity:1"' : ''}>${c.q2 ? `<span class="q sm">${o.h}</span>` : o.h}</button>`).join('');
  view.innerHTML = `<div class="row nw sp"><span class="soft">السؤال ${N(QZ.n)} من ١٠</span><button class="g" data-do="qquit">خروج</button></div><h1 style="margin-top:8px">${c.t}</h1>${c.q ? `<div class="card q">${c.shown ? c.full : c.q}</div>` : ''}${body}
  ${done ? `<div class="card"><p><b>${c.right ? 'إجابة صحيحة' : c.full ? 'الكلمة ملوّنة في الآية أعلاه' : 'الإجابة الصحيحة مبيّنة أعلاه'}</b></p><p class="soft">${label(c.g, c.g)}</p><div class="row"><button class="p" data-do="qnext">${QZ.n < 10 ? 'السؤال التالي' : 'عرض النتيجة'}</button><button data-do="${c.type === 'twin' ? 'similar' : 'ayah'}" data-g="${c.g}">${c.type === 'twin' ? 'مقارنة الآيتين' : 'فتح الآية'}</button></div></div>${c.after || ''}` : ''}`;
}

/* ---------- التقدّم ---------- */
VIEWS.progress = () => {
  const mem = Object.keys(D.mem).map(Number).filter(isMem), strong = mem.filter(g => D.mem[g][0] >= 4).length;
  const cnt = {}; mem.forEach(g => cnt[A[g].s] = (cnt[A[g].s] || 0) + 1);
  const pc = 100 * mem.length / A.length;
  view.innerHTML = `<div class="row nw sp"><h1>التقدّم</h1>${gear}</div><div class="card"><div class="stats"><div><b>${N(mem.length)}</b><span class="small soft">آية محفوظة</span></div><div><b>${N(strong)}</b><span class="small soft">آية راسخة</span></div><div><b>${N(streak())}</b><span class="small soft">أيام متتالية</span></div></div><div class="bar" style="margin-top:14px"><i style="width:${pc}%"></i></div><p class="small soft">${pc.toLocaleString({ ar: 'ar-EG', en: 'en', tr: 'tr' }[LANG], { maximumFractionDigits: 1 })}٪ من القرآن الكريم</p></div>
  <div class="card"><h2>الأجزاء</h2><p class="soft small">يمتلئ كل جزء بالذهبي مع تقدّم حفظه. الضغط على الجزء يفتحه في المصحف.</p><div class="juz">${Array.from({ length: 30 }, (_, i) => { const f = 100 * mem.filter(g => A[g].juz === i + 1).length / ((JUZ[i + 2] ?? A.length) - JUZ[i + 1]); return `<button class="${f > 50 ? 'f' : ''}" style="--f:${f}%" data-do="open" data-g="${JUZ[i + 1]}" aria-label="الجزء ${N(i + 1)}، حُفظ ${N(Math.round(f))} بالمئة">${N(i + 1)}</button>`; }).join('')}</div></div>
  <h2 style="margin:22px 0 4px">السور</h2><p class="soft small">الضغط على سورة يتيح تسجيلها محفوظة أو تسميعها.</p><div class="surahs">${S.map(s => `<button data-do="surah" data-s="${s.i}" style="--f:${100 * (cnt[s.i] || 0) / s.len}%">${s.name}<br><span class="small soft">${N(cnt[s.i] || 0)} من ${N(s.len)}</span></button>`).join('')}</div>`;
};

/* ---------- النوافذ ---------- */
const open = h => { sheet.innerHTML = h; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
const head = t => `<div class="row nw sp"><h2>${t}</h2><button class="i g" data-do="close" aria-label="إغلاق">${I('x')}</button></div>`;
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
let LS = null;
const asbab = g => ASBAB[A[g].s + ':' + A[g].a];
const SH = {
  smart() {
    open(head('التسميع بالصوت') + `<p>يستمع إلى التلاوة على هذا الجهاز نفسه، ولا يُرسَل الصوت إلى أحد.</p><p class="soft">تظهر الكلمات أثناء القراءة بتأخير بسيط. قد يخطئ في كلمات قُرئت صحيحة، ولا يكشف أخطاء التجويد.</p>${OFFH ? '<button class="g danger" style="width:100%;margin-top:14px" data-do="offdel">حذف الملفات من الجهاز</button>' : `<p class="soft">${DLTEXT}</p><button class="p" style="width:100%;margin-top:14px" data-do="offget">تنزيل ملفات التسميع</button>`}`);
  },
  lang() {
    const nt = { ar: 'تتغيّر لغة الأزرار والشرح. القرآن والأحاديث والأذكار والتفسير تبقى بالعربية.', en: 'This changes buttons and help text. The Quran, hadith and adhkar stay in Arabic. Tap a verse for its English meaning.', tr: "Düğmelerin ve açıklamaların dili değişir. Kur'an, hadisler ve zikirler Arapça kalır. Türkçe meal için ayete dokunun." };
    open(head('اللغة') + '<div class="menu">' + Object.entries(LANGS).map(([k, n]) => `<button class="arx ${k === LANG ? 'p' : ''}" lang="${k}" data-do="setlang" data-v="${k}" aria-pressed="${k === LANG}">${I(k === LANG ? 'check' : 'globe')}${n}</button>`).join('') + `</div><p class="soft small arx">${nt[LANG]}</p>`);
  },
  asbab(g) {
    open(head('سبب النزول') + `<p class="soft">${label(g, g)}</p>` + asbab(g).map(t => `<div class="card"><p class="dh">${dtext(t)}</p></div>`).join(''));
  },
  ayah(g) {
    open(head(label(g, g)) + `<p class="soft mk">سورة ${madani(A[g].s)}</p><div class="q sm">${A[g].w.join(' ')}</div>${A[g].sajda ? '<p class="soft">في هذه الآية سجدة تلاوة</p>' : ''}<div class="menu">
    <button data-do="bm" data-g="${g}">${I('mark')}${D.mark === g ? 'إزالة العلامة' : 'وصلت إلى هنا'}</button><button data-do="play1" data-g="${g}">${I('play')}استماع للآية</button><button data-do="listen" data-f="${g}" data-t="${g}">${I('loop')}تكرار للحفظ</button>${MEALS[LANG] ? `<button data-do="meal" data-g="${g}">${I('book')}${MEALS[LANG].btn}</button><button data-do="tafext" data-g="${g}">${I('book')}<span>${MEALS[LANG].tbtn}<br><small class="soft">${MEALS[LANG].site}</small></span></button>` : `<button data-do="tafsir" data-g="${g}">${I('book')}التفسير الميسّر</button>`}${asbab(g) ? `<button data-do="asbab" data-g="${g}">${I('quiz')}سبب النزول</button>` : ''}<button data-do="similar" data-g="${g}">${I('twin')}الآيات المتشابهة</button>${SS && !SS.done ? '' : `<button data-do="start" data-f="${g}" data-t="${S[A[g].s - 1].first + S[A[g].s - 1].len - 1}">${I('mic')}تسميع من هنا إلى آخر السورة</button>`}</div>`);
  },
  listen(f, t) {
    if (f != null) LS = { s: A[f].s, f: A[f].a, t: A[t].s === A[f].s ? A[t].a : S[A[f].s - 1].len };
    const s = D.set;
    open(head('استماع وتكرار') + rangeForm(LS) + `<div class="grid" style="margin-top:12px"><label class="wide">القارئ<select data-ch="set" data-k="reciter">${opts(Object.entries(RECITERS), s.reciter)}</select></label>
    <label>تكرار كل آية<select data-ch="setn" data-k="each">${opts([1, 2, 3, 5, 7, 10, 20].map(n => [n, plural(n, 'مرة واحدة', 'مرتان', 'مرات', 'مرة')]), s.each)}</select></label><label>تكرار المقطع<select data-ch="setn" data-k="range">${opts([1, 2, 3, 5, 10].map(n => [n, plural(n, 'مرة واحدة', 'مرتان', 'مرات', 'مرة')]), s.range)}</select></label>
    <label>وقفة للترديد<select data-ch="setn" data-k="gap">${opts([[0, 'بلا وقفة'], [1, 'بقدر الآية'], [1.5, 'أطول من الآية']], s.gap)}</select></label><label>السرعة<select data-ch="setn" data-k="speed">${opts([[.75, 'بطيئة'], [1, 'عادية'], [1.25, 'سريعة']], s.speed)}</select></label></div><button class="p" style="width:100%;margin-top:16px" data-do="golisten">تشغيل</button>`);
  },
  // معنى الآية بلغة الواجهة: التركية (ألمالي، نص مبسّط) أو الإنكليزية (بكثال)
  async meal(g) {
    const L = MEALS[LANG]; if (!L) return;
    try { if (!window[L.v]) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = L.f; e.onload = ok; e.onerror = no; document.head.append(e); }); }
    catch { return toast(L.err); }
    const m = i => window[L.v][A[i].s - 1][A[i].a - 1], x = S[A[g].s - 1], t = m(g); let f = g, l = g;
    while (f > x.first && m(f - 1) === t && t.length > 60) f--; while (l + 1 < x.first + x.len && m(l + 1) === t && t.length > 60) l++; // آيات تُرجمت معاً
    open(head(label(g, g)) + `<div class="q sm">${A[g].w.join(' ')}</div><h2 style="margin-top:14px">${L.h}</h2>${l > f ? `<p class="soft small">${label(f, l)} ${L.both}</p>` : ''}<p style="line-height:1.9;font-size:1.08rem">${esc(t)}</p><p class="soft small">${L.note}</p><div class="grid" style="margin-top:12px">${f > x.first ? `<button data-do="meal" data-g="${f - 1}">${I('prev')} ${L.prev}</button>` : '<span></span>'}${l + 1 < x.first + x.len ? `<button class="p" data-do="meal" data-g="${l + 1}">${L.next} ${I('next')}</button>` : ''}</div><button style="width:100%;margin-top:12px" data-do="tafext" data-g="${g}">${I('book')}<span>${L.taf}<br><small class="soft">${L.site}</small></span></button><button class="g" style="width:100%;margin-top:12px" data-do="ayah" data-g="${g}">${L.back}</button>`);
  },
  async tafsir(g) {
    open(head('التفسير الميسّر') + '<p>جارٍ التحميل</p>');
    try { if (!window.TAFSIR) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'data/tafsir.js'; e.onload = ok; e.onerror = no; document.head.append(e); }); }
    catch { return open(head('التفسير الميسّر') + '<p>تعذّر تحميل ملف التفسير.</p>'); }
    if (sheet.open) open(head('التفسير الميسّر') + `<p class="soft">${label(g, g)}</p><div class="q sm">${A[g].w.join(' ')}</div><p class="arx" lang="ar" dir="rtl" style="line-height:2">${esc(TAFSIR[A[g].s - 1][A[g].a - 1])}</p><button data-do="ayah" data-g="${g}">رجوع</button>`);
  },
  similar(g) {
    const l = BYG[g] || [], q = BYK[g] || [], z = BYR[g] || [];
    open(head('الآيات المتشابهة') + (l.length || q.length || z.length ? q.map(k => kisCard(k, false)).join('') + z.map(k => repCard(k, false)).join('') + l.map(e => twinCard(e, false)).join('') : '<p>لا توجد في التطبيق متشابهات لهذه الآية.</p>') + `<button data-do="ayah" data-g="${g}">رجوع</button>`);
  },
  note(g) {
    open(head('ملاحظة للتذكّر') + `<p class="soft">${label(g, g)}</p><label>علامة تساعد على التفريق بين الآيتين<textarea id="note" rows="4" maxlength="500">${esc(D.notes[g] || '')}</textarea></label><button class="p" style="width:100%;margin-top:12px" data-do="savenote" data-g="${g}">حفظ</button>`);
  },
  support() {
    open(head('ادعم التطبيق') + `<p>التطبيق مجاني كله وبلا إعلانات. والدعم اختياري، ولا يفتح ميزة ولا يغلقها.</p><p>انشره لمن يحفظ القرآن، ولا تنسَ من عمل عليه من دعائك.</p><button class="p" style="width:100%;margin-top:12px" data-do="share">مشاركة التطبيق</button>`);
  },
  sources() {
    const x = (t, p, u, l) => `<div class="item" style="display:block"><h2>${t}</h2><p>${p}</p>${u ? `<a href="${u}" target="_blank" rel="noopener">${l}</a>` : ''}</div>`;
    open(head('مصادر التطبيق') + x('نص القرآن الكريم وخطه', 'مجمع الملك فهد لطباعة المصحف الشريف، رواية حفص عن عاصم بالرسم العثماني، الإصدار 3.0 من منصة مطوري برمجيات القرآن الكريم. النص والخط منقولان كما هما بلا تعديل.', 'https://qurancomplex.gov.sa/quran-developer-platform', 'qurancomplex.gov.sa')
      + x('نص البحث وفحص النطق', 'مشروع تنزيل، النص العثماني، الإصدار 1.1، بلا تعديل. حقوق النص لمشروع تنزيل، ورخصته المشاع الإبداعي (نسبة المصنَّف 3.0)، ولا يُسمح بتغييره.', 'https://tanzil.net', 'tanzil.net')
      + x('الصفحات والأجزاء والسجدات وأسماء السور', 'بيانات مشروع تنزيل.', 'https://tanzil.net/docs/quran_metadata', 'بيانات تنزيل')
      + (MEALS[LANG] ? '' : x('التفسير', 'التفسير الميسّر، مجمع الملك فهد لطباعة المصحف الشريف، بنسخة مشروع تنزيل.', 'https://tanzil.net/trans/', 'صفحة التفسير في تنزيل'))
      + (LANG === 'en' ? x('English meaning', 'Translation by Muhammad Marmaduke Pickthall, from the Tanzil Project copy. It was compared with scans of the 1930 printing, and misprints in the digital copy were corrected. It has not yet been reviewed by a scholar.', 'https://tanzil.net/trans/', 'Tanzil translations page') + x('English tafsir', 'Tafsir al-Jalalayn, translated by Feras Hamza, Royal Aal al-Bayt Institute for Islamic Thought, Jordan. The text is not copied into the app. The verse page opens on their site.', 'https://www.altafsir.com', 'altafsir.com') : '')
      + (LANG === 'tr' ? x('Türkçe meal', "Elmalılı Muhammed Hamdi Yazır'ın mealinden sadeleştirilmiş metin, Tanzil Projesi nüshası. Sadeleştireni kaynakta belirtilmemiştir. Bazı yerler anlamca çevrilmiştir, müellifin kendi ifadesinden farklı olabilir. İkinci bir dijital nüshayla karşılaştırıldı, açık baskı hataları ve metne karışmış bölüm başlıkları düzeltildi. Ticari olmayan kullanım içindir. Henüz bir âlim tarafından gözden geçirilmedi.", 'https://tanzil.net/trans/', 'Tanzil çeviriler sayfası') : '')
      + (LANG === 'tr' ? x('Mushaf işaretleri', Object.entries({ d: 'Vakıf, sekte, imale, işmam ve teshil açıklamaları.', m: 'Medine Mushafı’nın vakıf işaretleri.', a: 'Medine Mushafı’nın okuma işaretleri.' }).map(([k, v]) => `<b>${SIGNREF.tr.src[k][0]}</b>: ${v}`).join('<br>') + '<br>Diğer 11 kartın kısa açıklaması, Medine Mushafı’nın ekindeki anlama göre bu uygulama için yazılmıştır.', SIGNREF.tr.src.d[1], 'Tecvidli Elif-Ba') : '')
      + (LANG === 'tr' ? x('Türkçe tefsir', "“Kur'an Yolu Türkçe Meal ve Tefsir”, Diyanet İşleri Başkanlığı. Metin uygulamaya kopyalanmadı, ayetin sayfası Diyanet'in resmî sitesinde açılır.", 'https://kuran.diyanet.gov.tr', 'kuran.diyanet.gov.tr') : '')
      + x('مكية أو مدنية', 'بيانات مشروع تنزيل. والوصف للسورة، وقد يختلف العلماء في بعض آياتها.', 'https://tanzil.net/docs/quran_metadata', 'بيانات تنزيل')
      + x('أسباب النزول', '«لباب النقول في أسباب النزول» للإمام جلال الدين السيوطي (ت ٩١١هـ)، دار إحياء العلوم، بيروت، بنص مجموعة OpenITI. أُخذت منه روايات مختارة عزاها إلى البخاري أو مسلم، وقوبلت بنسخة رقمية ثانية، وصُحّحت أخطاء طباعة ظاهرة. ليست حصراً لأسباب النزول.', 'https://github.com/OpenITI/0925AH/tree/master/data/0911Suyuti/0911Suyuti.LubabNuqul', 'نص الكتاب')
      + x('الأربعون النووية', 'للإمام يحيى بن شرف النووي (ت ٦٧٦هـ). النص المشكول من مجموعة hadith-api، وقوبل بنص طبعة دار المنهاج (٢٠٠٩) في المكتبة الشاملة.', 'http://shamela.ws/index.php/book/12836', 'صفحة الكتاب')
      + x('الآيات المتشابهة', 'مجموعة Waqar144، جمعها حافظ يدوياً اعتماداً على عمل القارئ إدريس العاصم وخبرته في الحفظ. تذكر أشهر المتشابهات ولا تحصرها كلها.', 'https://github.com/Waqar144/Quran_Mutashabihat_Data', 'صفحة المجموعة')
      + x('متشابهات الكسائي', '«مشتبهات القرآن» للإمام علي بن حمزة الكسائي (ت ١٨٩هـ)، تحقيق د. محمد محمد داود، دار المنار، ١٩٩٨، بنص المكتبة الشاملة في مجموعة OpenITI. أُخذت منه مواضع مختارة فقط، وطوبقت ألفاظها بنص تنزيل. لم يراجعها حافظ بعد.', 'https://usul.ai/en/t/mushtabihat-quran/2', 'صفحة الكتاب')
      + x('أذكار اليوم والليلة', 'اختيرت مع أعدادها من كتاب «الأذكار» للإمام النووي، بنص المكتبة الشاملة في مجموعة OpenITI. ألفاظها منقولة من صحيح البخاري وصحيح مسلم وسنن أبي داود والترمذي وابن ماجه، ورقم الحديث مكتوب تحت كل ذكر. وما كُتب عليه «اختلف المحدّثون في درجته» ضعّفه بعضهم وقبله بعضهم. أدعية القرآن معروضة من نص تنزيل.', 'https://github.com/fawazahmed0/hadith-api', 'مجموعة نصوص الحديث')
      + x('راحة الروح', 'كتاب «راحة الروح»، اعتنى بجمعها وترتيبها محمود محمد الدرة، دار الهدي النبوي للتزكية والتعليم، إسطنبول، الطبعة الثالثة، ربيع الأول ١٤٤٦هـ. نُقل من صور نسخة ورقية، والحقوق لصاحب الكتاب وداره. الآيات فيه معروضة من نص تنزيل، والأعداد كما طُبعت.')
      + (LANG === 'ar' ? x('دليل علامات المصحف', 'الشرح من ملحق مصحف المدينة النبوية (اصطلاحات الضبط وعلامات الوقف)، مجمع الملك فهد لطباعة المصحف الشريف، منقول باختصار من صورة النسخة المطبوعة. والأمثلة من نص المصحف في التطبيق.', 'https://archive.org/details/Hafs-HD', 'صورة المصحف') : '')
      + x('متون التجويد', 'تحفة الأطفال للشيخ سليمان الجمزوري بتحقيق الشيخ محمد تميم الزعبي، والمقدمة الجزرية للإمام ابن الجزري (ت ٨٣٣هـ) بتحقيق الدكتور غانم قدوري الحمد، من «الكتاب الناطق» (٢٠١٧) في أرشيف الإنترنت، ومعه تسجيل المتنين بصوت الدكتور أيمن رشدي سويد. قوبلت كلمات المتنين بنسخة ويكي مصدر. وبين طبعات المتنين فروق يسيرة في بعض الكلمات، فقد يختلف المسموع قليلاً عن المكتوب.', 'https://archive.org/details/Audiobook_Attuhfah_and_Al_Djazariyyah_without_Explanation', 'صفحة الكتاب')
      + x('التلاوات', 'تسجيلات القرّاء من موقع EveryAyah.', 'https://everyayah.com', 'everyayah.com')
      + x('التسميع بالصوت', 'نموذج أصوات القرآن zipformer v3.1 من Quran-Lab، برخصتهم NPL-1.2 التي تجعله مجانياً دائماً بلا دفع ولا إعلانات، وتشغّله مكتبة ONNX Runtime.', 'https://huggingface.co/Quran-Lab/zipformer_p-arabic-v3', 'huggingface.co')
      + (Off.judge() ? x('فحص الحروف', 'نموذج «المعلّم القرآني» (Quran Muaalem) من obadx، برخصة QML 1.1 التي تمنع الإعلانات، وتشغّله مكتبة LiteRT برخصة Apache 2.0. عُدّل تشغيله ليعمل داخل التطبيق، والنموذج نفسه كما نشره أصحابه.', 'https://github.com/obadx/quran-muaalem', 'github.com') + aiNote() : '')
      + x('أسطر المصحف', 'مواضع بداية الأسطر ونهايتها في مصحف المدينة (طبعة ١٤٠٥)، من مشروع DigitalKhatt، برخصة MIT.', 'https://github.com/DigitalKhatt', 'github.com')
      + x('توقيت الكلمات', 'توقيت كلمات التلاوة من مشروع quran-align، برخصة CC BY 4.0، بعد ضغط الملفات وحذف آيات قليلة لم يكتمل توقيتها.', 'https://github.com/cpfair/quran-align', 'github.com')
      + x('ما ليس منقولاً عن مصدر شرعي', 'مواعيد المراجعة (بعد يوم ثم ٣ و٧ و١٤ و٣٠ و٦٠ و٩٠ يوماً)، وأسئلة الاختبار، وتلوين الكلمات المختلفة، ونسبة الإتقان: كلها تنظيم آلي من التطبيق، تُركَّب على النص المنقول ولا تغيّره. وترتيب المعلّم أو المعلّمة أولى منها.'));
  },
  reciter() {
    open(head('اختيار القارئ') + '<div class="menu">' + Object.entries(RECITERS).map(([k, n]) => `<button class="${k === D.set.reciter ? 'p' : ''}" data-do="setrec" data-v="${k}" aria-pressed="${k === D.set.reciter}">${I(k === D.set.reciter ? 'check' : 'user')}${n}</button>`).join('') + `</div><label class="chk" style="margin-top:14px"><input type="checkbox" data-ch="words" ${D.set.words ? 'checked' : ''}>تلوين الكلمة مع صوت القارئ</label><p class="soft small">مع أيمن رشدي سويد تُعلَّم الآية كلها.</p>`);
  },
  repeat() {
    const s = D.set, row = (k, t, l) => `<h2 style="margin-top:18px">${t}</h2><div class="chips">${l.map(([v, n]) => `<button class="${s[k] === v ? 'p' : ''}" data-do="setrep" data-k="${k}" data-v="${v}" aria-pressed="${s[k] === v}">${n}</button>`).join('')}</div>`;
    open(head('التكرار') + row('each', 'كم مرة تتكرر كل آية؟', [1, 2, 3, 5, 7, 10, 15, 20].map(n => [n, times(n)])) + row('range', 'كم مرة يتكرر المقطع كله؟', [1, 2, 3, 5, 10].map(n => [n, times(n)])) + row('gap', 'وقفة لترديد الآية بعد القارئ', [[0, 'بلا وقفة'], [1, 'بقدر الآية'], [1.5, 'أطول من الآية']]) + '<button class="p" style="width:100%;margin-top:20px" data-do="close">تم</button>');
  },
  help() {
    const st = (n, t, p) => `<div class="step"><b>${N(n)}</b><div><h2>${t}</h2><p class="soft">${p}</p></div></div>`;
    open(head('كيف يعمل التسميع؟') + st(1, 'اضغط الميكروفون واقرأ', 'القراءة تكون غيباً، والكلمات مخفية. كل كلمة تُقرأ صحيحة تظهر من المصحف.') + st(2, D.set.stop ? 'عند اللون الأحمر أعد القراءة' : 'اللون الأحمر علامة الخطأ', (D.set.stop ? 'عند الخطأ يُسمع تنبيه ويقف التسميع حتى تُقرأ الكلمة صحيحة.' : 'عند الخطأ تتلوّن الكلمة بالأحمر وتكمل القراءة.') + ' <span>وتبقى في «أخطائي» إلى أن تُقرأ صحيحة في تسميع قادم. وإن كانت القراءة صحيحة ولم تُسمع، فـ«كلمة مساعدة» تُظهرها والضغط عليها يزيل الخطأ.</span>') + st(3, 'عند النسيان اضغط «كلمة مساعدة»', 'تظهر الكلمة التالية وحدها. وزر «إظهار الآية» يكشف الآية كاملة.') + st(4, 'بلا ميكروفون أيضاً', 'اقرأ غيباً، ثم اضغط «إظهار الآية» للمقارنة، واضغط على كل كلمة أخطأت فيها.') + '<p class="soft small">الميكروفون يتابع الكلمات ولا يحكم على التجويد أو التشكيل، وقد يخطئ. إن رفض كلمة صحيحة فزر «كلمة مساعدة» يتجاوزها، والضغط عليها بعد ذلك يلغي احتسابها خطأً. ويُعالَج الصوت على هذا الجهاز، ولا يُرسَل إلى أحد.</p>' + aiNote() + '<button class="p" style="width:100%" data-do="close">فهمت</button>');
  },
  surah(s) {
    const x = S[s - 1], n = Array.from({ length: x.len }, (_, i) => x.first + i).filter(isMem).length;
    open(head('سورة ' + x.name) + `<p class="soft">${madani(s)}، ${ayat(x.len)}، المحفوظ منها ${N(n)}</p><div class="menu">${n < x.len ? `<button class="p" data-do="memo" data-s="${s}" data-v="1">${I('mark')}تسجيلها محفوظة</button>` : ''}<button data-do="start" data-f="${x.first}" data-t="${x.first + x.len - 1}">${I('mic')}تسميع السورة</button><button data-do="listen" data-f="${x.first}" data-t="${x.first + x.len - 1}">${I('loop')}استماع وتكرار</button><button data-do="open" data-g="${x.first}">${I('book')}قراءة</button>${n ? `<button class="g danger" data-do="memo" data-s="${s}" data-v="0">${I('x')}إزالتها من المحفوظ</button>` : ''}</div>`);
  },
  settings() {
    const s = D.set;
    open(head('الإعدادات') + `<div class="grid" style="margin-top:12px">
    <label>سورة البداية<select data-ch="setn" data-k="start">${surahOpts(s.start)}</select></label><label>اتجاه الحفظ<select data-ch="set" data-k="dir">${opts([['up', 'نحو البقرة'], ['down', 'نحو الناس']], s.dir)}</select></label>
    <label>الحفظ اليومي<select data-ch="setn" data-k="goal">${opts([1, 2, 3, 5, 7, 10, 15, 20].map(n => [n, ayat(n)]), s.goal)}</select></label><label>حجم الكتابة<select data-ch="setn" data-k="ui">${opts([[18, 'عادي'], [20, 'كبير'], [23, 'كبير جداً']], s.ui)}</select></label><label>حجم خط المصحف<select data-ch="setn" data-k="size">${opts([[28, 'متوسط'], [34, 'كبير'], [40, 'كبير جداً'], [50, 'الأكبر']], s.size)}</select></label>
</div>
    <div class="row" style="margin-top:12px"><button class="p" data-do="ready">حفظ</button><button data-do="known">تحديد السور المحفوظة</button></div>
    <details><summary>إعدادات إضافية</summary><div class="grid" style="margin-top:12px">
    <label>لون الصفحة<select data-ch="set" data-k="paper">${opts([['ivory', 'عاجي'], ['white', 'أبيض'], ['green', 'أخضر هادئ']], s.paper)}</select></label>
    <label>المظهر<select data-ch="set" data-k="theme">${opts([['auto', 'حسب الجهاز'], ['light', 'فاتح'], ['dark', 'داكن']], s.theme)}</select></label><label>القارئ<select data-ch="set" data-k="reciter">${opts(Object.entries(RECITERS), s.reciter)}</select></label></div>
    ${Off.can() && !window.Native ? '<button class="g" style="margin-top:12px" data-do="voice">ملفات التسميع بالصوت</button>' : ''}
    <h2 style="margin-top:22px">نسخة احتياطية</h2><p class="soft small">التقدّم محفوظ على هذا الجهاز وحده، ومسح بيانات المتصفح يزيله.</p><div class="row"><button class="g" data-do="export">تنزيل نسخة</button><button class="g" data-do="import">استرجاع نسخة</button></div>
    </details>
    <button class="g" style="width:100%;margin-top:12px" data-do="support">${I('heart')} ادعم التطبيق</button>
    <button class="g" style="width:100%;margin-top:12px" data-do="sources">${I('book')} مصادر التطبيق</button><p style="text-align:center;margin-top:14px"><a href="privacy${LANG === 'ar' ? '' : '-' + LANG}.html">سياسة الخصوصية</a></p>`);
  }
};

/* ---------- المتشابهات ---------- */
// كل مدخل في SIM: [آيات الأصل، قوائم الآيات المشابهة، هل يلزم سياق]، كما ورد في المصدر
const BYG = {}; SIM.forEach((e, k) => e[0].forEach(g => (BYG[g] ||= []).push(k)));
// مواضع الكسائي: يُعرض اللفظ المذكور في الكتاب ملوّناً مع كلمات حوله من الآية نفسها
const BYK = {}; KISAI.forEach((e, k) => e.slice(1).forEach(x => (BYK[x[0]] ||= []).push(k)));
const BYR = {}; KREP.forEach((e, k) => e.slice(1).forEach(x => (BYR[x[0]] ||= []).push(k)));
const phrase = ([g, i, j]) => A[g].w.slice(i, j).join(' ').replace(/\s*[\u06d6-\u06dc]+\s*(?=(<\/span>)?\s*$)/, '');
const inPlaces = n => LANG !== 'ar' ? times(n) : n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتين' : n < 11 ? N(n) + ' مرات' : N(n) + ' مرة';
const kisCard = (k, card) => bookCard(KISAI[k], card), repCard = (k, card) => bookCard(KREP[k], card, true);
function bookCard([p, ...l], card = true, same) {
  const row = ([g, i, j]) => { const w = A[g].w, f = i > 9 ? i - 7 : 0, t = w.length - j > 9 ? j + 7 : w.length; return `<div class="tw"><button class="where" data-do="ayah" data-g="${g}">${label(g, g)}</button><div class="q sm">${f ? '… ' : ''}${w.slice(f, i).join(' ')} <mark>${w.slice(i, j).join(' ')}</mark> ${w.slice(j, t).join(' ')}${t < w.length ? ' …' : ` <span class="end">\u06DD${NA(A[g].a)}</span>`}</div></div>`; };
  return `<div class="${card ? 'card' : ''}">${same ? `<p class="soft small" style="margin:0">جاءت هذه الجملة ${inPlaces(l.length)} في القرآن</p><div class="q ph">${phrase(l[0])}</div>` : ''}${l.map(row).join('')}</div>`;
}
const words = b => b.flatMap(g => A[g].w), rg = b => b.flatMap(g => A[g].r ||= A[g].c.map(x => Core.rough(x.replace(/ /g, ''))));
// محاذاة آيتين: أزواج مواضع الكلمات المشتركة بترتيبها
function pairs(a, b) {
  const x = rg(a), y = rg(b), n = x.length, m = y.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), out = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (x[i] === y[j] && L[i][j] === L[i + 1][j + 1] + 1) out.push([i++, j++]); else L[i + 1][j] >= L[i][j + 1] ? i++ : j++;
  return out;
}
// يُقتطع من الآية الطويلة موضع التشابه مع كلمات حوله
function span(idx, len) {
  if (len <= 26) return [0, len - 1];
  let best = [idx[0], idx[0]], bn = 0;
  for (let i = 0, j = 0; j < idx.length; j++) { while (idx[j] - idx[i] > 20) i++; if (j - i + 1 > bn) { bn = j - i + 1; best = [idx[i], idx[j]]; } }
  return [Math.max(0, best[0] - 3), Math.min(len - 1, best[1] + 3)];
}
function diffHTML(b, keep, ctx, full) {
  const set = new Set(keep), w = words(b), [f, t] = keep.length && !full && b.length === 1 ? span(keep, w.length) : [0, w.length - 1], ends = {}; let n = -1;
  b.forEach(g => { n += A[g].w.length; ends[n] = ` <span class="end">\u06DD${NA(A[g].a)}</span>`; });
  const nx = b[b.length - 1] + 1, more = ctx && t === w.length - 1 && A[nx] && A[nx].s === A[b[0]].s ? ' ' + A[nx].w.slice(0, 8).join(' ') + (A[nx].w.length > 8 ? ' …' : '') : '';
  return (f ? '… ' : '') + w.slice(f, t + 1).map((x, k) => (set.has(f + k) ? x : `<mark>${x}</mark>`) + (ends[f + k] || '')).join(' ') + (t < w.length - 1 ? ' …' : '') + more;
}
function twinCard(e, card = true) {
  const [src, mu, ctx] = SIM[e], l = card ? mu.slice(0, 3) : mu, g = src[0];
  const row = (b, k) => `<div class="tw"><button class="where" data-do="ayah" data-g="${b[0]}">${label(b[0], b[b.length - 1])}</button><div class="q sm">${diffHTML(b, k, ctx, !card)}</div></div>`;
  return `<div class="${card ? 'card' : ''}">${row(src, pairs(src, mu[0]).map(p => p[0]))}${l.map(b => row(b, pairs(src, b).map(p => p[1]))).join('')}${D.notes[g] ? `<p class="noteb">${esc(D.notes[g])}</p>` : ''}<div class="row"><button data-do="note" data-g="${g}">${D.notes[g] ? 'تعديل الملاحظة' : 'إضافة ملاحظة'}</button>${card && mu.length > 3 ? `<button class="g" data-do="similar" data-g="${g}">كل المتشابه (${N(mu.length)})</button>` : ''}</div></div>`;
}
let TW = { in: null, k: 'sim', i: 0 };
const KINDS = {
  sim: ['آيات متقاربة', 'آيتان أو أكثر تتقارب ألفاظها، والكلمات المختلفة ملوّنة.'],
  1: ['مرة واحدة', 'لفظ جاء بهذه الصيغة في موضع واحد، وتحته ما جاء في غيره.'],
  2: ['مرتين', 'جملة جاءت في موضعين فقط.'],
  3: ['٣ مرات', 'جملة جاءت في ثلاثة مواضع فقط.'],
  4: ['٤ وأكثر', 'جملة جاءت في أربعة مواضع أو أكثر، وكلها مذكورة.'],
};
const inTw = g => TW.in === 'all' || (TW.in === 'mem' ? isMem(g) : A[g].s === +TW.in);
const twPool = () => SIM.map((_, k) => k).filter(k => SIM[k][0].some(inTw));
const bookPool = () => TW.k === '1' ? KISAI.map((_, k) => k).filter(k => KISAI[k].slice(1).some(x => inTw(x[0]))) : KREP.map((_, k) => k).filter(k => Math.min(KREP[k].length - 1, 4) === +TW.k && KREP[k].slice(1).some(x => inTw(x[0])));
function twList() {
  if (TW.k !== 'sim') return bookPool();
  // لا تتكرر المجموعة نفسها مقلوبة في القائمة
  const seen = new Set();
  return twPool().filter(k => { const key = [SIM[k][0], ...SIM[k][1]].map(b => b.join('/')).sort().join(','); return !seen.has(key) && seen.add(key); });
}
const twQuizPool = () => TW.k === 'sim' ? twPool().filter(e => twinQ(e)) : bookPool().filter(k => TW.k === '1' ? !KSKIP.has(k) : KBLK[k]);
VIEWS.twins = () => {
  if (TW.in == null) TW.in = SIM.some(e => e[0].some(isMem)) ? 'mem' : 'all';
  const l = twList(), n = l.length, i = TW.i = Math.max(0, Math.min(TW.i, n - 1)), qn = twQuizPool().length;
  view.innerHTML = `<h1>المتشابه</h1>
  <div class="kinds">${['sim', '1', '2', '3', '4'].map(k => `<button data-do="twkind" data-v="${k}" aria-pressed="${TW.k === k}">${KINDS[k][0]}</button>`).join('')}</div>
  <p class="soft">${KINDS[TW.k][1]}</p>
  <label>في أي سور؟<select data-ch="twin">${opts([['all', 'القرآن كاملاً'], ['mem', 'محفوظاتي فقط'], ...S.filter(x => SIM.some(e => A[e[0][0]].s === x.i) || [...KISAI, ...KREP].some(e => e.slice(1).some(z => A[z[0]].s === x.i))).map(x => [x.i, 'سورة ' + x.name])], TW.in)}</select></label>
  ${qn ? `<button class="p" style="width:100%;margin-top:14px" data-do="twquiz">${I('quiz')} تدريب على هذا النوع</button>` : ''}
  ${n ? `<div class="row nw sp twnav"><button data-do="twgo" data-v="-1" ${i ? '' : 'disabled'}>السابق</button><b>${N(i + 1)} من ${N(n)}</b><button data-do="twgo" data-v="1" ${i < n - 1 ? '' : 'disabled'}>التالي</button></div>
  ${TW.k === 'sim' ? twinCard(l[i]) : TW.k === '1' ? kisCard(l[i]) : repCard(l[i])}
  ${i < n - 1 ? '<button class="p" style="width:100%;margin-top:14px" data-do="twgo" data-v="1">التالي</button>' : ''}`
    : '<div class="card"><p>لا يوجد في التطبيق شيء من هذا النوع هنا. اختيار «القرآن كاملاً» يعرضه كله.</p></div>'}`;
};
// أسئلة الكسائي: فراغ في الآية، والخيارات ألفاظ قرآنية متشابهة راجعناها كي لا تعطي معنى لا يليق
const KSKIP = new Set([29]);
const noStop = h => h.replace(/\s*[\u06d6-\u06dc]+\s*(?=(<\/span>)?\s*$)/, '');
const blank = (g, i, j) => { const w = A[g].w, f = i > 12 ? i - 10 : 0, t = w.length - j > 12 ? j + 10 : w.length; return (f ? '… ' : '') + w.slice(f, i).join(' ') + ' <span class="w h"></span> ' + w.slice(j, t).join(' ') + (t < w.length ? ' …' : ''); };
function bookQ(kind, k) {
  const one = kind === '1', [g, i, j] = pick((one ? KISAI : KREP)[k].slice(1).filter(x => !(A[x[0]].s === 5 && A[x[0]].a === 3))), // المائدة ٣: «واخشون اليوم» لا يُسمع فيها فرق الياء
    own = one ? phrase([g, i, j]) : noStop(A[g].w[i + KBLK[k][0]]), seen = new Set([bareW(own)]), o = [];
  const alt = one ? KISAI[k].slice(1).map(phrase) : KBLK[k].slice(1).map(([x, n]) => noStop(A[x].w[n]));
  for (const h of shuffle(alt)) if (o.length < 2 && !seen.has(bareW(h))) { seen.add(bareW(h)); o.push({ h }); }
  if (!o.length) return null;
  const at = one ? [i, j] : [i + KBLK[k][0], i + KBLK[k][0] + 1];
  return { t: 'ما الصحيح في ' + label(g, g) + '؟', g, q: blank(g, ...at), o: shuffle([{ h: own, ok: true }, ...o]), q2: true, after: one ? kisCard(k) : repCard(k) };
}
// سؤال التفريق: يُحجب موضع الاختلاف، والخيارات من الآيات المتشابهة نفسها
// أرقام مجموعات لا يُسأل عنها: وضع الخيار الآخر في الفراغ يعطي معنى لا يليق بالآية أو لا يستقيم. تبقى معروضة للمقارنة
const TWSKIP = new Set([6,15,21,26,27,30,38,42,43,61,65,73,94,95,102,105,112,113,116,118,124,126,131,136,147,148,152,157,160,164,166,177,181,193,200,204,210,214,219,230,240,246,247,249,260,269,272,275,281,287,293,313,317,332,333,335,336,341,342,355,363,365,366,368,381,383,384,387,388,392,393,401,404,405,410,415,436,449,460,461,467,468,470,474,475,476,479,481,489,509,531,533,534,535,537,538,540,547,548,556,561,563,585,586,592,615,649,651,657,678,681,686,691,694,697,698,704,716,728,729,732,733,734,736,744,745,746,756,786,793,794,799,815,818,835,840,846,850,857,862,867,874,877,884,885,901,911,913,928,940,943,944,950,959,979,980,983,986,994,1033,1036,1040,1047,1048,1054,1056,1067,1072,1079,1083,1084,1087,1098,1106,1114,1120,1133,1135,1136,1146,1169,1172,1175,1180,1184,1185,1188,1189,1200,1207,1208,1213,1256,1261,1267,1272,1275,1278,1281,1282,1283,1288,1305,1323,1338]);
// التدريب على اللفظين المتقاربين فقط، مثل «دارهم» و«ديارهم» أو «لعب ولهو» و«لهو ولعب»
const bareW = h => h.replace(/<[^>]+>/g, '').normalize('NFC').replace(/\u0670/g, '').replace(/\u0671/g, 'ا').replace(/[\u064b-\u065f\u08f0-\u08f2\u06d6-\u06ed\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const NOTNEAR = ['يتلون يقصون', 'وانا وانصح', 'للكفرين للمسرفين', 'الذين امم'];
const near = (h, k) => {
  const a = bareW(h), b = bareW(k), x = a.replace(/ /g, ''), y = b.replace(/ /g, ''), n = dist(x, y);
  if (NOTNEAR.includes([a, b].sort().join(' '))) return false;
  if ([a, b].every(z => /لعب/.test(z) && /لهو/.test(z))) return true;
  return n <= 1 || n <= 2 && (x.includes(y) || y.includes(x)) || 1 - n / Math.max(x.length, y.length) >= .6;
};
// فرقها في الرسم فقط والنطق واحد (بهاد وبهادي، نعمة ونعمت، فيما وفي ما، لكيلا ولكي لا): للعرض لا للتدريب
[59, 497, 526, 545, 674, 812, 883, 904, 1232, 1302].forEach(e => TWSKIP.add(e));
const TQ = {};
function twinQ(e) {
  if (e in TQ) return TQ[e];
  if (TWSKIP.has(e)) return TQ[e] = null;
  const [src, mu] = SIM[e], W = words(src), R = rg(src);
  for (const x of mu) {
    const p = pairs(src, x), X = words(x), XR = rg(x);
    for (let k = 1; k < p.length; k++) {
      const [a, b] = p[k - 1], [c, d] = p[k], n = c - a - 1, m = d - b - 1;
      if (n < 1 || m < 1 || n > 4 || m > 4) continue;
      const key = R.slice(a + 1, c).join(' '), o = [[XR.slice(b + 1, d).join(' '), X.slice(b + 1, d).join(' ')]];
      for (const y of mu) if (y !== x) { const q = pairs(src, y), l = q.find(z => z[0] === a), r = q.find(z => z[0] === c); if (l && r && r[1] - l[1] > 1 && r[1] - l[1] < 6) { const kk = rg(y).slice(l[1] + 1, r[1]).join(' '); if (kk !== key && !o.some(z => z[0] === kk)) o.push([kk, words(y).slice(l[1] + 1, r[1]).join(' ')]); } }
      const f = Math.max(0, a - 11), t = Math.min(W.length - 1, c + 10);
      const own = W.slice(a + 1, c).join(' '), nr = o.map(z => z[1]).filter(z => near(own, z)).slice(0, 3);
      if (!nr.length) return TQ[e] = null;
      return TQ[e] = { own, o: nr, q: (f ? '… ' : '') + W.slice(f, a + 1).join(' ') + ' <span class="w h"></span> ' + W.slice(c, t + 1).join(' ') + (t < W.length - 1 ? ' …' : '') };
    }
  }
  return TQ[e] = null;
}

/* ---------- الأحداث ---------- */
/* ---------- الأذكار: كتاب «راحة الروح» كما طُبع، والآيات من نص تنزيل ---------- */
let DK = -2; // -2 قائمة الأذكار، -1 أبواب راحة الروح، 0 وما فوق باب منه، -3 المسبحة، -10 وما دون أقسام DHIKR
const dbtn = (v, icon, t, sub) => `<button class="dsec dbook" data-do="dhikr" data-v="${v}"><b>${I(icon)}</b><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${I('next')}</button>`;
const dkey = () => DK <= -10 ? DHIKR[-10 - DK].id : DK;
const dref = q => LANG !== 'ar' ? label(gid(...q[0]), gid(...q[q.length - 1])) : 'سورة ' + S[q[0][0] - 1].name + '، ' + (q.length > 1 ? `الآيات ${N(q[0][1])} إلى ${N(q[q.length - 1][1])}` : `الآية ${N(q[0][1])}`);
const dsub = { salah: 'بعد السلام من الفريضة', nawm: 'عند الاضطجاع على الفراش', quran: 'الدعاء بألفاظ القرآن الكريم', nabi: 'الصلاة الإبراهيمية من الصحيحين' };
const dicon = { sabah: 'sun', masa: 'moon', salah: 'check', nawm: 'bed', quran: 'book', nabi: 'heart' };
const tsb = () => { const o = D.tasbih && typeof D.tasbih === 'object' ? D.tasbih : {}; return D.tasbih = { i: TASBIH[o.i] ? o.i : 0, n: [0, 33, 100].includes(o.n) ? o.n : 33, c: o.c > 0 ? o.c : 0 }; };
const tbtn = () => { const t = tsb(), ok = t.n && t.c >= t.n; return `<button class="cnt tsb ${ok ? 'ok' : ''}" data-do="tcount" aria-label="المسبحة: ${N(t.c)}">${t.c ? `<b>${N(t.c)}</b>` : '<span class="cs">اضغط للتسبيح</span>'}<span>${ok ? 'تمّ، اضغط لتبدأ من جديد' : t.n ? 'من ' + N(t.n) : 'عدّ مفتوح'}</span></button>`; };
const tview = () => { const t = tsb(); return `<button class="g" data-do="dhikr" data-v="-2">${I('prev')} الأذكار</button><h1 class="dt">المسبحة</h1><p class="dh c" style="font-size:calc(var(--q)*1.1)">${esc(TASBIH[t.i])}</p>${tbtn()}<div class="grid tn">${[33, 100, 0].map(n => `<button data-do="tset" data-n="${n}" aria-pressed="${t.n === n}" class="${t.n === n ? 'p' : ''}">${n ? N(n) : 'مفتوح'}</button>`).join('')}</div><button class="g" style="width:100%;margin-top:12px" data-do="tset" data-n="${t.n}">بدء العدّ من جديد</button><h2 style="margin-top:24px">اختر الذكر</h2><div class="menu">${TASBIH.map((x, i) => `<button class="dsec" data-do="tset" data-i="${i}" aria-pressed="${i === t.i}"><span class="dh" style="margin:0">${esc(x)}</span>${i === t.i ? I('check') : ''}</button>`).join('')}</div>`; };
const dview = s => `<button class="g" data-do="dhikr" data-v="-2">${I('prev')} الأذكار</button><h1 class="dt">${esc(s.title)}</h1>` + s.items.map((x, i) => `<div class="card">${x.note ? `<p class="soft dnote">${esc(x.note)}</p>` : ''}${x.bism ? `<p class="dh c"><span class="dq">${BASM}</span></p>` : ''}${x.q ? dayat(x.q) : `<p class="dh">${esc(x.t)}</p>`}${x.n ? cbtn(s.id + ':' + i, x.n) : ''}<p class="small soft dpg">${x.src || dref(x.q)}</p></div>`).join('') + (s.items.some(x => x.n) ? '<button class="g" style="width:100%;margin-top:16px" data-do="dreset">بدء العدّ من جديد</button>' : '');
const dq = ([s, a, f, t]) => { const w = A[gid(s, a)].w; return `<span class="dq">${w.slice(f < 0 ? w.length + f : f - 1, t || w.length).map((x, i, l) => i === l.length - 1 ? x.replace(/\s[\u06D6-\u06DB](?=<|$)/, '') : x).map((x, i) => i ? x : x.replace(/۞\s*/, '')).join(' ')}</span>`; };
const star = '<span class="st" aria-hidden="true">❊</span>';
const dtext = t => esc(t).replace(/\{\{(.*?)\}\}/g, (_, x) => dq(x.split(',').map(Number))).replace(/ ?❊/g, '&nbsp;' + star).replace(/[﴿﴾]/g, '<span class="dq">$&</span>').replace(/\n/g, '<br>');
const dayat = q => q.reduce((g, x) => { const l = g[g.length - 1], p = l && l[l.length - 1]; if (p && p[0] === x[0] && p[1] + 1 === x[1]) l.push(x); else g.push([x]); return g; }, []).map(g => `<p class="dh"><span class="dq">﴿</span>${g.map(dq).join('&nbsp;' + star + ' ')}<span class="dq">﴾</span></p>`).join('');
const dname = s => s.title || (s.items[0].verse ? s.items[0].verse[0] : A[gid(...s.items[0].q[0])].c.slice(s.items[0].q[0][2] - 1).join(' ')) + '\u00a0…';
const dcount = () => { if (!D.dhikr || D.dhikr.day !== today()) D.dhikr = { day: today(), c: {} }; return D.dhikr.c; };
const cbtn = (k, n) => { const c = Math.min(n, dcount()[k] || 0); return `<button class="cnt ${c >= n ? 'ok' : ''}" data-do="dcount" data-k="${k}" data-n="${n}" aria-label="العدّاد: ${N(c)} من ${N(n)}">${c >= n ? I('check') + '<b>تمّ</b>' : c ? `<b>${N(c)}</b>` : '<span class="cs">اضغط للعدّ</span>'}<span>${c && c < n ? 'من ' + N(n) : '(' + times(n) + ')'}</span></button>`; };
VIEWS.dhikr = () => {
  if (DK === -2) { view.innerHTML = `<div class="row nw sp"><h1>الأذكار</h1>${gear}</div><div class="menu">${DHIKR.map((x, i) => dbtn(-10 - i, dicon[x.id], x.title, dsub[x.id])).join('')}${dbtn(-3, 'beads', 'المسبحة', 'اختر الذكر والعدد')}${dbtn(-1, 'book', 'راحة الروح', 'اعتنى بجمعها وترتيبها محمود محمد الدرة')}</div>`; return; }
  if (DK === -3) { view.innerHTML = tview(); return; }
  if (DK <= -10) { view.innerHTML = dview(DHIKR[-10 - DK]); return; }
  if (DK < 0) { view.innerHTML = `<button class="g" data-do="dhikr" data-v="-2">${I('prev')} الأذكار</button><h1 class="dt">راحة الروح</h1><p class="soft" style="text-align:center">اعتنى بجمعها وترتيبها محمود محمد الدرة</p><div class="menu">${ADHKAR.map((s, i) => `<button class="dsec" data-do="dhikr" data-v="${i}"><b>${N(i + 1)}</b><span class="arx" lang="ar" dir="rtl">${esc(dname(s))}</span></button>`).join('')}</div>`; return; }
  const s = ADHKAR[DK];
  view.innerHTML = `<button class="g" data-do="dhikr" data-v="-1">${I('prev')} راحة الروح</button><h1 class="dt arx" lang="ar" dir="rtl">${esc(dname(s))}</h1>` + s.items.map((x, i) => `<div class="card">${x.pre ? `<p class="dh c">${esc(x.pre)}</p>` : ''}${x.bism ? `<p class="dh c"><span class="dq">${BASM}</span></p>` : ''}${x.q ? dayat(x.q) : ''}${x.verse ? `<div class="vs">${x.verse.map(v => `<p class="dh">${esc(v)}</p>`).join('')}</div>` : ''}${x.t ? `<p class="dh">${dtext(x.t)}</p>` : ''}${x.n ? cbtn(DK + ':' + i, x.n) : ''}<p class="small soft dpg">صفحة ${x.p.split('-').map(N).join(' و')} من الكتاب</p></div>`).join('')
    + `<div class="grid" style="margin-top:16px">${DK > 0 ? `<button data-do="dhikr" data-v="${DK - 1}">${I('prev')} السابق</button>` : '<span></span>'}${DK < ADHKAR.length - 1 ? `<button class="p" data-do="dhikr" data-v="${DK + 1}">التالي ${I('next')}</button>` : ''}</div>${s.items.some(x => x.n) ? '<button class="g" style="width:100%;margin-top:12px" data-do="dreset">بدء العدّ من جديد</button>' : ''}`;
};

let HD = -1; // -1 فهرس الأربعين النووية، 0 وما فوق حديث منها
VIEWS.hadith = () => {
  if (HD < 0) { view.innerHTML = `<div class="row nw sp"><h1>الأحاديث</h1>${gear}</div><h2 style="margin-top:14px">الأربعون النووية</h2><p class="soft">للإمام يحيى بن شرف النووي، وعددها ٤٢ حديثاً</p><div class="menu">${NAWAWI.map((x, i) => `<button class="dsec" data-do="hadith" data-v="${i}"><b>${N(i + 1)}</b><span class="arx" lang="ar" dir="rtl">${esc(x.ti)}</span></button>`).join('')}</div>`; return; }
  view.innerHTML = `<button class="g" data-do="hadith" data-v="-1">${I('prev')} الأربعون النووية</button><h1 class="dt">الحديث ${N(HD + 1)}</h1><div class="card"><p class="dh">${dtext(NAWAWI[HD].t)}</p></div><div class="grid" style="margin-top:16px">${HD > 0 ? `<button data-do="hadith" data-v="${HD - 1}">${I('prev')} السابق</button>` : '<span></span>'}${HD < NAWAWI.length - 1 ? `<button class="p" data-do="hadith" data-v="${HD + 1}">التالي ${I('next')}</button>` : ''}</div>`;
};

// متون التجويد: '' القائمة، 'tuhfa' أبواب المتن، 'tuhfa:2' باب منه
/* دليل علامات المصحف: الشرح بلفظ ملحق مصحف المدينة، والأمثلة من نص المصحف نفسه */
let SG = '';
// في غير العربية: المصطلح من المصدر ورابطه، والشرح بلفظ المصحف العربي. لا ترجمة من عندنا، وما لا مصدر له بهذه اللغة لا يظهر
const sref = (id, i) => window.SIGNREF?.[LANG]?.[id][i], AR = t => LANG === 'ar' ? t : `<span class="arx" lang="ar" dir="rtl">${t}</span>`;
const sname = s => window.SIGNREF?.[LANG]?.names[s.id] || s.t;
VIEWS.signs = () => {
  const s = SIGNS.find(x => x.id === SG);
  if (!s) { view.innerHTML = `<div class="row nw sp"><h1>دليل علامات المصحف</h1>${gear}</div><p class="soft">معنى العلامات التي تظهر فوق الكلمات وبينها</p><div class="menu">${SIGNS.map(x => `<button class="dsec dbook" data-do="signs" data-v="${x.id}"><b>${N(LANG === 'ar' ? x.l.length : x.l.filter((_, i) => sref(x.id, i)).length)}</b><span>${sname(x)}${LANG === 'ar' ? `<small>${x.d}</small>` : ''}</span>${I('next')}</button>`).join('')}</div>${signSrc()}`; return; }
  const ex = ([su, ay, f, t, hi]) => { const g = gid(su, ay), w = A[g].w; return `<div class="sgx"><div class="q sm">${w.slice(f, t).map((x, i) => hi.includes(i + f) ? `<mark>${x}</mark>` : x).join(' ')}${t === w.length ? ` <span class="end">\u06DD${NA(ay)}</span>` : ''}</div><button class="g" data-do="open" data-g="${g}">${label(g, g)} ${I('next')}</button></div>`; };
  view.innerHTML = `<button class="g" data-do="signs" data-v="">${I('prev')} دليل علامات المصحف</button><h1 class="dt">${sname(s)}</h1>` + s.l.map((x, i) => { const r = sref(s.id, i), z = r && SIGNREF[LANG].src[r[1]]; if (LANG !== 'ar' && !r) return ''; return `<div class="card sg"><div class="row nw sgh">${x.c ? `<span class="sgc" aria-hidden="true">${x.c === '\u06DD' ? '\u06DD' + NA(1) : '\u06DE\u06E9\u0671'.includes(x.c) ? x.c : '\u00A0' + x.c}</span>` : ''}<h2>${r ? r[0] : AR(x.t)}</h2></div>${r && r[2] ? `<p class="noteb" lang="${LANG}" dir="ltr">${r[2]}</p>` : z ? `${LANG === 'en' ? '' : `<p class="small soft">${z[0]}</p>`}<button class="p" style="width:100%" data-do="signsrc" data-v="${s.id}:${i}">قراءة الشرح عند المصدر</button>` : ''}${LANG === 'ar' ? `<p>${x.x}</p>` : `<details><summary>الشرح بالعربية</summary><p class="arx" lang="ar" dir="rtl">${x.x}</p></details>`}${x.e.map(ex).join('')}${x.p ? `<details><summary>كل المواضع في القرآن (${N(x.p.length)})</summary><div class="sgp">${x.p.map(([a, b]) => `<button class="g" data-do="open" data-g="${gid(a, b)}">${label(gid(a, b), gid(a, b))}</button>`).join('')}</div></details>` : ''}</div>`; }).join('') + signSrc();
  document.fonts.load('40px "KFGQPC Hafs"', '\u0671').then(fitSigns, () => { });
};
// العلامة وحدها في وسط مربعها، بحسب حدود رسمها في الخط
function fitSigns() {
  const c = document.createElement('canvas').getContext('2d'); c.font = '40px "KFGQPC Hafs"';
  view.querySelectorAll('.sgc').forEach(e => {
    const t = e.textContent, m = c.measureText(t), x0 = -m.actualBoundingBoxLeft, x1 = m.actualBoundingBoxRight, y0 = -m.actualBoundingBoxAscent, y1 = m.actualBoundingBoxDescent, z = Math.max(17, (x1 - x0) * 1.5, (y1 - y0) * 1.5);
    if (!t || !(x1 > x0) || !(y1 > y0)) return;
    e.innerHTML = `<svg viewBox="${(x0 + x1 - z) / 2} ${(y0 + y1 - z) / 2} ${z} ${z}" width="66" height="66"><text direction="ltr" font-size="40" fill="currentColor" style="white-space:pre">${t}</text></svg>`;
  });
}
const signSrc = () => LANG === 'tr' ? '' : LANG !== 'ar' ? '<p class="small soft">الشرح العربي من ملحق مصحف المدينة النبوية</p>' : '<p class="small soft">الشرح منقول باختصار من «اصطلاحات الضبط» و«علامات الوقف» في آخر مصحف المدينة النبوية، مجمع الملك فهد لطباعة المصحف الشريف. وأحكام الأداء تُؤخذ بالتلقي عن معلّم متقن.</p>';
let MU = '';
const MUTUN_AUDIO = false; // تجعله نسخة النشر false حتى يصل إذن التسجيل
VIEWS.mutun = () => {
  const back = (v, t) => `<button class="g" data-do="mutun" data-v="${v}">${I('prev')} ${t}</button>`;
  if (!MU) { view.innerHTML = `<div class="row nw sp"><h1>متون التجويد</h1>${gear}</div><p class="soft">أبيات تجمع أحكام التجويد ليسهل حفظها</p><div class="menu">${MUTUN.map(m => `<button class="dsec dbook" data-do="mutun" data-v="${m.id}"><b>${I('book')}</b><span>${m.title}<small>${m.by}</small></span>${I('next')}</button>`).join('')}</div>`; return; }
  const [id, c] = MU.split(':'), m = MUTUN.find(x => x.id === id), last = D.mutun?.[id];
  if (c == null) { view.innerHTML = `${back('', 'متون التجويد')}<h1 class="dt">${m.title}</h1><p class="soft" style="text-align:center">${m.by}</p>${m.ch[last] ? `<button class="p" style="width:100%;margin-top:12px" data-do="mutun" data-v="${id}:${last}">متابعة من حيث وصلت</button>` : ''}<div class="menu">${m.ch.map((x, i) => `<button class="dsec" data-do="mutun" data-v="${id}:${i}"><b>${N(i + 1)}</b><span class="arx" lang="ar" dir="rtl">${x.t}</span>${i === last ? I('mark') : ''}</button>`).join('')}</div>`; return; }
  const i = +c, x = m.ch[i], n = m.ch.slice(0, i).reduce((a, y) => a + y.v.length, 0);
  view.innerHTML = `${back(id, m.title)}<h1 class="dt arx" lang="ar" dir="rtl">${x.t}</h1>${!MUTUN_AUDIO ? '' : `<div class="card mta"><div class="row nw sp"><b>بصوت الشيخ أيمن رشدي سويد</b><button data-do="mloop" aria-pressed="false">${I('loop')}تكرار</button></div><audio id="mta" controls preload="none" src="audio/${x.a}"></audio><p class="small soft" style="margin:10px 0 0">قد تختلف كلمات قليلة بين التسجيل والمكتوب، لاختلاف طبعات المتن.</p></div>`}
  <div class="card"><div class="vs">${x.v.map((b, k) => `<div class="bt"><small>${N(n + k + 1)}</small><p class="dh">${b[0]}</p><p class="dh">${b[1]}</p></div>`).join('')}</div></div>
  <div class="grid" style="margin-top:16px">${i > 0 ? `<button data-do="mutun" data-v="${id}:${i - 1}">${I('prev')} السابق</button>` : '<span></span>'}${i < m.ch.length - 1 ? `<button class="p" data-do="mutun" data-v="${id}:${i + 1}">التالي ${I('next')}</button>` : ''}</div>`;
  if (!$('mta')) return;
  $('mta').onplay = () => PL && stopPlay();
  $('mta').onerror = () => toast('تعذّر تشغيل الصوت. يلزم اتصال بالإنترنت');
};

const open_ = u => window.open(u, '_blank', 'noopener'); // المعنى والشرح بالتركية من الموقع الرسمي مباشرة
const MEALS = {
  tr: { v: 'MEAL', f: 'data/meal-tr.js', btn: 'Türkçe meal', h: 'Meal', both: 'birlikte çevrilmiştir.', prev: 'Önceki ayet', next: 'Sonraki ayet', back: 'Geri', err: 'Meal yüklenemedi', tbtn: 'Türkçe tefsir', taf: 'Tefsirini oku', site: "Diyanet'in resmî sitesinde açılır, internet gerekir", url: (s, a) => `https://kuran.diyanet.gov.tr/tefsir/sure/${s}/ayet/${a}`,
    note: "Meal, Kur'an'ın kendisi değildir." },
  en: { v: 'MEAL_EN', f: 'data/meal-en.js', btn: 'English meaning', h: 'Meaning', both: 'are translated together.', prev: 'Previous verse', next: 'Next verse', back: 'Back', err: 'Could not load the translation', tbtn: 'English tafsir (al-Jalalayn)', taf: 'Read the tafsir (al-Jalalayn)', site: 'Opens on altafsir.com, needs internet', url: (s, a) => `https://www.altafsir.com/Tafasir.asp?tMadhNo=0&tTafsirNo=74&tSoraNo=${s}&tAyahNo=${a}&tDisplay=yes&UserProfile=0&LanguageId=2`,
    note: 'It conveys the meaning and is not the Quran itself.' },
};
const DO = {
  tcount: () => { const t = tsb(); t.c = t.n && t.c >= t.n ? 0 : t.c + 1; save(); document.querySelector('.tsb').outerHTML = tbtn(); document.querySelector('.tsb').focus({ preventScroll: true }); if (navigator.vibrate) navigator.vibrate(t.n && t.c >= t.n ? 60 : 15); },
  tset: d => { const t = tsb(); if (d.i != null) t.i = +d.i; if (d.n != null) t.n = +d.n; t.c = 0; save(); render(); scrollTo(0, 0); },
  dhikr: d => { DK = +d.v; go('dhikr'); }, dreset: () => { const c = dcount(); for (const k in c) if (k.startsWith(dkey() + ':')) delete c[k]; save(); render(); scrollTo(0, 0); },
  dcount: d => { const c = dcount(), v = c[d.k] || 0; if (v >= +d.n) return; c[d.k] = v + 1; save(); const b = document.querySelector(`[data-do=dcount][data-k="${d.k}"]`); b.outerHTML = cbtn(d.k, +d.n); document.querySelector(`[data-do=dcount][data-k="${d.k}"]`).focus({ preventScroll: true }); if (navigator.vibrate) navigator.vibrate(v + 1 >= +d.n ? 60 : 15); },
  voice: () => SH.smart(),
  offget: async () => {
    if (OFFP !== null) return; sheet.close(); OFFP = 0; if (!SS) render(); else heard('جارٍ التنزيل: ' + N(0) + '٪');
    try { await Off.download(p => { const n = Math.round(100 * p); if (n === OFFP) return; OFFP = n; const b = $('offb'); if (b) b.style.width = n + '%'; if (SS && !SS.on) heard('جارٍ التنزيل: ' + N(n) + '٪'); }); OFFH = true; toast('اكتمل التنزيل، والتسميع بالصوت جاهز'); }
    catch { toast('لم يكتمل التنزيل. إعادة المحاولة تُكمل من حيث توقف'); }
    OFFP = null; if (OFFH) prewarm(); if (!SS && $('offc')) render(); else if (SS && !SS.on) heard('اضغط الميكروفون ثم اقرأ');
  },
  offdel: async () => { await Off.remove(); OFFH = false; WARM = false; sheet.close(); render(); toast('حُذفت ملفات التسميع بالصوت'); },
  lang: () => SH.lang(), setlang: d => { if (d.v === LANG) return sheet.close(); stopPlay(); D.set.lang = d.v; save(); location.reload(); }, tab: d => d.v === 'recite' && tab === 'recite' && !SS ? startSession(gid(RC.s, RC.f), gid(RC.s, RC.t), D.set.flow) : go(d.v), settings: () => SH.settings(), close: () => sheet.close(),
  signsrc: d => { const [id, i] = d.v.split(':'); open_(SIGNREF[LANG].src[sref(id, i)[1]][1]); },
  ayah: d => { const e = HIDE && !sheet.open && document.querySelector(`#page .ay[data-g="${d.g}"]`); if (e && !e.classList.contains('open')) e.classList.add('open'); else SH.ayah(+d.g); }, tafsir: d => SH.tafsir(+d.g), similar: d => SH.similar(+d.g), asbab: d => SH.asbab(+d.g), meal: d => SH.meal(+d.g), tafext: d => open_(MEALS[LANG].url(A[+d.g].s, A[+d.g].a)), hadith: d => { HD = +d.v; go('hadith'); }, mutun: d => { MU = d.v; const [id, c] = MU.split(':'); if (c != null) { D.mutun = { ...D.mutun, [id]: +c }; save(); } go('mutun'); }, signs: d => { SG = d.v; go('signs'); }, mloop: (d, e) => { const a = $('mta'), b = document.querySelector('[data-do=mloop]'); a.loop = !a.loop; b.setAttribute('aria-pressed', a.loop); b.classList.toggle('p', a.loop); }, surah: d => SH.surah(+d.s), listen: d => SH.listen(+d.f, +d.t),
  open: d => { sheet.close(); stopSession(); SQ = ''; FOUND = +d.g; D.page = A[+d.g].page; save(); go('mushaf'); document.querySelector(`.ay[data-g="${d.g}"]`)?.scrollIntoView({ block: 'center' }); },
  page: d => turn(+d.v), goback: () => goBack(), mmore: () => { MN += 20; render(); }, start: d => startSession(+d.f, +d.t, !d.one && D.set.flow), startrc: () => startSession(gid(RC.s, RC.f), gid(RC.s, RC.t), D.set.flow),
  play1: d => { sheet.close(); play(+d.g, +d.g, D.set.each, 1, D.set.gap); },
  golisten: () => { sheet.close(); SS = null; const f = gid(LS.s, LS.f); play(f, gid(LS.s, LS.t), D.set.each, D.set.range, D.set.gap); D.page = A[f].page; go('mushaf'); document.querySelector('.now')?.scrollIntoView({ block: 'center' }); },
  resume: () => { sheet.close(); stopSession(); SQ = ''; FOUND = null; D.page = A[Math.min(D.mark + 1, A.length - 1)].page; save(); go('mushaf'); },
  bm: d => { const off = D.mark === +d.g; D.mark = off ? null : +d.g; save(); sheet.close(); toast(off ? 'أُزيلت العلامة' : 'وُضعت العلامة'); if (!SS) render(); },
  memo: d => { setSurah(+d.s, d.v === '1'); sheet.close(); render(); toast(d.v === '1' ? 'أُضيفت السورة إلى المحفوظ والمراجعة' : 'أُزيلت السورة من المحفوظ'); },
  ready: () => { D.set.ready = true; save(); sheet.close(); if (!SS) render(); }, known: () => { D.set.ready = true; save(); sheet.close(); stopSession(); go('progress'); },
  ptoggle: () => { if (PL.wait) load(); else audio.paused ? audio.play() : audio.pause(); }, pstop: stopPlay,
  pnext: () => { if (PL.g < PL.t) { PL.g++; PL.e = 1; load(); } }, pprev: () => { if (PL.g > PL.f) PL.g--; PL.e = 1; load(); },
  mic: () => SS.on ? micOff() : micOn(), record, finish, quit: () => { if (!SS.pos && !SS.res.length) return DO.leave(); if (SS.on) micOff(); open(head('إنهاء التسميع؟') + `<div class="menu"><button class="p" data-do="close">${I('mic')}متابعة التسميع</button><button data-do="finish">${I('check')}إنهاء وحفظ</button><button class="g danger" data-do="leave">${I('x')}${SS.res.length ? 'خروج بلا حفظ السورة الحالية' : 'خروج بلا حفظ'}</button></div>`); }, leave: () => { sheet.close(); stopSession(); render(); }, help: () => SH.help(), sources: () => SH.sources(), reciter: () => SH.reciter(), repeat: () => SH.repeat(),
  setrec: d => { D.set.reciter = d.v; save(); sheet.close(); if (PL) load(); if (!SS) render(); toast('القارئ: ' + RECITERS[d.v]); },
  setrep: d => { D.set[d.k] = +d.v; save(); if (PL) { PL[d.k] = +d.v; if (PL.e > PL.each) PL.e = PL.each; if (PL.r > PL.range) PL.r = PL.range; drawPlayer(); } const y = sheet.scrollTop; if (!SS) render(); SH.repeat(); sheet.scrollTop = y; },
  ppage: () => { if (PL) stopPlay(); else { const p = PAGES[D.page]; play(p[0], p[p.length - 1], D.set.each, D.set.range, D.set.gap); } render(); },
  gopage: d => { SQ = ''; document.activeElement?.blur?.(); turn(+d.v); }, lines: () => { D.set.lines = !D.set.lines; save(); render(); $('page').scrollIntoView({ block: 'start' }); }, hide: () => { HIDE = !HIDE; render(); }, smore: () => { SN += 20; drawSearch(); }, sclear: () => { SQ = ''; $('sq').value = ''; drawSearch(); $('sq').focus(); },
  golistenw: d => SH.listen(+d.f, +d.t), twkind: d => { TW.k = d.v; TW.i = 0; render(); }, twgo: d => { TW.i += +d.v; render(); document.querySelector('.twnav')?.scrollIntoView({ block: 'start' }); }, twquiz: () => { const p = twQuizPool(); if (!p.length) return toast('لا توجد أسئلة كافية هنا. اختر القرآن كاملاً'); tab = 'quiz'; QZ = { type: TW.k === 'sim' ? 'twin' : 'book', kind: TW.k, pool: p, n: 0, ok: 0 }; nextQ(); },
  note: d => SH.note(+d.g), savenote: d => { const v = $('note').value.trim(); if (v) D.notes[d.g] = v; else delete D.notes[d.g]; save(); sheet.close(); if (!SS) render(); toast('حُفظت الملاحظة'); },
  setstop: d => { D.set.stop = d.v === '1'; save(); view.querySelectorAll('[data-do=setstop]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); $('modep').textContent = modeText(); },
  flipstop: () => { D.set.stop = !D.set.stop; save(); $('modeb').innerHTML = modeName(); },
  spage: d => sessPage(+d.v), peek: () => { SS.peek = !SS.peek; peekUI(); },
  hintw: () => { if (SS.pos < SS.W.length) reveal(1, 'hint'); },
  showa: () => { const s = SS, g = s.W[s.pos]?.g; if (g != null) reveal(s.W.filter((w, k) => k >= s.pos && w.g === g).length, 'shown'); },
  word: d => { const s = SS, k = +d.k; if (!s.st[k]) return; if (s.chk.has(k) || s.vw?.has(k)) { s.chk.delete(k); s.vw?.delete(k); s.st[k] = 'ok'; } else if (s.err.has(k) || s.st[k] === 'hint') { s.err.delete(k); s.st[k] = 'ok'; } else s.err.add(k); paint(); },
  qstart: d => { QZ = { type: d.v, pool: d.v === 'surah' ? surahPool() : pool(), n: 0, ok: 0 }; nextQ(); }, qnext: nextQ, qquit: () => { const tw = QZ && (QZ.type === 'twin' || QZ.type === 'book'); QZ = null; go(tw ? 'twins' : 'quiz'); },
  qans: d => { const c = QZ.c; if (c.sel != null) return; c.sel = +d.i; c.right = !!c.o[c.sel].ok; if (c.right) QZ.ok++; render(); },
  qshow: () => { QZ.c.shown = true; render(); }, qself: d => { const c = QZ.c; if (c.sel != null) return; c.sel = 0; c.right = d.v === '1'; if (c.right) QZ.ok++; render(); },
  support: () => SH.support(),
  // الرابط العام الآن، ويُستبدل برابط المتجر بعد النشر
  share: async () => {
    const url = 'https://nour-apps.github.io/quran/';
    if (window.Native?.share) return Native.share(url);
    try { if (navigator.share) return await navigator.share({ url }); await navigator.clipboard.writeText(url); toast('نُسخ رابط التطبيق'); } catch (e) { if (e.name !== 'AbortError') toast(url); }
  },
  export: () => { if (window.Native) return Native.save('tasmee-backup.json', JSON.stringify(D)); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })); a.download = 'tasmee-backup.json'; a.click(); },
  import: () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json'; f.onchange = async () => { try { const o = JSON.parse(await f.files[0].text()); if (!o || typeof o.mem !== 'object' || typeof o.set !== 'object') throw 0;
    const n = merge({}); for (const k in DEF.set) if (typeof o.set[k] === typeof DEF.set[k]) n.set[k] = o.set[k]; n.set.lang = LANG;
    n.mem = {}; n.miss = {}; n.log = {}; n.notes = {};
    for (const [g, v] of Object.entries(o.notes || {})) if (A[g] && typeof v === 'string') n.notes[g] = v.slice(0, 500);
    for (const [g, m] of Object.entries(o.mem)) if (A[g] && Array.isArray(m) && m.every(Number.isFinite)) n.mem[g] = [Math.min(7, Math.max(0, m[0] | 0)), m[1]];
    for (const [k, v] of Object.entries(o.miss || {})) if (/^\d+:\d+$/.test(k) && A[k.split(':')[0]] && v > 0) n.miss[k] = +v;
    for (const [k, v] of Object.entries(o.log || {})) if (/^\d+$/.test(k) && v) n.log[k] = { rev: +v.rev || 0, new: +v.new || 0, listen: +v.listen || 0 };
    if (PAGES[o.page]) n.page = +o.page; if (A[o.mark]) n.mark = +o.mark;
    D = n; save(); applySet(); sheet.close(); render(); toast('استُرجعت النسخة'); } catch { toast('هذا الملف ليس نسخة صالحة'); } }; f.click(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do]?.(b.dataset); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ay')) { e.preventDefault(); e.target.click(); } });
const latin = v => parseInt(String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
let sT = 0;
document.addEventListener('input', e => { if (e.target.id !== 'sq') return; SQ = e.target.value; SN = 20; clearTimeout(sT); sT = setTimeout(() => { if ($('sq')) drawSearch(); }, 180); });
document.addEventListener('keydown', e => { if (e.target.id === 'sq' && e.key === 'Enter') e.target.blur(); });
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset.ch, v = t.value; if (!c) return;
  if (c === 'set' || c === 'setn') { D.set[t.dataset.k] = c === 'setn' ? +v : v.trim(); if (['start', 'dir', 'goal'].includes(t.dataset.k)) RC = null; save(); applySet(); if (sheet.open && !SS) render(); }
  else if (c === 'jsurah') turn(A[S[v - 1].first].page);
  else if (c === 'jjuz') turn(A[JUZ[v]].page);
  else if (c === 'jpage') { const p = latin(v); p >= 1 && p <= 604 ? turn(p) : render(); }
  else if (c === 'qsrc') qsrc = v;
  else if (c === 'flow') { D.set.flow = t.checked; save(); }
  else if (c === 'words') { D.set.words = t.checked; save(); if (!t.checked) wordClear(); }
  else if (c === 'haraka') { D.set.haraka = t.checked; save(); }
  else if (c === 'aid') { D.set.aid = t.checked ? 'first' : 'none'; save(); }
  else if (c === 'twin') { TW.in = v; TW.i = 0; render(); }
  else if (c[0] === 'r') {
    const r = sheet.open ? LS : RC;
    if (c === 'rs') { r.s = +v; r.f = 1; r.t = S[v - 1].len; } else r[c[1]] = +v;
    if (r.f > r.t) c === 'rf' ? r.t = sheet.open ? r.f : S[r.s - 1].len : r.f = r.t;
    sheet.open ? SH.listen() : render();
  }
});
addEventListener('pagehide', () => { if (SS && SS.on) micOff(); });
if ('serviceWorker' in navigator && isSecureContext && !window.Native) navigator.serviceWorker.register('sw.js').catch(() => { });
applySet(); render();
if (localStorage.getItem(GUARD)) { localStorage.removeItem(GUARD); WEAK = true; toast('أُغلق التطبيق أثناء تجهيز التسميع بالصوت. قد لا يتحمّله هذا الجهاز'); }
