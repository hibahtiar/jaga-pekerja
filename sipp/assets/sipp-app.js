/* =====================================================================
   Panduan SIPP V8 — mesin tampilan
   Isi panduan: data/sipp-data.js · gambar dan kotak sorotan: data/sipp-foto.js
   Peta menu, letak layar, urutan tindakan: data/sipp-peta.js · video: data/sipp-video.js
   Kepala halaman, lima tombol menu, kaki, dan "Minta dihubungi": ../assets/js/site.js

   Alamat: #peta, #peta/login, #peta/<menu>, #peta/dashboard, #cocok, #cocok/<gambar>, #siklus,
   #video, #panduan, #masalah, #m-<simpul>, #latihan, #l-<latihan>, #istilah, #pembina,
   #t-<panduan>, #t-<panduan>/<langkah>, #t-<panduan>/selesai, #t-<panduan>/<langkah>/beda,
   #s-<panduan> (semua langkah, untuk dicetak), #p-… (jendela kecil di samping SIPP).
   ===================================================================== */
(function () {
  'use strict';
  window.SH.isi.pasang();                                // teks dan video yang diubah pemilik lewat Google Sheet
  var D = window.SIPP, C = D.config, F = D.foto || {}, PT = D.peta, SH = window.SH;
  var app = document.getElementById('app');
  var ANU = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MQ = window.matchMedia ? matchMedia('(min-width: 960px)') : { matches: true };
  var DI_BINGKAI = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  var SAMPING = false;                                   // true di jendela kecil (#p-…)
  function lp() { return MQ.matches && !SAMPING; }       // laptop: dua kolom

  /* ---------- helper ---------- */
  var E = SH.esc, ik = SH.icon;
  function rich(t) { return E(t).replace(/\[\[(.+?)\]\]/g, '<b class="sp-tbl">$1</b>'); }        // [[Nama Tombol]]
  function polos(t) { return String(t == null ? '' : t).replace(/\[\[(.+?)\]\]/g, '$1'); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function jepit(a, v, b) { return Math.max(a, Math.min(v, b)); }
  function pc(v) { return v.toFixed(2) + '%'; }
  function besar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var store = SH.store;
  function urlOf(u) { return u === 'BAYAR' ? '../simulasi.html#bayar-iuran' : u; }
  var IKON_TITIK = '<svg class="sh-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/></svg>';
  var IKON_PUTAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  var IKON_SUARA = '<svg class="sh-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  function ikSipp(n) { return '<svg class="sh-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + E((PT.ikon || {})[n] || '') + '"/></svg>'; }

  /* ---------- data ---------- */
  var T = {}; D.tutorial.forEach(function (t) { T[t.id] = t; });
  D.bagian.forEach(function (b) { b.tutorial.forEach(function (id) { if (T[id]) T[id].bagian = b.id; }); });
  var LAT = {}; D.latihan.forEach(function (l) { LAT[l.id] = l; });
  var VID = D.video || [];
  document.addEventListener('jp-isi', function () { VID = D.video || []; if (!SH.isi.tersentuh()) rute(); });
  function videoOf(id) { return VID.filter(function (v) { return (v.panduan || []).indexOf(id) > -1; })[0] || null; }
  function tambahan(id) { return (PT.tambahan || {})[id] || []; }
  function jumlah(id) { return T[id].langkah.length - tambahan(id).length; }                    // langkah yang berurutan
  function namaP(id) { return T[id].judul.replace(' & ', ' dan '); }
  /* tindakan satu langkah → [{v, n, k:[x,y,w,h], atau}] */
  function tindakan(id, n) {
    var l = T[id].langkah[n - 1], f = l && F[l.foto]; if (!f) return [];
    var a = ((PT.tindakan || {})[id] || [])[n - 1];
    if (!a) a = (l.sorot || []).map(function (k) { return ['Lihat', 'bagian yang diberi kotak', k]; });   // panduan baru tanpa urutan tindakan
    return a.map(function (x) { var k = typeof x[2] === 'string' ? f.sorot[x[2]] : x[2]; return k ? { v: x[0], n: x[1], k: k, atau: !!x[3] } : null; }).filter(Boolean);
  }
  var VER = D.fotoVersi ? '?v=' + D.fotoVersi : '';
  function src(id, uk) { return F[id] ? F[id].src.replace(/\.webp$/, (uk ? '-' + uk : '') + '.webp') + VER : ''; }
  function gambar(id, alt, ukuran) {
    return '<img src="' + src(id) + '" srcset="' + src(id, '900') + ' 900w, ' + src(id) + ' 1400w" sizes="' + (ukuran || '(max-width:959px) 94vw, 640px') + '" width="1400" height="752" alt="' + E(alt || '') + '" decoding="async">';
  }
  function kecil(id) { return '<img src="' + src(id, '900') + '" width="900" height="483" alt="" loading="lazy" decoding="async">'; }

  /* ---------- potongan yang dipakai berulang ---------- */
  function baris(a) {
    return '<div class="sh-baris">' + a.map(function (x) {
      return '<a href="' + E(x.href) + '"' + (x.luar ? ' target="_blank" rel="noopener"' : '') + (x.act ? ' data-act="' + x.act + '"' : '') + '>' + (x.depan || '') + '<span class="t">' + E(x.t) + (x.k ? '<small>' + E(x.k) + '</small>' : '') + '</span>' + ik(x.luar ? 'external' : 'chevron', 'sm') + '</a>';
    }).join('') + '</div>';
  }
  function barisP(id) { return { href: '#t-' + id, t: namaP(id), k: jumlah(id) + ' langkah' + (videoOf(id) ? ', ada videonya' : '') }; }
  function tugas(a) {
    return '<div class="sp-tugas">' + a.map(function (x) {
      return x.href ? '<a href="' + E(x.href) + '">' + (x.depan || '') + '<span>' + E(x.t) + (x.k ? '<small>' + E(x.k) + '</small>' : '') + '</span>' + ik('chevron', 'sm') + '</a>'
        : '<div>' + (x.depan || '') + '<span>' + E(x.t) + (x.k ? '<small>' + E(x.k) + '</small>' : '') + '</span></div>';
    }).join('') + '</div>';
  }
  function no(n, gaya) { return '<span class="sp-no' + (gaya ? '' : ' diam') + '"' + (gaya ? ' style="' + gaya + '"' : '') + '>' + n + '</span>'; }
  function lipat(judul, isi, buka) { return '<details class="sh-lipat"' + (buka ? ' open' : '') + '><summary>' + E(judul) + ik('turun', 'sm') + '</summary><div class="sh-lipat-isi">' + isi + '</div></details>'; }
  function tanyaBtn(teks, konteks, kelas) { return '<button type="button" class="' + (kelas || 'sh-tautan') + '" data-sh-konsul="' + E(konteks) + '">' + E(teks) + '</button>'; }

  /* ---------- video: gambar sampul dari YouTube, dibuka di YouTube ---------- */
  function ytUrl(v) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + (v.mulai ? '&t=' + v.mulai + 's' : ''); }
  function cadanganSampul(v) { var id = (v.panduan || [])[0], l = id && T[id].langkah.filter(function (x) { return x.foto; })[0]; return src(l ? l.foto : 's67', '900'); }
  function kartuVideo(v, kelas) {
    return '<a class="sp-video' + (kelas ? ' ' + kelas : '') + '" href="' + ytUrl(v) + '" target="_blank" rel="noopener" aria-label="Video: ' + E(v.judul) + ', dibuka di YouTube">' +
      '<span class="sp-sampul"><img src="https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-cadangan="' + E(cadanganSampul(v)) + '"><i>' + IKON_PUTAR + '</i></span>' +
      '<span class="t"><b>' + E(v.judul) + '</b><small>' + E(v.kanal ? v.kanal + ', di YouTube' : 'Dibuka di YouTube') + '</small></span></a>';
  }
  function stripVideo() {
    if (!VID.length) return '';
    return '<section class="sp-seksi"><div class="sp-kepsek"><h2>Video tutorial</h2>' + (lp() ? '' : '<a class="sh-tautan" href="#video">Semua video</a>') + '</div><div class="sp-strip-video">' + VID.map(function (v) { return kartuVideo(v); }).join('') + '</div></section>';
  }
  document.addEventListener('error', function (e) {      // sampul gagal dimuat (luring, diblokir): pakai gambar layar SIPP
    var im = e.target; if (!im || im.tagName !== 'IMG') return;
    var c = im.getAttribute('data-cadangan'); if (c) { im.removeAttribute('data-cadangan'); im.src = c; }
  }, true);

  /* ---------- istilah: kata bergaris titik, ketuk untuk melihat artinya ---------- */
  var LEWAT = ['SIPP', 'TK', 'Upah', 'Pembina'], ARTI = {};
  var IST = D.istilah.filter(function (x) { ARTI[x[0]] = x[1]; return LEWAT.indexOf(x[0]) < 0; }).sort(function (a, b) { return b[0].length - a[0].length; });
  function istilahkan(html, maks) {
    maks = maks || 2; var pakai = 0;
    return html.split(/(<b class="sp-tbl">.*?<\/b>)/).map(function (seg, si) {
      if (si % 2 || pakai >= maks) return seg;
      var hit = [];
      IST.forEach(function (x) {
        var m = new RegExp('(^|[^A-Za-z0-9/&;])(' + x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z0-9])').exec(seg); if (!m) return;
        var a = m.index + m[1].length, b = a + m[2].length;
        if (!hit.some(function (h) { return a < h.b && b > h.a; })) hit.push({ a: a, b: b, k: x[0] });
      });
      hit.sort(function (p, q) { return p.a - q.a; }); hit = hit.slice(0, maks - pakai); pakai += hit.length;
      for (var i = hit.length - 1; i >= 0; i--) seg = seg.slice(0, hit[i].a) + '<button type="button" class="sp-istilah" data-act="istilah" data-k="' + E(hit[i].k) + '" aria-expanded="false">' + seg.slice(hit[i].a, hit[i].b) + '</button>' + seg.slice(hit[i].b);
      return seg;
    }).join('');
  }
  function tutupIstilah() {
    document.querySelectorAll('.sp-arti').forEach(function (x) { x.remove(); });
    document.querySelectorAll('.sp-istilah[aria-expanded="true"]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
  }
  function bukaIstilah(b) {
    var buka = b.getAttribute('aria-expanded') === 'true'; tutupIstilah(); if (buka) return;
    var w = b.closest('p, li') || b.parentNode, k = b.getAttribute('data-k'), d = document.createElement('p');
    d.className = 'sp-arti'; d.setAttribute('role', 'note'); d.innerHTML = '<b>' + E(k) + ':</b> ' + E(ARTI[k] || '');
    w.parentNode.insertBefore(d, w.nextSibling); b.setAttribute('aria-expanded', 'true');
  }

  /* =====================================================================
     PENCARIAN di Panduan SIPP
     ===================================================================== */
  var LABEL = {};
  Object.keys(D.masalah).forEach(function (k) { (D.masalah[k].opsi || []).forEach(function (o) { if (!LABEL[o[1]]) LABEL[o[1]] = o[0]; }); });
  var DOCS = (function () {
    var a = [];
    function tambah(href, t, k, kuat, lemah, bobot, luar) { a.push({ href: href, t: t, k: k, luar: luar, bobot: bobot || 0, kuat: ' ' + norm(kuat), hay: ' ' + norm([kuat, lemah].join(' ')) }); }
    D.tutorial.forEach(function (t) {
      tambah('#t-' + t.id, namaP(t.id), jumlah(t.id) + ' langkah', t.judul + ' ' + ((PT.kata || {})[t.id] || ''), [t.ringkas, (t.kata || []).join(' '), t.langkah.map(function (l) { return l.judul; }).join(' ')].join(' '), .5);
    });
    PT.menu.forEach(function (m) { tambah('#peta/' + m.id, 'Menu ' + m.nama, m.guna || 'Letaknya di menu kiri SIPP', m.nama, m.guna, .1); });
    VID.forEach(function (v) { tambah(ytUrl(v), 'Video: ' + v.judul, (v.kanal ? v.kanal + ', ' : '') + 'dibuka di YouTube', 'video tutorial ' + v.judul, (v.kata || []).join(' '), .2, true); });
    Object.keys(D.masalah).forEach(function (k) { var n = D.masalah[k]; if (n.hasil) tambah('#m-' + k, n.hasil, LABEL[k] || 'Kendala', LABEL[k] || '', n.hasil + ' ' + (n.detail || ''), 0); });
    D.istilah.forEach(function (x) { tambah('#istilah', x[0], x[1], x[0], x[1], -.2); });
    tambah('#pembina', 'Hubungi pembina', 'Upload massal, koreksi data, lupa password, tambah user, DSJHT', 'hubungi pembina bantuan petugas', D.pembina.daftar.join(' '), 0);
    tambah('#cocok', 'Cocokkan layar', 'Bila ragu sedang di halaman mana', 'cocokkan layar bingung halaman', 'sedang di mana', 0);
    return a;
  })();
  function cari(q) {
    var tok = norm(q).split(' ').filter(function (t) { return t.length > 1; }); if (!tok.length) return [];
    var grup = tok.map(function (t) { return [t].concat(D.sinonim[t] || []).map(norm); });
    return DOCS.map(function (d) {
      var s = 0, semua = true;
      grup.forEach(function (g) {
        var h = 0;
        g.forEach(function (v, i) { var w = i ? .7 : 1; if (d.kuat.indexOf(' ' + v) > -1) h = Math.max(h, 3 * w); else if (d.hay.indexOf(' ' + v) > -1) h = Math.max(h, w); });
        if (!h) semua = false; s += h;
      });
      return { d: d, s: s ? s + (semua && grup.length > 1 ? 4 : 0) + d.bobot : 0 };
    }).filter(function (x) { return x.s > .8; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 7).map(function (x) { return x.d; });
  }
  function hasilCari(q) {
    var r = cari(q);
    return r.length ? baris(r) : '<div class="sh-kosong"><h2>Mohon maaf, belum kami temukan</h2><p>Silakan coba kata lain, atau <a href="#masalah">pilih dari daftar kendala</a>.</p></div>';
  }
  function kolomCari(judul, tingkat) {
    return '<section class="sh-blok sp-tanya"><' + tingkat + ' class="sp-tanya-j">' + E(judul) + '</' + tingkat + '>' +
      '<div class="sh-search" role="search">' + ik('search') + '<label class="sh-sr" for="cari">Cari tugas di SIPP</label><input id="cari" type="search" placeholder="' + (lp() ? 'Misalnya karyawan keluar, gaji naik, kode iuran' : 'Misalnya karyawan keluar') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="sh-clear" data-act="hapus-cari" hidden aria-label="Hapus teks">' + ik('close', 'sm') + '</button></div></section>';
  }

  /* =====================================================================
     HALAMAN-HALAMAN
     ===================================================================== */
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  /* ---------- Beranda Panduan SIPP ---------- */
  function vBeranda() {
    if (lp()) return vPeta() + stripVideo();
    var h = new Date(), r = rekap(h.getFullYear(), h.getMonth());
    return '<div class="sp-kartu">' +
        '<a href="#peta"><b>Peta SIPP</b><small>Letak dan guna setiap menu</small><span class="kaca">' + kecil('s10') + '</span></a>' +
        '<a href="#cocok"><b>Cocokkan layar</b><small>Bila ragu sedang di halaman mana</small><span class="kaca">' + kecil('s04') + '</span></a></div>' +
      '<a class="sp-strip" href="#siklus"><span class="t"><b>Rekap ' + BULAN[h.getMonth()] + '</b><small>' + (r.kini ? 'Tahap ' + (r.no + 1) + ' dari ' + r.d.length + ': ' + E(r.kini.judul.charAt(0).toLowerCase() + r.kini.judul.slice(1)) : 'Semua tahap bulan ini selesai') + '</small>' + batang(r) + '</span>' + ik('chevron', 'sm') + '</a>' +
      '<section class="sp-seksi"><h2>Sering dikerjakan</h2>' + baris(PT.sering.filter(function (x) { return T[x]; }).map(barisP)) + '</section>' +
      stripVideo() +
      '<div class="sp-tautan"><a class="sh-tautan" href="#panduan">Semua panduan</a><a class="sh-tautan" href="#masalah">Ada kendala?</a></div>';
  }
  function batang(r) { return '<span class="sp-maju kecil" role="img" aria-label="' + r.selesai + ' dari ' + r.d.length + ' tahap selesai">' + r.d.map(function (x) { return '<i class="' + (x.ok ? 'ya' : '') + '"></i>'; }).join('') + '</span>'; }

  /* ---------- Peta SIPP ---------- */
  function menuOf(id) { return PT.menu.filter(function (m) { return m.id === id; })[0]; }
  function segmenPeta(login) { return '<div class="sp-segmen"><a href="#peta/login"' + (login ? ' aria-current="true"' : '') + '>Sebelum login</a><a href="#peta"' + (login ? '' : ' aria-current="true"') + '>Setelah login</a></div>'; }
  function isiMenu(m) {
    var t = m.panduan.filter(function (x) { return T[x]; }).map(function (x) { return { href: '#t-' + x, t: namaP(x) }; });
    if (m.id === 'mutasi-data') t.push({ href: '#peta/dashboard', t: 'Enam tombol di Dashboard periode' });
    var foto = '<div class="sp-utuh">' + gambar(m.foto, 'Letak menu ' + m.nama + ' di SIPP') + '<span class="sp-letak" style="top:' + pc(m.atas - 2.9) + '"></span></div>';
    return '<h2 tabindex="-1">' + E(m.nama) + '</h2>' +
      (m.guna ? '<p>' + E(m.guna) + '</p>' : '<p>Keterangan menu ini menyusul. ' + tanyaBtn('Tanya petugas', 'Bertanya tentang menu ' + m.nama + ' di SIPP', 'sh-linkbtn') + '</p>') +
      (t.length ? '<div class="sp-belah">' + foto + tugas(t) + '</div>' : '<div class="sp-belah satu">' + foto + '</div>');
  }
  function sisiMenu(aktif) {
    return '<nav class="sp-sisi" aria-label="Menu kiri SIPP">' + PT.menu.map(function (m) {
      return '<a href="#peta/' + m.id + '" data-act="menu" data-id="' + m.id + '" class="' + (m.guna ? '' : 'sepi') + '"' + (m.id === aktif ? ' aria-current="true"' : '') + '>' + ikSipp(m.ikon) + '<span>' + E(m.nama) + '</span></a>';
    }).join('') + '</nav>';
  }
  function tombolLogin() {
    return PT.login.map(function (x, i) {
      var isi = no(i + 1) + '<span class="t">' + E(x.nama) + '<small>' + E(x.guna) + '</small></span>' + ik('chevron', 'sm');
      return x.panduan ? '<a href="#t-' + x.panduan + '">' + isi + '</a>' : '<button type="button" data-sh-konsul="Lupa password SIPP">' + isi + '</button>';
    }).join('');
  }
  function vPeta(arg) {
    var login = arg === 'login', dash = arg === 'dashboard', m = menuOf(arg) || menuOf('mutasi-data');
    if (login) {
      var urut = '<div class="sp-urut">' + PT.setelahLogin.map(function (x) { return '<a href="#t-login/' + x[2] + '"><span class="kaca">' + kecil(x[0]) + '</span>' + E(x[1]) + '</a>'; }).join('') + '</div>';
      if (lp()) return '<div class="sp-petalp"><div class="sp-kiri">' + segmenPeta(true) + '</div><section class="sp-panel"><h2>Halaman login</h2><p>Tiga tombol yang tersedia sebelum Anda masuk.</p>' +
        '<div class="sp-belah"><div class="sp-utuh">' + gambar('s67', 'Halaman login SIPP') + no(1, 'left:56%;top:51%') + no(2, 'left:64%;top:58%') + no(3, 'left:56%;top:65%') + '</div><div class="sh-baris">' + tombolLogin() + '</div></div>' +
        '<h3>Yang muncul setelah Login</h3>' + urut + '</section></div>';
      return segmenPeta(true) + '<div class="sp-login">' + '<img src="' + src('s67', 'full') + '" alt="Kotak login SIPP dengan tombol Login, Lupa Password, dan Buat Akun Baru" decoding="async">' + no(1, 'left:11%;top:51.5%') + no(2, 'left:33%;top:65%') + no(3, 'left:11%;top:78%') + '</div>' +
        '<div class="sh-baris">' + tombolLogin() + '</div><section class="sp-seksi"><h2>Yang muncul setelah Login</h2>' + urut + '</section>';
    }
    if (dash) {
      var g = '<div class="sp-utuh">' + gambar('s16', 'Dashboard periode dengan enam tombol kerja') + PT.dashboard.map(function (_, i) { return no(i + 1, 'left:' + pc(18.29 + 13.02 * i + 6.4) + ';top:71%'); }).join('') + '</div>';
      var d = PT.dashboard.map(function (x, i) { return { href: x.panduan ? '#t-' + x.panduan : '', t: x.nama, k: x.guna, depan: no(i + 1) }; });
      return lp() ? '<div class="sp-petalp"><div class="sp-kiri">' + segmenPeta(false) + sisiMenu('mutasi-data') + '</div><section class="sp-panel"><h2>Dashboard periode</h2><p>Terbuka setelah Anda menekan Edit pada satu bulan di Mutasi Data.</p><div class="sp-belah">' + g + tugas(d) + '</div></section></div>'
        : g + '<div class="sp-dash">' + tugas(d) + '</div>';
    }
    return lp() ? '<div class="sp-petalp"><div class="sp-kiri">' + segmenPeta(false) + sisiMenu(m.id) + '</div><section class="sp-panel" id="isi-menu">' + isiMenu(m) + '</section></div>'
      : segmenPeta(false) + '<div class="sp-peta">' + sisiMenu(m.id) + '<div class="sp-kanan" id="isi-menu">' + isiMenu(m) + '</div></div>';
  }
  function gantiMenu(id) {                               // ganti isi tanpa menggulir halaman
    var m = menuOf(id), w = document.getElementById('isi-menu'); if (!m || !w) return false;
    w.innerHTML = isiMenu(m);
    app.querySelectorAll('.sp-sisi a').forEach(function (a) { if (a.getAttribute('data-id') === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    try { history.replaceState(history.state, '', '#peta/' + id); } catch (e) { /* abaikan */ }
    return true;
  }

  /* ---------- Cocokkan layar ---------- */
  function vCocok(foto) {
    var c = foto && PT.cocok.filter(function (x) { return x.foto === foto; })[0];
    if (!c) return (lp() ? '<div class="sp-kepsek"><h2>Pilih gambar yang mirip dengan layar Anda</h2></div>' : '') +
      '<div class="sp-grid">' + PT.cocok.map(function (x) { return '<a href="#cocok/' + x.foto + '"><span class="kaca">' + kecil(x.foto) + '</span>' + E(x.nama) + '</a>'; }).join('') + '</div>' +
      tanyaBtn('Tidak ada yang mirip? Tanya petugas', 'Layar SIPP tidak ada di daftar Cocokkan layar');
    var ke = c.ke.map(function (k) { var id = k[0], n = k[1]; return n > 1 ? { href: '#t-' + id + '/' + n, t: T[id].langkah[n - 1].judul, k: namaP(id) + ', langkah ' + n } : { href: '#t-' + id, t: namaP(id), k: jumlah(id) + ' langkah' }; });
    return '<div class="sp-belah sama"><div class="sp-utuh">' + gambar(c.foto, 'Layar ' + c.nama) + '</div><div class="sp-seksi"><p class="sh-kecil">Anda sedang di</p><h1 class="sh-tanya">' + E(c.nama) + '</h1><p>' + E(c.ket) + '</p><h2 class="sp-jarak">Dari sini Anda dapat</h2>' + baris(ke) + '</div></div>';
  }

  /* ---------- Rekap bulanan: tanda selesai per bulan, hanya di perangkat ini ---------- */
  var RK = (function () { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth(), buka: null }; })();
  function kunciRekap(y, m) { return 'sipp-rekap-' + y + '-' + ('0' + (m + 1)).slice(-2); }
  function rekap(y, m) {
    var st = store.get(kunciRekap(y, m), {}) || {}, jalur = store.get('sipp-jalur', 'ubah'), n = 0, kini = -1;
    var d = D.tahap.map(function (th, i) { var lewat = jalur === 'cepat' && th.opsional, ok = lewat || !!st[th.id]; if (ok) n++; else if (kini < 0) kini = i; return { th: th, lewat: lewat, ok: ok }; });
    return { st: st, jalur: jalur, d: d, selesai: n, no: kini, kini: kini < 0 ? null : D.tahap[kini] };
  }
  function tandaiRekap(id) {
    var h = new Date(), k = kunciRekap(h.getFullYear(), h.getMonth()), st = store.get(k, {}) || {}, ubah = false;
    D.tahap.forEach(function (th) {
      if (th.tutorial.indexOf(id) < 0) return;
      if (!st[id]) { st[id] = true; ubah = true; }
      if (th.utama === id && !st[th.id]) { st[th.id] = true; ubah = true; }
    });
    if (ubah) store.set(k, st);
  }
  function batasBayar(y, m) { return '15 ' + BULAN[(m + 1) % 12] + ' ' + (m === 11 ? y + 1 : y); }
  function vRekap() {
    var r = rekap(RK.y, RK.m), buka = RK.buka == null ? r.no : RK.buka;
    var isi = r.d.map(function (x, i) {
      var th = x.th, ini = i === buka, h = '';
      if (ini) {
        h = '<p>' + E(th.ringkas) + '</p>';
        if (th.id === 'buka') h += '<div class="sp-pilih2" role="group" aria-label="Ada perubahan karyawan atau gaji bulan ini?"><span>Ada karyawan masuk, keluar, atau gaji berubah bulan ini?</span><button type="button" data-act="jalur" data-v="ubah" aria-pressed="' + (r.jalur !== 'cepat') + '">Ada</button><button type="button" data-act="jalur" data-v="cepat" aria-pressed="' + (r.jalur === 'cepat') + '">Tidak ada</button></div>' +
          '<p class="sh-kecil">Saat SIPP bertanya “Apakah PK/BU ada perubahan data?”, jawab <b>' + (r.jalur === 'cepat' ? 'Tidak' : 'Ya') + '</b>.</p>';
        if (th.id === 'ubah' && x.lewat) h = '<p>Dilewati, karena bulan ini tidak ada perubahan.</p>';
        if (th.id === 'hitung' && r.jalur === 'cepat') h += '<p class="sh-kecil">Bila Anda menjawab Tidak, hitungan pertama sudah berjalan sendiri. Tunggu hitung mundurnya, lalu tekan Hitung Iuran sekali lagi.</p>';
        if (th.id === 'bayar') h += '<p class="sh-kecil">Paling lambat ' + batasBayar(RK.y, RK.m) + '.</p>';
        if (!x.lewat) h += tugas(th.tutorial.filter(function (id) { return T[id]; }).map(function (id) { return { href: '#t-' + id, t: namaP(id), depan: r.st[id] ? '<i class="sp-cek">' + ik('check', 'xs') + '</i>' : '' }; }));
        h += x.lewat ? '' : x.ok ? '<button type="button" class="sh-tautan" data-act="rk" data-k="' + th.id + '" data-v="0">Tandai belum selesai</button>' : '<button type="button" class="sh-utama" data-act="rk" data-k="' + th.id + '" data-v="1">Tahap ini selesai</button>';
        h = '<div class="kini">' + h + '</div>';
      }
      return '<li class="' + (x.ok ? 'sudah' : i === r.no ? 'ini' : '') + '"><span class="bulatan">' + (x.ok ? ik('check', 'xs') : i + 1) + '</span><div><button type="button" class="nama" data-act="rk-buka" data-i="' + i + '" aria-expanded="' + ini + '">' + E(th.judul) + '</button>' + h + '</div></li>';
    }).join('');
    return '<div class="sp-sempit"><div class="sp-bulan"><button type="button" class="sh-bulat" data-act="bulan" data-d="-1" aria-label="Bulan sebelumnya">' + ik('back') + '</button><h1 class="sh-tanya">' + BULAN[RK.m] + ' ' + RK.y + '</h1><button type="button" class="sh-bulat maju" data-act="bulan" data-d="1" aria-label="Bulan berikutnya">' + ik('arrow') + '</button></div>' +
      (r.kini ? '' : '<p class="sp-beres">' + ik('check', 'sm') + 'Semua tahap bulan ini selesai.</p>') +
      '<ol class="sp-rute">' + isi + '</ol>' +
      '<div class="sh-lipatgrup">' + lipat('Arti status di SIPP', '<dl class="sp-status">' + Object.keys(D.statusArti).map(function (k) { return '<div><dt>' + E(besar(k.toLowerCase())) + '</dt><dd>' + E(D.statusArti[k]) + '</dd></div>'; }).join('') + '</dl>') + '</div>' +
      '<p class="sh-kecil">Tanda selesai hanya tersimpan di perangkat Anda. <button type="button" class="sh-linkbtn" data-act="rk-kosong">Hapus tanda bulan ini</button></p></div>';
  }
  function ulangRekap(fokus) { var y = window.scrollY, w = app.querySelector('.sp-isi') || app; w.innerHTML = vRekap(); window.scrollTo(0, y); var f = fokus && w.querySelector(fokus); if (f) f.focus({ preventScroll: true }); }

  /* ---------- Semua panduan, video, istilah, pembina ---------- */
  function vPanduan() {
    return '<div class="sp-kolom">' + D.bagian.map(function (b) { return '<section class="sp-seksi"><h2>' + E(b.judul) + '</h2>' + baris(b.tutorial.filter(function (x) { return T[x]; }).map(barisP)) + '</section>'; }).join('') +
      '<section class="sp-seksi"><h2>Bahan lain</h2>' + baris([
        { href: '#video', t: 'Video tutorial', k: VID.length + ' video pilihan' },
        { href: '#latihan', t: 'Latihan', k: 'Berlatih menekan tombol di gambar layar SIPP' },
        { href: '#istilah', t: 'Kamus istilah', k: 'KPJ, NPP, Posting, dan lainnya' },
        { href: '#pembina', t: 'Hubungi pembina', k: 'Untuk hal yang perlu persetujuan' }]) + '</section></div>';
  }
  function vVideo() {
    return (lp() ? '<div class="sp-kepsek"><h2>Video tutorial</h2></div>' : '<h1 class="sh-sr">Video tutorial</h1>') + '<div class="sp-gridvideo">' + VID.map(function (v) {
      var p = (v.panduan || []).filter(function (x) { return T[x]; });
      return '<div>' + kartuVideo(v) + (p.length ? '<p class="sh-kecil">Panduan bergambar: ' + p.map(function (x) { return '<a href="#t-' + x + '">' + E(namaP(x)) + '</a>'; }).join(', ') + '</p>' : '') + '</div>';
    }).join('') + '</div><p class="sh-kecil">Video dibuat oleh pemilik kanal masing-masing dan dibuka di YouTube. Bila tampilannya berbeda dari SIPP Anda, mohon ikuti panduan bergambar di halaman ini.</p>';
  }
  function vIstilah() {
    return '<div class="sp-sempit"><div class="sh-search is-garis">' + ik('search') + '<label class="sh-sr" for="saring">Cari istilah</label><input id="saring" type="search" placeholder="Misalnya KPJ" autocomplete="off"></div>' +
      '<dl class="sp-kamus" id="daftar-istilah">' + D.istilah.map(function (x) { return '<div data-k="' + E(norm(x.join(' '))) + '"><dt>' + E(x[0]) + '</dt><dd>' + E(x[1]) + '</dd></div>'; }).join('') + '</dl><p id="istilah-kosong" hidden>Istilah itu belum ada. Silakan coba kata lain.</p></div>';
  }
  function vPembina() {
    var p = D.pembina, q = D.penyusun;
    return '<div class="sp-sempit"><section class="sh-blok"><h1>Pembina siap membantu</h1><p class="ket">' + E(p.isi) + '</p>' + tanyaBtn('Minta dihubungi', 'Panduan SIPP: butuh bantuan pembina', 'sh-utama is-emas') + '</section>' +
      '<section class="sp-seksi"><h2>Yang dibantu pembina</h2><ul class="sh-centang">' + p.daftar.map(function (x) { return '<li>' + ik('check', 'sm') + '<span>' + E(x) + '</span></li>'; }).join('') + '</ul></section>' +
      '<p class="sh-kecil">' + E(p.belumTahu) + '</p>' + (q && q.nama ? '<p class="sp-penyusun">' + (q.foto ? '<img src="' + E(q.foto) + '" alt="" width="40" height="40" loading="lazy">' : '') + '<span>Panduan disusun oleh <b>' + E(q.nama) + '</b>, ' + E(q.jabatan) + '. Diperiksa ' + E((D.verifikasi || {}).tanggal || '') + '.</span></p>' : '') + '</div>';
  }

  /* ---------- Ada kendala? ---------- */
  var JEJAK = [];
  function vMasalah(id) {
    var n = D.masalah[id]; if (!n) return v404();
    if (id === 'akar') JEJAK = [];
    var h;
    if (n.tanya) h = '<h1 class="sh-tanya">' + E(id === 'akar' ? 'Silakan pilih kendala Anda' : n.tanya) + '</h1><div class="sh-baris">' + n.opsi.map(function (o) { return '<a href="#m-' + o[1] + '" data-act="maju-kd" data-dari="' + id + '"><span class="t">' + E(o[0]) + '</span>' + ik('chevron', 'sm') + '</a>'; }).join('') + '</div>';
    else {
      h = '<h1 class="sh-tanya">' + E(n.hasil) + '</h1>' + (n.detail ? '<p>' + E(n.detail) + '</p>' : '') +
        '<div class="sp-tumpuk">' + (n.tutorial && T[n.tutorial] ? '<a class="sh-utama" href="#t-' + n.tutorial + '">' + E(namaP(n.tutorial)) + '</a>' : '') +
        (n.latihan ? '<a class="sh-utama" href="#l-' + n.latihan + '">Coba latihannya</a>' : '') +
        (n.pembina ? tanyaBtn('Minta bantuan pembina', 'Panduan SIPP: ' + (LABEL[id] || n.hasil), n.tutorial ? 'sh-kedua' : 'sh-utama') : '') + '</div>' +
        '<p class="sh-kecil">Belum sesuai? ' + tanyaBtn('Tanya petugas', 'Kendala SIPP: ' + (LABEL[id] || n.hasil), 'sh-linkbtn') + '</p>';
    }
    return '<div class="sp-sempit">' + h + (id !== 'akar' && lp() ? '<a class="sh-tautan" href="' + asalKendala() + '" data-act="mundur-kd">' + ik('back', 'sm') + 'Kembali</a>' : '') + '</div>';
  }
  function asalKendala() { var x = JEJAK[JEJAK.length - 1]; return !x || x === 'akar' ? '#masalah' : '#m-' + x; }

  /* =====================================================================
     PANDUAN LANGKAH DEMI LANGKAH
     Gambar atas = layar utuh dengan letak tombolnya. Gambar bawah = bagian
     itu diperbesar. Satu langkah bisa berisi beberapa tindakan berurutan.
     ===================================================================== */
  var LK = { id: null, n: 0, k: 0, A: [], pilihan: false, putar: 0 }, ASAL = '#beranda';
  function pre() { return SAMPING ? '#p-' : '#t-'; }
  /* jendela perbesaran di sekitar sasaran; ar = lebar/tinggi bingkai, min = lebar jendela terkecil (piksel layar SIPP) */
  function dekat(k, ar, min) {
    var W = 1920, H = 1031, tx = k[0] * W / 100, ty = k[1] * H / 100, tw = k[2] * W / 100, th = k[3] * H / 100;
    var ww = Math.min(Math.max(min, tw * 1.16 + 30, (th + 96) * ar), W, H * ar), wh = ww / ar;
    var x0 = jepit(0, tx + tw / 2 - ww / 2, W - ww), y0 = jepit(0, ty + th / 2 - wh / 2 + 14, H - wh);
    var kiri = (tx - x0) / ww * 100, atas = (ty - y0) / wh * 100, t = th / wh * 100, ujung = atas + t, bawah = ujung < 74;
    return { w: W / ww * 100, x: -x0 / ww * 100, y: -y0 / wh * 100, rx: kiri, ry: atas, rw: tw / ww * 100, rh: t,
      cx: pc(jepit(2, kiri, 62)), cy: bawah ? pc(ujung) : 'auto', cb: bawah ? 'auto' : atas > 26 ? pc(100 - atas) : pc(100 - ujung) };
  }
  function letak(k) {
    var x = k[0] + k[2] / 2, y = k[1] + k[3] / 2, a = y < 34 ? 'atas' : y > 66 ? 'bawah' : '', b = x < 34 ? 'kiri' : x > 66 ? 'kanan' : '';
    return a && b ? 'di ' + a + ', sebelah ' + b : a ? 'di ' + a + ', bagian tengah' : b ? 'di sebelah ' + b : 'di tengah layar';
  }
  function maju(n, i) { var h = ''; for (var x = 1; x <= n; x++) h += '<i class="' + (x <= i ? 'ya' : '') + '"></i>'; return '<div class="sp-maju" role="img" aria-label="' + (i ? 'Langkah ' + Math.min(i, n) + ' dari ' + n : n + ' langkah') + '">' + h + '</div>'; }
  function bilah(id, i) {
    var n = jumlah(id), lain = '<button type="button" class="sh-bulat" data-act="lain" aria-label="Pilihan lain">' + IKON_TITIK + '</button>';
    if (lp()) return '<div class="sp-bilah"><button type="button" class="sh-bulat" data-act="tutup" aria-label="Tutup panduan">' + ik('close') + '</button><b>' + E(namaP(id)) + '</b>' + maju(n, i) + '<span class="sh-kecil">' + (i ? 'Langkah ' + i + ' dari ' + n : n + ' langkah') + '</span><span class="sp-ujung"><button type="button" class="sh-tautan" data-act="samping">Buka di samping SIPP</button>' + lain + '</span></div>';
    return '<div class="sp-bilah"><button type="button" class="sh-bulat" data-act="mundur" aria-label="Kembali">' + ik('back') + '</button>' + maju(n, i) + lain +
      (SAMPING ? '<a class="sh-bulat" href="' + E(C.sippResmi) + '" target="_blank" rel="noopener" aria-label="Buka SIPP">' + ik('external') + '</a>' : '<button type="button" class="sh-bulat" data-act="tutup" aria-label="Tutup panduan">' + ik('close') + '</button>') + '</div>';
  }

  /* pembuka: yang perlu disiapkan, dan videonya bila ada */
  function vPembuka(id) {
    var t = T[id], n = jumlah(id), v = videoOf(id), pos = store.get('sipp8-pos-' + id, 0);
    var siap = '<h2>Mohon siapkan</h2><ul class="sh-centang">' + (t.sebelum || []).map(function (x) { return '<li>' + ik('check', 'sm') + '<span>' + E(x) + '</span></li>'; }).join('') + '</ul>';
    var tips = (t.tips || []).length ? '<div class="sh-lipatgrup">' + t.tips.map(function (x) { return lipat(x.judul, '<p>' + rich(x.isi) + '</p>' + (x.sumber ? '<p class="sh-kecil">' + E(x.sumber) + '</p>' : '')); }).join('') + '</div>' : '';
    var vid = v ? '<div class="sp-seksi"><h2>Lebih suka menonton?</h2>' + kartuVideo(v, 'baring') + '</div>' : '';
    var tombol = '<div class="sh-bawah"><div class="sp-dua">' + (pos > 1 && pos <= n ? '<a class="sp-beda" href="' + pre() + id + '/' + pos + '">Lanjut ke<br>langkah ' + pos + '</a>' : '') + '<a class="sh-utama" href="' + pre() + id + '/1">Mulai</a></div></div>';
    return '<section class="sp-langkah sp-pembuka" data-t="' + id + '">' + bilah(id, 0) +
      '<div class="sp-judul"><p class="sh-kecil">' + n + ' langkah, sekitar ' + t.menit + ' menit</p><h1 tabindex="-1">' + E(namaP(id)) + '</h1><p>' + E(t.ringkas) + '</p></div>' +
      (lp() ? '<div class="sp-belah sama"><div class="sp-seksi">' + siap + tombol + '</div><div class="sp-seksi">' + vid + tips + '</div></div>' : '<div class="sp-seksi">' + siap + '</div>' + vid + tips + tombol) + '</section>';
  }

  function vLangkah(id, n) {
    var t = T[id], l = t.langkah[n - 1], N = jumlah(id), ekstra = n > N, A = tindakan(id, n), f = F[l.foto];
    LK = { id: id, n: n, k: 0, A: A, pilihan: A.some(function (a) { return a.atau; }), putar: LK.putar + 1 };
    var berikut = n < N ? t.langkah[n] : null, akhir = n >= N;
    var tengah = '', nanti = '', awas = '', aksi = '';
    if (l.awas) awas += '<p class="sp-awas">' + ik('alert', 'sm') + '<span>' + istilahkan(rich(l.awas), 1) + '</span></p>';
    if (l.trik && D.trik[l.trik]) { var tr = D.trik[l.trik]; awas += lipat(tr.judul, '<p>' + rich(tr.isi) + '</p>' + (tr.latihan ? '<a class="sh-tautan" href="#l-' + tr.latihan + '">Coba latihannya</a>' : '')); }
    if (l.lihat || berikut) {
      var fg = berikut && berikut.foto && berikut.foto !== l.foto ? '<span class="kaca">' + kecil(berikut.foto) + '</span>' : '';
      nanti = '<div class="sp-nanti">' + fg + '<span><small>Setelah itu muncul</small>' + E(polos(l.lihat || berikut.judul)) + '</span></div>';
    }
    if (A.length > 1) aksi = '<div class="sp-aksi">' + A.map(function (a, i) { return '<button type="button" data-act="aksi" data-i="' + i + '"><span class="n"></span><span>' + E(a.v) + ' <b>' + E(a.n) + '</b></span></button>'; }).join('') + '</div>';
    else if (A.length) aksi = '<p class="sp-ket">Letaknya ' + letak(A[0].k) + '.</p>';
    var utuh = f ? '<button type="button" class="sp-utuh" data-act="zoom" aria-label="Perbesar gambar layar">' + gambar(l.foto, 'Layar SIPP: ' + polos(l.judul)) + '<span class="sp-sorot"></span><span class="sp-no"></span></button>' : '';
    var kaca = f ? '<div class="sp-dekat"><img src="' + src(l.foto, 'full') + '" alt="Bagian yang dimaksud, diperbesar" decoding="async"><span class="sp-cincin"></span><span class="sp-cap"></span></div>' : '';
    var sinar = '<svg class="sp-sinar" aria-hidden="true"><polygon fill="#F3D56A" fill-opacity=".42"/></svg>';
    var beda = '<a class="' + (lp() ? 'sh-tautan' : 'sp-beda') + '" href="' + pre() + id + '/' + n + '/beda">' + (lp() ? 'Layar Anda berbeda?' : 'Layar<br>berbeda?') + '</a>';
    var utama = '<button type="button" class="sh-utama" data-act="maju"><span>' + (akhir ? 'Selesai' : 'Sudah, lanjut') + '</span></button>';
    var kepala = '<div class="sp-judul">' + (lp() ? '' : '<p class="sh-kecil">' + E(namaP(id)) + (ekstra ? ', langkah tambahan' : ', langkah ' + n + ' dari ' + N) + '</p>') + '<h1 tabindex="-1">' + E(polos(l.judul)) + '</h1></div>';
    var lokasi = f && PT.letak[l.foto] ? '<p class="sp-lokasi">' + ik('pin', 'sm') + '<span>' + E(PT.letak[l.foto]) + '</span></p>' : '';
    if (!f) {
      var il = /email/i.test(l.judul) ? 'ilus-email' : /OTP/.test(l.judul) ? 'ilus-otp' : l.tautan ? 'sampul-bayar' : 'ilus-selesai';
      tengah = '<div class="sp-ilus"><img src="assets/img/fokus/' + il + '.webp" alt="" decoding="async"></div><p class="sp-ket">' + istilahkan(rich(l.teks || ''), 2) + '</p>' +
        (l.tautan ? '<a class="sh-kedua" href="' + E(urlOf(l.tautan.url)) + '">' + E(l.tautan.label) + '</a>' : '') + (l.pembina ? tanyaBtn('Minta bantuan pembina', 'Panduan SIPP: ' + namaP(id), 'sh-kedua') : '');
    }
    var h;
    if (lp()) {
      var kanan = aksi + '<div class="sp-tombollp">' + utama + '<button type="button" class="sh-bulat" data-act="mundur" aria-label="Langkah sebelumnya">' + ik('back') + '</button></div>' + (f ? beda : '');
      h = kepala + lokasi + (f ? '<div class="sp-panggung sp-lebar"><div class="kiri">' + utuh + nanti + awas + '</div>' + sinar + '<div class="kanan">' + kaca + kanan + '</div></div>'
        : '<div class="sp-belah sama"><div>' + tengah + '</div><div class="sp-seksi">' + nanti + awas + kanan + '</div></div>');
    } else {
      h = kepala + (f ? '<div class="sp-tampil">' + lokasi + '<div class="sp-panggung">' + utuh + sinar + kaca + '</div></div>' + aksi : tengah) + awas + nanti +
        '<div class="sh-bawah"><div class="sp-dua">' + (f ? beda : '') + utama + '</div></div>';
    }
    return '<section class="sp-langkah' + (ANU ? '' : ' sp-masuk') + '" data-t="' + id + '" data-n="' + n + '">' + bilah(id, Math.min(n, N)) + h + '</section>';
  }

  /* pasang sorotan, perbesaran, sinar, dan daftar tindakan untuk tindakan ke-k */
  function atur(k, awal) {
    var el = app.querySelector('.sp-langkah[data-n]'); if (!el) return;
    var A = LK.A; k = jepit(0, k, Math.max(0, A.length - 1)); LK.k = k;
    el.querySelectorAll('.sp-aksi > button').forEach(function (b, i) {
      var sudah = !LK.pilihan && i < k, ini = i === k;
      b.className = ini ? 'ini' : sudah ? 'sudah' : ''; if (ini) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.querySelector('.n').innerHTML = sudah ? ik('check', 'xs') : LK.pilihan ? 'AB'.charAt(i) : i + 1;
    });
    var a = A[k], pg = el.querySelector('.sp-panggung'); if (!a || !pg) return;
    var u = pg.querySelector('.sp-utuh'), d = pg.querySelector('.sp-dekat'), s = u.querySelector('.sp-sorot'), nm = u.querySelector('.sp-no'), im = d.querySelector('img'), c = d.querySelector('.sp-cincin'), cp = d.querySelector('.sp-cap'), sv = pg.querySelector('.sp-sinar');
    s.style.cssText = 'left:' + pc(a.k[0]) + ';top:' + pc(a.k[1]) + ';width:' + pc(a.k[2]) + ';height:' + pc(a.k[3]);
    nm.style.cssText = 'left:' + pc(jepit(3.4, a.k[0], 96)) + ';top:' + pc(jepit(6, a.k[1], 94)); nm.textContent = LK.pilihan ? 'AB'.charAt(k) : k + 1;
    var g = dekat(a.k, d.clientWidth / Math.max(1, d.clientHeight), lp() ? 470 : 400);
    im.style.cssText = 'width:' + pc(g.w) + ';left:' + pc(g.x) + ';top:' + pc(g.y);
    c.style.cssText = 'left:' + pc(g.rx) + ';top:' + pc(g.ry) + ';width:' + pc(g.rw) + ';height:' + pc(g.rh);
    cp.style.cssText = 'left:' + g.cx + ';top:' + g.cy + ';bottom:' + g.cb; cp.textContent = (PT.penunjuk || {})[a.v] || a.v;
    /* sinar dari kotak di layar utuh ke bingkai perbesaran */
    var W = pg.offsetWidth, H = pg.offsetHeight, x0 = u.offsetLeft, y0 = u.offsetTop, uw = u.offsetWidth, uh = u.offsetHeight, dx = d.offsetLeft, dy = d.offsetTop, dw = d.offsetWidth, dh = d.offsetHeight;
    var kiri = x0 + a.k[0] * uw / 100, kanan = kiri + a.k[2] * uw / 100, atas = y0 + a.k[1] * uh / 100, bawah = atas + a.k[3] * uh / 100;
    var titik = dx > x0 + uw / 2 ? [[kanan, atas], [dx, dy], [dx, dy + dh], [kanan, bawah]] : [[kiri, bawah], [kanan, bawah], [dx + dw - 6, dy + 3], [dx + 6, dy + 3]];
    sv.setAttribute('viewBox', '0 0 ' + W + ' ' + H); sv.style.height = H + 'px';
    sv.firstChild.setAttribute('points', titik.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '));
    if (!awal && !ANU) { sv.classList.remove('nyala'); void sv.getBoundingClientRect(); sv.classList.add('nyala'); }
  }
  function majuLangkah() {
    if (!LK.pilihan && LK.k < LK.A.length - 1) { atur(LK.k + 1); return; }
    location.hash = (pre() + LK.id + '/' + (LK.n < jumlah(LK.id) ? LK.n + 1 : 'selesai')).slice(1);
  }
  function mundurLangkah() {
    var b = bagianHash(), el = app.querySelector('.sp-langkah'), id = el && el.getAttribute('data-t');
    if (!id) return;
    if (!el.getAttribute('data-n')) { if (b[1] === 'selesai') location.hash = (pre() + id + '/' + jumlah(id)).slice(1); else if (!SAMPING) tutup(); return; }
    if (b[2] === 'beda') { location.hash = (pre() + id + '/' + b[1]).slice(1); return; }
    if (!LK.pilihan && LK.k > 0) { atur(LK.k - 1); return; }
    location.hash = (pre() + id + (LK.n > jumlah(id) ? '/selesai' : LK.n > 1 ? '/' + (LK.n - 1) : '')).slice(1);
  }
  function tutup() { location.hash = (ASAL || '#beranda').slice(1); }

  /* layar berbeda: cocokkan, kendala yang sering terjadi, video, latihan, petugas */
  function vBeda(id, n) {
    var t = T[id], v = videoOf(id), g = t.gagal || [];
    return '<section class="sp-langkah sp-pembuka" data-t="' + id + '" data-n="' + n + '"><div class="sp-bilah"><button type="button" class="sh-bulat" data-act="mundur" aria-label="Kembali ke langkah ' + n + '">' + ik('back') + '</button><span class="sp-ujung"></span></div>' +
      '<div class="sp-judul"><p class="sh-kecil">' + E(namaP(id)) + ', langkah ' + n + '</p><h1 tabindex="-1">Layar Anda berbeda?</h1></div>' +
      '<a class="sp-strip" href="#cocok"' + (SAMPING ? ' target="_blank" rel="noopener"' : '') + '><span class="t"><b>Cocokkan layar</b><small>Pilih gambar yang mirip, lalu lanjutkan dari sana.</small></span>' + ik('chevron', 'sm') + '</a>' +
      (g.length ? '<div class="sp-seksi"><h2>Kendala yang sering terjadi</h2><div class="sh-lipatgrup">' + g.map(function (x, i) { return lipat(x[0], '<p>' + rich(x[1]) + '</p>', !i); }).join('') + '</div></div>' : '') +
      (tambahan(id).length || t.latihan ? '<div class="sp-seksi"><h2>Mungkin membantu</h2>' + baris(tambahan(id).map(function (x) { return { href: pre() + id + '/' + x, t: polos(t.langkah[x - 1].judul) }; }).concat(t.latihan && !SAMPING ? [{ href: '#l-' + t.latihan, t: 'Berlatih dulu', k: 'Menekan tombol di gambar layar, aman dicoba' }] : [])) + '</div>' : '') +
      (v ? '<div class="sp-seksi"><h2>Lihat videonya</h2>' + kartuVideo(v, 'baring') + '</div>' : '') +
      '<div class="sh-bawah">' + tanyaBtn('Tanya petugas', 'Panduan SIPP: ' + namaP(id) + ', langkah ' + n + ', layar berbeda', 'sh-utama') + '</div></section>';
  }

  function vSelesai(id) {
    var t = T[id], lj = t.lanjut && T[t.lanjut] ? t.lanjut : '', x = tambahan(id);
    return '<section class="sp-langkah sp-selesai" data-t="' + id + '"><div class="sp-bilah"><button type="button" class="sh-bulat" data-act="mundur" aria-label="Kembali">' + ik('back') + '</button>' + maju(jumlah(id), jumlah(id)) + (SAMPING ? '' : '<button type="button" class="sh-bulat" data-act="tutup" aria-label="Tutup panduan">' + ik('close') + '</button>') + '</div>' +
      '<div class="sp-tengah"><span class="sp-lencana">' + ik('check') + '</span><h1 class="sh-tanya" tabindex="-1">Selesai</h1><p>' + rich(t.hasil) + '</p><div class="sp-umpan" id="umpan">' + umpanAwal() + '</div></div>' +
      (x.length ? baris(x.map(function (n) { return { href: pre() + id + '/' + n, t: polos(t.langkah[n - 1].judul), k: 'Bila diperlukan' }; })) : '') +
      '<div class="sh-bawah sp-tumpuk">' + (lj ? '<a class="sh-utama" href="' + pre() + lj + '"><span><small>Berikutnya</small>' + E(namaP(lj)) + '</span></a>' : '') + (SAMPING ? '' : '<a class="' + (lj ? 'sh-kedua' : 'sh-utama') + '" href="' + (t.bagian === 'B' ? '#siklus">Lihat rekap bulan ini' : '#beranda">Kembali ke Panduan SIPP') + '</a>') + '</div></section>';
  }

  /* umpan balik tanpa nama: berhasil atau tersangkut di langkah berapa */
  function umpanAwal() { return '<p><b>Apakah berhasil?</b></p><div class="sp-dua"><button type="button" class="sh-kedua" data-act="umpan" data-v="ya">Ya, berhasil</button><button type="button" class="sh-kedua" data-act="umpan" data-v="tidak">Belum</button></div>'; }
  function umpanPilih(id) {
    return '<p><b>Di langkah mana Anda tersangkut?</b></p><div class="sh-baris">' + T[id].langkah.slice(0, jumlah(id)).map(function (l, i) { return '<button type="button" data-act="umpan-langkah" data-n="' + (i + 1) + '">' + no(i + 1) + '<span class="t">' + E(polos(l.judul)) + '</span></button>'; }).join('') + '<button type="button" data-act="umpan-langkah" data-n="0">' + no('?') + '<span class="t">Tidak tahu, atau di luar langkah ini</span></button></div>';
  }
  function umpanBantu(id, n) {
    return '<p><b>Terima kasih, sudah kami catat.</b></p><div class="sp-dua">' + (n ? '<a class="sh-kedua" href="' + pre() + id + '/' + n + '">Lihat lagi langkah ' + n + '</a>' : '<a class="sh-kedua" href="#masalah">Pilih kendalanya</a>') + tanyaBtn('Tanya petugas', 'Panduan SIPP: ' + namaP(id) + (n ? ', tersangkut di langkah ' + n : ', belum berhasil'), 'sh-kedua') + '</div>';
  }
  function catatUmpan(id, hasil, n) {
    var url = C.catatUrl || ((SH.config || {}).konsultasi || {}).appsScriptUrl; if (!url || C.catatUmpan === false) return;
    var kunci = 'sipp-umpan-' + id + '-' + hasil + '-' + (n || 0);
    try { if (sessionStorage.getItem(kunci)) return; sessionStorage.setItem(kunci, '1'); } catch (e) { /* abaikan */ }
    var isi = JSON.stringify({ jenis: 'sipp-umpan', tutorial: id, judul: T[id].judul, langkah: n || 0, judulLangkah: n ? polos(T[id].langkah[n - 1].judul) : '', hasil: hasil, perangkat: window.innerWidth <= 700 ? 'hp' : 'laptop', mode: SAMPING ? 'samping' : 'langkah' });
    try { fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, body: isi }).catch(function () {}); } catch (e) { /* abaikan */ }
  }

  /* pilihan lain di tengah panduan */
  function bukaLain() {
    var el = app.querySelector('.sp-langkah'), id = el && el.getAttribute('data-t'); if (!id) return;
    var n = +el.getAttribute('data-n') || 0, v = videoOf(id), t = T[id], a = [];
    if (SUARA.ok && n) a.push('<button type="button" data-act="bacakan"><span class="t">' + (SUARA.baca ? 'Hentikan suara' : 'Bacakan langkah ini') + '</span>' + IKON_SUARA + '</button>');
    a.push('<a href="#s-' + id + '"' + (SAMPING ? ' target="_blank" rel="noopener"' : '') + '><span class="t">Lihat semua langkah<small>Satu halaman, dapat dicetak</small></span>' + ik('chevron', 'sm') + '</a>');
    if (t.latihan && !SAMPING) a.push('<a href="#l-' + t.latihan + '"><span class="t">Berlatih dulu<small>Menekan tombol di gambar layar, aman dicoba</small></span>' + ik('chevron', 'sm') + '</a>');
    if (!SAMPING) a.push('<button type="button" class="sp-hanyalp" data-act="samping"><span class="t">Buka di samping SIPP<small>Jendela kecil yang tetap terlihat saat Anda bekerja</small></span>' + ik('external', 'sm') + '</button>');
    a.push('<button type="button" data-sh-konsul="Panduan SIPP: ' + E(namaP(id) + (n ? ', langkah ' + n : '')) + '"><span class="t">Tanya petugas</span>' + ik('headset', 'sm') + '</button>');
    SH.lembar.buka({ judul: namaP(id), html: (v ? kartuVideo(v, 'baring') : '') + '<div class="sh-baris">' + a.join('') + '</div>' });
  }

  /* ---------- semua langkah dalam satu halaman, juga untuk dicetak ---------- */
  function vSemua(id) {
    var t = T[id]; if (!t) return v404();
    return '<article class="sp-semua"><div class="sp-judul"><p class="sh-kecil">' + jumlah(id) + ' langkah, sekitar ' + t.menit + ' menit</p><h1 class="sh-tanya" tabindex="-1">' + E(namaP(id)) + '</h1><p>' + E(t.ringkas) + '</p></div>' +
      '<div class="sh-aksi sp-layarsaja"><a class="sh-utama" href="#t-' + id + '/1">Mulai langkah demi langkah</a><button type="button" class="sh-kedua" data-act="cetak">Cetak</button></div>' +
      '<section class="sp-seksi"><h2>Mohon siapkan</h2><ul class="sh-centang">' + (t.sebelum || []).map(function (x) { return '<li>' + ik('check', 'sm') + '<span>' + E(x) + '</span></li>'; }).join('') + '</ul></section>' +
      t.langkah.map(function (l, i) {
        var A = tindakan(id, i + 1), f = F[l.foto], pil = A.some(function (a) { return a.atau; });
        return '<section class="sp-satu"><h2>' + no(i + 1) + '<span>' + E(polos(l.judul)) + '</span></h2>' + (f && PT.letak[l.foto] ? '<p class="sp-lokasi">' + ik('pin', 'sm') + '<span>' + E(PT.letak[l.foto]) + '</span></p>' : '') +
          (f ? '<div class="sp-utuh polos">' + gambar(l.foto, 'Layar SIPP: ' + polos(l.judul), '(max-width:959px) 94vw, 720px') + A.map(function (a, k) { return '<span class="sp-kotak" style="left:' + pc(a.k[0]) + ';top:' + pc(a.k[1]) + ';width:' + pc(a.k[2]) + ';height:' + pc(a.k[3]) + '"><i>' + (pil ? 'AB'.charAt(k) : k + 1) + '</i></span>'; }).join('') + '</div>' : '') +
          (A.length ? '<ol class="sp-urutan">' + A.map(function (a) { return '<li>' + E(a.v) + ' <b>' + E(a.n) + '</b></li>'; }).join('') + '</ol>' : '<p>' + istilahkan(rich(l.teks || ''), 2) + '</p>') +
          (l.awas ? '<p class="sp-awas">' + ik('alert', 'sm') + '<span>' + rich(l.awas) + '</span></p>' : '') + '</section>';
      }).join('') +
      '<section class="sp-seksi"><h2>Hasil yang benar</h2><p>' + rich(t.hasil) + '</p></section>' +
      ((t.gagal || []).length ? '<section class="sp-seksi"><h2>Kendala yang sering terjadi</h2><div class="sh-lipatgrup">' + t.gagal.map(function (x) { return lipat(x[0], '<p>' + rich(x[1]) + '</p>'); }).join('') + '</div></section>' : '') +
      ((t.tips || []).length ? '<section class="sp-seksi"><h2>Perlu diketahui</h2><div class="sh-lipatgrup">' + t.tips.map(function (x) { return lipat(x.judul, '<p>' + rich(x.isi) + '</p>'); }).join('') + '</div></section>' : '') + '</article>';
  }

  /* =====================================================================
     LATIHAN — menekan tombol yang benar di gambar layar asli (tersamar)
     ===================================================================== */
  var LT = null, SIM = { siap: false, timer: null };
  function vLatihanDaftar() {
    return '<div class="sp-sempit"><p>Anda mendapat satu tugas, lalu menekan tombol yang benar di gambar layar SIPP. Tidak ada yang tersimpan ke SIPP.</p>' +
      baris(D.latihan.map(function (l) { return { href: '#l-' + l.id, t: l.judul, k: (l.langkah ? l.langkah.length + ' langkah' : 'Simulasi') + (store.get('sipp-lat-' + l.id, null) ? ', sudah dicoba' : '') }; })) + '</div>';
  }
  function vLatihan(id) {
    var l = LAT[id]; if (!l) return v404();
    if (l.jenis === 'simulasi') return vSimulasi(l);
    LT = { id: id, i: 0, salah: 0, sl: 0, pesan: '', selesai: false };
    return '<div class="sp-latihan"><div class="sp-judul"><h1 tabindex="-1">' + E(l.judul) + '</h1><p>' + E(l.skenario) + '</p></div><div id="lat-panel">' + panelLatihan() + '</div></div>';
  }
  function panelLatihan() {
    var l = LAT[LT.id], n = l.langkah.length;
    if (LT.selesai) return '<div class="sp-tengah"><span class="sp-lencana">' + ik('check') + '</span><h2 class="sh-tanya">Latihan selesai</h2><p>' + n + ' langkah, ' + (LT.salah ? LT.salah + ' kali salah tekan.' : 'tanpa salah tekan.') + ' ' + E(l.selesai.teks) + '</p></div>' +
      '<div class="sp-tumpuk"><a class="sh-utama" href="#t-' + l.tutorial + '">Buka panduannya</a><button type="button" class="sh-kedua" data-act="lat-ulang">Ulangi latihan</button></div>';
    var s = l.langkah[LT.i], f = F[s.foto], b = f.sorot[s.sorot];
    return maju(n, LT.i) + '<p class="sp-tugaslat" tabindex="-1" id="lat-tugas">' + E(s.tugas) + '</p><p class="sp-umpanlat' + (LT.pesan ? ' ada' : '') + '" id="lat-umpan" aria-live="polite">' + E(LT.pesan) + '</p>' +
      '<div class="sp-latfoto"><div class="sp-latimg" data-act="lat-klik"><img src="' + src(s.foto) + '" width="1400" height="752" alt="Layar SIPP untuk latihan">' + (LT.sl >= 2 ? '<span class="sp-kotak" style="left:' + pc(b[0]) + ';top:' + pc(b[1]) + ';width:' + pc(b[2]) + ';height:' + pc(b[3]) + '"></span>' : '') + '</div></div>' +
      '<p class="sh-kecil sp-hanyahp">Geser gambarnya ke samping bila tombolnya belum terlihat.</p><button type="button" class="sh-tautan" data-act="lat-petunjuk">Tampilkan petunjuk</button>';
  }
  function gambarLatihan(fokus) { var p = document.getElementById('lat-panel'); if (!p) return; p.innerHTML = panelLatihan(); if (fokus) { var t = document.getElementById('lat-tugas'); if (t) t.focus({ preventScroll: true }); } }
  function latMaju() { var l = LAT[LT.id]; LT.i++; LT.sl = 0; LT.pesan = ''; if (LT.i >= l.langkah.length) { LT.selesai = true; store.set('sipp-lat-' + l.id, { salah: LT.salah }); } gambarLatihan(true); }
  function latKlik(e, el) {
    var s = LAT[LT.id].langkah[LT.i], b = F[s.foto].sorot[s.sorot], r = el.querySelector('img').getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100, px = Math.max(1.2, (3.5 - b[2]) / 2), py = Math.max(2, (6 - b[3]) / 2);
    var kena = x >= b[0] - px && x <= b[0] + b[2] + px && y >= b[1] - py && y <= b[1] + b[3] + py;
    var t = document.createElement('span'); t.className = 'sp-tanda ' + (kena ? 'benar' : 'salah'); t.style.left = x + '%'; t.style.top = y + '%'; el.appendChild(t);
    var u = document.getElementById('lat-umpan');
    if (kena) { if (u) { u.textContent = 'Tepat.'; u.className = 'sp-umpanlat ada benar'; } setTimeout(latMaju, ANU ? 150 : 550); return; }
    LT.salah++; LT.sl++;
    if (LT.sl >= 2) { LT.pesan = 'Belum tepat. Bagian yang benar sekarang diberi kotak.'; gambarLatihan(false); }
    else { LT.pesan = 'Belum tepat. ' + s.petunjuk; if (u) { u.textContent = LT.pesan; u.className = 'sp-umpanlat ada'; } setTimeout(function () { t.remove(); }, 900); }
  }
  /* simulasi kotak abu-abu */
  function vSimulasi(l) {
    SIM = { siap: false, timer: null };
    return '<div class="sp-sempit"><div class="sp-judul"><h1 tabindex="-1">' + E(l.judul) + '</h1><p>' + E(l.skenario) + ' Ketik captcha <b>8676</b> dan NPP <b>12345678</b>, lalu Simpan.</p></div><p>' + rich(D.trik.kotakAbu.isi) + '</p>' +
      '<form class="sp-sim" id="sim" novalidate><p class="sp-sim-j">Tambah Perusahaan <small>simulasi, tidak terhubung ke SIPP</small></p>' +
      '<div><label for="sim-cap">Captcha</label><span class="cap" aria-hidden="true">8 6 7 6</span><input id="sim-cap" inputmode="numeric" autocomplete="off" maxlength="4"></div>' +
      '<div><label for="sim-npp">NPP</label><input id="sim-npp" inputmode="numeric" autocomplete="off" maxlength="8"><output id="sim-abu1" aria-live="polite"></output></div>' +
      '<div><label for="sim-div">Divisi</label><input id="sim-div" inputmode="numeric" autocomplete="off" maxlength="3" value="000"><output id="sim-abu2"></output></div>' +
      '<button type="submit" class="sh-utama">Simpan</button><p id="sim-pesan" class="sp-umpanlat" aria-live="polite"></p></form></div>';
  }
  function simAbu(teks, kelas) { ['sim-abu1', 'sim-abu2'].forEach(function (x) { var o = document.getElementById(x); if (o) { o.textContent = teks; o.className = kelas || ''; } }); }
  function simIsi() {
    var npp = document.getElementById('sim-npp'); if (!npp) return; clearTimeout(SIM.timer); SIM.siap = false;
    if (!npp.value) { simAbu(''); return; } simAbu('memuat…', 'muat');
    SIM.timer = setTimeout(function () { if (/^\d{8}$/.test(npp.value)) { simAbu('CONTOH SEJAHTERA', 'isi'); SIM.siap = true; } else simAbu('NPP tidak ditemukan', 'galat'); }, 1400);
  }
  function simKirim() {
    var p = document.getElementById('sim-pesan'), cap = document.getElementById('sim-cap').value, npp = document.getElementById('sim-npp').value, ok = false, m;
    if (cap !== '8676') m = 'Captcha belum sesuai. Ketik 8676.';
    else if (!npp) m = 'NPP belum diisi.';
    else if (!SIM.siap) m = 'Kotak abu-abu masih kosong. Tekan Tab atau klik di luar kotak NPP, tunggu sampai nama perusahaan muncul, baru klik Simpan.';
    else { ok = true; m = 'Berhasil. Itulah caranya: tunggu kotak abu-abu terisi, baru lanjut. Di SIPP yang asli, setelah ini hubungi pembina untuk persetujuan.'; store.set('sipp-lat-kotak-abu', { salah: 0 }); }
    p.textContent = m; p.className = 'sp-umpanlat ada' + (ok ? ' benar' : '');
  }

  /* =====================================================================
     GAMBAR BESAR — perbesar, perkecil, geser
     ===================================================================== */
  var Z = 1;
  function ukurZoom(w, cx, cy) {
    var isi = w.querySelector('.isi'), box = w.querySelector('.gbr'), ar = 1920 / 1031, cw = isi.clientWidth, ch = isi.clientHeight, lebar = Math.round(Math.min(cw, ch * ar) * Z);
    box.style.width = lebar + 'px'; isi.classList.toggle('pas', Z === 1);
    isi.scrollLeft = (cx == null ? .5 : cx) * lebar - cw / 2; isi.scrollTop = (cy == null ? .5 : cy) * (lebar / ar) - ch / 2;
    w.querySelector('[data-act="z-kecil"]').disabled = Z <= 1; w.querySelector('[data-act="z-besar"]').disabled = Z >= 3;
  }
  function geserZoom(dz, ev) {
    var w = document.querySelector('.sp-zoom'); if (!w) return;
    var isi = w.querySelector('.isi'), box = w.querySelector('.gbr'), cx, cy;
    if (ev) { var r = box.getBoundingClientRect(); cx = (ev.clientX - r.left) / r.width; cy = (ev.clientY - r.top) / r.height; }
    else { cx = (isi.scrollLeft + isi.clientWidth / 2) / box.offsetWidth; cy = (isi.scrollTop + isi.clientHeight / 2) / box.offsetHeight; }
    Z = jepit(1, Z + dz, 3); ukurZoom(w, cx, cy);
  }
  function bukaZoom(foto, A) {
    if (!F[foto]) return;
    var w = document.createElement('div'); w.className = 'sp-zoom'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Gambar layar SIPP ukuran besar');
    w.innerHTML = '<div class="atas"><button type="button" class="sh-bulat" data-act="z-kecil" aria-label="Perkecil">' + ik('minus') + '</button><button type="button" class="sh-bulat" data-act="z-besar" aria-label="Perbesar">' + ik('plus') + '</button><span>Geser untuk melihat bagian lain</span><button type="button" class="sh-bulat" data-act="z-tutup" aria-label="Tutup gambar">' + ik('close') + '</button></div>' +
      '<div class="isi"><div class="gbr"><img src="' + src(foto, 'full') + '" alt="Layar SIPP ukuran penuh">' + (A || []).map(function (a, i) { return '<span class="sp-kotak" style="left:' + pc(a.k[0]) + ';top:' + pc(a.k[1]) + ';width:' + pc(a.k[2]) + ';height:' + pc(a.k[3]) + '">' + (A.length > 1 ? '<i>' + (a.atau ? 'AB'.charAt(i) : i + 1) + '</i>' : '') + '</span>'; }).join('') + '</div></div>';
    document.body.appendChild(w); document.body.classList.add('sh-no-scroll');
    var k = A && A[LK.k] && A[LK.k].k; Z = window.innerWidth <= 700 && k ? 2 : 1;
    ukurZoom(w, k ? (k[0] + k[2] / 2) / 100 : .5, k ? (k[1] + k[3] / 2) / 100 : .5);
    w.querySelector('.gbr').addEventListener('dblclick', function (ev) { ev.preventDefault(); if (Z >= 3) { Z = 1; ukurZoom(w); } else geserZoom(1, ev); });
    w.querySelector('[data-act="z-tutup"]').focus();
  }
  function tutupZoom() { var w = document.querySelector('.sp-zoom'); if (!w) return false; w.remove(); document.body.classList.remove('sh-no-scroll'); var b = app.querySelector('.sp-utuh[data-act]'); if (b) b.focus({ preventScroll: true }); return true; }

  /* =====================================================================
     SUARA — memakai suara bahasa Indonesia bawaan perangkat
     ===================================================================== */
  var SUARA = { ok: false, v: null, baca: false };
  function cariSuara() {
    if (!('speechSynthesis' in window)) return;
    var a = speechSynthesis.getVoices().filter(function (v) { return /^id([-_]|$)/i.test(v.lang); }); if (!a.length) return;
    function nilai(v) { return (/google|online|natural|damayanti|gadis|ardi/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1); }
    a.sort(function (x, y) { return nilai(y) - nilai(x); }); SUARA.ok = true; SUARA.v = a[0];
  }
  try { cariSuara(); if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', cariSuara); } catch (e) { /* abaikan */ }
  var LAFAL = [[/sipp\.bpjsketenagakerjaan\.go\.id/g, 'sipp titik b p j s ketenagakerjaan titik go titik i d'], [/\b000\b/g, 'nol nol nol'], [/\bPK\/BU\b/g, 'P K, B U'], [/\bNIK\b/g, 'nik'], [/\bQRIS\b/g, 'kris'], [/\b(SIPP|NPP|KPJ|OTP|TK|NA|PHK|JKK|JKM|JHT|JKP|JP|BPJSTK|BSU|HP)\b/g, function (m) { return m.split('').join(' '); }], [/\bF1A\b/g, 'F satu A'], [/\bF1B\b/g, 'F satu B'], [/\bF2\b/g, 'F dua'], [/e-wallet/g, 'e wallet'], [/\(([^)]*)\)/g, ', $1,'], [/›/g, ', ']];
  function lafal(t) { t = polos(t); LAFAL.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
  function diam() { SUARA.baca = false; try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* abaikan */ } }
  function bacakan() {
    if (SUARA.baca) { diam(); return; }
    var l = LK.id && T[LK.id].langkah[LK.n - 1]; if (!l || !SUARA.ok) return;
    var isi = 'Langkah ' + LK.n + '. ' + polos(l.judul) + '. ' + (LK.A.length ? LK.A.map(function (a) { return a.v + ' ' + a.n; }).join(LK.pilihan ? ', atau ' : '. Lalu, ') + '. ' : (l.teks || '')) + (l.awas ? ' Perhatian. ' + l.awas : '');
    try {
      speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(lafal(isi)); u.voice = SUARA.v; u.lang = SUARA.v.lang; u.rate = .95;
      SUARA.baca = true; u.onend = u.onerror = function () { SUARA.baca = false; }; speechSynthesis.speak(u);
    } catch (e) { SUARA.baca = false; }
  }

  /* =====================================================================
     DI SAMPING SIPP — jendela kecil yang tetap terlihat (Chrome dan Edge di laptop);
     di peramban lain memakai jendela biasa
     ===================================================================== */
  function bukaSamping(id, n) {
    diam(); var url = location.href.split('#')[0] + '#p-' + id + (n ? '/' + n : '');
    function jendela() { var w = null; try { w = window.open(url, 'sipp-samping', 'popup=yes,width=420,height=760'); } catch (e) { w = null; } if (!w) SH.toast('Jendelanya belum dapat dibuka. Mohon izinkan jendela baru di peramban Anda.'); }
    if (window.documentPictureInPicture && !DI_BINGKAI) {
      documentPictureInPicture.requestWindow({ width: 400, height: 720 }).then(function (w) {
        w.document.title = 'Panduan: ' + namaP(id); w.document.body.style.margin = '0';
        var f = w.document.createElement('iframe'); f.src = url; f.title = 'Panduan SIPP'; f.style.cssText = 'border:0;width:100%;height:100vh;display:block'; w.document.body.appendChild(f);
      }).catch(jendela);
    } else jendela();
  }

  function v404() { return '<div class="sh-kosong"><h2>Halaman ini tidak ditemukan</h2><p>Alamatnya mungkin sudah berubah.</p><a class="sh-utama" href="#beranda">Ke Panduan SIPP</a></div>'; }

  /* =====================================================================
     RUTE
     ===================================================================== */
  var ALIAS = { 'tambah-tk': 't-karyawan-masuk', 'nonaktif-tk': 't-karyawan-keluar', 'upah': 't-ubah-upah', 'npp': 't-tambah-pkbu', 'akun': 't-buat-akun', 'iuran': 't-hitung-iuran', 'bayar': 't-bayar', 'periksa': 'panduan', 'alat': 'panduan', 'ceklis': 'siklus', 'rekap': 'siklus', 'kendala': 'masalah', 'bantuan': 'pembina', 'cari': 'beranda', 'home': 'beranda' };
  var TAB = [['peta', 'Peta SIPP'], ['siklus', 'Rekap bulan ini'], ['cocok', 'Cocokkan layar'], ['video', 'Video'], ['masalah', 'Ada kendala?'], ['panduan', 'Semua panduan']];
  function bagianHash() { var h; try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { h = ''; } return (h || 'beranda').split('/'); }
  function kerangka(nav, isi) {
    if (!lp()) return nav === 'beranda' ? kolomCari('Apa yang ingin Anda kerjakan di SIPP?', 'h1') + '<div id="hasil-cari" aria-live="polite"></div><div class="sp-isi">' + isi + '</div>' : '<div class="sp-isi">' + isi + '</div>';
    return kolomCari('Apa yang ingin Anda kerjakan di SIPP?', nav === 'beranda' || nav === 'peta' ? 'h1' : 'p') +
      '<nav class="sp-tab" aria-label="Menu Panduan SIPP">' + TAB.map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === (nav === 'beranda' ? 'peta' : nav) ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('') + '</nav>' +
      '<div id="hasil-cari" class="sp-sempit" aria-live="polite"></div><div class="sp-isi">' + isi + '</div>';
  }
  var GULIR = {}, NO_ENTRI = 0, ENTRI = null;
  function rute(e) {
    tutupZoom(); diam(); tutupIstilah(); if (SH.lembar.el()) SH.lembar.tutup();
    if (e && ENTRI != null) GULIR[ENTRI] = window.scrollY;
    var b = bagianHash();
    if (ALIAS[b[0]]) { b[0] = ALIAS[b[0]]; try { history.replaceState(history.state, '', '#' + b.join('/')); } catch (er) { /* abaikan */ } }
    if (b[0].indexOf('d-') === 0) { b[0] = (DI_BINGKAI ? 'p-' : 't-') + b[0].slice(2); try { history.replaceState(history.state, '', '#' + b.join('/')); } catch (er) { /* abaikan */ } }
    SAMPING = b[0].indexOf('p-') === 0; document.documentElement.classList.toggle('sp-samping', SAMPING);
    var a = b[0], v, nav = '', kep = null, judul = '', fokus = false, id;
    if (a === 'beranda') { v = vBeranda(); nav = 'beranda'; }
    else if (a === 'peta') { v = vPeta(b[1]); nav = 'peta'; judul = b[1] === 'dashboard' ? 'Dashboard periode' : 'Peta SIPP'; kep = b[1] === 'dashboard' ? { sub: 'Terbuka setelah Edit di Mutasi Data', kembali: '#peta' } : { sub: 'Letak dan guna setiap menu', kembali: '#beranda' }; }
    else if (a === 'cocok') { v = vCocok(b[1]); nav = 'cocok'; judul = 'Cocokkan layar'; kep = b[1] ? { sub: 'JagaPekerja, bukan situs resmi', kembali: '#cocok' } : { sub: 'Pilih yang mirip dengan layar Anda', kembali: '#beranda' }; }
    else if (a === 'siklus') { v = vRekap(); nav = 'siklus'; judul = 'Rekap bulanan'; kep = { sub: 'Enam tahap, satu per satu', kembali: '#beranda' }; }
    else if (a === 'video') { v = vVideo(); nav = 'video'; judul = 'Video tutorial'; kep = { sub: 'Dibuka di YouTube', kembali: '#beranda' }; }
    else if (a === 'panduan') { v = vPanduan(); nav = 'panduan'; judul = 'Semua panduan'; kep = { sub: D.tutorial.length + ' panduan bergambar', kembali: '#beranda' }; }
    else if (a === 'masalah' || a.indexOf('m-') === 0) { v = vMasalah(a === 'masalah' ? 'akar' : a.slice(2)); nav = 'masalah'; judul = 'Ada kendala?'; kep = { sub: 'Kami bantu carikan jawabannya', kembali: a === 'masalah' ? '#beranda' : asalKendala() }; }
    else if (a === 'latihan') { v = vLatihanDaftar(); nav = 'panduan'; judul = 'Latihan'; kep = { sub: 'Berlatih di gambar layar SIPP', kembali: '#panduan' }; }
    else if (a.indexOf('l-') === 0) { v = vLatihan(a.slice(2)); nav = 'panduan'; judul = 'Latihan'; kep = { sub: 'Tidak ada yang tersimpan ke SIPP', kembali: '#latihan' }; }
    else if (a === 'istilah') { v = vIstilah(); nav = 'panduan'; judul = 'Kamus istilah'; kep = { sub: 'Istilah yang dipakai di SIPP', kembali: '#panduan' }; }
    else if (a === 'pembina') { v = vPembina(); nav = 'panduan'; judul = 'Hubungi pembina'; kep = { sub: 'JagaPekerja, bukan situs resmi', kembali: '#beranda' }; }
    else if (a.indexOf('s-') === 0 && T[a.slice(2)]) { id = a.slice(2); v = vSemua(id); nav = ''; judul = namaP(id); kep = { sub: 'Semua langkah', kembali: '#t-' + id }; }
    else if (/^[tp]-/.test(a) && T[a.slice(2)]) {
      id = a.slice(2); fokus = true; judul = namaP(id);
      var n = parseInt(b[1], 10), semua = T[id].langkah.length;
      if (b[1] === 'selesai') { v = vSelesai(id); tandaiRekap(id); store.set('sipp8-pos-' + id, 0); }
      else if (n >= 1) { n = Math.min(n, semua); v = b[2] === 'beda' ? vBeda(id, n) : vLangkah(id, n); if (n <= jumlah(id)) store.set('sipp8-pos-' + id, n); }
      else v = vPembuka(id);
    } else { v = v404(); judul = 'Tidak ditemukan'; kep = { sub: 'JagaPekerja, bukan situs resmi', kembali: '#beranda' }; }
    if (!fokus) ASAL = a.indexOf('s-') === 0 || a.indexOf('l-') === 0 ? ASAL : '#' + b.join('/');
    document.body.classList.toggle('sh-modefokus', fokus);
    app.innerHTML = fokus || !nav ? v : kerangka(nav, v);
    SH.kepala(kep ? { judul: judul, sub: kep.sub, kembali: kep.kembali } : null);
    document.title = (judul ? judul + ' · ' : '') + 'Panduan SIPP · JagaPekerja';
    /* posisi gulir: kembali ke tempat semula saat pengguna menekan Kembali */
    var lama = history.state && history.state.sp;
    if (lama != null) ENTRI = lama; else { ENTRI = Date.now() + '-' + (++NO_ENTRI); try { history.replaceState({ sp: ENTRI }, ''); } catch (er) { /* abaikan */ } }
    var de = document.documentElement, sb = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; window.scrollTo(0, e && lama != null ? GULIR[lama] || 0 : 0); de.style.scrollBehavior = sb;
    if (app.querySelector('.sp-panggung')) { atur(0, true); muatBerikut(); }
    if (e) { var h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
  }
  function muatBerikut() { var l = T[LK.id].langkah[LK.n]; if (l && l.foto) setTimeout(function () { [src(l.foto, 'full'), src(l.foto, '900')].forEach(function (u) { new Image().src = u; }); }, 600); }

  /* =====================================================================
     INTERAKSI
     ===================================================================== */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]'); if (!a) return;
    var act = a.getAttribute('data-act'), wl = app.querySelector('.sp-langkah'), id = wl && wl.getAttribute('data-t');
    if (act === 'maju') majuLangkah();
    else if (act === 'mundur') mundurLangkah();
    else if (act === 'tutup') tutup();
    else if (act === 'aksi') atur(+a.getAttribute('data-i'));
    else if (act === 'zoom') { var l = T[LK.id].langkah[LK.n - 1]; bukaZoom(l.foto, LK.A); }
    else if (act === 'z-tutup') tutupZoom();
    else if (act === 'z-besar') geserZoom(1); else if (act === 'z-kecil') geserZoom(-1);
    else if (act === 'lain') bukaLain();
    else if (act === 'bacakan') { SH.lembar.tutup(); bacakan(); }
    else if (act === 'samping') { SH.lembar.el() && SH.lembar.tutup(); bukaSamping(id, +(wl.getAttribute('data-n') || 0)); }
    else if (act === 'menu') { if (gantiMenu(a.getAttribute('data-id'))) e.preventDefault(); }
    else if (act === 'istilah') { e.preventDefault(); bukaIstilah(a); }
    else if (act === 'cetak') { try { window.print(); } catch (er) { /* tidak didukung */ } }
    else if (act === 'hapus-cari') { var ci = document.getElementById('cari'); ci.value = ''; ci.dispatchEvent(new Event('input', { bubbles: true })); ci.focus(); }
    else if (act === 'umpan') {
      var box = document.getElementById('umpan');
      if (a.getAttribute('data-v') === 'ya') { catatUmpan(id, 'berhasil', 0); box.innerHTML = '<p><b>Terima kasih, sudah kami catat.</b></p>'; }
      else { box.innerHTML = umpanPilih(id); var f = box.querySelector('button'); if (f) f.focus(); }
    }
    else if (act === 'umpan-langkah') { var n = +a.getAttribute('data-n'); catatUmpan(id, 'gagal', n); document.getElementById('umpan').innerHTML = umpanBantu(id, n); }
    else if (act === 'jalur') { store.set('sipp-jalur', a.getAttribute('data-v')); ulangRekap('[data-act="jalur"][data-v="' + a.getAttribute('data-v') + '"]'); }
    else if (act === 'rk') { var k = kunciRekap(RK.y, RK.m), st = store.get(k, {}) || {}; if (a.getAttribute('data-v') === '1') st[a.getAttribute('data-k')] = true; else delete st[a.getAttribute('data-k')]; store.set(k, st); RK.buka = null; ulangRekap('.ini .nama'); }
    else if (act === 'rk-buka') { var i = +a.getAttribute('data-i'); RK.buka = a.getAttribute('aria-expanded') === 'true' ? -1 : i; ulangRekap('[data-act="rk-buka"][data-i="' + i + '"]'); }
    else if (act === 'rk-kosong') { store.del(kunciRekap(RK.y, RK.m)); RK.buka = null; ulangRekap('.nama'); }
    else if (act === 'bulan') { var d = +a.getAttribute('data-d'); RK.m += d; if (RK.m < 0) { RK.m = 11; RK.y--; } if (RK.m > 11) { RK.m = 0; RK.y++; } RK.buka = null; ulangRekap('[data-act="bulan"][data-d="' + d + '"]'); }
    else if (act === 'maju-kd') JEJAK.push(a.getAttribute('data-dari'));
    else if (act === 'mundur-kd') JEJAK.pop();
    else if (act === 'lat-klik') { if (LT && !LT.selesai) latKlik(e, a); }
    else if (act === 'lat-petunjuk') { LT.sl = 2; LT.pesan = LAT[LT.id].langkah[LT.i].petunjuk; gambarLatihan(false); }
    else if (act === 'lat-ulang') { LT = { id: LT.id, i: 0, salah: 0, sl: 0, pesan: '', selesai: false }; gambarLatihan(true); }
  });
  /* panah kembali di kepala halaman pada pohon kendala */
  document.addEventListener('click', function (e) { var k = e.target.closest('.sh-kembali'); if (k && /^#m-/.test(location.hash)) JEJAK.pop(); });
  document.addEventListener('submit', function (e) { if (e.target.id === 'sim') { e.preventDefault(); simKirim(); } });
  document.addEventListener('change', function (e) { if (e.target.id === 'sim-npp') simIsi(); });
  var jam;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'sim-npp') { SIM.siap = false; clearTimeout(SIM.timer); simAbu(''); }
    else if (t.id === 'cari') {
      clearTimeout(jam); var hp = t.parentNode.querySelector('.sh-clear'); if (hp) hp.hidden = !t.value;
      jam = setTimeout(function () {
        var q = t.value.trim(), h = document.getElementById('hasil-cari'), i = app.querySelector('.sp-isi'); if (!h || !i) return;
        h.innerHTML = q ? hasilCari(q) : ''; i.hidden = !!q;
      }, 120);
    } else if (t.id === 'saring') {
      var q2 = norm(t.value), ada = false;
      document.querySelectorAll('#daftar-istilah > div').forEach(function (d) { var c = !q2 || d.getAttribute('data-k').indexOf(q2) > -1; d.hidden = !c; if (c) ada = true; });
      document.getElementById('istilah-kosong').hidden = ada;
    }
  });
  document.addEventListener('keydown', function (e) {
    var tulis = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''), lembar = SH.lembar.el() && SH.lembar.el().classList.contains('open');
    if (document.querySelector('.sp-zoom')) { if (e.key === 'Escape') tutupZoom(); else if (e.key === '+' || e.key === '=') geserZoom(1); else if (e.key === '-') geserZoom(-1); return; }
    if (e.target.id === 'cari') { var f = document.querySelector('#hasil-cari a'); if (e.key === 'Enter' && f) f.click(); else if (e.key === 'Escape') { e.target.value = ''; e.target.dispatchEvent(new Event('input', { bubbles: true })); } return; }
    if (lembar || tulis) return;
    var wl = app.querySelector('.sp-langkah[data-n]:not(.sp-pembuka)');
    if (wl && e.key === 'ArrowRight') { e.preventDefault(); majuLangkah(); }
    else if (app.querySelector('.sp-langkah') && e.key === 'ArrowLeft') { e.preventDefault(); mundurLangkah(); }
    else if (app.querySelector('.sp-langkah') && e.key === 'Escape' && !SAMPING) tutup();
    else if (e.key === '/') { var c = document.getElementById('cari'); if (c) { e.preventDefault(); c.focus(); } }
  }, true);                                              // lebih dulu dari site.js, supaya Escape hanya menutup satu lapisan
  /* geser jari: kiri = lanjut, kanan = kembali */
  var J = null;
  document.addEventListener('touchstart', function (e) { J = e.touches.length === 1 && e.target.closest('.sp-langkah[data-n]:not(.sp-pembuka)') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!J) return; var dx = e.changedTouches[0].clientX - J.x, dy = e.changedTouches[0].clientY - J.y, cepat = Date.now() - J.t < 600; J = null;
    if (!cepat || Math.abs(dx) < 70 || Math.abs(dy) > 45) return;
    if (dx < 0) majuLangkah(); else mundurLangkah();
  }, { passive: true });

  var ukur;
  window.addEventListener('resize', function () { clearTimeout(ukur); ukur = setTimeout(function () { if (app.querySelector('.sp-panggung')) atur(LK.k, true); var z = document.querySelector('.sp-zoom'); if (z) geserZoom(0); }, 80); });
  if (MQ.addEventListener) MQ.addEventListener('change', function () { rute(); });
  window.addEventListener('load', function () { if (app.querySelector('.sp-panggung')) atur(LK.k, true); });
  window.addEventListener('beforeprint', function () { app.querySelectorAll('details').forEach(function (d) { d.open = true; }); });
  /* tersimpan di perangkat agar cepat dibuka dan tetap jalan saat sinyal lemah */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) { /* abaikan */ } }
  try { history.scrollRestoration = 'manual'; } catch (e) { /* abaikan */ }
  window.addEventListener('hashchange', rute);
  window.__sipp = { cari: cari, tindakan: tindakan, jumlah: jumlah, atur: atur, lk: function () { return LK; }, rute: rute };
  rute();
})();
