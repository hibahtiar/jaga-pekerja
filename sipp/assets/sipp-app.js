/* Panduan SIPP V7 — mesin tampilan. Isi: data/sipp-data.js (+ SIPP.v7), gambar: data/sipp-foto.js */
(function () {
  'use strict';
  var D = window.SIPP, C = D.config, F = D.foto || {};
  var app = document.getElementById('app');

  /* ---------- utilitas ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* [[Nama Tombol]] di teks tampil seperti tombol di layar SIPP */
  function rich(t) { return esc(t).replace(/\[\[(.+?)\]\]/g, '<span class="tbl">$1</span>'); }
  function polos(t) { return String(t == null ? '' : t).replace(/\[\[(.+?)\]\]/g, '$1'); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
  };
  var canPrint = (function () { try { return window.self === window.top; } catch (e) { return false; } })();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function urlOf(u) { return u === 'BAYAR' ? C.bayarUrl : u; }
  var T = {}; D.tutorial.forEach(function (t) { T[t.id] = t; });
  var BAG = {}; D.bagian.forEach(function (b) { BAG[b.id] = b; b.tutorial.forEach(function (id) { if (T[id]) T[id].bagian = b.id; }); });
  var L = {}; D.latihan.forEach(function (l) { L[l.id] = l; });
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function rp(n) { return 'Rp' + Math.round(n).toLocaleString('id-ID'); }

  /* ---------- ikon ---------- */
  var P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    cycle: 'M20 12a8 8 0 0 1-14.3 4.9M4 12A8 8 0 0 1 18.3 7.1M18.5 3v4.5H14M5.5 21v-4.5H10',
    book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.2v.1',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
    tool: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    mata: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    layar: 'M4 5h16v11H4zM9 20h6M12 16v4',
    plus: 'M12 5v14M5 12h14',
    play: 'M7 5v14l12-7z',
    jeda: 'M8 5v14M16 5v14',
    maju: 'M6 5v14l9-7zM18 5v14',
    mundur: 'M18 5v14L9 12zM6 5v14',
    henti: 'M6 6h12v12H6z',
    suara: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
    dampingi: 'M3 5h18v14H3zM12 11h7v6h-7z',
    minus: 'M5 12h14',
    check: 'M5 12.5l4.5 4.5L19 7.5', chev: 'M9 6l6 6-6 6', back: 'M15 6l-6 6 6 6', x: 'M6 6l12 12M18 6 6 18',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    alert: 'M12 3 2 20h20zM12 10v4M12 17v.1',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.1',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
    userPlus: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21a7 7 0 0 1 14 0M19 8v6M16 11h6',
    userX: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21a7 7 0 0 1 14 0M17 8l5 5M22 8l-5 5',
    wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01',
    calc: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h4',
    lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
    card: 'M3 6h18v12H3zM3 10h18M7 15h3',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    file: 'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6',
    key: 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 11h10l-2 2M17 11v3',
    list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
    image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
    print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
    external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    chat: 'M4 5h16v11H9l-5 4z',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
    undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    idcard: 'M3 5h18v14H3zM7 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 16c.5-1.5 1.8-2.5 3-2.5s2.5 1 3 2.5M14 9h4M14 13h4',
    building: 'M4 21V5l8-2v18M12 8h8v13M8 8h.01M8 12h.01M8 16h.01M16 12h.01M16 16h.01M2 21h20',
    scale: 'M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8',
    plusBox: 'M4 4h16v16H4zM12 8v8M8 12h8',
    headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3zM20 20a3 3 0 0 1-3 2h-3',
    zoom: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4M11 8v6M8 11h6'
  };
  function ic(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (P[n] || P.file) + '"/></svg>'; }
  var V = D.verifikasi || { tutorial: [] };
  function terverif(id) { return V.tutorial.indexOf(id) > -1; }
  function chipVerif() { return '<span class="chip chip-ok" title="Isi sudah diperiksa staf KC Pamekasan">' + ic('check') + 'Terverifikasi ' + esc(V.tanggal || '') + '</span>'; }
  function chipStatus(id) { return terverif(id) ? chipVerif() : chipDraf(); }
  function chipDraf() { return '<span class="chip chip-draf" title="Isi belum diverifikasi kantor cabang">DRAF</span>'; }
  function statusCls(v) { var s = String(v).toUpperCase(); return s === 'POSTING' || s === 'PAID' ? 'st-ok' : s === 'FINALISASI' ? 'st-warn' : 'st-info'; }

  /* =====================================================================
     FOTO + SOROTAN
     ===================================================================== */
  function boxesOf(f, keys) { return (keys || []).map(function (k) { return f.sorot[k]; }).filter(Boolean); }
  function union(bs) {
    var x1 = 100, y1 = 100, x2 = 0, y2 = 0;
    bs.forEach(function (b) { x1 = Math.min(x1, b[0]); y1 = Math.min(y1, b[1]); x2 = Math.max(x2, b[0] + b[2]); y2 = Math.max(y2, b[1] + b[3]); });
    return [x1, y1, x2 - x1, y2 - y1];
  }
  function sorotSpans(bs, base) {
    base = base || [0, 0, 100, 100];
    return bs.map(function (b, i) {
      var l = (b[0] - base[0]) / base[2] * 100, t = (b[1] - base[1]) / base[3] * 100, w = b[2] / base[2] * 100, h = b[3] / base[3] * 100;
      return '<span class="sorot" style="left:' + l.toFixed(2) + '%;top:' + t.toFixed(2) + '%;width:' + w.toFixed(2) + '%;height:' + h.toFixed(2) + '%">' + (bs.length > 1 ? '<i>' + (i + 1) + '</i>' : '') + '</span>';
    }).join('');
  }
  var KAM = D.kamera || {}, VER = D.fotoVersi ? '?v=' + D.fotoVersi : '';
  function srcOf(f, uk) { return f.src.replace(/\.webp$/, (uk ? '-' + uk : '') + '.webp') + VER; }
  function fotoHtml(id, keys, label) {
    var f = F[id]; if (!f) return '<div class="ph">' + ic('image') + '<b>Gambar "' + esc(id) + '" belum ada</b></div>';
    var bs = boxesOf(f, keys), k = KAM[id + '|' + (keys || []).join(',')];
    var w = k ? k.win : null, sk = w ? 100 / w[2] : 1;
    return '<figure class="foto' + (k ? ' ada-kam' : '') + '"' + (k ? ' data-kam="1"' : '') + '>' +
      '<div class="kam" style="aspect-ratio:' + f.w + '/' + f.h + '"' + (k ? ' role="button" tabindex="0" data-act="kamera" aria-label="Ganti tampilan: layar penuh atau bagian penting"' : ' role="button" tabindex="0" data-act="zoom" data-foto="' + id + '" data-sorot="' + esc((keys || []).join(',')) + '" aria-label="Buka gambar besar"') + '>' +
      '<div class="kam-dunia"' + (k ? ' data-s="' + sk.toFixed(4) + '" data-tx="' + (-w[0]).toFixed(3) + '" data-ty="' + (-w[1]).toFixed(3) + '"' : '') + '>' +
      '<img class="kam-dasar" src="' + srcOf(f) + '" srcset="' + srcOf(f, '900') + ' 900w, ' + srcOf(f) + ' 1400w" sizes="(max-width: 700px) 94vw, 800px" width="' + f.w + '" height="' + f.h + '" alt="' + esc(polos(label) || 'Tangkapan layar SIPP') + '" loading="lazy" decoding="async">' +
      (k ? '<img class="kam-tajam" data-src="' + k.src + VER + '" alt="" aria-hidden="true" decoding="async" style="left:' + w[0] + '%;top:' + w[1] + '%;width:' + w[2] + '%;height:' + w[3] + '%">' : '') +
      sorotSpans(bs) + '</div>' +
      (k ? '<span class="kam-lencana" aria-hidden="true"><span class="kl-z">' + ic('search') + 'Diperbesar</span><span class="kl-p">' + ic('layar') + 'Layar penuh</span></span>' : '') +
      '</div>' +
      '<div class="foto-alat">' + (k ? '<button type="button" class="fa-btn" data-act="kamera"><span class="kl-z">' + ic('layar') + 'Layar penuh</span><span class="kl-p">' + ic('search') + 'Bagian penting</span></button>' : '<span></span>') +
      '<button type="button" class="fa-btn" data-act="zoom" data-foto="' + id + '" data-sorot="' + esc((keys || []).join(',')) + '">' + ic('zoom') + 'Gambar besar</button></div>' +
      '</figure>';
  }
  /* ---------- kamera terarah ---------- */
  function kamSet(fig, on, instan) {
    var dunia = fig.querySelector('.kam-dunia'), tajam = fig.querySelector('.kam-tajam');
    if (!dunia) return;
    fig.classList.toggle('zoom', on);
    if (instan || reduce) dunia.style.transition = 'none';
    if (on) {
      if (tajam && !tajam.getAttribute('src')) { tajam.onload = function () { fig.classList.add('tajam-siap'); }; tajam.src = tajam.getAttribute('data-src'); }
      dunia.style.setProperty('--s', dunia.getAttribute('data-s'));
      dunia.style.transform = 'scale(' + dunia.getAttribute('data-s') + ') translate(' + dunia.getAttribute('data-tx') + '%,' + dunia.getAttribute('data-ty') + '%)';
    } else { dunia.style.setProperty('--s', 1); dunia.style.transform = 'none'; }
    if (instan || reduce) { void dunia.offsetWidth; dunia.style.transition = ''; }
  }
  var kamObs = null;
  function pasangKamera() {
    var figs = [].slice.call(app.querySelectorAll('.foto'));
    if (!figs.length) return;
    if (!('IntersectionObserver' in window)) { figs.forEach(function (fg) { if (fg.getAttribute('data-kam')) kamSet(fg, true, true); }); return; }
    if (kamObs) kamObs.disconnect();
    kamObs = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var fg = e.target; kamObs.unobserve(fg);
        var i = figs.indexOf(fg);
        figs.slice(i + 1, i + 3).forEach(function (nx) { var im = nx.querySelector('.kam-dasar'); if (im) im.loading = 'eager'; var tj = nx.querySelector('.kam-tajam'); if (tj && !tj.getAttribute('src')) { var pre = new Image(); pre.src = tj.getAttribute('data-src'); } });
        if (fg.getAttribute('data-kam') && !fg.hasAttribute('data-sentuh')) setTimeout(function () { if (!fg.hasAttribute('data-sentuh')) kamSet(fg, true); }, reduce ? 0 : 700);
      });
    }, { threshold: 0.55 });
    figs.forEach(function (fg) { kamObs.observe(fg); });
  }
  function ilustrasi(s) {
    if (s.tanpaGambar) return '';
    if (s.foto) return fotoHtml(s.foto, s.sorot, s.judul);
    if (s.tautan) return '<a class="tautan-kartu" href="' + esc(urlOf(s.tautan.url)) + '" target="_blank" rel="noopener">' + ic('external') + '<span><b>' + esc(s.tautan.label) + '</b><small>Terbuka di JagaPekerja</small></span></a>';
    return '<div class="ph">' + ic('image') + '<b>Gambar menyusul</b></div>';
  }
  var LBZ = { z: 1, ar: 1 };
  function lbUkur(lb, cx, cy) {
    var isi = lb.querySelector('.lb-isi'), box = lb.querySelector('.lb-img');
    var fx = cx == null ? 0.5 : cx, fy = cy == null ? 0.5 : cy;
    var cw = isi.clientWidth, ch = isi.clientHeight, fit = Math.min(cw, ch * LBZ.ar);
    var w = Math.round(fit * LBZ.z); box.style.width = w + 'px';
    isi.classList.toggle('pas', LBZ.z === 1);
    isi.scrollLeft = fx * w - cw / 2; isi.scrollTop = fy * (w / LBZ.ar) - ch / 2;
    lb.querySelector('[data-act="lb-kecil"]').disabled = LBZ.z <= 1;
    lb.querySelector('[data-act="lb-besar"]').disabled = LBZ.z >= 3;
    lb.querySelector('.lb-z').textContent = LBZ.z === 1 ? 'Pas layar' : LBZ.z + '×';
  }
  function lbGeser(lb, dz, ev) {
    var isi = lb.querySelector('.lb-isi'), box = lb.querySelector('.lb-img');
    var cx, cy;
    if (ev) { var r = box.getBoundingClientRect(); cx = (ev.clientX - r.left) / r.width; cy = (ev.clientY - r.top) / r.height; }
    else { cx = (isi.scrollLeft + isi.clientWidth / 2) / box.offsetWidth; cy = (isi.scrollTop + isi.clientHeight / 2) / box.offsetHeight; }
    LBZ.z = Math.max(1, Math.min(3, LBZ.z + dz)); lbUkur(lb, cx, cy);
  }
  function bukaZoom(id, keys) {
    var f = F[id]; if (!f) return;
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Gambar diperbesar');
    lb.innerHTML = '<div class="lb-bar"><div class="lb-kendali"><button type="button" class="lb-k" data-act="lb-kecil" aria-label="Perkecil">' + ic('minus') + '</button><span class="lb-z" aria-live="polite"></span><button type="button" class="lb-k" data-act="lb-besar" aria-label="Perbesar">' + ic('plus') + '</button></div>' +
      '<span class="lb-saran">Ketuk dua kali untuk perbesar, geser untuk melihat bagian lain</span><button type="button" class="lb-tutup" data-act="tutup-zoom">' + ic('x') + 'Tutup</button></div>' +
      '<div class="lb-isi"><div class="lb-img"><img src="' + srcOf(f, 'full') + '" alt="' + esc('Tangkapan layar SIPP ukuran penuh') + '">' + sorotSpans(boxesOf(f, keys)) + '</div></div>';
    document.body.appendChild(lb); document.body.classList.add('lb-on');
    LBZ.ar = f.w / f.h;
    var bs = boxesOf(f, keys), u = bs.length ? union(bs) : null, hp = window.innerWidth <= 700;
    LBZ.z = hp && u ? 2 : 1;
    lbUkur(lb, u ? (u[0] + u[2] / 2) / 100 : 0.5, u ? (u[1] + u[3] / 2) / 100 : 0.5);
    lb.querySelector('.lb-img').addEventListener('dblclick', function (ev) { ev.preventDefault(); if (LBZ.z >= 3) { LBZ.z = 1; lbUkur(lb); } else lbGeser(lb, 1, ev); });
    lb.querySelector('.lb-tutup').focus();
  }
  function tutupZoom() { var lb = document.querySelector('.lb'); if (lb) lb.remove(); document.body.classList.remove('lb-on'); }

  /* ---------- blok umum ---------- */
  function trikHtml(key) {
    var t = D.trik[key]; if (!t) return '';
    return '<aside class="tip tip-trik">' + ic('bulb') + '<div><b>' + esc(t.judul) + '</b><p>' + rich(t.isi) + '</p>' + (t.latihan ? '<a href="#l-' + t.latihan + '">Coba latihannya ' + ic('chev') + '</a>' : '') + '</div></aside>';
  }
  function tipsHtml(tips) {
    if (!tips || !tips.length) return '';
    var ikon = { trik: 'bulb', info: 'info', awas: 'alert' };
    return '<section class="tips"><h2>' + ic('bulb') + 'Tips</h2>' + tips.map(function (t) { return '<aside class="tip tip-' + t.jenis + '">' + ic(ikon[t.jenis] || 'info') + '<div><b>' + esc(t.judul) + '</b><p>' + rich(t.isi) + '</p>' + (t.sumber ? '<small class="sumber">' + esc(t.sumber) + '</small>' : '') + '</div></aside>'; }).join('') + '</section>';
  }
  function konsulUrl() {
    var h = (location.hash || '').slice(1).replace(/^[tlm]-/, '') || 'beranda';
    return C.konsultasiUrl + '&dari=sipp-' + encodeURIComponent(h.replace(/[^a-z0-9-]/gi, '').slice(0, 30));
  }
  function penyusunHtml() {
    var q = D.penyusun; if (!q || !q.nama) return '';
    return '<p class="penyusun">' + (q.foto ? '<img src="' + esc(q.foto) + '" alt="" width="40" height="40" loading="lazy">' : '') +
      '<span>Panduan disusun oleh <b>' + esc(q.nama) + '</b>, ' + esc(q.jabatan) + '. Diperiksa ' + esc((D.verifikasi || {}).tanggal || '') + '.</span></p>';
  }
  function pembinaHtml(kecil) {
    var p = D.pembina;
    return '<section class="pembina' + (kecil ? ' kecil' : '') + '">' +
      '<div class="pb-atas"><span class="pb-ikon">' + ic('headset') + '</span><h2>' + esc(p.judul) + '</h2></div>' +
      (kecil ? '' : '<p class="pb-isi">' + esc(p.isi) + '</p><ul class="pb-daftar">' + p.daftar.map(function (x) { return '<li>' + ic('check') + esc(x) + '</li>'; }).join('') + '</ul>') +
      '<div class="pb-alt"><p>' + esc(p.belumTahu) + '</p><a class="btn btn-utama" href="' + esc(konsulUrl()) + '" target="_blank" rel="noopener">' + ic('chat') + 'Isi Konsultasi Langsung JagaPekerja</a><small>' + esc(C.kantor) + '</small></div></section>' +
      (kecil ? '' : penyusunHtml());
  }

  /* =====================================================================
     PENCARIAN
     ===================================================================== */
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  var LABEL = {};
  Object.keys(D.masalah).forEach(function (k) { (D.masalah[k].opsi || []).forEach(function (o) { if (!LABEL[o[1]]) LABEL[o[1]] = o[0]; }); });
  var DOCS = (function () {
    var docs = [];
    D.tutorial.forEach(function (t) {
      docs.push({ judul: t.judul, sub: t.ringkas, href: '#t-' + t.id, jenis: 'Panduan', ikon: t.ikon, title: ' ' + norm(t.judul), hay: ' ' + norm([t.judul, t.ringkas, (t.kata || []).join(' '), t.langkah.map(function (l) { return l.judul; }).join(' '), BAG[t.bagian] ? BAG[t.bagian].judul : ''].join(' ')) });
    });
    Object.keys(D.masalah).forEach(function (k) {
      var n = D.masalah[k]; if (!n.hasil) return;
      docs.push({ judul: n.hasil, sub: 'Solusi untuk: ' + (LABEL[k] || 'masalah umum'), href: '#m-' + k, jenis: 'Solusi', ikon: 'help', title: ' ' + norm(LABEL[k] || ''), hay: ' ' + norm([LABEL[k], n.hasil, n.detail].join(' ')) });
    });
    D.istilah.forEach(function (x) { docs.push({ judul: x[0], sub: x[1], href: '#istilah', jenis: 'Istilah', ikon: 'list', title: ' ' + norm(x[0]), hay: ' ' + norm(x.join(' ')) }); });
    docs.push({ judul: D.pembina.judul, sub: 'Upload massal, koreksi data, lupa password, tambah user, DSJHT', href: '#pembina', jenis: 'Bantuan', ikon: 'headset', title: ' ' + norm('pembina hubungi bantuan'), hay: ' ' + norm(D.pembina.judul + ' ' + D.pembina.daftar.join(' ') + ' pembina petugas bantuan') });
    return docs;
  })();
  function cari(q) {
    var toks = norm(q).split(' ').filter(function (t) { return t.length >= 2; });
    if (!toks.length) return [];
    var groups = toks.map(function (t) { return [t].concat(D.sinonim[t] || []).map(norm); });
    return DOCS.map(function (d) {
      var score = 0, all = true;
      groups.forEach(function (g) {
        var hit = 0;
        g.forEach(function (v, vi) { var w = vi === 0 ? 1 : 0.7; if (d.title.indexOf(' ' + v) > -1) hit = Math.max(hit, 3 * w); else if (d.hay.indexOf(' ' + v) > -1) hit = Math.max(hit, 1 * w); });
        if (!hit) all = false; score += hit;
      });
      if (all && groups.length > 1) score += 4;
      if (d.jenis === 'Panduan') score += 0.3;
      return { d: d, s: score };
    }).filter(function (r) { return r.s > 0.5; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 6).map(function (r) { return r.d; });
  }

  /* =====================================================================
     V7: langkah gabungan (satu layar SIPP = satu langkah)
     ===================================================================== */
  P.video = 'M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17zM10 15l5-3-5-3z';
  P.samping = 'M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M12 13h10v7H12z';
  P.rute = 'M6 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';
  P.surya = 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';
  P.bulan = 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z';
  P.otomatis = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18';
  var V7 = D.v7 || { gabung: {}, selesai: {}, ekstra: {}, video: {}, videoSaja: [], tersering: [] };
  var GAB = {};
  function langkahOf(tid) {
    if (GAB[tid]) return GAB[tid];
    var t = T[tid], spec = (V7.gabung || {})[tid];
    var nums = spec ? [].concat.apply([], spec.map(function (g) { return g.filter(function (x) { return typeof x === 'number'; }); })) : t.langkah.map(function (_, i) { return i + 1; });
    GAB[tid] = nums.map(function (n) {
      var s = t.langkah[n - 1] || {};
      return { judul: s.judul, lama: [n], foto: s.foto, sorot: s.sorot, tanpaGambar: !s.foto && s.tanpaGambar, tautan: s.tautan, teks: s.teks || '', awas: s.awas || '',
        lihat: s.lihat || '', trik: s.trik, pembina: !!s.pembina, cabang: s.cabang, lalu: [] };
    });
    return GAB[tid];
  }
  /* nomor langkah asli -> nomor kartu, atau 'selesai' (V7.3: kartu = langkah asli, jadi biasanya sama) */
  function petaLama(tid, n) {
    if ((V7.selesai || {})[tid] === n) return 'selesai';
    var ls = langkahOf(tid);
    for (var i = 0; i < ls.length; i++) if (ls[i].lama.indexOf(n) > -1) return i + 1;
    return ls.length;
  }
  function cekOf(tid) { var n = (V7.selesai || {})[tid]; return n ? T[tid].langkah[n - 1] : null; }
  function ekstraOf(tid) { return ((V7.ekstra || {})[tid] || []).map(function (n) { return T[tid].langkah[n - 1]; }).filter(Boolean); }
  function videoOf(tid) { return (V7.video || {})[tid] || null; }
  function ytUrl(v) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + (v.mulai ? '&t=' + v.mulai + 's' : ''); }
  function aksiVideo(v) {
    return '<a class="v7-aksi" href="' + ytUrl(v) + '" target="_blank" rel="noopener"><span class="v7-ic">' + ic('video') + '</span><span><b>Tonton videonya</b><small>' + esc(v.judul) + ' · terbuka di YouTube</small></span>' + ic('external') + '</a>';
  }
  function asal(tid) { return T[tid] && T[tid].bagian === 'B' ? '#siklus' : '#panduan'; }
  var DI_BINGKAI = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* ---------- istilah di dalam teks: kata bergaris titik, ketuk untuk arti ---------- */
  var IST_LEWAT = ['SIPP', 'TK', 'Upah', 'Pembina'];
  var IST = D.istilah.filter(function (x) { return IST_LEWAT.indexOf(x[0]) < 0; }).sort(function (a, b) { return b[0].length - a[0].length; });
  var ARTI = {}; D.istilah.forEach(function (x) { ARTI[x[0]] = x[1]; });
  function istilahkan(html, maks) {
    maks = maks || 2;
    var dipakai = 0;
    return html.split(/(<span class="tbl">.*?<\/span>)/).map(function (seg, si) {
      if (si % 2 || dipakai >= maks) return seg;
      var hit = [];
      IST.forEach(function (x) {
        var re = new RegExp('(^|[^A-Za-z0-9/&;])(' + x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z0-9])');
        var m = re.exec(seg); if (!m) return;
        var a = m.index + m[1].length, b = a + m[2].length;
        if (hit.some(function (h) { return a < h.b && b > h.a; })) return;
        hit.push({ a: a, b: b, k: x[0] });
      });
      hit.sort(function (p, q) { return p.a - q.a; });
      hit = hit.slice(0, maks - dipakai); dipakai += hit.length;
      for (var i = hit.length - 1; i >= 0; i--) {
        var h = hit[i];
        seg = seg.slice(0, h.a) + '<button type="button" class="ist-k" data-act="istilah" data-k="' + esc(h.k) + '" aria-expanded="false">' + seg.slice(h.a, h.b) + '</button>' + seg.slice(h.b);
      }
      return seg;
    }).join('');
  }
  function bukaIstilah(btn) {
    var wadah = btn.closest('p, li, .s-awas') || btn.parentNode, ada = wadah.nextElementSibling;
    var buka = btn.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.ist-pop').forEach(function (el) { el.remove(); });
    document.querySelectorAll('.ist-k[aria-expanded="true"]').forEach(function (el) { el.setAttribute('aria-expanded', 'false'); });
    if (buka) return;
    var k = btn.getAttribute('data-k'), pop = document.createElement('div');
    pop.className = 'ist-pop'; pop.setAttribute('role', 'note');
    pop.innerHTML = '<b>' + esc(k) + '</b><span>' + esc(ARTI[k] || '') + '</span>';
    wadah.parentNode.insertBefore(pop, ada);
    btn.setAttribute('aria-expanded', 'true');
  }

  /* ---------- tema: Terang, Gelap, atau Ikuti sistem (sama dengan situs utama) ---------- */
  var TEMA = ['sistem', 'terang', 'gelap'], TEMA_LABEL = { sistem: 'Ikuti sistem', terang: 'Terang', gelap: 'Gelap' }, TEMA_IKON = { sistem: 'otomatis', terang: 'surya', gelap: 'bulan' };
  function temaKini() { try { var v = localStorage.getItem('jp-tema'); return TEMA.indexOf(v) > -1 ? v : 'sistem'; } catch (e) { return 'sistem'; } }
  function temaTerap(v) {
    var r = document.documentElement;
    if (v === 'terang' || v === 'gelap') r.setAttribute('data-theme', v); else r.removeAttribute('data-theme');
    document.querySelectorAll('[data-act="tema"]').forEach(function (b) {
      b.innerHTML = ic(TEMA_IKON[v]) + '<span class="tema-l">' + TEMA_LABEL[v] + '</span>';
      b.setAttribute('aria-label', 'Tema: ' + TEMA_LABEL[v] + '. Ketuk untuk mengganti.');
    });
  }
  function temaGanti() {
    var v = TEMA[(TEMA.indexOf(temaKini()) + 1) % TEMA.length];
    try { localStorage.setItem('jp-tema', v); } catch (e) { /* abaikan */ }
    temaTerap(v);
  }

  /* ---------- Rekap bulanan: centang per bulan, tersimpan di perangkat ini ---------- */
  var RK = (function () { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();
  function kunciRekap(y, m) { return 'sipp-rekap-' + y + '-' + ('0' + (m + 1)).slice(-2); }
  function rekapStatus(y, m) {
    var st = store.get(kunciRekap(y, m), {}), jalur = store.get('sipp-jalur', 'ubah');
    var daftar = D.tahap.map(function (th) { var lewat = jalur === 'cepat' && th.opsional; return { th: th, lewat: lewat, ok: lewat || !!st[th.id] }; });
    var kini = daftar.filter(function (x) { return !x.ok; })[0] || null;
    return { st: st, jalur: jalur, daftar: daftar, selesai: daftar.filter(function (x) { return x.ok; }).length, kini: kini };
  }
  function tandaiRekap(tid) {
    var d = new Date(), k = kunciRekap(d.getFullYear(), d.getMonth()), st = store.get(k, {}), ubah = false;
    D.tahap.forEach(function (th) {
      if (th.tutorial.indexOf(tid) < 0) return;
      if (!st[tid]) { st[tid] = true; ubah = true; }
      if (th.tutorial.length === 1 && !st[th.id]) { st[th.id] = true; ubah = true; }
    });
    if (ubah) store.set(k, st);
  }
  function batasBayar(y, m) { var by = m === 11 ? y + 1 : y, bm = (m + 1) % 12; return '15 ' + BULAN[bm] + ' ' + by; }

  /* ---------- baris tugas (dipakai Beranda dan Semua panduan) ---------- */
  function barisTugas(t) {
    var n = langkahOf(t.id).length, v = videoOf(t.id);
    return '<a class="v7-baris" href="#t-' + t.id + '" data-k="' + esc(norm([t.judul, t.ringkas, (t.kata || []).join(' ')].join(' '))) + '"' + (v ? ' data-video="1"' : '') + (t.latihan ? ' data-latihan="1"' : '') + '>' +
      '<span class="v7-ic">' + ic(t.ikon) + '</span><span class="v7-baris-isi"><b>' + esc(t.judul) + '</b><small><span>' + n + ' langkah</span><span>±' + t.menit + ' mnt</span>' +
      (v ? '<span>' + ic('video') + 'Video</span>' : '') + (t.latihan ? '<span>' + ic('target') + 'Latihan</span>' : '') + '</small></span>' + ic('chev') + '</a>';
  }
  function barisVideoSaja(x) {
    return '<a class="v7-baris" href="' + ytUrl(x.video) + '" target="_blank" rel="noopener" data-k="' + esc(norm([x.judul, x.ringkas, (x.kata || []).join(' ')].join(' '))) + '" data-video="1">' +
      '<span class="v7-ic">' + ic('video') + '</span><span class="v7-baris-isi"><b>' + esc(x.judul) + '</b><small><span>Video saja</span><span>terbuka di YouTube</span></small></span>' + ic('external') + '</a>';
  }

  /* ---------- Beranda ---------- */
  function kartuBulan() {
    var r = rekapStatus(RK.y, RK.m), d = new Date(), y = d.getFullYear(), m = d.getMonth();
    if (RK.y !== y || RK.m !== m) r = rekapStatus(y, m);
    var bar = r.daftar.map(function (x) { return '<i class="' + (x.ok ? 'on' : '') + '"></i>'; }).join('');
    var tom = r.kini ? 'Lanjut: ' + r.kini.th.judul : 'Lihat rekap bulan ini';
    return '<section class="v7-bulan" aria-labelledby="judul-bulan"><span class="v7-titik" aria-hidden="true"></span>' +
      '<span class="k">Rekap bulanan</span><h2 id="judul-bulan">' + BULAN[m] + ' ' + y + '</h2>' +
      '<div class="p" role="img" aria-label="' + r.selesai + ' dari ' + r.daftar.length + ' tahap selesai">' + bar + '</div>' +
      '<p class="n">' + (r.kini ? r.selesai + ' dari ' + r.daftar.length + ' tahap selesai.' : 'Semua tahap bulan ini selesai.') + ' Bayar paling lambat ' + batasBayar(y, m) + '.</p>' +
      '<a class="go" href="#siklus"><span>' + esc(tom) + '</span>' + ic('chev') + '</a></section>';
  }
  function vBeranda() {
    return '<div class="wrap halaman v7-beranda">' +
      '<section class="v7-hero" aria-labelledby="judul-beranda"><p class="eyebrow">Panduan SIPP</p><h1 id="judul-beranda">Mau mengerjakan apa di SIPP?</h1>' +
      '<div class="cari" role="search"><label for="cari" class="sr">Cari panduan</label>' + ic('search') +
      '<input id="cari" type="search" placeholder="Contoh: karyawan resign, gaji naik" autocomplete="off" enterkeyhint="search"></div>' +
      '<div id="hasil-cari" class="hasil-cari" aria-live="polite"></div>' +
      '<div class="cepat"><span>Sering ditanyakan:</span>' + D.cepat.map(function (c) { return '<a href="#m-' + c[1] + '">' + esc(c[0]) + '</a>'; }).join('') + '</div></section>' +
      '<div class="v7-dua">' + kartuBulan() +
      '<section aria-labelledby="judul-tersering"><div class="v7-sec-h"><h2 id="judul-tersering">Tugas tersering</h2><a href="#panduan">Semua (' + D.tutorial.length + ')</a></div>' +
      '<div class="v7-daftar">' + (V7.tersering || []).filter(function (id) { return T[id]; }).map(function (id) { return barisTugas(T[id]); }).join('') + '</div></section></div>' +
      '<div class="v7-ubin"><a href="#panduan"><span class="v7-ic">' + ic('book') + '</span><b>Semua panduan<small>' + D.tutorial.length + ' tugas, A sampai E</small></b></a>' +
      '<a href="#masalah"><span class="v7-ic">' + ic('rute') + '</span><b>Ada masalah?<small>Pilih gejala, dapat arahan</small></b></a></div>' +
      '<a class="v7-bantu" href="#pembina"><span class="v7-ic">' + ic('headset') + '</span><span><b>Hubungi pembina</b>Untuk hal yang perlu persetujuan</span>' + ic('chev') + '</a></div>';
  }

  /* ---------- Rekap bulanan ---------- */
  function vSiklus() {
    var r = rekapStatus(RK.y, RK.m), st = r.st;
    var langkahRk = r.daftar.map(function (x, i) {
      var th = x.th, kini = r.kini === x, cls = x.ok ? (x.lewat ? 'lewat' : 'ok') : (kini ? 'kini' : '');
      var catatan = '';
      if (th.id === 'buka') catatan = 'Saat ditanya "Apakah PK/BU ada perubahan data?", jawab <b>' + (r.jalur === 'cepat' ? 'Tidak' : 'Ya') + '</b>.' + (r.jalur === 'cepat' ? ' Hitung iuran langsung berjalan satu kali.' : '');
      if (th.id === 'hitung' && r.jalur === 'cepat') catatan = 'Sudah berjalan sekali otomatis. Tunggu hitung mundur, lalu klik Hitung Iuran <b>sekali lagi</b>.';
      var isi;
      if (x.lewat) isi = '<p class="muted">Dilewati bulan ini.</p>';
      else if (th.tutorial.length > 1) {
        isi = '<p>' + esc(th.ringkas) + '</p><div class="rk-sub">' + th.tutorial.map(function (id) {
          return '<div class="rk-baris"><label><input type="checkbox" data-act="rk" data-k="' + id + '"' + (st[id] ? ' checked' : '') + '><span>' + esc(T[id].judul) + '</span></label><a href="#t-' + id + '">' + (st[id] ? 'Lihat' : 'Mulai') + ic('chev') + '</a></div>';
        }).join('') + '<label class="rk-tahap"><input type="checkbox" data-act="rk" data-k="' + th.id + '"' + (st[th.id] ? ' checked' : '') + '><span>Tidak ada perubahan lain, tahap ini selesai</span></label></div>';
      } else {
        var id1 = th.tutorial[0];
        isi = '<p>' + esc(th.ringkas) + '</p>' + (catatan ? '<p class="rk-cat">' + catatan + '</p>' : '') +
          '<div class="rk-sub"><div class="rk-baris"><label><input type="checkbox" data-act="rk" data-k="' + th.id + '"' + (st[th.id] ? ' checked' : '') + '><span>Sudah selesai</span></label><a href="#t-' + id1 + '">' + (kini ? 'Mulai panduan' : 'Panduan') + ic('chev') + '</a></div></div>';
      }
      return '<li class="rk-item ' + cls + '"><span class="rk-no">' + (x.ok && !x.lewat ? ic('check') : x.lewat ? ic('chev') : i + 1) + '</span><div class="rk-isi"><h2>' + esc(th.judul) + '</h2>' + isi + '</div></li>';
    }).join('');
    return '<div class="wrap halaman sempit v7-rekap"><header class="hal-head"><p class="eyebrow">Rekap bulanan</p><h1>Rekap ' + BULAN[RK.m] + ' ' + RK.y + '</h1>' +
      '<p class="lead">Kerjakan berurutan. Bayar paling lambat <b>' + batasBayar(RK.y, RK.m) + '</b>; lewat dari itu kena denda 2% per bulan.</p></header>' +
      '<div class="rk-bulan"><button type="button" class="ib garis" data-act="bulan" data-d="-1" aria-label="Bulan sebelumnya">' + ic('back') + '</button>' +
      '<div class="rk-prog"><b>' + r.selesai + ' dari ' + r.daftar.length + ' tahap selesai</b><div class="prog"><i style="width:' + (r.selesai / r.daftar.length * 100) + '%"></i></div></div>' +
      '<button type="button" class="ib garis" data-act="bulan" data-d="1" aria-label="Bulan berikutnya">' + ic('chev') + '</button></div>' +
      '<div class="rk-tanya"><h2 id="judul-ubah">Ada perubahan data bulan ini?</h2><div class="rk-toggle" role="group" aria-labelledby="judul-ubah">' +
      '<button type="button" data-act="jalur" data-v="cepat" aria-pressed="' + (r.jalur === 'cepat') + '">Tidak ada</button><button type="button" data-act="jalur" data-v="ubah" aria-pressed="' + (r.jalur === 'ubah') + '">Ada perubahan</button></div>' +
      '<p class="muted kecil">Ada karyawan masuk, keluar, atau gaji berubah.</p></div>' +
      '<ol class="rk-jalur">' + langkahRk + '</ol>' +
      (r.kini ? '' : '<p class="beres">' + ic('check') + 'Semua tahap bulan ini selesai.</p>') +
      '<details class="rk-arti"><summary>Arti status di SIPP</summary><dl>' + Object.keys(D.statusArti).map(function (k) { return '<div><dt><span class="mk-st ' + statusCls(k) + '">' + k + '</span></dt><dd>' + esc(D.statusArti[k]) + '</dd></div>'; }).join('') + '</dl></details>' +
      '<p class="muted kecil">Centang tersimpan di perangkat ini saja, tidak dikirim ke mana pun.</p>' +
      '<div class="aksi"><a class="btn btn-ghost" href="#l-jalur-cepat">' + ic('target') + 'Latihan jalur cepat</a><button type="button" class="btn btn-teks" data-act="rk-reset">Kosongkan centang bulan ini</button></div></div>';
  }

  /* ---------- Semua panduan ---------- */
  function vPanduan() {
    var vs = V7.videoSaja || [];
    return '<div class="wrap halaman sempit v7-panduan"><header class="hal-head"><p class="eyebrow">Panduan SIPP</p><h1>Semua panduan</h1></header>' +
      '<div class="cari kecil"><label for="saring-panduan" class="sr">Saring panduan</label>' + ic('search') + '<input id="saring-panduan" type="search" placeholder="Cari tugas atau istilah" autocomplete="off"></div>' +
      '<div class="v7-saring" role="group" aria-label="Saring panduan"><button type="button" data-act="saring" data-v="semua" aria-pressed="true">Semua</button><button type="button" data-act="saring" data-v="video" aria-pressed="false">Ada video</button><button type="button" data-act="saring" data-v="latihan" aria-pressed="false">Ada latihan</button></div>' +
      D.bagian.map(function (b) {
        return '<section class="v7-grup" aria-labelledby="grup-' + b.id + '"><div class="v7-grup-h"><span class="huruf">' + b.id + '</span><h2 id="grup-' + b.id + '">' + esc(b.judul) + '</h2></div><div class="v7-daftar">' +
          b.tutorial.map(function (id) { return T[id] ? barisTugas(T[id]) : ''; }).join('') +
          vs.filter(function (x) { return x.bagian === b.id; }).map(barisVideoSaja).join('') + '</div></section>';
      }).join('') +
      '<p class="kosong" id="panduan-kosong" hidden>Belum ketemu. Coba kata lain, atau <a href="#masalah">buka Ada masalah?</a></p>' +
      '<section class="v7-grup" aria-labelledby="grup-lain"><div class="v7-grup-h"><h2 id="grup-lain">Bahan lain</h2></div><div class="daftar-lat">' +
      '<a href="#istilah">' + ic('list') + '<span>Kamus istilah<small>KPJ, NPP, Posting, kotak abu-abu, dan lainnya</small></span>' + ic('chev') + '</a>' +
      '<a href="#latihan">' + ic('target') + '<span>Mode latihan<small>Klik tombol yang benar di tangkapan layar asli</small></span>' + ic('chev') + '</a>' +
      '<a href="#pembina">' + ic('headset') + '<span>Hubungi pembina<small>Hal yang cukup ditanyakan ke pembina</small></span>' + ic('chev') + '</a></div></section></div>';
  }
  function saringPanduan() {
    var inp = document.getElementById('saring-panduan'); if (!inp) return;
    var q = norm(inp.value), mode = (document.querySelector('[data-act="saring"][aria-pressed="true"]') || {}).getAttribute ? document.querySelector('[data-act="saring"][aria-pressed="true"]').getAttribute('data-v') : 'semua';
    var ada = false;
    document.querySelectorAll('.v7-panduan .v7-grup').forEach(function (g) {
      var rows = g.querySelectorAll('.v7-baris'); if (!rows.length) return;
      var lihat = 0;
      rows.forEach(function (r) {
        var cocok = (!q || r.getAttribute('data-k').indexOf(q) > -1) && (mode === 'semua' || r.hasAttribute('data-' + mode));
        r.hidden = !cocok; if (cocok) lihat++;
      });
      g.hidden = !lihat; if (lihat) ada = true;
    });
    var k = document.getElementById('panduan-kosong'); if (k) k.hidden = ada;
  }

  /* ---------- Penampil langkah ---------- */
  function lalaHtml(x) {
    var f = F[x.foto]; if (!f) return '';
    var km = KAM[x.foto + '|' + (x.sorot || []).join(',')], bs = boxesOf(f, x.sorot);
    var img = km ? '<img src="' + km.src + VER + '" alt="" loading="lazy" decoding="async">' + sorotSpans(bs, km.win)
      : '<img src="' + srcOf(f, '900') + '" width="' + f.w + '" height="' + f.h + '" alt="" loading="lazy" decoding="async">' + sorotSpans(bs);
    return '<button type="button" class="lv-lalu" data-act="zoom" data-foto="' + esc(x.foto) + '" data-sorot="' + esc((x.sorot || []).join(',')) + '" aria-label="Perbesar: ' + esc(polos(x.judul)) + '">' +
      '<span class="lv-lalu-img">' + img + '</span>' +
      '<span class="lv-lalu-t"><b>Lalu muncul</b>' + esc(polos(x.judul)) + '</span></button>';
  }
  function cabangHtml(c, pref) {
    return '<div class="cabang">' + c.map(function (x, ci) {
      return '<div class="cabang-k cabang-' + ci + '"><b>' + esc(x.judul) + '</b><p>' + rich(x.isi) + '</p><div class="alur-link">' + x.ke.map(function (k) { return '<a href="#' + pref + k[1] + '/1">' + esc(k[0]) + ic('chev') + '</a>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  /* =====================================================================
     MODE FOKUS (V7.3) — satu layar SIPP per kartu, di lembar yang menutup halaman
     seperti tutorial aplikasi bank: gambar terfokus + tangan penunjuk, satu kalimat,
     titik halaman, geser kiri/kanan. Kartu: [Siapkan dulu] + langkah + [Selesai].
     Ilustrasi sampul, tangan, OTP, email, dan selesai dibuat dengan Recraft.
     ===================================================================== */
  var FK_DIR = 'assets/img/fokus/', FW = 1920, FH = 1031, FK_KARTU = 320;
  var SAMPUL = { 'buat-akun': 'akun', login: 'akun', kenali: 'akun', 'tambah-pkbu': 'akun', profil: 'akun',
    'karyawan-masuk': 'masuk', 'batal-nonaktif': 'masuk', 'karyawan-keluar': 'keluar', 'hapus-tk-baru': 'keluar',
    finalisasi: 'bayar', 'batal-finalisasi': 'bayar', bayar: 'bayar', 'cek-bayar': 'bayar', laporan: 'dokumen', kartu: 'dokumen' };
  var ILUS = { 'buat-akun|5': 'ilus-otp', 'buat-akun|6': 'ilus-email' };
  function sampulSrc(tid) { var s = SAMPUL[tid]; return FK_DIR + 'sampul-' + (s || 'iuran') + '.webp'; }
  function fullSrc(f) { return f.src.replace(/\.webp$/, '-full.webp') + VER; }
  /* bingkai kamera per kotak sorotan (piksel layar penuh 1920x1031): tombol kecil diperbesar supaya terbaca,
     area besar (formulir, tabel) dimuat utuh bila bisa atau dimulai dari pojok kiri atasnya */
  function fkBingkai(b) {
    var CW = FK_KARTU, CH = CW * 0.75, sc;
    var area = b[2] > FW * 0.3 || b[3] > FH * 0.3 || b[2] * b[3] > FW * FH * 0.05;
    if (!area) sc = Math.min(1.0, Math.max(0.62, Math.min(0.6 * CW / b[2], 0.45 * CH / b[3])));
    else sc = Math.min(0.9, Math.max(0.5, Math.min(0.92 * CW / b[2], 0.92 * CH / b[3])));
    var ww = Math.min(FW, CW / sc), wh = ww * 0.75; if (wh > FH) { wh = FH; ww = wh / 0.75; }
    var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, x0, y0;
    if (!area) { x0 = cx - ww * 0.46; y0 = cy - wh * 0.44; }
    else { x0 = b[2] <= ww * 0.92 ? cx - ww / 2 : b[0] - ww * 0.04; y0 = b[3] <= wh * 0.92 ? cy - wh / 2 : b[1] - wh * 0.07; }
    x0 = Math.max(0, Math.min(FW - ww, x0)); y0 = Math.max(0, Math.min(FH - wh, y0));
    var fr = { w: FW / ww * 100, l: -x0 / ww * 100, t: -y0 / wh * 100, sc: sc, area: area };
    if (!area) { /* ujung jari sedikit ke kanan-bawah tengah tombol supaya labelnya tetap terbaca */
      var tx = (b[0] + Math.min(b[2] * 0.9, b[2] - 4) - x0) / ww * 100, ty = (b[1] + b[3] * 0.96 - y0) / wh * 100;
      fr.tx = Math.max(3, Math.min(97, tx)); fr.ty = Math.max(5, Math.min(95, ty));
      fr.hx = 7 + 0.86 * fr.tx; fr.hy = 10.65 + 0.787 * fr.ty;
    }
    return fr;
  }
  function fkJendela(f, keys) {
    var bs = boxesOf(f, keys).map(function (b) { return [b[0] * FW / 100, b[1] * FH / 100, b[2] * FW / 100, b[3] * FH / 100]; });
    return { bs: bs, frames: bs.map(fkBingkai) };
  }
  function fkF(x) { return x.toFixed(2) + '%'; }
  function fkGaya(fr) { return 'width:' + fkF(fr.w) + ';left:' + fkF(fr.l) + ';top:' + fkF(fr.t); }
  /* panggung kartu: lingkaran lembut + kartu layar SIPP + sorotan + tangan.
     Langkah dengan beberapa sorotan: kamera berpindah dari sorotan 1 ke 2 ke 3 (tangan ikut), bisa dipilih manual. */
  function fkPanggung(s, tid, n, lazy) {
    var il = ILUS[tid + '|' + n];
    if (!s.foto || il) return fkIlus(il ? FK_DIR + il + '.webp' : sampulSrc(tid), '');
    var f = F[s.foto]; if (!f) return fkIlus(sampulSrc(tid), '');
    var j = fkJendela(f, s.sorot), multi = j.bs.length > 1, fr0 = j.frames[0] || { w: 100, l: 0, t: 0 };
    var data = JSON.stringify(j.frames.map(function (fr) { return [+fr.w.toFixed(2), +fr.l.toFixed(2), +fr.t.toFixed(2), fr.hx == null ? -1 : +fr.hx.toFixed(2), fr.hy == null ? -1 : +fr.hy.toFixed(2), fr.tx == null ? -1 : +fr.tx.toFixed(2), fr.ty == null ? -1 : +fr.ty.toFixed(2)]; }));
    var sor = (f.sorot ? boxesOf(f, s.sorot) : []).map(function (b, i) {
      return '<span class="fk-sorot' + (i === 0 ? ' kini' : '') + '" data-b="' + i + '" style="left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%">' + (multi ? '<i>' + (i + 1) + '</i>' : '') + '</span>';
    }).join('');
    var nomor = multi ? '<div class="fk-bingkai-no" role="group" aria-label="Bagian layar">' + j.bs.map(function (_, i) { return '<button type="button" data-act="fk-bingkai" data-b="' + i + '"' + (i === 0 ? ' aria-pressed="true"' : ' aria-pressed="false"') + ' aria-label="Sorotan ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' : '';
    return '<div class="fk-panggung' + (fr0.hx == null ? ' tanpa-tangan' : '') + '" data-frames="' + esc(data) + '"><span class="fk-lingkar" aria-hidden="true"></span>' +
      '<button type="button" class="fk-kartu" data-act="zoom" data-foto="' + esc(s.foto) + '" data-sorot="' + esc((s.sorot || []).join(',')) + '" aria-label="Lihat layar penuh">' +
      '<span class="fk-dunia" style="' + fkGaya(fr0) + '"><img class="fk-layar" ' + (lazy ? 'data-src' : 'src') + '="' + fullSrc(f) + '" alt="' + esc('Layar SIPP: ' + polos(s.judul)) + '" decoding="async">' + sor + '</span>' +
      '<span class="fk-riak" style="left:' + fkF(fr0.tx == null ? 50 : fr0.tx) + ';top:' + fkF(fr0.ty == null ? 50 : fr0.ty) + '" aria-hidden="true"></span>' +
      '<span class="fk-penuh" aria-hidden="true">' + ic('zoom') + '</span></button>' +
      '<img class="fk-tangan" src="' + FK_DIR + 'tangan.webp" alt="" aria-hidden="true" style="left:' + fkF(fr0.hx == null ? 60 : fr0.hx) + ';top:' + fkF(fr0.hy == null ? 60 : fr0.hy) + '">' + nomor + '</div>';
  }
  /* kamera: tampilkan bingkai ke-b */
  function fkKeBingkai(pg, b) {
    var fs = JSON.parse(pg.getAttribute('data-frames') || '[]'); if (!fs.length) return;
    b = ((b % fs.length) + fs.length) % fs.length; var fr = fs[b];
    pg.setAttribute('data-b', b);
    var dn = pg.querySelector('.fk-dunia'); dn.style.width = fr[0] + '%'; dn.style.left = fr[1] + '%'; dn.style.top = fr[2] + '%';
    pg.classList.toggle('tanpa-tangan', fr[3] < 0);
    var th = pg.querySelector('.fk-tangan'), rk = pg.querySelector('.fk-riak');
    if (fr[3] >= 0) { th.style.left = fr[3] + '%'; th.style.top = fr[4] + '%'; rk.style.left = fr[5] + '%'; rk.style.top = fr[6] + '%'; }
    pg.querySelectorAll('.fk-sorot').forEach(function (x) { x.classList.toggle('kini', +x.getAttribute('data-b') === b); });
    pg.querySelectorAll('.fk-bingkai-no button').forEach(function (x) { x.setAttribute('aria-pressed', String(+x.getAttribute('data-b') === b)); });
    pg.classList.remove('ketuk'); void pg.offsetWidth; pg.classList.add('ketuk');
  }
  var FK_KAM = null;
  function fkKameraJalan(sl) {
    clearInterval(FK_KAM); FK_KAM = null;
    document.querySelectorAll('.fk-slide:not(.aktif) .fk-panggung[data-frames]').forEach(function (pg) { if (pg.getAttribute('data-b') && pg.getAttribute('data-b') !== '0') fkKeBingkai(pg, 0); });
    var pg = sl && sl.querySelector('.fk-panggung[data-frames]'); if (!pg) return;
    var n = JSON.parse(pg.getAttribute('data-frames')).length;
    fkKeBingkai(pg, 0);
    if (n > 1 && !reduce) FK_KAM = setInterval(function () { if (!document.body.contains(pg) || !pg.closest('.fk-slide.aktif')) { clearInterval(FK_KAM); return; } fkKeBingkai(pg, (+pg.getAttribute('data-b') || 0) + 1); }, 2800);
  }
  function fkIlus(src, cls) {
    return '<div class="fk-panggung fk-ilus ' + (cls || '') + '"><span class="fk-lingkar" aria-hidden="true"></span><img src="' + src + '" alt="" aria-hidden="true" decoding="async"></div>';
  }
  function fkSlides(tid) { return langkahOf(tid); }
  function fkKap(s, k, n) {
    var lih = s.lihat ? '<p class="fk-lihat">' + ic('mata') + '<span><b>Lalu muncul:</b> ' + esc(polos(s.lihat)) + '</span></p>' : '';
    var pills = '';
    if (s.awas) pills += '<details class="fk-pil fk-awas"><summary>' + ic('alert') + 'Penting</summary><p>' + istilahkan(rich(s.awas), 1) + '</p></details>';
    if (s.trik && D.trik[s.trik]) pills += '<details class="fk-pil fk-trik"><summary>' + ic('bulb') + 'Trik</summary><p>' + rich(D.trik[s.trik].isi) + (D.trik[s.trik].latihan ? ' <a href="#l-' + D.trik[s.trik].latihan + '">Coba latihannya</a>' : '') + '</p></details>';
    if (s.pembina) pills += '<a class="fk-pil-a" href="#pembina">' + ic('headset') + 'Hubungi pembina</a>';
    var cab = s.cabang ? '<div class="fk-cabang">' + s.cabang.map(function (c) {
      return '<details class="fk-pil"><summary>' + esc(c.judul) + '</summary><p>' + rich(c.isi) + '</p><p class="fk-ke">' + c.ke.map(function (x) { return '<a href="#t-' + x[1] + '">' + esc(x[0]) + ic('chev') + '</a>'; }).join('') + '</p></details>';
    }).join('') + '</div>' : '';
    return '<div class="fk-kap"><p class="fk-no">Langkah ' + k + tombolSuara(k - 1) + '</p>' +
      '<h2 class="fk-teks">' + istilahkan(rich(s.teks || polos(s.judul)), 2) + '</h2>' + lih + cab + (pills ? '<div class="fk-pils">' + pills + '</div>' : '') + '</div>';
  }
  function vFokus(tid, kArg, pip) {
    var t = T[tid]; if (!t) return v404();
    var ls = fkSlides(tid), n = ls.length, v = videoOf(tid), cek = cekOf(tid), lj = t.lanjut ? T[t.lanjut] : null;
    var i0 = kArg === 'selesai' ? n + 1 : Math.max(0, Math.min(n, parseInt(kArg, 10) || 0));
    var near = function (i) { return Math.abs(i - i0) > 1; };
    var slides = [];
    /* 0 — siapkan dulu */
    slides.push('<section class="fk-slide fk-awal" data-i="0" aria-label="Sebelum mulai">' + fkIlus(sampulSrc(tid), 'sampul') +
      '<div class="fk-kap"><p class="fk-no">Sebelum mulai · ' + n + ' langkah · ±' + t.menit + ' menit</p><h2 class="fk-teks">' + esc(t.ringkas) + '</h2>' +
      (t.sebelum && t.sebelum.length ? '<ul class="fk-siap">' + t.sebelum.map(function (x) { return '<li>' + ic('check') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<div class="fk-pils">' + (v ? '<a class="fk-pil-a" href="' + ytUrl(v) + '" target="_blank" rel="noopener">' + ic('video') + 'Video</a>' : '') +
      '<a class="fk-pil-a" href="#s-' + tid + '"' + (pip ? ' target="_blank" rel="noopener"' : '') + '>' + ic('list') + 'Semua langkah</a>' +
      (t.latihan ? '<a class="fk-pil-a" href="#l-' + t.latihan + '">' + ic('target') + 'Latihan</a>' : '') +
      (pip ? '' : '<button type="button" class="fk-pil-a hanya-laptop" data-act="samping">' + ic('samping') + 'Di samping SIPP</button>') + '</div></div></section>');
    ls.forEach(function (s, i) {
      slides.push('<section class="fk-slide" data-i="' + (i + 1) + '" aria-label="Langkah ' + (i + 1) + ' dari ' + n + '">' + fkPanggung(s, tid, s.lama[0], near(i + 1)) + fkKap(s, i + 1, n) + '</section>');
    });
    /* n+1 — selesai: cek hasil + Berhasil? */
    slides.push('<section class="fk-slide fk-akhir" data-i="' + (n + 1) + '" aria-label="Selesai">' +
      fkIlus(FK_DIR + 'ilus-selesai.webp', 'selesai') +
      '<div class="fk-kap"><p class="fk-no fk-ok">' + ic('check') + 'Selesai</p><h2 class="fk-teks">' + (cek ? 'Cek hasilnya: ' + istilahkan(rich(cek.teks), 2) : rich(t.hasil)) + '</h2>' +
      (cek ? '<p class="fk-lihat">' + ic('mata') + '<span>' + rich(cek.lihat || t.hasil) + '</span></p>' +
        (cek.foto ? '<button type="button" class="fk-pil-a" data-act="zoom" data-foto="' + esc(cek.foto) + '" data-sorot="' + esc((cek.sorot || []).join(',')) + '">' + ic('image') + 'Lihat contoh layarnya</button>' : '') : '') +
      umpanHtml() + '<div class="fk-pils">' + (lj ? '<a class="fk-pil-a fk-berikut" href="#' + (pip ? 'p-' : 't-') + lj.id + '">' + ic('maju') + 'Berikutnya: ' + esc(lj.judul) + '</a>' : '') +
      (t.bagian === 'B' && !pip ? '<a class="fk-pil-a" href="#siklus">' + ic('cycle') + 'Rekap bulanan</a>' : '') +
      '<button type="button" class="fk-pil-a" data-act="fk-ke" data-i="0">' + ic('undo') + 'Ulangi</button></div></div></section>');
    var dots = '';
    for (var d = 0; d <= n + 1; d++) dots += '<button type="button" class="fk-dot" data-act="fk-ke" data-i="' + d + '" aria-label="' + (d === 0 ? 'Sebelum mulai' : d === n + 1 ? 'Selesai' : 'Langkah ' + d) + '"></button>';
    return '<div class="fk-wadah' + (pip ? ' fk-pip' : '') + '" data-tid="' + tid + '" data-n="' + n + '" data-i0="' + i0 + '">' +
      (pip ? '' : '<div class="fk-bg" data-act="fk-tutup" aria-hidden="true"></div>') +
      '<section class="fk-lembar" role="dialog" aria-modal="' + (pip ? 'false' : 'true') + '" aria-labelledby="fk-judul">' +
      '<header class="fk-kepala"><div class="fk-ttl"><h1 id="fk-judul">' + esc(t.judul) + '</h1><small class="fk-sub" aria-live="polite"></small></div>' +
      '<button type="button" class="fk-ib fk-tolong" data-act="tersangkut" aria-label="Tersangkut? Bantuan">' + ic('help') + '<span>Tersangkut?</span></button>' +
      (pip ? '<a class="fk-ib" href="https://sipp.bpjsketenagakerjaan.go.id" target="_blank" rel="noopener" aria-label="Buka SIPP">' + ic('external') + '</a>' : '<button type="button" class="fk-ib" data-act="fk-tutup" aria-label="Tutup panduan">' + ic('x') + '</button>') + '</header>' +
      '<div class="fk-trek" tabindex="-1">' + slides.join('') + '</div>' +
      '<footer class="fk-kaki"><div class="fk-dots">' + dots + '</div><div class="fk-tombol">' +
      '<button type="button" class="fk-mundur" data-act="fk-mundur" aria-label="Kembali">' + ic('back') + '</button>' +
      '<button type="button" class="btn btn-utama fk-maju" data-act="fk-maju"><span>Mulai</span>' + ic('chev') + '</button></div></footer></section></div>';
  }
  /* ---------- perilaku lembar ---------- */
  var FK = { i: 0, t: null };
  function fkWadah() { return document.querySelector('.fk-wadah'); }
  function fkMuat(w, i) {
    [i - 1, i, i + 1].forEach(function (x) {
      var sl = w.querySelector('.fk-slide[data-i="' + x + '"]'); if (!sl) return;
      sl.querySelectorAll('img[data-src]').forEach(function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
    });
  }
  function fkAktif(i, dariGeser) {
    var w = fkWadah(); if (!w) return;
    var tid = w.getAttribute('data-tid'), n = +w.getAttribute('data-n'), pip = w.classList.contains('fk-pip');
    i = Math.max(0, Math.min(n + 1, i));
    var ganti = i !== FK.i || !w.classList.contains('siap');
    FK.i = i; w.setAttribute('data-k', String(Math.max(1, Math.min(n, i))));
    if (ganti) diam();
    w.querySelectorAll('.fk-slide').forEach(function (sl) { var on = +sl.getAttribute('data-i') === i; sl.classList.toggle('aktif', on); sl.setAttribute('aria-hidden', on ? 'false' : 'true'); if ('inert' in sl) sl.inert = !on; });
    w.querySelectorAll('.fk-dot').forEach(function (b) { var di = +b.getAttribute('data-i'); b.classList.toggle('now', di === i); b.classList.toggle('done', di < i); if (di === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    var sub = w.querySelector('.fk-sub'); if (sub) sub.textContent = i === 0 ? 'Sebelum mulai' : i === n + 1 ? 'Selesai' : 'Langkah ' + i + ' dari ' + n;
    var maju = w.querySelector('.fk-maju span'); if (maju) maju.textContent = i === 0 ? 'Mulai' : i < n ? 'Lanjut' : i === n ? 'Selesai' : (w.querySelector('.fk-berikut') ? 'Berikutnya' : 'Tutup');
    w.querySelector('.fk-mundur').disabled = i === 0;
    fkMuat(w, i);
    if (ganti || !FK_KAM) fkKameraJalan(w.querySelector('.fk-slide[data-i="' + i + '"]'));
    if (!dariGeser) { var tr = w.querySelector('.fk-trek'); tr.scrollTo({ left: i * tr.clientWidth, behavior: w.classList.contains('siap') && !reduce ? 'smooth' : 'auto' }); }
    w.classList.add('siap');
    store.set('sipp8-pos-' + tid, i > n ? 0 : i);
    if (i >= 1 && i <= n) { var dn = store.get('sipp8-done-' + tid, []); for (var x = 0; x < i - 1; x++) dn[x] = true; store.set('sipp8-done-' + tid, dn); }
    if (i === n + 1) { store.set('sipp8-done-' + tid, langkahOf(tid).map(function () { return true; })); tandaiRekap(tid); }
    var h = '#' + (pip ? 'p-' : 't-') + tid + (i === 0 ? '' : '/' + (i === n + 1 ? 'selesai' : i));
    if (location.hash !== h) try { history.replaceState(null, '', h); } catch (e) { /* abaikan */ }
  }
  function fkPasang() {
    var w = fkWadah(); if (!w) return;
    var tr = w.querySelector('.fk-trek'), tm = null;
    FK.i = -1; w.classList.remove('siap');
    fkAktif(+w.getAttribute('data-i0'));
    tr.addEventListener('scroll', function () {
      clearTimeout(tm);
      tm = setTimeout(function () { var i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); if (i !== FK.i) fkAktif(i, true); }, 90);
    }, { passive: true });
    if (!w.classList.contains('fk-pip')) document.body.classList.add('fk-on');
    var fokus = w.querySelector('.fk-maju'); if (fokus) fokus.focus({ preventScroll: true });
  }
  function fkMaju() {
    var w = fkWadah(), n = +w.getAttribute('data-n');
    if (FK.i <= n) { fkAktif(FK.i + 1); return; }
    var b = w.querySelector('.fk-berikut'); if (b) { location.hash = b.getAttribute('href').slice(1); return; }
    fkTutup();
  }
  function fkTutup() { var w = fkWadah(); if (!w) return; diam(); location.hash = asal(w.getAttribute('data-tid')).slice(1); }

  /* ---------- lembar Tersangkut? ---------- */
  function tutupSheet() { var s = document.querySelector('.sheet-wadah'); if (s) { s.remove(); document.body.classList.remove('sheet-on'); var b = document.querySelector('[data-act="tersangkut"]'); if (b) b.focus({ preventScroll: true }); } }
  function bukaSheet(tid, k) {
    tutupSheet();
    var t = T[tid], v = videoOf(tid), gagal = t.gagal || [], ex = ekstraOf(tid);
    var w = document.createElement('div'); w.className = 'sheet-wadah';
    w.innerHTML = '<div class="sheet-bg" data-act="tutup-sheet"></div><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="judul-sheet"><span class="sheet-grip" aria-hidden="true"></span>' +
      '<div class="sheet-h"><div><h2 id="judul-sheet">Tersangkut di langkah ' + k + '?</h2><small>' + esc(t.judul) + '</small></div><button type="button" class="ib" data-act="tutup-sheet" aria-label="Tutup">' + ic('x') + '</button></div>' +
      (gagal.length || ex.length ? '<div class="sheet-faq">' + gagal.map(function (g, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(g[0]) + '</summary><p>' + rich(g[1]) + '</p></details>'; }).join('') +
        ex.map(function (s) { return '<details><summary>' + esc(polos(s.judul)) + '</summary><p>' + rich(s.teks || '') + '</p>' + (s.foto ? ilustrasi(s) : '') + (s.tautan ? ilustrasi({ tautan: s.tautan, judul: s.judul }) : '') + '</details>'; }).join('') + '</div>' : '') +
      '<div class="sheet-aksi">' + (v ? aksiVideo(v) : '') +
      (t.latihan ? '<a class="v7-aksi" href="#l-' + t.latihan + '"><span class="v7-ic">' + ic('target') + '</span><span><b>Coba di Mode latihan</b><small>Klik di tangkapan layar asli, aman</small></span>' + ic('chev') + '</a>' : '') +
      '<a class="v7-aksi" href="#pembina"><span class="v7-ic">' + ic('headset') + '</span><span><b>Hubungi pembina</b><small>Pembina BPJSTK perusahaan Anda</small></span>' + ic('chev') + '</a>' +
      '<a class="v7-aksi" href="#masalah"><span class="v7-ic">' + ic('rute') + '</span><span><b>Masalah lain</b><small>Buka Ada masalah?</small></span>' + ic('chev') + '</a></div></section>';
    document.body.appendChild(w); document.body.classList.add('sheet-on');
    pasangKamera();
    var x = w.querySelector('.sheet-h .ib'); if (x) x.focus();
  }

  /* ---------- Semua langkah di satu halaman (juga untuk dicetak) ---------- */
  function vSemua(id) {
    var t = T[id]; if (!t) return v404();
    var ls = langkahOf(id), n = ls.length, b = BAG[t.bagian], cek = cekOf(id), v = videoOf(id), lj = t.lanjut ? T[t.lanjut] : null;
    var steps = ls.map(function (s, i) {
      return '<section class="step" id="langkah-' + (i + 1) + '"><div class="step-no">' + (i + 1) + '</div><div class="step-isi">' +
        '<div class="step-kepala"><h2>' + esc(polos(s.judul)) + '</h2>' + tombolSuara(i) + '</div>' + (s.teks ? '<p class="step-teks">' + istilahkan(rich(s.teks), 2) + '</p>' : '') + ilustrasi(s) +
        s.lalu.map(lalaHtml).join('') +
        (s.awas ? '<p class="s-awas">' + ic('alert') + '<span>' + rich(s.awas) + '</span></p>' : '') + (s.trik ? trikHtml(s.trik) : '') + (s.cabang ? cabangHtml(s.cabang, 't-') : '') + '</div></section>';
    }).join('');
    return '<article class="wrap halaman tut v7-semua" data-tid="' + id + '">' +
      '<nav class="crumb" aria-label="Lokasi"><a href="#panduan">Semua panduan</a>' + ic('chev') + '<span>' + esc(b ? b.id + '. ' + b.judul : 'Panduan') + '</span></nav>' +
      '<header class="hal-head"><div class="chips"><span class="chip">' + n + ' langkah</span><span class="chip">' + ic('clock') + '±' + t.menit + ' menit</span></div>' +
      '<h1>' + esc(t.judul) + '</h1><p class="lead">' + esc(t.ringkas) + '</p>' +
      '<div class="aksi"><a class="btn btn-utama" href="#t-' + id + '/1">' + ic('play') + 'Mulai langkah demi langkah</a>' +
      '<button type="button" class="btn btn-ghost hanya-laptop" data-act="samping">' + ic('samping') + 'Buka di samping SIPP</button>' +
      (v ? '<a class="btn btn-ghost" href="' + ytUrl(v) + '" target="_blank" rel="noopener">' + ic('video') + 'Video</a>' : '') +
      (canPrint ? '<button type="button" class="btn btn-teks" data-act="cetak">' + ic('print') + 'Cetak</button>' : '') + '</div></header>' +
      (t.sebelum && t.sebelum.length ? '<div class="kotak v7-siap"><h2>Sebelum mulai, siapkan</h2><ul class="siap">' + t.sebelum.map(function (x) { return '<li>' + ic('check') + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="tut-steps">' + steps +
      '<section class="hasil"><h2>' + ic('check') + 'Hasil yang benar</h2><p>' + rich(t.hasil) + '</p>' + (cek ? '<p>' + rich([cek.teks, cek.lihat].filter(Boolean).join(' ')) + '</p>' + (cek.foto ? ilustrasi(cek) : '') : '') + '</section>' +
      tipsHtml(t.tips) +
      ((t.gagal && t.gagal.length) || ekstraOf(id).length ? '<section class="gagal"><h2>' + ic('alert') + 'Kalau tersangkut</h2>' + (t.gagal || []).map(function (g) { return '<details><summary>' + esc(g[0]) + '</summary><p>' + rich(g[1]) + '</p></details>'; }).join('') +
        ekstraOf(id).map(function (s) { return '<details><summary>' + esc(polos(s.judul)) + '</summary><p>' + rich(s.teks || '') + '</p></details>'; }).join('') + '<p class="gagal-pb"><a href="#pembina">' + ic('headset') + 'Hubungi pembina BPJSTK perusahaan Anda</a></p></section>' : '') +
      umpanHtml() +
      (lj ? '<a class="lanjut" href="#s-' + lj.id + '"><small>Berikutnya</small><b>' + esc(lj.judul) + '</b>' + ic('chev') + '</a>' : '') +
      '</div></article>';
  }

  (V7.videoSaja || []).forEach(function (x) {
    DOCS.push({ judul: x.judul, sub: x.ringkas + ' Video di YouTube.', href: ytUrl(x.video), luar: true, jenis: 'Video', ikon: 'video', title: ' ' + norm(x.judul), hay: ' ' + norm([x.judul, x.ringkas, (x.kata || []).join(' ')].join(' ')) });
  });

  /* ---------- Mode Latihan (foto asli) ---------- */
  var LAT = null;
  function vLatihanDaftar() {
    return '<div class="wrap halaman"><header class="hal-head"><p class="eyebrow">Mode Latihan</p><h1>Belajar dengan praktik</h1><p class="lead">Anda diberi situasi, lalu klik tombol yang benar pada tangkapan layar asli SIPP (data sudah disamarkan). Tidak ada yang tersimpan ke SIPP.</p></header>' +
      '<div class="grid-kartu">' + D.latihan.map(function (l) {
        var best = store.get('sipp-lat-' + l.id, null);
        return '<a class="kartu" href="#l-' + l.id + '"><span class="kartu-ic">' + ic(l.jenis === 'simulasi' ? 'bulb' : 'target') + '</span><span class="kartu-isi"><b>' + esc(l.judul) + '</b><small>' + esc(l.skenario) + '</small></span><span class="kartu-meta">' + (l.langkah ? l.langkah.length + ' langkah' : 'Simulasi') + (best ? '<em class="ok">Sudah dicoba</em>' : '') + '</span></a>';
      }).join('') + '</div></div>';
  }
  function vLatihan(id) {
    var l = L[id]; if (!l) return v404();
    if (l.jenis === 'simulasi') return vSimulasiAbu(l);
    if (!LAT || LAT.id !== id) LAT = { id: id, i: 0, salah: 0, salahLangkah: 0, pesan: '', selesai: false };
    return '<div class="wrap halaman lat"><nav class="crumb"><a href="#latihan">Mode Latihan</a>' + ic('chev') + '<a href="#t-' + l.tutorial + '">Baca panduannya</a></nav>' +
      '<header class="hal-head"><div class="chips"><span class="chip chip-lat">' + ic('target') + 'Latihan</span></div><h1>' + esc(l.judul) + '</h1>' +
      '<p class="situasi"><b>Situasi:</b> ' + esc(l.skenario) + '</p></header><div id="lat-panel">' + panelLatihan() + '</div></div>';
  }
  function panelLatihan() {
    var l = L[LAT.id], n = l.langkah.length;
    if (LAT.selesai) {
      return '<div class="lat-selesai"><span class="medali">' + ic('check') + '</span><h2>Latihan selesai</h2><p>' + n + ' langkah, ' + (LAT.salah === 0 ? 'tanpa salah klik.' : LAT.salah + ' kali salah klik.') + '</p>' +
        '<p class="muted">' + esc(l.selesai.teks) + '</p>' + (l.selesai.foto ? fotoHtml(l.selesai.foto, [], 'Hasil') : '') +
        '<div class="aksi"><button type="button" class="btn btn-utama" data-act="lat-ulang">Ulangi latihan</button><a class="btn btn-ghost" href="#t-' + l.tutorial + '">Baca panduan lengkap</a><a class="btn btn-ghost" href="#latihan">Latihan lain</a></div></div>';
    }
    var s = l.langkah[LAT.i], f = F[s.foto], reveal = LAT.salahLangkah >= 2;
    return '<div class="lat-prog"><span>Langkah ' + (LAT.i + 1) + ' dari ' + n + '</span><div class="prog"><i style="width:' + (LAT.i / n * 100) + '%"></i></div></div>' +
      '<div class="lat-tugas"><b>Tugas</b><p tabindex="-1" id="lat-tugas">' + esc(s.tugas) + '</p></div>' +
      '<div class="lat-umpan ' + (LAT.pesan ? 'tampil' : '') + '" id="lat-umpan" aria-live="polite">' + esc(LAT.pesan) + '</div>' +
      '<div class="lat-foto"><div class="lat-img" data-act="lat-klik"><img src="' + f.src + '" width="' + f.w + '" height="' + f.h + '" alt="Tangkapan layar SIPP untuk latihan">' + (reveal ? sorotSpans(boxesOf(f, [s.sorot])) : '') + '</div></div>' +
      '<p class="muted kecil lat-geser">Di HP, geser gambar ke samping bila tombolnya belum terlihat.</p>' +
      '<div class="aksi"><button type="button" class="btn btn-ghost" data-act="lat-petunjuk">Tampilkan petunjuk</button><button type="button" class="btn btn-teks" data-act="lat-ulang">Mulai dari awal</button></div>';
  }
  function gambarLatihan(focus) {
    var p = document.getElementById('lat-panel'); if (!p) return;
    p.innerHTML = panelLatihan();
    if (focus) { var t = document.getElementById('lat-tugas'); if (t) t.focus({ preventScroll: true }); }
  }
  function latMaju() {
    var l = L[LAT.id]; LAT.i++; LAT.salahLangkah = 0; LAT.pesan = '';
    if (LAT.i >= l.langkah.length) { LAT.selesai = true; store.set('sipp-lat-' + l.id, { salah: LAT.salah }); }
    gambarLatihan(true);
  }
  function latKlik(e, el) {
    var l = L[LAT.id], s = l.langkah[LAT.i], f = F[s.foto], b = f.sorot[s.sorot];
    var img = el.querySelector('img'), r = img.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
    var padX = Math.max(1.2, (3.5 - b[2]) / 2), padY = Math.max(2, (6 - b[3]) / 2);
    var kena = px >= b[0] - padX && px <= b[0] + b[2] + padX && py >= b[1] - padY && py <= b[1] + b[3] + padY;
    var tanda = document.createElement('span');
    tanda.className = 'tanda ' + (kena ? 'benar' : 'salah'); tanda.style.left = px + '%'; tanda.style.top = py + '%';
    el.appendChild(tanda);
    if (kena) {
      var u = document.getElementById('lat-umpan'); if (u) { u.textContent = 'Tepat!'; u.className = 'lat-umpan tampil benar'; }
      setTimeout(latMaju, reduce ? 150 : 550);
    } else {
      LAT.salah++; LAT.salahLangkah++;
      if (LAT.salahLangkah >= 2) { LAT.pesan = 'Belum tepat. Area yang benar sekarang diberi kotak oranye.'; gambarLatihan(false); }
      else { LAT.pesan = 'Belum tepat. Petunjuk: ' + s.petunjuk; var um = document.getElementById('lat-umpan'); if (um) { um.textContent = LAT.pesan; um.className = 'lat-umpan tampil'; } setTimeout(function () { tanda.remove(); }, 900); }
    }
  }

  /* ---------- Simulasi kotak abu-abu ---------- */
  var SIM = { siap: false, timer: null };
  function vSimulasiAbu(l) {
    SIM = { siap: false, timer: null };
    return '<div class="wrap halaman lat sempit"><nav class="crumb"><a href="#latihan">Mode Latihan</a>' + ic('chev') + '<a href="#t-tambah-pkbu">Baca panduannya</a></nav>' +
      '<header class="hal-head"><div class="chips"><span class="chip chip-lat">' + ic('bulb') + 'Simulasi</span></div><h1>' + esc(l.judul) + '</h1>' +
      '<p class="situasi"><b>Situasi:</b> ' + esc(l.skenario) + ' Ketik captcha <b>8676</b> dan NPP <b>12345678</b>, lalu Simpan.</p></header>' +
      trikHtml('kotakAbu').replace('<a href="#l-kotak-abu">Coba latihannya ' + ic('chev') + '</a>', '') +
      '<form class="sim" id="sim" novalidate><div class="sim-head">Tambah Perusahaan <small>simulasi, tidak terhubung ke SIPP</small></div>' +
      '<div class="sim-row"><label for="sim-cap">Captcha</label><span class="sim-cap" aria-hidden="true">8 6 7 6</span><input id="sim-cap" inputmode="numeric" autocomplete="off" maxlength="4"></div>' +
      '<div class="sim-row"><label for="sim-npp">NPP</label><input id="sim-npp" inputmode="numeric" autocomplete="off" maxlength="8"><output id="sim-abu1" class="sim-abu" aria-live="polite"></output></div>' +
      '<div class="sim-row"><label for="sim-div">Divisi</label><input id="sim-div" inputmode="numeric" autocomplete="off" maxlength="3" value="000"><output id="sim-abu2" class="sim-abu"></output></div>' +
      '<div class="sim-aksi"><button type="submit" class="btn btn-utama">Simpan</button></div><div id="sim-pesan" class="lat-umpan" aria-live="polite"></div></form></div>';
  }
  function simIsiAbu() {
    var npp = document.getElementById('sim-npp'); if (!npp) return;
    var a1 = document.getElementById('sim-abu1'), a2 = document.getElementById('sim-abu2');
    clearTimeout(SIM.timer); SIM.siap = false;
    if (!npp.value) { a1.textContent = ''; a2.textContent = ''; a1.className = a2.className = 'sim-abu'; return; }
    a1.textContent = a2.textContent = 'memuat…'; a1.className = a2.className = 'sim-abu memuat';
    SIM.timer = setTimeout(function () {
      if (/^\d{8}$/.test(npp.value)) { a1.textContent = a2.textContent = '*****CONTOH SEJAHTERA*****'; a1.className = a2.className = 'sim-abu terisi'; SIM.siap = true; }
      else { a1.textContent = a2.textContent = 'NPP tidak ditemukan'; a1.className = a2.className = 'sim-abu galat'; }
    }, 1400);
  }
  function simKirim() {
    var p = document.getElementById('sim-pesan'), cap = document.getElementById('sim-cap').value, npp = document.getElementById('sim-npp').value;
    var msg, cls = 'lat-umpan tampil';
    if (cap !== '8676') msg = 'Captcha belum sesuai. Ketik 8676.';
    else if (!npp) msg = 'NPP belum diisi.';
    else if (!SIM.siap) msg = 'Kotak abu-abu masih kosong. Tekan Tab atau klik di luar kotak NPP, tunggu sampai nama perusahaan muncul, baru klik Simpan.';
    else { msg = 'Berhasil! Begitulah triknya: tunggu kotak abu-abu terisi dulu, baru lanjut. Di SIPP asli, setelah ini hubungi pembina untuk persetujuan.'; cls += ' benar'; store.set('sipp-lat-kotak-abu', { salah: 0 }); }
    p.textContent = msg; p.className = cls;
  }

  /* ---------- Pemecah masalah ---------- */
  var JEJAK = [];
  function vMasalah(nodeId) {
    var n = D.masalah[nodeId]; if (!n) return v404();
    if (nodeId === 'akar') JEJAK = [];
    var idx = JEJAK.indexOf(nodeId); if (idx > -1) JEJAK = JEJAK.slice(0, idx);
    var jejak = JEJAK.concat([nodeId]).filter(function (k) { return k !== 'akar'; });
    var isi;
    if (n.tanya) {
      isi = '<div class="pohon"><h2 class="tanya">' + esc(n.tanya) + '</h2><div class="opsi">' + n.opsi.map(function (o) { return '<a href="#m-' + o[1] + '" data-act="maju" data-dari="' + nodeId + '">' + esc(o[0]) + ic('chev') + '</a>'; }).join('') + '</div></div>';
    } else {
      isi = '<div class="pohon solusi"><div class="chips">' + chipDraf() + '<span class="chip">Solusi</span></div><h2>' + esc(n.hasil) + '</h2>' + (n.detail ? '<p>' + esc(n.detail) + '</p>' : '') +
        '<div class="aksi">' + (n.tutorial ? '<a class="btn btn-utama" href="#t-' + n.tutorial + '">' + ic('book') + 'Buka panduan: ' + esc(T[n.tutorial].judul) + '</a>' : '') +
        (n.latihan ? '<a class="btn btn-ghost" href="#l-' + n.latihan + '">' + ic('target') + 'Coba latihannya</a>' : '') +
        '</div></div>' + (n.pembina ? pembinaHtml(true) : '');
    }
    return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Ada masalah?</p><h1>' + (nodeId === 'akar' ? 'Ceritakan masalahnya, kami arahkan' : 'Ada masalah?') + '</h1></header>' +
      (jejak.length ? '<ol class="jejak">' + jejak.map(function (k) { return '<li>' + esc(LABEL[k] || '') + '</li>'; }).join('') + '</ol>' : '') + isi +
      (nodeId !== 'akar' ? '<div class="aksi"><button type="button" class="btn btn-teks" data-act="mundur">' + ic('back') + 'Kembali</button><a class="btn btn-teks" href="#masalah">Mulai dari awal</a></div>' : '') + '</div>';
  }

  /* ---------- Istilah, checklist, alat, pembina ---------- */
  function vIstilah() {
    return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Kamus istilah</p><h1>Istilah di SIPP</h1></header>' +
      '<div class="cari kecil"><label for="saring" class="sr">Saring istilah</label>' + ic('search') + '<input id="saring" type="search" placeholder="Ketik istilah, mis. KPJ" autocomplete="off"></div>' +
      '<dl class="istilah" id="daftar-istilah">' + D.istilah.map(function (x) { return '<div data-k="' + esc(norm(x.join(' '))) + '"><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<p class="kosong" id="istilah-kosong" hidden>Istilah tidak ditemukan.</p></div>';
  }
  /* =====================================================================
     SUARA (Bacakan) — memakai suara bahasa Indonesia bawaan perangkat
     ===================================================================== */
  var SUARA = { ok: false, voice: null, token: 0 };
  function cariSuara() {
    if (!('speechSynthesis' in window)) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^id([-_]|$)/i.test(v.lang); });
    if (!vs.length) return;
    vs.sort(function (a, b) { return skor(b) - skor(a); });
    function skor(v) { return (/google|online|natural|damayanti|gadis|ardi/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1); }
    SUARA.ok = true; SUARA.voice = vs[0];
    document.documentElement.classList.add('ada-suara');
  }
  try { cariSuara(); if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', cariSuara); } catch (e) { /* abaikan */ }
  var LAFAL = [[/sipp\.bpjsketenagakerjaan\.go\.id/g, 'sipp titik b p j s ketenagakerjaan titik go titik i d'], [/\b000\b/g, 'nol nol nol'], [/\bSIPP\b/g, 'S I P P'], [/\bNPP\b/g, 'N P P'], [/\bKPJ\b/g, 'K P J'], [/\bOTP\b/g, 'O T P'], [/\bNIK\b/g, 'nik'], [/\bPK\/BU\b/g, 'P K, B U'],
    [/\bTK\b/g, 'T K'], [/\bNA\b/g, 'N A'], [/\bPHK\b/g, 'P H K'], [/\bQRIS\b/g, 'kris'], [/\bJKK\b/g, 'J K K'], [/\bJKM\b/g, 'J K M'], [/\bJHT\b/g, 'J H T'], [/\bJKP\b/g, 'J K P'],
    [/\bJP\b/g, 'J P'], [/\bBPJSTK\b/g, 'B P J S T K'], [/\bF1A\b/g, 'F satu A'], [/\bF1B\b/g, 'F satu B'], [/\bF2\b/g, 'F dua'], [/e-wallet/g, 'e wallet'], [/\(([^)]*)\)/g, ', $1,'], [/±/g, 'sekitar ']];
  function lafal(t) { t = polos(t); LAFAL.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
  function teksLangkah(t, i) {
    var s = langkahOf(t.id)[i];
    return 'Langkah ' + (i + 1) + '. ' + polos(s.judul) + '. ' + (s.teks || '') + (s.awas ? ' Perhatian. ' + s.awas : '');
  }
  function bicara(teks, selesai) {
    var tok = ++SUARA.token;
    function akhir() { if (tok === SUARA.token && selesai) selesai(); }
    if (!SUARA.ok) { SUARA.timer = setTimeout(akhir, Math.max(4500, polos(teks).length * 50)); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(lafal(teks));
      u.voice = SUARA.voice; u.lang = SUARA.voice.lang; u.rate = 0.95;
      u.onend = akhir; u.onerror = function (ev) { if (ev.error !== 'interrupted' && ev.error !== 'canceled') akhir(); };
      speechSynthesis.speak(u);
    } catch (e) { SUARA.timer = setTimeout(akhir, 4500); }
  }
  function diam() {
    SUARA.token++; clearTimeout(SUARA.timer);
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* abaikan */ }
    document.querySelectorAll('.membaca').forEach(function (el) { el.classList.remove('membaca'); });
  }
  function bacakan(btn) {
    var wadah = btn.closest('[data-tid]'), t = T[wadah.getAttribute('data-tid')], i = +btn.getAttribute('data-i');
    var step = btn.closest('.step, .lv-step, .fk-slide');
    if (step.classList.contains('membaca')) { diam(); return; }
    diam();
    step.classList.add('membaca');
    bicara(teksLangkah(t, i), function () { step.classList.remove('membaca'); });
  }
  function tombolSuara(i) {
    return '<button type="button" class="suara-btn butuh-suara" data-act="bacakan" data-i="' + i + '" aria-label="Bacakan langkah ' + (i + 1) + '">' + ic('suara') + '<span class="sb-baca">Bacakan</span><span class="sb-henti">Berhenti</span></button>';
  }

  /* =====================================================================
     BUKA DI SAMPING SIPP — panduan satu langkah per layar di jendela kecil
     (Picture-in-Picture dokumen di Chrome/Edge laptop; selain itu jendela biasa)
     ===================================================================== */
  function bukaSamping(tid, k) {
    diam();
    var url = location.href.split('#')[0] + '#p-' + tid + '/' + (k || 1);
    function jendela() {
      var w = null;
      try { w = window.open(url, 'sipp-samping', 'popup=yes,width=420,height=760'); } catch (e) { w = null; }
      if (!w) location.hash = 't-' + tid + '/' + (k || 1);
    }
    if (window.documentPictureInPicture && !DI_BINGKAI) {
      documentPictureInPicture.requestWindow({ width: 400, height: 720 }).then(function (pw) {
        pw.document.title = 'Panduan: ' + T[tid].judul;
        pw.document.body.style.margin = '0';
        var f = pw.document.createElement('iframe');
        f.src = url; f.title = 'Panduan SIPP'; f.style.cssText = 'border:0;width:100%;height:100vh;display:block';
        pw.document.body.appendChild(f);
      }).catch(jendela);
    } else jendela();
  }

  function vPembina() { return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Bantuan</p><h1>Hubungi pembina BPJSTK perusahaan Anda</h1></header>' + pembinaHtml(false) + '</div>'; }
  function v404() { return '<div class="wrap halaman sempit"><header class="hal-head"><h1>Halaman tidak ditemukan</h1><p class="lead">Tautan ini mungkin sudah berubah.</p></header><a class="btn btn-utama" href="#beranda">Kembali ke beranda</a></div>'; }

  /* =====================================================================
     UMPAN BALIK ANONIM — "Berhasil?" dicatat ke Google Sheets lewat
     Apps Script yang sama dengan Konsultasi Langsung. Yang dikirim hanya:
     tutorial, nomor langkah, hasil, jenis perangkat, dan mode tampilan.
     Tanpa nomor HP, nama, NIK, atau data pribadi lain.
     ===================================================================== */
  function urlCatat() {
    var k = (window.SITE_CONFIG && window.SITE_CONFIG.konsultasi) || {};
    return C.catatUrl || k.appsScriptUrl || '';
  }
  function catatUmpan(tid, hasil, langkah) {
    var url = urlCatat(); if (!url || C.catatUmpan === false) return;
    var kunci = 'sipp-umpan-' + tid + '-' + hasil + '-' + (langkah || 0);
    try { if (sessionStorage.getItem(kunci)) return; sessionStorage.setItem(kunci, '1'); } catch (e) { /* abaikan */ }
    var t = T[tid] || {}, s = langkah ? langkahOf(tid)[langkah - 1] : null;
    var isi = JSON.stringify({ jenis: 'sipp-umpan', tutorial: tid, judul: t.judul || '', langkah: langkah || 0, judulLangkah: s ? polos(s.judul) : '',
      hasil: hasil, perangkat: window.innerWidth <= 700 ? 'hp' : 'laptop', mode: document.body.classList.contains('mode-d') ? 'samping' : 'langkah' });
    try { fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, body: isi }).catch(function () {}); } catch (e) { /* abaikan */ }
  }
  function umpanHtml() {
    return '<section class="umpan" id="umpan"><h2>Berhasil?</h2><div class="aksi"><button type="button" class="btn btn-ghost" data-act="umpan" data-v="ya">' + ic('check') + 'Ya, berhasil</button><button type="button" class="btn btn-ghost" data-act="umpan" data-v="tidak">Belum berhasil</button></div>' +
      '<p class="umpan-catat">Jawaban dicatat tanpa data pribadi, untuk memperbaiki panduan ini.</p></section>';
  }
  function umpanPilihLangkah(tid) {
    return '<h2>Tersangkut di langkah mana?</h2><p class="muted">Pilih langkahnya supaya kami tahu bagian mana yang perlu diperjelas.</p>' +
      '<div class="umpan-langkah">' + langkahOf(tid).map(function (s, i) { return '<button type="button" data-act="umpan-langkah" data-n="' + (i + 1) + '"><b>' + (i + 1) + '</b><span>' + esc(polos(s.judul)) + '</span></button>'; }).join('') +
      '<button type="button" data-act="umpan-langkah" data-n="0"><b>?</b><span>Tidak tahu / di luar langkah ini</span></button></div>';
  }
  function umpanBantu(tid, n) {
    var pref = document.body.classList.contains('mode-d') ? 'p-' : 't-';
    return '<h2>' + ic('check') + 'Terima kasih, sudah dicatat.</h2><p class="muted">Kami bantu cari penyebabnya:</p>' +
      '<div class="aksi">' + (n ? '<a class="btn btn-ghost" href="#' + pref + tid + '/' + n + '">' + ic('back') + 'Lihat lagi langkah ' + n + '</a>' : '') +
      '<a class="btn btn-ghost" href="#masalah">' + ic('rute') + 'Buka Ada masalah?</a><a class="btn btn-ghost" href="#pembina">' + ic('headset') + 'Hubungi pembina</a></div>';
  }

  /* =====================================================================
     RUTE
     ===================================================================== */
  function rute() {
    tutupZoom(); tutupSheet(); diam(); document.body.classList.remove('fk-on'); clearInterval(FK_KAM); FK_KAM = null;
    var h = decodeURIComponent((location.hash || '').slice(1)) || 'beranda';
    var ALIAS = { 'tambah-tk': 't-karyawan-masuk', 'nonaktif-tk': 't-karyawan-keluar', 'upah': 't-ubah-upah', 'npp': 't-tambah-pkbu', 'akun': 't-buat-akun', 'iuran': 't-hitung-iuran', 'bayar': 't-bayar', 'periksa': 'panduan', 'alat': 'panduan', 'ceklis': 'siklus', 'rekap': 'siklus', 'bantuan': 'pembina', 'cari': 'beranda' };
    if (ALIAS[h]) { history.replaceState(null, '', '#' + ALIAS[h]); h = ALIAS[h]; }
    /* tautan lama "Dampingi" (#d-tutorial/nomor lama) -> penampil langkah V7 */
    if (h.indexOf('d-') === 0) {
      var bd = h.slice(2).split('/'), lama = parseInt(bd[1], 10), tl = bd[0];
      if (T[tl]) { var baru = lama >= 1 ? petaLama(tl, lama) : 1; h = (DI_BINGKAI ? 'p-' : 't-') + tl + '/' + baru; history.replaceState(null, '', '#' + h); }
    }
    var v, nav, judul, mode = '';
    if (h === 'beranda') { v = vBeranda(); nav = 'beranda'; judul = 'Beranda'; }
    else if (h === 'siklus') { v = vSiklus(); nav = 'siklus'; judul = 'Rekap bulanan'; }
    else if (h === 'panduan') { v = vPanduan(); nav = 'panduan'; judul = 'Semua panduan'; }
    else if (h.indexOf('t-') === 0 || h.indexOf('p-') === 0) {
      var pip = h.charAt(0) === 'p', bg = h.slice(2).split('/'), tid = bg[0];
      var k = bg[1] != null ? bg[1] : (T[tid] ? Math.min(store.get('sipp8-pos-' + tid, 0), langkahOf(tid).length) : 0);
      var latar = !pip && T[tid] ? '<div class="fk-latar" aria-hidden="true" inert>' + (asal(tid) === '#siklus' ? vSiklus() : vPanduan()) + '</div>' : '';
      v = latar + vFokus(tid, k, pip); nav = T[tid] && T[tid].bagian === 'B' ? 'siklus' : 'panduan'; judul = (T[tid] || {}).judul; mode = pip ? 'mode-d' : 'mode-fk';
    }
    else if (h.indexOf('s-') === 0) { v = vSemua(h.slice(2)); nav = 'panduan'; judul = (T[h.slice(2)] || {}).judul; }
    else if (h === 'latihan') { v = vLatihanDaftar(); nav = 'panduan'; judul = 'Mode latihan'; }
    else if (h.indexOf('l-') === 0) { v = vLatihan(h.slice(2)); nav = 'panduan'; judul = 'Latihan'; }
    else if (h === 'masalah') { v = vMasalah('akar'); nav = 'masalah'; judul = 'Ada masalah?'; }
    else if (h.indexOf('m-') === 0) { v = vMasalah(h.slice(2)); nav = 'masalah'; judul = 'Ada masalah?'; }
    else if (h === 'istilah') { v = vIstilah(); nav = 'panduan'; judul = 'Kamus istilah'; }
    else if (h === 'pembina') { v = vPembina(); nav = ''; judul = 'Hubungi pembina'; }
    else { v = v404(); judul = 'Tidak ditemukan'; }
    document.body.classList.toggle('mode-d', mode === 'mode-d');
    document.body.classList.toggle('mode-fk', mode === 'mode-fk');
    app.innerHTML = v;
    document.title = (judul ? judul + ' · ' : '') + C.namaSitus;
    document.querySelectorAll('[data-nav]').forEach(function (a) { var on = a.getAttribute('data-nav') === nav; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
    pasangKamera();
    if (fkWadah()) fkPasang();
    else { var h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
    if (h === 'beranda' && FOKUS_CARI) { FOKUS_CARI = false; var c = document.getElementById('cari'); if (c) c.focus(); }
  }
  var FOKUS_CARI = false;

  /* =====================================================================
     INTERAKSI
     ===================================================================== */
  document.addEventListener('click', function (e) {
    var latImg = e.target.closest('.lat-img');
    if (latImg && LAT && !LAT.selesai) { latKlik(e, latImg); return; }
    if (e.target.classList && e.target.classList.contains('lb')) { tutupZoom(); return; }
    var a = e.target.closest('[data-act]'); if (!a) return;
    var act = a.getAttribute('data-act');
    if (act === 'zoom') bukaZoom(a.getAttribute('data-foto'), (a.getAttribute('data-sorot') || '').split(',').filter(Boolean));
    else if (act === 'tutup-zoom') tutupZoom();
    else if (act === 'bacakan') bacakan(a);
    else if (act === 'samping') { var wd = a.closest('[data-tid]'); bukaSamping(wd.getAttribute('data-tid'), +(wd.getAttribute('data-k') || 1)); }
    else if (act === 'tersangkut') { var ws = a.closest('[data-tid]'); bukaSheet(ws.getAttribute('data-tid'), +(ws.getAttribute('data-k') || 1)); }
    else if (act === 'tutup-sheet') tutupSheet();
    else if (act === 'fk-maju') fkMaju();
    else if (act === 'fk-mundur') fkAktif(FK.i - 1);
    else if (act === 'fk-ke') fkAktif(+a.getAttribute('data-i'));
    else if (act === 'fk-tutup') fkTutup();
    else if (act === 'fk-bingkai') { clearInterval(FK_KAM); FK_KAM = 0; fkKeBingkai(a.closest('.fk-panggung'), +a.getAttribute('data-b')); }
    else if (act === 'sudah') { var wl = a.closest('[data-tid]'), dt = wl.getAttribute('data-tid'), dn = store.get('sipp7-done-' + dt, []); dn[+a.getAttribute('data-i')] = true; store.set('sipp7-done-' + dt, dn); }
    else if (act === 'istilah') { e.preventDefault(); bukaIstilah(a); }
    else if (act === 'tema') temaGanti();
    else if (act === 'cari-buka') { e.preventDefault(); if ((location.hash || '#beranda') === '#beranda' || !location.hash) { var ci = document.getElementById('cari'); if (ci) ci.focus(); } else { FOKUS_CARI = true; location.hash = 'beranda'; } }
    else if (act === 'kamera') { var fg = a.closest('.foto'); fg.setAttribute('data-sentuh', '1'); kamSet(fg, !fg.classList.contains('zoom')); }
    else if (act === 'lb-besar' || act === 'lb-kecil') { var lbx = document.querySelector('.lb'); if (lbx) lbGeser(lbx, act === 'lb-besar' ? 1 : -1); }
    else if (act === 'jalur') { store.set('sipp-jalur', a.getAttribute('data-v')); var y = window.scrollY; app.innerHTML = vSiklus(); window.scrollTo(0, y); var b = app.querySelector('[data-act="jalur"][data-v="' + a.getAttribute('data-v') + '"]'); if (b) b.focus({ preventScroll: true }); }
    else if (act === 'bulan') { var d = +a.getAttribute('data-d'); RK.m += d; if (RK.m < 0) { RK.m = 11; RK.y--; } if (RK.m > 11) { RK.m = 0; RK.y++; } var yb = window.scrollY; app.innerHTML = vSiklus(); window.scrollTo(0, yb); var bb = app.querySelector('[data-act="bulan"][data-d="' + d + '"]'); if (bb) bb.focus({ preventScroll: true }); }
    else if (act === 'rk-reset') { store.set(kunciRekap(RK.y, RK.m), {}); app.innerHTML = vSiklus(); }
    else if (act === 'saring') { document.querySelectorAll('[data-act="saring"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === a)); }); saringPanduan(); }
    else if (act === 'lompat') { var h1x = app.querySelector('h1'); (h1x || app).focus(); }
    else if (act === 'ke') { var el = document.getElementById(a.getAttribute('data-id')); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    else if (act === 'cetak') { try { window.print(); } catch (er) { /* tidak didukung */ } }
    else if (act === 'umpan') {
      var box = document.getElementById('umpan'), utid = a.closest('[data-tid]').getAttribute('data-tid');
      if (a.getAttribute('data-v') === 'ya') { catatUmpan(utid, 'berhasil', 0); box.innerHTML = '<h2>' + ic('check') + 'Mantap, terima kasih.</h2><p class="muted">Lanjutkan ke tugas berikutnya di bawah.</p>'; }
      else { box.innerHTML = umpanPilihLangkah(utid); var b1 = box.querySelector('button'); if (b1) b1.focus(); }
    }
    else if (act === 'umpan-langkah') {
      var ubox = document.getElementById('umpan'), uid = a.closest('[data-tid]').getAttribute('data-tid'), un = +a.getAttribute('data-n');
      catatUmpan(uid, 'gagal', un);
      ubox.innerHTML = umpanBantu(uid, un);
    }
    else if (act === 'lat-petunjuk') { var st = L[LAT.id].langkah[LAT.i]; LAT.salahLangkah = 2; LAT.pesan = 'Petunjuk: ' + st.petunjuk; gambarLatihan(false); }
    else if (act === 'lat-ulang') { LAT = { id: LAT.id, i: 0, salah: 0, salahLangkah: 0, pesan: '', selesai: false }; gambarLatihan(true); }
    else if (act === 'maju') { JEJAK.push(a.getAttribute('data-dari')); }
    else if (act === 'mundur') { var prev = JEJAK.pop() || 'akar'; location.hash = prev === 'akar' ? 'masalah' : 'm-' + prev; }
  });
  document.addEventListener('submit', function (e) { if (e.target.id === 'sim') { e.preventDefault(); simKirim(); } });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'sim-npp') { simIsiAbu(); return; }
    var a = e.target.closest('[data-act]'); if (!a) return;
    if (a.getAttribute('data-act') === 'rk') {
      var kk = kunciRekap(RK.y, RK.m), st = store.get(kk, {}), key = a.getAttribute('data-k');
      st[key] = a.checked; store.set(kk, st);
      var y = window.scrollY; app.innerHTML = vSiklus(); window.scrollTo(0, y);
      var again = app.querySelector('[data-act="rk"][data-k="' + key + '"]'); if (again) again.focus({ preventScroll: true });
    }
  });
  var tCari;
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'sim-npp') { SIM.siap = false; var a1 = document.getElementById('sim-abu1'), a2 = document.getElementById('sim-abu2'); clearTimeout(SIM.timer); a1.textContent = a2.textContent = ''; a1.className = a2.className = 'sim-abu'; }
    else if (id === 'cari') {
      clearTimeout(tCari);
      tCari = setTimeout(function () {
        var q = e.target.value, out = document.getElementById('hasil-cari');
        if (!q.trim()) { out.innerHTML = ''; return; }
        var r = cari(q);
        out.innerHTML = r.length ? '<ul>' + r.map(function (d) { return '<li><a href="' + d.href + '"' + (d.luar ? ' target="_blank" rel="noopener"' : '') + '>' + ic(d.ikon) + '<span><b>' + esc(d.judul) + '</b><small>' + esc(d.sub) + '</small></span><em>' + d.jenis + '</em></a></li>'; }).join('') + '</ul>' :
          '<p class="kosong">Belum ketemu. Coba kata lain, atau <a href="#masalah">buka Ada masalah?</a></p>';
      }, 120);
    } else if (id === 'saring') {
      var q2 = norm(e.target.value), any = false;
      document.querySelectorAll('#daftar-istilah > div').forEach(function (d) { var hit = !q2 || d.getAttribute('data-k').indexOf(q2) > -1; d.hidden = !hit; if (hit) any = true; });
      document.getElementById('istilah-kosong').hidden = any;
    } else if (id === 'saring-panduan') saringPanduan();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.querySelector('.lb')) { tutupZoom(); return; }
    if (e.key === 'Escape' && document.querySelector('.sheet-wadah')) { tutupSheet(); return; }
    if (e.key === 'Escape' && document.querySelector('.ist-pop')) { document.querySelectorAll('.ist-pop').forEach(function (el) { el.remove(); }); return; }
    if (fkWadah() && !document.querySelector('.sheet-wadah, .lb') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      if (e.key === 'ArrowRight') { e.preventDefault(); fkAktif(FK.i + 1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); fkAktif(FK.i - 1); return; }
      if (e.key === 'Escape' && !document.querySelector('.ist-pop') && !fkWadah().classList.contains('fk-pip')) { fkTutup(); return; }
    }
    var lv = document.querySelector('.lv');
    if (lv && !document.querySelector('.sheet-wadah') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var nx = e.key === 'ArrowRight' ? lv.querySelector('.lv-lanjut') : lv.querySelector('.lv-bar a.btn-ghost');
      if (nx) { e.preventDefault(); nx.click(); } return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('kam')) { e.preventDefault(); e.target.click(); return; }
    if (document.querySelector('.lb') && (e.key === '+' || e.key === '=' || e.key === '-')) { lbGeser(document.querySelector('.lb'), e.key === '-' ? -1 : 1); return; }
    if (e.target.id === 'cari' && e.key === 'Enter') { var f = document.querySelector('#hasil-cari a'); if (f) f.click(); }
    if (e.target.id === 'cari' && e.key === 'Escape') { e.target.value = ''; document.getElementById('hasil-cari').innerHTML = ''; }
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { var c = document.getElementById('cari') || document.getElementById('saring-panduan'); if (c) { e.preventDefault(); c.focus(); } }
  });
  window.addEventListener('beforeprint', function () { document.querySelectorAll('details').forEach(function (d) { d.open = true; }); document.querySelectorAll('.foto.zoom').forEach(function (fg) { kamSet(fg, false, true); }); });
  window.addEventListener('resize', function () { var lbx = document.querySelector('.lb'); if (lbx) lbGeser(lbx, 0); });
  if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { temaTerap(temaKini()); }); } catch (e) { /* abaikan */ } }
  window.addEventListener('storage', function (e) { if (e.key === 'jp-tema') temaTerap(temaKini()); });
  /* Simpan panduan di perangkat agar cepat dibuka dan tetap jalan saat sinyal lemah */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) { /* abaikan */ } }
  temaTerap(temaKini());
  window.addEventListener('hashchange', rute);
  window.__sippTest = { cari: cari, langkahOf: langkahOf, petaLama: petaLama, fkJendela: fkJendela, fk: FK };
  rute();
})();
