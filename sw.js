// يحفظ ملفات التطبيق على الجهاز ليفتح بلا إنترنت. الشبكة أولاً كي يصل كل تعديل، والنسخة المحفوظة عند انقطاعها.
const C = 'tasmee-65';
const FILES = ['./', 'app.css', 'app.js', 'i18n.js', 'core.js', 'phon.js', 'offline.js', 'asr/worker.js', 'judge/judge.js', 'privacy.html', 'privacy-en.html', 'privacy-tr.html', 'manifest.webmanifest', 'manifest-en.webmanifest', 'manifest-tr.webmanifest', 'data/quran.js', 'data/hafs.js', 'data/signs.js','data/signs-ref.js', 'data/lines.js', 'data/similar.js', 'data/kisai.js', 'data/adhkar.js', 'data/adhkar2.js', 'data/asbab.js', 'data/hadith.js', 'data/mutun.js', 'data/tafsir.js', 'data/meal-tr.js', 'data/meal-en.js', 'fonts/hafs.woff', 'fonts/amiri-quran.woff2', 'fonts/readex.woff2', 'fonts/readex-latin.woff2', 'fonts/scheherazade.woff2', 'icons/icon-192.png'];
// عزل الصفحة يسمح للتسميع الذكي باستعمال عدة أنوية، فيصير أسرع. الاستضافة لا تتيح هذه الترويسات، فتُضاف هنا
const iso = r => { if (!r || r.type === 'opaque' || r.redirected) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'credentialless'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tasmee-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp3')) return; // التلاوات من موقعها مباشرة
  // ملفات التسميع بلا إنترنت: من نسختها المنزّلة إن وُجدت
  const wk = /\/(asr\/worker|judge\/judge)\.js$/.test(u.pathname), page = wk || e.request.mode === 'navigate';
  if (u.pathname.includes('/asr/') && !wk) { if (/\.m?js$/.test(u.pathname)) e.respondWith(caches.open('asr-offline-2').then(c => c.match(e.request)).then(m => m || fetch(e.request)).then(iso)); return; }
  if (u.pathname.includes('/judge/') && !wk) { e.respondWith(caches.open('judge-1').then(c => c.match(e.request)).then(m => m || fetch(e.request)).then(iso)); return; }
  e.respondWith((async () => {
    const c = await caches.open(C);
    try { const r = await fetch(e.request); if (r.ok && !u.search) e.waitUntil(c.put(e.request, r.clone())); return page ? iso(r) : r; }
    catch (x) { const m = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')); if (m) return page ? iso(m) : m; throw x; }
  })());
});
