/* Panduan SIPP — penyimpan offline.
   Halaman & kode: ambil versi terbaru dulu, kalau sinyal putus pakai simpanan.
   Gambar: pakai simpanan dulu (cepat), unduh hanya sekali.
   Naikkan VERSI setiap kali ada perubahan besar agar simpanan lama dibersihkan. */
var VERSI = 'sipp-v8';
var INTI = [
  './', 'index.html',
  'assets/sipp.css', 'assets/sipp-app.js',
  'data/sipp-data.js', 'data/sipp-foto.js', 'data/sipp-peta.js', 'data/sipp-video.js',
  'assets/img/favicon-32.png', 'assets/img/penyusun.webp', 'assets/img/fokus/ilus-selesai.webp',
  '../assets/css/site.css', '../assets/css/jp-tokens.css', '../assets/js/site-config.js', '../assets/js/site.js',
  '../assets/img/motif/madura.svg', '../assets/img/motif/madura-lebar.svg', '../assets/img/brand/logo-mark.png', '../assets/fonts/inter-latin-var.woff2',
  '../assets/fonts/plus-jakarta-sans-600.woff2', '../assets/fonts/plus-jakarta-sans-700.woff2', '../assets/fonts/plus-jakarta-sans-800.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(INTI); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('sipp-') === 0 && k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function batasWaktu(ms, p) {
  return new Promise(function (ok, gagal) {
    var t = setTimeout(function () { gagal(new Error('lambat')); }, ms);
    p.then(function (r) { clearTimeout(t); ok(r); }, function (er) { clearTimeout(t); gagal(er); });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var dalam = url.pathname.indexOf(new URL('./', location).pathname) === 0;
  var bersama = /\/assets\/(css\/(site|jp-tokens)\.css|js\/site(-config)?\.js|fonts\/|img\/brand\/logo-mark)/.test(url.pathname); /* gaya, kepala halaman, dan huruf dari situs utama */
  if (url.origin !== location.origin || (!dalam && !bersama)) return;

  if (/\/assets\/img\//.test(url.pathname)) {
    e.respondWith(caches.open(VERSI).then(function (c) {
      return c.match(req).then(function (ada) {
        return ada || fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; });
      });
    }));
    return;
  }

  e.respondWith(caches.open(VERSI).then(function (c) {
    return batasWaktu(4000, fetch(req)).then(function (r) {
      if (r.ok) c.put(req, r.clone());
      return r;
    }).catch(function () {
      return c.match(req, { ignoreSearch: true }).then(function (ada) { return ada || c.match('index.html'); });
    });
  }));
});
