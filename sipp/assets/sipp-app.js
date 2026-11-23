/* Panduan SIPP — mesin tampilan. Isi: data/sipp-data.js, gambar: data/sipp-foto.js */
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

  window.__sippTest = { cari: cari };

  /* =====================================================================
     HALAMAN
     ===================================================================== */
  function kartuTugas(t) {
    return '<a class="kartu" href="#t-' + t.id + '"><span class="kartu-ic">' + ic(t.ikon) + '</span><span class="kartu-isi"><b>' + esc(t.judul) + '</b><small>' + esc(t.ringkas) + '</small></span>' +
      '<span class="kartu-meta">' + ic('clock') + '±' + t.menit + ' mnt' + (t.latihan ? '<em>Ada latihan</em>' : '') + '</span></a>';
  }
  function bagianHtml(b, judulTag) {
    return '<section class="bag" id="bag-' + b.id + '"><div class="bag-head"><span class="bag-huruf">' + b.id + '</span><div><' + judulTag + '>' + esc(b.judul) + '</' + judulTag + '><p>' + esc(b.ringkas) + '</p></div>' +
      (b.id === 'B' ? '<a class="lihat" href="#siklus">Lihat alurnya ' + ic('chev') + '</a>' : '') + '</div>' +
      '<div class="grid-kartu">' + b.tutorial.map(function (id) { return kartuTugas(T[id]); }).join('') + '</div></section>';
  }
  function stripRekap() {
    return '<ol class="strip">' + D.tahap.map(function (t, i) {
      return '<li><a class="strip-btn' + (t.opsional ? ' opsional' : '') + '" href="#siklus"><span class="strip-no">' + (i + 1) + '</span><span>' + esc(t.judul) + (t.opsional ? '<small>bila ada</small>' : '') + '</span></a></li>';
    }).join('') + '</ol>';
  }
  function daftarAlat() {
    return '<div class="daftar-lat">' +
      '<a href="#ceklis">' + ic('check') + '<span>Checklist bulanan<small>Centang tiap tahap, tersimpan di perangkat ini</small></span>' + ic('chev') + '</a>' +
      '<a href="#istilah">' + ic('list') + '<span>Kamus istilah<small>KPJ, NPP, Posting, kotak abu-abu, dan lainnya</small></span>' + ic('chev') + '</a></div>';
  }
  function daftarLatihan() {
    return '<div class="daftar-lat">' + D.latihan.map(function (l) {
      var best = store.get('sipp-lat-' + l.id, null);
      return '<a href="#l-' + l.id + '">' + ic(l.jenis === 'simulasi' ? 'bulb' : 'target') + '<span>' + esc(l.judul) + (best ? '<small class="ok">Sudah dicoba' + (best.salah === 0 ? ', tanpa salah' : '') + '</small>' : '') + '</span>' + ic('chev') + '</a>';
    }).join('') + '</div>';
  }

  function vBeranda() {
    return '<section class="hero"><div class="wrap">' +
      '<p class="eyebrow">Panduan SIPP untuk pengurus perusahaan</p>' +
      '<h1>Apa yang mau Anda kerjakan di SIPP hari ini?</h1>' +
      '<div class="cari" role="search"><label for="cari" class="sr">Cari panduan</label>' + ic('search') +
      '<input id="cari" type="search" placeholder="Contoh: karyawan resign, gaji naik, bayar QRIS" autocomplete="off" enterkeyhint="search"></div>' +
      '<div id="hasil-cari" class="hasil-cari" aria-live="polite"></div>' +
      '<div class="cepat"><span>Sering ditanyakan:</span>' + D.cepat.map(function (c) { return '<a href="#m-' + c[1] + '">' + esc(c[0]) + '</a>'; }).join('') + '</div>' +
      '</div></section>' +
      '<section class="sec"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">Setiap bulan</p><h2>Rekap Data dan Iuran Bulanan</h2></div><a class="lihat" href="#siklus">Buka alurnya ' + ic('chev') + '</a></div>' + stripRekap() +
      '<p class="catatan">' + ic('bulb') + '<span>Bulan tanpa perubahan? Jawab <b>Tidak</b> saat ditanya perubahan data, langkah 2 terlewati.</span></p></div></section>' +
      '<div class="wrap">' + D.bagian.map(function (b) { return bagianHtml(b, 'h2'); }).join('') + '</div>' +
      '<section class="sec"><div class="wrap">' + pembinaHtml(false) + '</div></section>' +
      '<section class="sec"><div class="wrap duo">' +
      '<div class="panel"><p class="eyebrow">Belajar dengan praktik</p><h2>Mode Latihan</h2><p class="muted">Klik tombol yang benar pada tangkapan layar asli SIPP. Salah klik tidak apa-apa, petunjuk akan muncul.</p>' + daftarLatihan() + '</div>' +
      '<div class="panel"><p class="eyebrow">Alat bantu</p><h2>Supaya tidak bolak-balik</h2>' + daftarAlat() + '</div></div></section>';
  }

  function vSiklus() {
    var jalur = store.get('sipp-jalur', 'ubah');
    return '<div class="wrap halaman"><header class="hal-head"><p class="eyebrow">Setiap bulan</p><h1>Rekap Data dan Iuran Bulanan</h1>' +
      '<p class="lead">Kerjakan berurutan. Pilih kondisi bulan ini untuk melihat jalurnya.</p></header>' +
      '<div class="jalur" role="group" aria-label="Kondisi bulan ini">' +
      '<button type="button" class="jalur-btn' + (jalur === 'cepat' ? ' is-on' : '') + '" data-act="jalur" data-v="cepat" aria-pressed="' + (jalur === 'cepat') + '"><b>Tidak ada perubahan</b><small>Tidak ada karyawan masuk/keluar, gaji tetap</small></button>' +
      '<button type="button" class="jalur-btn' + (jalur === 'ubah' ? ' is-on' : '') + '" data-act="jalur" data-v="ubah" aria-pressed="' + (jalur === 'ubah') + '"><b>Ada perubahan</b><small>Ada karyawan masuk, keluar, atau gaji berubah</small></button></div>' +
      '<ol class="alur">' + D.tahap.map(function (t, i) {
        var lewat = jalur === 'cepat' && t.opsional;
        var catatan = '';
        if (t.id === 'buka') catatan = jalur === 'cepat' ? 'Saat ditanya "Apakah PK/BU ada perubahan data?", jawab <b>Tidak</b>. Hitung iuran langsung berjalan satu kali.' : 'Saat ditanya "Apakah PK/BU ada perubahan data?", jawab <b>Ya</b>.';
        if (t.id === 'hitung' && jalur === 'cepat') catatan = 'Sudah berjalan sekali otomatis. Tunggu hitung mundur, lalu klik Hitung Iuran <b>sekali lagi</b>.';
        return '<li class="alur-item' + (lewat ? ' lewat' : '') + '"><span class="alur-no">' + (lewat ? ic('chev') : i + 1) + '</span><div class="alur-isi">' +
          '<div class="alur-head"><h2>' + esc(t.judul) + '</h2><span class="mk-st ' + statusCls(t.status) + '">' + t.status + '</span></div>' +
          (lewat ? '<p class="muted">Dilewati bulan ini.</p>' : '<p>' + esc(t.ringkas) + '</p>' + (catatan ? '<p class="alur-cat">' + catatan + '</p>' : '') +
            '<div class="alur-link">' + t.tutorial.map(function (id) { return '<a href="#t-' + id + '">' + ic(T[id].ikon) + esc(T[id].judul) + '</a>'; }).join('') + '</div>') + '</div></li>';
      }).join('') + '</ol>' +
      '<div class="legenda"><b>Arti status di SIPP</b> ' + chipVerif() + '<dl>' + Object.keys(D.statusArti).map(function (k) { return '<div><dt><span class="mk-st ' + statusCls(k) + '">' + k + '</span></dt><dd>' + esc(D.statusArti[k]) + '</dd></div>'; }).join('') + '</dl></div>' +
      tipsHtml(T['buka-bulan'].tips) +
      '<div class="aksi"><a class="btn btn-utama" href="#l-jalur-cepat">' + ic('target') + 'Latihan jalur cepat</a><a class="btn btn-ghost" href="#ceklis">' + ic('check') + 'Checklist bulanan</a></div></div>';
  }

  function vPanduan() {
    return '<div class="wrap halaman"><header class="hal-head"><p class="eyebrow">Panduan per tugas</p><h1>Semua panduan SIPP</h1><p class="lead">Dikelompokkan sesuai kebutuhan. ' + chipDraf() + '</p></header>' +
      D.bagian.map(function (b) { return bagianHtml(b, 'h2'); }).join('') + pembinaHtml(false) + '</div>';
  }

  function vTutorial(id) {
    var t = T[id]; if (!t) return v404();
    var done = store.get('sipp-done-' + id, []);
    var n = t.langkah.length, ok = t.langkah.filter(function (_, i) { return done[i]; }).length;
    var b = BAG[t.bagian];
    var steps = t.langkah.map(function (s, i) {
      return '<section class="step' + (done[i] ? ' is-done' : '') + '" id="langkah-' + (i + 1) + '"><div class="step-no">' + (i + 1) + '</div><div class="step-isi">' +
        '<div class="step-kepala"><h2>' + esc(polos(s.judul)) + '</h2>' + tombolSuara(i) + '</div>' + (s.teks ? '<p class="step-teks">' + rich(s.teks) + '</p>' : '') + ilustrasi(s) +
        (s.lihat ? '<p class="s-lihat">' + ic('mata') + '<span><b>Yang akan Anda lihat:</b> ' + rich(s.lihat) + '</span></p>' : '') +
        (s.awas ? '<p class="s-awas">' + ic('alert') + '<span>' + rich(s.awas) + '</span></p>' : '') +
        (s.trik ? trikHtml(s.trik) : '') + (s.pembina ? pembinaHtml(true) : '') +
        (s.cabang ? '<div class="cabang">' + s.cabang.map(function (c, ci) {
          return '<div class="cabang-k cabang-' + ci + '"><b>' + esc(c.judul) + '</b><p>' + rich(c.isi) + '</p><div class="alur-link">' + c.ke.map(function (k) { return '<a href="#t-' + k[1] + '">' + esc(k[0]) + ic('chev') + '</a>'; }).join('') + '</div></div>';
        }).join('') + '</div>' : '') +
        '<label class="step-done"><input type="checkbox" data-act="done" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '> Sudah saya lakukan</label></div></section>';
    }).join('');
    var lanjut = t.lanjut ? T[t.lanjut] : null;
    var adaPembina = (t.gagal || []).some(function (g) { return g[2]; }) && !t.langkah.some(function (s) { return s.pembina; });
    return '<article class="wrap halaman tut" data-tid="' + id + '">' +
      '<nav class="crumb" aria-label="Lokasi"><a href="#beranda">Beranda</a>' + ic('chev') + '<a href="#panduan">' + esc(b ? b.id + '. ' + b.judul : 'Panduan') + '</a></nav>' +
      '<header class="hal-head"><div class="chips">' + chipStatus(t.id) + '<span class="chip">' + ic('clock') + '±' + t.menit + ' menit</span><span class="chip">' + n + ' langkah</span></div>' +
      '<h1>' + esc(t.judul) + '</h1><p class="lead">' + esc(t.ringkas) + '</p>' +
      '<div class="aksi"><button type="button" class="btn btn-utama" data-act="putar">' + ic('play') + 'Putar panduan</button>' +
      '<button type="button" class="btn btn-ghost hanya-laptop" data-act="dampingi">' + ic('dampingi') + 'Dampingi saya</button>' +
      (t.latihan ? '<a class="btn btn-ghost" href="#l-' + t.latihan + '">' + ic('target') + 'Coba Mode Latihan</a>' : '') +
      (canPrint ? '<button type="button" class="btn btn-ghost" data-act="cetak">' + ic('print') + 'Cetak</button>' : '') + '</div></header>' +
      '<div class="tut-grid"><aside class="tut-side">' +
      '<div class="kotak"><h3>Sebelum mulai, siapkan</h3><ul class="siap">' + t.sebelum.map(function (x) { return '<li>' + ic('check') + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="kotak"><div class="prog-teks"><b id="prog-n">' + ok + '/' + n + '</b> langkah selesai</div><div class="prog"><i id="prog-bar" style="width:' + (ok / n * 100) + '%"></i></div>' +
      '<ol class="toc">' + t.langkah.map(function (s, i) { return '<li><button type="button" data-act="ke" data-id="langkah-' + (i + 1) + '">' + esc(polos(s.judul)) + '</button></li>'; }).join('') + '</ol></div>' +
      '</aside><div class="tut-steps">' + steps +
      '<section class="hasil"><h2>' + ic('check') + 'Hasil yang benar</h2><p>' + rich(t.hasil) + '</p></section>' +
      tipsHtml(t.tips) +
      (t.gagal && t.gagal.length ? '<section class="gagal"><h2>' + ic('alert') + 'Kalau gagal</h2>' + t.gagal.map(function (g) { return '<details><summary>' + esc(g[0]) + (g[2] ? '<span class="chip chip-pb">Hubungi pembina</span>' : '') + '</summary><p>' + rich(g[1]) + '</p></details>'; }).join('') +
        (adaPembina ? pembinaHtml(true) : '') + '</section>' : '') +
      '<section class="umpan" id="umpan"><h2>Berhasil?</h2><div class="aksi"><button type="button" class="btn btn-ghost" data-act="umpan" data-v="ya">Ya, berhasil</button><button type="button" class="btn btn-ghost" data-act="umpan" data-v="tidak">Belum berhasil</button></div></section>' +
      (lanjut ? '<a class="lanjut" href="#t-' + lanjut.id + '"><small>Langkah berikutnya</small><b>' + esc(lanjut.judul) + '</b>' + ic('chev') + '</a>' : '') +
      '</div></div></article>';
  }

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
    return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Pemecah Masalah</p><h1>' + (nodeId === 'akar' ? 'Ceritakan masalahnya, kami arahkan' : 'Pemecah Masalah') + '</h1></header>' +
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
  var CEK = (function () { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();
  function kunciCek() { return 'sipp-ceklis-' + CEK.y + '-' + ('0' + (CEK.m + 1)).slice(-2); }
  function vCeklis() {
    var st = store.get(kunciCek(), []), n = D.ceklis.length, ok = D.ceklis.filter(function (_, i) { return st[i]; }).length;
    var by = CEK.m === 11 ? CEK.y + 1 : CEK.y, bm = (CEK.m + 1) % 12;
    return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Checklist bulanan</p><h1>Iuran ' + BULAN[CEK.m] + ' ' + CEK.y + '</h1>' +
      '<p class="lead">Batas bayar: <b>15 ' + BULAN[bm] + ' ' + by + '</b>. Lewat dari itu kena denda 2%.</p><p class="sumber">' + esc(V.sumber || '') + '</p></header>' +
      '<div class="bulan-nav"><button type="button" class="btn btn-ghost" data-act="bulan" data-d="-1" aria-label="Bulan sebelumnya">' + ic('back') + '</button>' +
      '<div class="prog-besar"><b>' + ok + '/' + n + '</b><div class="prog"><i style="width:' + (ok / n * 100) + '%"></i></div></div>' +
      '<button type="button" class="btn btn-ghost" data-act="bulan" data-d="1" aria-label="Bulan berikutnya">' + ic('chev') + '</button></div>' +
      '<ol class="ceklis">' + D.ceklis.map(function (c, i) {
        return '<li class="' + (st[i] ? 'is-done' : '') + '"><label><input type="checkbox" data-act="cek" data-i="' + i + '"' + (st[i] ? ' checked' : '') + '><span>' + esc(c[0]) + (c[2] ? '<small>bila ada</small>' : '') + '</span></label><a href="#t-' + c[1] + '" aria-label="Panduan: ' + esc(c[0]) + '">Panduan ' + ic('chev') + '</a></li>';
      }).join('') + '</ol>' +
      (ok === n ? '<p class="beres">' + ic('check') + 'Semua tahap bulan ini selesai.</p>' : '') +
      '<p class="muted kecil">Centang tersimpan di browser perangkat ini saja.</p>' +
      '<button type="button" class="btn btn-teks" data-act="cek-reset">Kosongkan centang bulan ini</button></div>';
  }
  function vAlat() { return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Alat bantu</p><h1>Alat bantu SIPP</h1></header>' + daftarAlat() + '<h2 class="sub-h">Mode Latihan</h2>' + daftarLatihan() + '</div>'; }
  function vPembina() { return '<div class="wrap halaman sempit"><header class="hal-head"><p class="eyebrow">Bantuan</p><h1>Hal yang cukup ditanyakan ke pembina</h1></header>' + pembinaHtml(false) + '</div>'; }
  function v404() { return '<div class="wrap halaman sempit"><header class="hal-head"><h1>Halaman tidak ditemukan</h1><p class="lead">Tautan ini mungkin sudah berubah.</p></header><a class="btn btn-utama" href="#beranda">Kembali ke beranda</a></div>'; }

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
    var s = t.langkah[i];
    return 'Langkah ' + (i + 1) + '. ' + polos(s.judul) + '. ' + (s.teks || '') + (s.lihat ? ' Yang akan Anda lihat: ' + s.lihat : '') + (s.awas ? ' Perhatian. ' + s.awas : '');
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
    var step = btn.closest('.step, .dmp-step');
    if (step.classList.contains('membaca')) { diam(); return; }
    putarBerhenti(); diam();
    step.classList.add('membaca');
    bicara(teksLangkah(t, i), function () { step.classList.remove('membaca'); });
  }
  function tombolSuara(i) {
    return '<button type="button" class="suara-btn butuh-suara" data-act="bacakan" data-i="' + i + '" aria-label="Bacakan langkah ' + (i + 1) + '">' + ic('suara') + '<span class="sb-baca">Bacakan</span><span class="sb-henti">Berhenti</span></button>';
  }

  /* =====================================================================
     PUTAR PANDUAN — langkah berjalan sendiri dengan kamera dan narasi
     ===================================================================== */
  var PUTAR = null;
  function putarBar() {
    var t = T[PUTAR.tid], n = t.langkah.length;
    var bar = document.querySelector('.putar-bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'putar-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Kontrol putar panduan'); document.body.appendChild(bar); document.body.classList.add('putar-on'); }
    bar.innerHTML = '<div class="pt-info"><b>Langkah ' + (PUTAR.i + 1) + ' dari ' + n + '</b><small>' + (PUTAR.jeda ? 'Dijeda' : SUARA.ok ? 'Sedang dibacakan' : 'Tanpa suara, berganti otomatis') + '</small><div class="pt-prog"><i style="width:' + ((PUTAR.i + 1) / n * 100) + '%"></i></div></div>' +
      '<div class="pt-tombol"><button type="button" data-act="putar-mundur" aria-label="Langkah sebelumnya"' + (PUTAR.i === 0 ? ' disabled' : '') + '>' + ic('mundur') + '</button>' +
      '<button type="button" class="pt-utama" data-act="putar-jeda" aria-label="' + (PUTAR.jeda ? 'Lanjutkan' : 'Jeda') + '">' + ic(PUTAR.jeda ? 'play' : 'jeda') + '</button>' +
      '<button type="button" data-act="putar-maju" aria-label="Langkah berikutnya">' + ic('maju') + '</button>' +
      '<button type="button" data-act="putar-henti" aria-label="Berhenti">' + ic('henti') + '</button></div>';
  }
  function putarMulai(tid) {
    diam();
    var t = T[tid], done = store.get('sipp-done-' + tid, []), i = 0;
    while (i < t.langkah.length - 1 && done[i]) i++;
    PUTAR = { tid: tid, i: i, jeda: false };
    putarKe(i);
  }
  function putarKe(i) {
    if (!PUTAR) return;
    var t = T[PUTAR.tid];
    if (i >= t.langkah.length) { putarBerhenti(); var h = app.querySelector('.hasil'); if (h) h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); return; }
    PUTAR.i = Math.max(0, i); clearTimeout(PUTAR.timer);
    putarBar();
    document.querySelectorAll('.step.diputar').forEach(function (el) { el.classList.remove('diputar'); });
    var sec = document.getElementById('langkah-' + (PUTAR.i + 1)); if (!sec) { putarBerhenti(); return; }
    sec.classList.add('diputar');
    sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    var fg = sec.querySelector('.foto[data-kam]');
    if (fg) { fg.setAttribute('data-sentuh', '1'); kamSet(fg, false, true); var im = fg.querySelector('.kam-dasar'); if (im) im.loading = 'eager'; setTimeout(function () { if (PUTAR && PUTAR.i === i) kamSet(fg, true); }, reduce ? 0 : 900); }
    if (PUTAR.jeda) return;
    var mulai = PUTAR.i;
    bicara(teksLangkah(t, mulai), function () {
      if (!PUTAR || PUTAR.jeda || PUTAR.i !== mulai) return;
      PUTAR.timer = setTimeout(function () { if (PUTAR && !PUTAR.jeda && PUTAR.i === mulai) putarKe(mulai + 1); }, 1400);
    });
  }
  function putarJeda() {
    if (!PUTAR) return;
    PUTAR.jeda = !PUTAR.jeda;
    if (PUTAR.jeda) { clearTimeout(PUTAR.timer); diam(); putarBar(); } else putarKe(PUTAR.i);
  }
  function putarBerhenti() {
    if (!PUTAR) return;
    clearTimeout(PUTAR.timer); PUTAR = null; diam();
    var bar = document.querySelector('.putar-bar'); if (bar) bar.remove();
    document.body.classList.remove('putar-on');
    document.querySelectorAll('.step.diputar').forEach(function (el) { el.classList.remove('diputar'); });
  }

  /* =====================================================================
     MODE DAMPINGI — panduan satu langkah per layar, melayang di atas SIPP
     ===================================================================== */
  function dmpUrl(tid) { return location.href.split('#')[0] + '#d-' + tid; }
  function bukaDampingi(tid) {
    putarBerhenti();
    var url = dmpUrl(tid);
    function jendela() {
      var w = null;
      try { w = window.open(url, 'sipp-dampingi', 'popup=yes,width=420,height=720'); } catch (e) { w = null; }
      if (!w) location.hash = 'd-' + tid;
    }
    if (window.documentPictureInPicture && window.self === window.top) {
      documentPictureInPicture.requestWindow({ width: 400, height: 680 }).then(function (pw) {
        pw.document.title = 'Dampingi: ' + T[tid].judul;
        pw.document.body.style.margin = '0';
        var f = pw.document.createElement('iframe');
        f.src = url; f.title = 'Panduan SIPP'; f.style.cssText = 'border:0;width:100%;height:100vh;display:block';
        pw.document.body.appendChild(f);
      }).catch(jendela);
    } else jendela();
  }
  function vDampingi(arg) {
    var bag = arg.split('/'), tid = bag[0], t = T[tid];
    if (!t) return v404();
    var n = t.langkah.length, k = parseInt(bag[1], 10);
    if (!(k >= 1)) k = store.get('sipp-dmp-' + tid, 1);
    k = Math.min(Math.max(1, k), n + 1); store.set('sipp-dmp-' + tid, k);
    var done = store.get('sipp-done-' + tid, []);
    var dots = t.langkah.map(function (_, i) { return '<a href="#d-' + tid + '/' + (i + 1) + '" class="' + (i + 1 === k ? 'on ' : '') + (done[i] ? 'ok' : '') + '" aria-label="Langkah ' + (i + 1) + '"></a>'; }).join('');
    var head = '<header class="dmp-head"><div class="dmp-judul"><small>Dampingi saya</small><b>' + esc(t.judul) + '</b></div><div class="dmp-dots">' + dots + '</div></header>';
    var isi;
    if (k > n) {
      var lj = t.lanjut ? T[t.lanjut] : null;
      isi = '<section class="dmp-step dmp-selesai"><h2>' + ic('check') + 'Selesai</h2><p>' + rich(t.hasil) + '</p>' +
        (lj ? '<a class="btn btn-utama" href="#d-' + lj.id + '/1">Lanjut: ' + esc(lj.judul) + ' ' + ic('chev') + '</a>' : '') +
        '<a class="btn btn-ghost" href="#d-' + tid + '/1">Ulangi dari awal</a></section>';
    } else {
      var s = t.langkah[k - 1];
      isi = '<section class="dmp-step" id="langkah-' + k + '"><div class="dmp-no">Langkah ' + k + ' dari ' + n + '</div>' +
        '<h2>' + esc(polos(s.judul)) + '</h2>' + (s.teks ? '<p class="step-teks">' + rich(s.teks) + '</p>' : '') + ilustrasi(s) +
        (s.lihat ? '<p class="s-lihat">' + ic('mata') + '<span><b>Yang akan Anda lihat:</b> ' + rich(s.lihat) + '</span></p>' : '') +
        (s.awas ? '<p class="s-awas">' + ic('alert') + '<span>' + rich(s.awas) + '</span></p>' : '') +
        (s.trik ? trikHtml(s.trik) : '') + (s.pembina ? '<p class="dmp-pb">' + ic('headset') + '<span>' + esc(D.pembina.judul) + '. <a href="' + esc(C.konsultasiUrl) + '&dari=sipp-dampingi" target="_blank" rel="noopener">Isi Konsultasi Langsung</a></span></p>' : '') +
        (s.cabang ? '<div class="cabang">' + s.cabang.map(function (c, ci) { return '<div class="cabang-k cabang-' + ci + '"><b>' + esc(c.judul) + '</b><p>' + rich(c.isi) + '</p><div class="alur-link">' + c.ke.map(function (x) { return '<a href="#d-' + x[1] + '/1">' + esc(x[0]) + ic('chev') + '</a>'; }).join('') + '</div></div>'; }).join('') + '</div>' : '') +
        '<label class="step-done"><input type="checkbox" data-act="done" data-i="' + (k - 1) + '"' + (done[k - 1] ? ' checked' : '') + '> Sudah saya lakukan</label></section>';
    }
    var nav = '<nav class="dmp-nav" aria-label="Pindah langkah">' +
      (k > 1 ? '<a class="btn btn-ghost" href="#d-' + tid + '/' + (k - 1) + '">' + ic('back') + 'Sebelumnya</a>' : '<span></span>') +
      (k <= n ? tombolSuara(k - 1) : '') +
      (k <= n ? '<a class="btn btn-utama" href="#d-' + tid + '/' + (k + 1) + '">' + (k === n ? 'Selesai' : 'Berikutnya') + ic('chev') + '</a>' : '<span></span>') + '</nav>';
    return '<div class="dmp" data-tid="' + tid + '">' + head + '<div class="dmp-isi">' + isi + '</div>' + nav +
      '<p class="dmp-kaki"><a href="https://sipp.bpjsketenagakerjaan.go.id" target="_blank" rel="noopener">' + ic('external') + 'Buka SIPP</a><a href="' + location.href.split('#')[0] + '#t-' + tid + '" target="_blank" rel="noopener">' + ic('book') + 'Panduan lengkap</a></p></div>';
  }

  /* =====================================================================
     RUTE
     ===================================================================== */
  function rute() {
    tutupZoom(); putarBerhenti(); diam();
    var h = (location.hash || '').slice(1) || 'beranda';
    var ALIAS = { 'tambah-tk': 't-karyawan-masuk', 'nonaktif-tk': 't-karyawan-keluar', 'upah': 't-ubah-upah', 'npp': 't-tambah-pkbu', 'akun': 't-buat-akun', 'iuran': 't-hitung-iuran', 'bayar': 't-bayar', 'periksa': 'alat' };
    if (ALIAS[h]) { history.replaceState(null, '', '#' + ALIAS[h]); h = ALIAS[h]; }
    var v, nav, judul;
    if (h === 'beranda') { v = vBeranda(); nav = 'beranda'; judul = 'Beranda'; }
    else if (h === 'siklus') { v = vSiklus(); nav = 'siklus'; judul = 'Rekap Data dan Iuran Bulanan'; }
    else if (h === 'panduan') { v = vPanduan(); nav = 'panduan'; judul = 'Semua panduan'; }
    else if (h.indexOf('t-') === 0) { v = vTutorial(h.slice(2)); nav = T[h.slice(2)] && T[h.slice(2)].bagian === 'B' ? 'siklus' : 'panduan'; judul = (T[h.slice(2)] || {}).judul; }
    else if (h === 'latihan') { v = vLatihanDaftar(); nav = 'latihan'; judul = 'Mode Latihan'; }
    else if (h.indexOf('l-') === 0) { v = vLatihan(h.slice(2)); nav = 'latihan'; judul = 'Latihan'; }
    else if (h === 'masalah') { v = vMasalah('akar'); nav = 'masalah'; judul = 'Pemecah Masalah'; }
    else if (h.indexOf('m-') === 0) { v = vMasalah(h.slice(2)); nav = 'masalah'; judul = 'Pemecah Masalah'; }
    else if (h === 'istilah') { v = vIstilah(); nav = 'alat'; judul = 'Kamus istilah'; }
    else if (h === 'ceklis') { v = vCeklis(); nav = 'alat'; judul = 'Checklist bulanan'; }
    else if (h === 'alat') { v = vAlat(); nav = 'alat'; judul = 'Alat bantu'; }
    else if (h === 'pembina') { v = vPembina(); nav = 'panduan'; judul = 'Hubungi pembina'; }
    else if (h.indexOf('d-') === 0) { v = vDampingi(h.slice(2)); nav = 'panduan'; judul = 'Dampingi: ' + ((T[h.slice(2).split('/')[0]] || {}).judul || ''); }
    else { v = v404(); judul = 'Tidak ditemukan'; }
    document.body.classList.toggle('mode-d', h.indexOf('d-') === 0);
    app.innerHTML = v;
    document.title = (judul ? judul + ' · ' : '') + C.namaSitus;
    document.querySelectorAll('[data-nav]').forEach(function (a) { var on = a.getAttribute('data-nav') === nav; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
    pasangKamera();
    var h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }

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
    else if (act === 'putar') { var tt = a.closest('[data-tid]'); if (PUTAR) putarBerhenti(); else putarMulai(tt.getAttribute('data-tid')); }
    else if (act === 'putar-jeda') putarJeda();
    else if (act === 'putar-maju') { if (PUTAR) { PUTAR.jeda = false; putarKe(PUTAR.i + 1); } }
    else if (act === 'putar-mundur') { if (PUTAR) { PUTAR.jeda = false; putarKe(PUTAR.i - 1); } }
    else if (act === 'putar-henti') putarBerhenti();
    else if (act === 'dampingi') bukaDampingi(a.closest('[data-tid]').getAttribute('data-tid'));
    else if (act === 'kamera') { var fg = a.closest('.foto'); fg.setAttribute('data-sentuh', '1'); kamSet(fg, !fg.classList.contains('zoom')); }
    else if (act === 'lb-besar' || act === 'lb-kecil') { var lbx = document.querySelector('.lb'); if (lbx) lbGeser(lbx, act === 'lb-besar' ? 1 : -1); }
    else if (act === 'jalur') { store.set('sipp-jalur', a.getAttribute('data-v')); var y = window.scrollY; app.innerHTML = vSiklus(); window.scrollTo(0, y); var b = app.querySelector('[data-v="' + a.getAttribute('data-v') + '"]'); if (b) b.focus({ preventScroll: true }); }
    else if (act === 'lompat') { var h1x = app.querySelector('h1'); (h1x || app).focus(); }
    else if (act === 'ke') { var el = document.getElementById(a.getAttribute('data-id')); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    else if (act === 'cetak') { try { window.print(); } catch (er) { /* tidak didukung */ } }
    else if (act === 'umpan') {
      var box = document.getElementById('umpan');
      box.innerHTML = a.getAttribute('data-v') === 'ya' ? '<h2>' + ic('check') + 'Mantap, terima kasih.</h2><p class="muted">Lanjutkan ke langkah berikutnya di bawah.</p>' :
        '<h2>Kami bantu cari penyebabnya</h2><div class="aksi"><a class="btn btn-ghost" href="#masalah">' + ic('help') + 'Buka Pemecah Masalah</a></div>' + pembinaHtml(true);
    }
    else if (act === 'lat-petunjuk') { var st = L[LAT.id].langkah[LAT.i]; LAT.salahLangkah = 2; LAT.pesan = 'Petunjuk: ' + st.petunjuk; gambarLatihan(false); }
    else if (act === 'lat-ulang') { LAT = { id: LAT.id, i: 0, salah: 0, salahLangkah: 0, pesan: '', selesai: false }; gambarLatihan(true); }
    else if (act === 'maju') { JEJAK.push(a.getAttribute('data-dari')); }
    else if (act === 'mundur') { var prev = JEJAK.pop() || 'akar'; location.hash = prev === 'akar' ? 'masalah' : 'm-' + prev; }
    else if (act === 'bulan') { var d = +a.getAttribute('data-d'); CEK.m += d; if (CEK.m < 0) { CEK.m = 11; CEK.y--; } if (CEK.m > 11) { CEK.m = 0; CEK.y++; } app.innerHTML = vCeklis(); }
    else if (act === 'cek-reset') { store.set(kunciCek(), []); app.innerHTML = vCeklis(); }
  });
  document.addEventListener('submit', function (e) { if (e.target.id === 'sim') { e.preventDefault(); simKirim(); } });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'sim-npp') { simIsiAbu(); return; }
    var a = e.target.closest('[data-act]'); if (!a) return;
    var act = a.getAttribute('data-act'), i = +a.getAttribute('data-i');
    if (act === 'done') {
      var id = a.closest('[data-tid]').getAttribute('data-tid'), done = store.get('sipp-done-' + id, []);
      done[i] = a.checked; store.set('sipp-done-' + id, done);
      var stp = a.closest('.step'); if (stp) stp.classList.toggle('is-done', a.checked);
      var n = T[id].langkah.length, ok = T[id].langkah.filter(function (_, k) { return done[k]; }).length;
      var pn = document.getElementById('prog-n'); if (pn) { pn.textContent = ok + '/' + n; document.getElementById('prog-bar').style.width = (ok / n * 100) + '%'; }
      var dot = document.querySelector('.dmp-dots a.on'); if (dot) dot.classList.toggle('ok', a.checked);
    } else if (act === 'cek') {
      var st = store.get(kunciCek(), []); st[i] = a.checked; store.set(kunciCek(), st);
      var y = window.scrollY; app.innerHTML = vCeklis(); window.scrollTo(0, y);
      var again = app.querySelector('[data-act="cek"][data-i="' + i + '"]'); if (again) again.focus({ preventScroll: true });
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
        out.innerHTML = r.length ? '<ul>' + r.map(function (d) { return '<li><a href="' + d.href + '">' + ic(d.ikon) + '<span><b>' + esc(d.judul) + '</b><small>' + esc(d.sub) + '</small></span><em>' + d.jenis + '</em></a></li>'; }).join('') + '</ul>' :
          '<p class="kosong">Belum ketemu. Coba kata lain, atau <a href="#masalah">buka Pemecah Masalah</a>.</p>';
      }, 120);
    } else if (id === 'saring') {
      var q2 = norm(e.target.value), any = false;
      document.querySelectorAll('#daftar-istilah > div').forEach(function (d) { var hit = !q2 || d.getAttribute('data-k').indexOf(q2) > -1; d.hidden = !hit; if (hit) any = true; });
      document.getElementById('istilah-kosong').hidden = any;

    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.querySelector('.lb')) { tutupZoom(); return; }
    if (e.key === 'Escape' && PUTAR) { putarBerhenti(); return; }
    if (document.body.classList.contains('mode-d') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var nx = document.querySelector('.dmp-nav a.btn-' + (e.key === 'ArrowRight' ? 'utama' : 'ghost')); if (nx) { e.preventDefault(); location.hash = nx.getAttribute('href').slice(1); } return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('kam')) { e.preventDefault(); e.target.click(); return; }
    if (document.querySelector('.lb') && (e.key === '+' || e.key === '=' || e.key === '-')) { lbGeser(document.querySelector('.lb'), e.key === '-' ? -1 : 1); return; }
    if (e.target.id === 'cari' && e.key === 'Enter') { var f = document.querySelector('#hasil-cari a'); if (f) location.hash = f.getAttribute('href').slice(1); }
    if (e.target.id === 'cari' && e.key === 'Escape') { e.target.value = ''; document.getElementById('hasil-cari').innerHTML = ''; }
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { var c = document.getElementById('cari'); if (c) { e.preventDefault(); c.focus(); } }
  });
  window.addEventListener('beforeprint', function () { document.querySelectorAll('details').forEach(function (d) { d.open = true; }); document.querySelectorAll('.foto.zoom').forEach(function (fg) { kamSet(fg, false, true); }); });
  window.addEventListener('resize', function () { var lbx = document.querySelector('.lb'); if (lbx) lbGeser(lbx, 0); });
  /* Simpan panduan di perangkat agar cepat dibuka dan tetap jalan saat sinyal lemah */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) { /* abaikan */ } }
  window.addEventListener('hashchange', rute);
  rute();
})();
