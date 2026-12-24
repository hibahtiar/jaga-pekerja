/* =====================================================================
   JagaPekerja — inti bersama
   Kepala halaman, menu (satu daftar untuk laptop, HP, dan Panduan SIPP),
   panel pencarian, lembar pilihan, minta dihubungi (nomor HP → pengelola),
   kaki halaman, ikon, dan helper (SH.*).
   Dimuat tepat setelah <header data-sh-header> di setiap halaman.
   ===================================================================== */
(function(){
  'use strict';
  var C = window.SITE_CONFIG || {};
  var SH = window.SH = { config: C, base: window.SH_BASE || '' };   // SH_BASE = '../' untuk halaman di dalam folder (sipp/)

  /* ---------- helper umum ---------- */
  SH.esc = function(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  };
  SH.rupiah = function(n){
    return 'Rp' + new Intl.NumberFormat('id-ID', { maximumFractionDigits:0 }).format(Math.round(n || 0));
  };
  SH.param = function(name){
    try { return new URLSearchParams(location.search).get(name); } catch(e){ return null; }
  };
  SH.url = function(page, query, hash){
    var u = (C.pages || {})[page] || page || '';
    if(query){
      var q = [];
      Object.keys(query).forEach(function(k){
        var v = query[k];
        if(v !== undefined && v !== null && v !== '') q.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
      });
      if(q.length) u += '?' + q.join('&');
    }
    if(hash) u += '#' + hash;
    return SH.base && u && !/^([a-z]+:|\/|#|\.\.)/i.test(u) ? SH.base + u : u;
  };
  /* 'jmo' = toko aplikasi sesuai perangkat (App Store untuk iPhone/iPad, selain itu Google Play) */
  SH.link = function(key){
    var L = C.links || {};
    if(key === 'jmo') return (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) ? L.jmoAppStore : L.jmoPlayStore;
    return L[key] || '';
  };
  /* Tautan dari data: {ext:'kunci'} → kanal resmi · {url} → langsung · {page, query, hash} → halaman situs */
  SH.href = function(o){
    if(!o) return '';
    if(o.ext) return SH.link(o.ext);
    if(o.url) return o.url;
    if(o.page) return SH.url(o.page, o.query, o.hash);
    if(o.hash) return '#' + o.hash;
    return '';
  };
  SH.isExternal = function(o){ return !!(o && (o.ext || /^https?:/i.test(o.url || ''))); };
  SH.aAttrs = function(o){
    return ' href="' + SH.esc(SH.href(o)) + '"' + (SH.isExternal(o) ? ' target="_blank" rel="noopener noreferrer"' : '');
  };
  SH.fmtDate = function(iso){
    if(!iso) return '';
    var d = new Date(iso + 'T00:00:00');
    if(isNaN(d)) return String(iso);
    try{ return d.toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'}); }catch(e){ return String(iso); }
  };
  SH.ready = function(fn){
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  };
  /* penyimpanan browser: bisa kosong / ditolak (mode privat), jadi selalu dibungkus try */
  SH.store = {
    get: function(k, d){ try{ var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } },
    set: function(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
    del: function(k){ try{ localStorage.removeItem(k); }catch(e){} }
  };
  function mq(q){ try{ return !!(window.matchMedia && matchMedia(q).matches); }catch(e){ return false; } }
  SH.motion = !mq('(prefers-reduced-motion: reduce)');
  /* layar sentuh (ponsel/tablet): dipakai untuk menghindari autofocus yang memunculkan keyboard */
  SH.touch = mq('(pointer: coarse)');
  var loaded = {};
  SH.loadScript = function(src){
    if(!loaded[src]) loaded[src] = new Promise(function(res, rej){
      var s = document.createElement('script'); s.src = (/^([a-z]+:|\/)/i.test(src) ? '' : SH.base) + src; s.onload = res;
      s.onerror = function(){ delete loaded[src]; rej(new Error('Gagal memuat ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  };
  /* nama kantor ringkas untuk tombol kecil: "BPJS Ketenagakerjaan Kantor Cabang X" → "Kantor Cabang X" */
  SH.officeShort = function(){
    var n = (C.office || {}).name || '';
    return n.replace(/^BPJS\s+Ketenagakerjaan\s+/i, '') || 'Kantor cabang terdekat';
  };
  /* jenis navigasi: 'back_forward' berarti pengguna menekan Kembali — posisi gulir dipulihkan browser */
  SH.navType = (function(){
    try{ var n = performance.getEntriesByType('navigation')[0]; return n ? n.type : ''; }catch(e){ return ''; }
  })();

  /* ---------- isi dari pemilik (Google Sheet) ----------
     SITE_CONFIG.isi.url = alamat PUBLIK Apps Script (tools/isi-situs-apps-script.gs). Kosong atau gagal dimuat =
     situs memakai isi di folder data/ seperti biasa. Hanya bagian di bawah ini yang bisa berubah:
     teks klaim, kantor, tautan formulir, keterangan menu dan video SIPP, kata pencarian, dan pengumuman.
     Tarif, kode usaha, dan rumus tidak pernah dibaca dari sini. */
  SH.isi = (function(){
    var K = C.isi || {}, X = null, KUNCI = 'jp-isi', sentuh = false, A = {};
    function t(v, n){ return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n || 300) : ''; }
    function u(v){ return typeof v === 'string' && /^https:\/\/[^\s"'<>]+$/.test(v) ? v : ''; }
    function daftar(a){ return Array.isArray(a) ? a.slice(0, 12).map(function(x){ return Array.isArray(x) ? [t(x[0], 120), t(x[1], 60)] : t(x, 160); }).filter(function(x){ return Array.isArray(x) ? x[0] : x; }) : []; }
    A.pasang = function(){
      if(!X) return;
      var o = C.office, k = X.kantor || {}, m = X.menu || {}, f = X.formulir || {}, S = window.SIPP;
      if(o){ if(t(k.alamat)) o.address = t(k.alamat); if(t(k.jam)) o.hours = t(k.jam, 80); if(u(k.peta)) o.mapsUrl = u(k.peta); if('telepon' in k) o.phone = t(k.telepon, 40); }
      if(window.KLAIM) window.KLAIM.kejadian.forEach(function(x){
        var b = (X.klaim || {})[x.id]; if(!b) return; var d = daftar(b.daftar), s = daftar(b.siapkan);
        if(t(b.utama)) x.utama = t(b.utama, 90); if(t(b.ket)) x.ket = t(b.ket); if(d.length) x.daftar = d; if(s.length) x.siapkan = s; if('catatan' in b) x.catatan = t(b.catatan);
      });
      if(window.FORMULIR){ if(u(f.halaman)) window.FORMULIR.halaman = u(f.halaman); window.FORMULIR.kelompok.forEach(function(g){ g.isi.forEach(function(x){ if(u(f[x.id])) x.tautan = u(f[x.id]); }); }); }
      if(S && S.peta) S.peta.menu.forEach(function(x){ if(x.id in m) x.guna = t(m[x.id], 200); });
      if(S && S.video && Array.isArray(X.video)) S.video = X.video.slice(0, 40).filter(function(v){ return v && /^[A-Za-z0-9_-]{11}$/.test(v.id) && t(v.judul); }).map(function(v){
        return { id:v.id, mulai:+v.mulai || 0, judul:t(v.judul, 90), kanal:t(v.kanal, 60), panduan:(Array.isArray(v.panduan) ? v.panduan : []).filter(function(p){ return S.tutorial.some(function(y){ return y.id === p; }); }), kata:daftar(v.kata) }; });
    };
    /* "bakul" → "pedagang keliling": kata sehari-hari yang diarahkan pemilik */
    A.arahkan = function(q){
      var a = (X && X.kata) || [], s = ' ' + String(q).toLowerCase().replace(/\s+/g, ' ').trim() + ' ';
      for(var i = 0; i < a.length && i < 300; i++){ var k = t(a[i] && a[i].kata, 60).toLowerCase(), ke = t(a[i] && a[i].ke, 80).toLowerCase(); if(k && ke && s.indexOf(' ' + k + ' ') >= 0) return s.replace(' ' + k + ' ', ' ' + ke + ' ').trim(); }
      return q;
    };
    A.pengumuman = function(){
      var h; try{ h = new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Jakarta', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date()); }catch(e){ h = new Date().toISOString().slice(0, 10); }
      return ((X && X.pengumuman) || []).filter(function(p){ return p && t(p.teks) && /^\d{4}-\d\d-\d\d$/.test(p.akhir) && p.akhir >= h && (!p.mulai || p.mulai <= h); }).slice(0, 3).map(function(p){ return { teks:t(p.teks, 220), tautan:u(p.tautan) }; });
    };
    A.tersentuh = function(){ return sentuh; };
    A.aktif = /^https:\/\/script\.google\.com\//.test(K.url || '');
    A.ambil = function(){
      var ctl = window.AbortController ? new AbortController() : null, w = ctl && setTimeout(function(){ ctl.abort(); }, 8000);
      return fetch(K.url + (K.url.indexOf('?') < 0 ? '?' : '&') + 'isi=1', ctl ? { signal:ctl.signal } : {}).then(function(r){ return r.json(); }).then(function(j){
        clearTimeout(w); if(!j || j.ok !== true || !j.isi || typeof j.isi !== 'object') throw new Error('isi belum tersedia'); return j;
      });
    };
    if(!A.aktif) return A;
    var S0 = SH.store.get(KUNCI, null); if(S0 && S0.isi && S0.url === K.url) X = S0.isi;
    A.pasang();
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function(n){ window.addEventListener(n, function(){ sentuh = true; }, { capture:true, passive:true, once:true }); });
    if(!S0 || S0.url !== K.url || Date.now() - S0.ambil > (K.menit || 5) * 60000 || SH.param('segar')) setTimeout(function(){
      A.ambil().then(function(j){
        var beda = JSON.stringify(j.isi) !== JSON.stringify(X); SH.store.set(KUNCI, { url:K.url, ambil:Date.now(), waktu:t(j.waktu, 30), isi:j.isi });
        if(!beda) return; X = j.isi; A.pasang(); document.dispatchEvent(new CustomEvent('jp-isi'));
      }).catch(function(){ /* tetap memakai isi yang ada */ });
    }, 0);
    return A;
  })();
  /* alamat berkas satu formulir resmi */
  SH.tautanFormulir = function(x){ return x.tautan || (window.FORMULIR || {}).alamat + x.berkas; };

  /* ---------- ikon (SVG garis, 24×24) ---------- */
  var ICONS = {
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    surya:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    bulan:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    otomatis:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    back:'<path d="M19 12H5M11 18l-6-6 6-6"/>',
    arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron:'<path d="m9 6 6 6-6 6"/>',
    turun:'<path d="m6 9 6 6 6-6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    jaga:'<path d="M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.8-1.4-8-4.5-8-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    external:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h4.5v-6h4v6h4.5V9.5"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    calculator:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h3.5"/>',
    userplus:'<circle cx="10" cy="8" r="4"/><path d="M3 20a7 7 0 0 1 12.5-4.3M19 8v6M16 11h6"/>',
    wallet:'<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3"/><rect x="4" y="8" width="16" height="12" rx="2.5"/><path d="M20 12h-4a2 2 0 0 0 0 4h4"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>',
    building:'<rect x="4" y="3" width="11" height="18" rx="1.5"/><path d="M15 9h4a1 1 0 0 1 1 1v11h-5M7.5 7h4M7.5 11h4M7.5 15h4M9.5 21v-3"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    helmet:'<rect x="2.5" y="16" width="19" height="3.5" rx="1.75"/><path d="M5 16v-1a7 7 0 0 1 14 0v1"/><path d="M12 8v4.5M9.2 9l.9 3.5M14.8 9l-.9 3.5"/>',
    plane:'<path d="M12 3c.9 0 1.5.8 1.5 1.7V10l7 4v2l-7-2v4.3l2 1.4V21l-3.5-1-3.5 1v-1.3l2-1.4V14l-7 2v-2l7-4V4.7C10.5 3.8 11.1 3 12 3z"/>',
    shield:'<path d="M12 3 5 6v5.5c0 4.3 3 7.8 7 9.5 4-1.7 7-5.2 7-9.5V6z"/><path d="M12 8.5v6M9 11.5h6"/>',
    heart:'<path d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    coins:'<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4M5 10.5v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4M5 14.5v3c0 1.7 3.1 3 7 3s7-1.3 7-3v-3"/>',
    calendar:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4M8 14h3M8 17h6"/>',
    briefcase:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18M11 12.5v2h2v-2"/>',
    file:'<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    scale:'<path d="M12 4v16M8 20h8M5 7.5h14M5 7.5 2.5 13a2.6 2.6 0 0 0 5 0zM19 7.5 16.5 13a2.6 2.6 0 0 0 5 0z"/>',
    pin:'<path d="M12 21s-7-6.1-7-11.2a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.6"/>',
    chat:'<path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L4 20l1.3-4.4A8 8 0 1 1 20.5 11.5z"/><path d="M9 11.5h.01M12.5 11.5h.01M16 11.5h.01"/>',
    headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4" height="6" rx="1.5"/><rect x="17" y="13.5" width="4" height="6" rx="1.5"/><path d="M19 19.5c0 1.4-1.3 2-3 2h-2.5"/>',
    phone:'<path d="M6.5 3.5h3l1.8 4.6-2.3 1.4a11 11 0 0 0 5.5 5.5l1.4-2.3 4.6 1.8v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.5 5.6a2 2 0 0 1 2-2.1z"/>',
    smartphone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/>',
    book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5v-15M8.5 7.5h6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
    alert:'<path d="M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    refresh:'<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
    layers:'<path d="m12 3.5 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    download:'<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M4.3 4.3l2.1 2.1M17.6 17.6l2.1 2.1M2.5 12h3M18.5 12h3M4.3 19.7l2.1-2.1M17.6 6.4l2.1-2.1"/>',
    userminus:'<circle cx="10" cy="8" r="4"/><path d="M3 20a7 7 0 0 1 12.5-4.3M16 11h6"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
    idcard:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16a3.2 3.2 0 0 1 6 0M14 10h4M14 13.5h3"/>',
    printer:'<path d="M7 9V4h10v5"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6H7zM17.5 12h.01"/>',
    share:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
    pdf:'<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5"/>',
    history:'<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4M12 8v4.5l3 1.8"/>',
    play:'<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
    image:'<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8.5 8.5"/>',
    flow:'<rect x="3" y="3.5" width="7" height="5" rx="1.5"/><rect x="14" y="15.5" width="7" height="5" rx="1.5"/><path d="M6.5 8.5V13a2 2 0 0 0 2 2H14"/>',
    send:'<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    navigate:'<path d="M3.5 11 20.5 3.5 13 20.5l-2-7.5z"/>',
    sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
  };
  SH.icon = function(name, cls){
    return '<svg class="sh-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || ICONS.info) + '</svg>';
  };

  /* ---------- toast ---------- */
  var toastEl = null, toastTimer = null;
  SH.toast = function(msg, ms){
    if(!toastEl){
      toastEl = document.createElement('div');
      toastEl.className = 'sh-toast'; toastEl.setAttribute('role','status'); toastEl.setAttribute('aria-live','polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, ms || 3600);
  };

  /* ---------- WhatsApp & bagikan ----------
     Selama nomor WhatsApp petugas belum diisi, tombol "Chat petugas" membuka Konsultasi Langsung
     (isi pesan yang sudah disiapkan ikut terkirim sebagai konteks, tanpa data pribadi). */
  SH.hasWhatsApp = function(){ return !!((C.contact || {}).whatsappNumber); };
  SH.openWhatsApp = function(text){
    var num = (C.contact || {}).whatsappNumber;
    if(!num){
      SH.konsultasi.open({ konteks: String(text || '').replace(/^Halo (Pak\/Bu|Bapak\/Ibu),?\s*/i, '') });
      return false;
    }
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(text || ''), '_blank', 'noopener');
    return true;
  };
  SH.share = function(opt){
    opt = opt || {};
    var text = [opt.text, opt.url].filter(Boolean).join('\n');
    if(navigator.share){
      return navigator.share({ title: opt.title, text: opt.text, url: opt.url }).catch(function(e){
        if(e && e.name === 'AbortError') return;
        return copy();
      });
    }
    return copy();
    function copy(){
      if(navigator.clipboard && navigator.clipboard.writeText){
        return navigator.clipboard.writeText(text).then(function(){ SH.toast('Disalin. Tempelkan ke WhatsApp atau aplikasi lain.'); })
          .catch(function(){ window.prompt('Salin teks berikut:', text); });
      }
      window.prompt('Salin teks berikut:', text);
    }
  };
  SH.copyText = function(text, done){
    function fallback(){ window.prompt('Salin teks berikut:', text); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ SH.toast(done || 'Disalin.'); }).catch(fallback);
    } else fallback();
  };

  /* ---------- status konten & sumber ----------
     Label DRAF per blok hanya tampil untuk pengelola: buka halaman mana pun dengan
     ?pengelola=1 (tersimpan di browser itu), matikan dengan ?pengelola=0.
     Pengunjung umum cukup melihat satu baris di akhir halaman. */
  (function(){
    var v = SH.param('pengelola');
    if(v === '1') SH.store.set('sh-pengelola', 1);
    else if(v === '0') SH.store.del('sh-pengelola');
  })();
  SH.pengelola = !!SH.store.get('sh-pengelola', 0) || (document.body && document.body.getAttribute('data-page')) === 'status';
  SH.hasDraft = false;
  SH.statusBadge = function(status, date){
    if(status === 'terverifikasi')
      return SH.pengelola ? '<span class="sh-status ok">✓ Terverifikasi' + (date ? ' · ' + SH.esc(SH.fmtDate(date)) : '') + '</span>' : '';
    SH.hasDraft = true;
    return SH.pengelola ? '<span class="sh-status draft">DRAF · belum diverifikasi</span>' : '';
  };
  /* satu baris di akhir halaman bila ada isi yang belum diverifikasi */
  SH.reviewPill = function(){
    var app = document.getElementById('app');
    if(!SH.hasDraft || SH.pengelola || !app || document.querySelector('.sh-ditinjau')) return;
    app.insertAdjacentHTML('beforeend', '<p class="sh-ditinjau">Sebagian isi halaman ini masih kami tinjau. Mohon mengikuti ketentuan di kanal resmi.</p>');
  };
  /* catatan keamanan ringkas (satu baris) */
  SH.safe = function(html){ return '<p class="sh-safe">' + SH.icon('lock', 'sm') + '<span>' + html + '</span></p>'; };
  SH.sourceHtml = function(src, label){
    if(!src) return '';
    var list = (Array.isArray(src) ? src : [src]).filter(Boolean);
    if(!list.length) return '';
    return '<div class="sh-source">' + SH.esc(label || 'Sumber untuk verifikasi') + ': ' + list.map(function(s){
      var u = SH.href(s);
      return u ? '<a' + SH.aAttrs(s) + '>' + SH.esc(s.label) + (SH.isExternal(s) ? ' ↗' : '') + '</a>' : SH.esc(s.label);
    }).join(' · ') + '</div>';
  };

  /* ---------- suara (pencarian lisan, bila browser mendukung) ---------- */
  SH.attachVoice = function(btn, input, statusEl){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR || !btn || !input) return false;
    btn.hidden = false;
    var rec = null, on = false;
    function set(v){ on = v; btn.classList.toggle('on', v); btn.setAttribute('aria-pressed', v ? 'true' : 'false'); if(statusEl) statusEl.classList.toggle('on', v); }
    btn.addEventListener('click', function(){
      if(on){ try{ rec.stop(); }catch(e){} return; }
      try{ rec = new SR(); }catch(e){ SH.toast('Mohon maaf, pencarian suara belum didukung di peramban ini.'); return; }
      rec.lang = 'id-ID'; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onstart = function(){ set(true); };
      rec.onresult = function(ev){
        var t = '';
        for(var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
        input.value = t.trim();
        input.dispatchEvent(new Event('input', { bubbles:true }));
      };
      rec.onerror = function(ev){
        if(ev.error === 'not-allowed' || ev.error === 'service-not-allowed') SH.toast('Mikrofon belum diizinkan. Silakan aktifkan di pengaturan peramban, atau ketik yang Anda cari.');
        else if(ev.error === 'no-speech') SH.toast('Suara belum terdengar. Silakan tekan mikrofon, lalu berbicara.');
        else if(ev.error === 'network') SH.toast('Pencarian suara memerlukan sambungan internet.');
      };
      rec.onend = function(){ set(false); };
      try{ rec.start(); }catch(e){ set(false); }
    });
    return true;
  };

  /* ---------- halaman aktif ---------- */
  var page = (document.body && document.body.getAttribute('data-page')) || '';
  SH.page = page;
  function navHref(it){ return SH.url(it.page, it.query, it.hash); }
  function isCurrent(it){
    if(it.page === page){
      if(it.query && it.query.view) return SH.param('view') === it.query.view;
      return true;
    }
    return (it.cocok || []).indexOf(page) >= 0;
  }
  var I = SH.icon, E = SH.esc;

  /* ---------- header ---------- */
  /* "JagaPekerja" → <span>Jaga</span><span>Pekerja</span> (warna mengikuti logo) */
  SH.brandName = function(n){
    var m = /^([A-Z][a-z]+)([A-Z][A-Za-z]*)$/.exec(n || '');
    return m ? '<span class="b1">' + E(m[1]) + '</span><span class="b2">' + E(m[2]) + '</span>' : E(n || '');
  };
  /* ---------- tema: satu tombol terang/gelap di kepala halaman (HP: di Beranda, laptop: semua halaman).
     Selama belum diketuk, tampilan mengikuti pengaturan HP atau laptop. ---------- */
  var MQG = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches:false }, tema = temaBaca();
  function temaBaca(){ try { var v = localStorage.getItem('jp-tema'); return v === 'terang' || v === 'gelap' ? v : ''; } catch(e){ return ''; } }
  function temaTerap(){
    var r = document.documentElement, g = tema ? tema === 'gelap' : MQG.matches;
    if(tema) r.setAttribute('data-theme', tema); else r.removeAttribute('data-theme');
    document.querySelectorAll('[data-sh-tema]').forEach(function(b){
      b.innerHTML = I(g ? 'surya' : 'bulan'); b.title = g ? 'Tampilan terang' : 'Tampilan gelap';
      b.setAttribute('aria-label', 'Ganti ke tampilan ' + (g ? 'terang' : 'gelap'));
    });
  }
  function temaGanti(){
    var g = !(tema ? tema === 'gelap' : MQG.matches);
    tema = g === MQG.matches ? '' : g ? 'gelap' : 'terang';
    try { if(tema) localStorage.setItem('jp-tema', tema); else localStorage.removeItem('jp-tema'); } catch(e){}
    temaTerap();
  }
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-sh-tema]')) temaGanti(); });
  window.addEventListener('storage', function(e){ if(e.key === 'jp-tema'){ tema = temaBaca(); temaTerap(); } });
  if(MQG.addEventListener) MQG.addEventListener('change', temaTerap);

  /* Satu menu untuk semua tempat: SITE_CONFIG.menu (laptop memakai "label", HP memakai "pendek") */
  var MENU = C.menu || [];
  function judulHalaman(){
    var m = MENU.filter(isCurrent)[0];
    return document.body.getAttribute('data-judul') || (m ? m.label : (C.brand || {}).name);
  }
  function kantorPendek(){ return ((C.office || {}).name || '').replace(/^BPJS Ketenagakerjaan\s+/, '').replace(/^Kantor Cabang/, 'KC') || 'kantor cabang'; }
  SH.kantorPendek = kantorPendek;
  function renderHeader(){
    var host = document.querySelector('[data-sh-header]');
    if(!host) return;
    var b = C.brand || {}, dalam = page !== 'home';
    host.classList.add('sh-header'); if(dalam) host.classList.add('is-dalam');
    host.innerHTML =
      '<a class="sh-skip" href="#main">Langsung ke isi</a>' +
      '<div class="sh-header-inner">' +
        '<a class="sh-brand" href="' + SH.url('home') + '" aria-label="' + E(b.name) + ', ke Beranda">' +
          (b.logo ? '<img class="sh-logo" src="' + E(SH.base + b.logo) + '" alt="" width="44" height="44" decoding="async">'
                  : '<span class="sh-mark" aria-hidden="true"><i></i><i></i><i></i></span>') +
          '<span class="sh-brand-text"><strong>' + SH.brandName(b.name) + '</strong><small>Panduan staf<span class="sh-kc"> ' + E(kantorPendek()) + '</span>, bukan situs resmi</small></span>' +
        '</a>' +
        (dalam ? '<div class="sh-judul"><b>' + E(judulHalaman()) + '</b><small>' + E(b.name) + ', bukan situs resmi</small></div>' : '') +
        '<nav class="sh-topnav" aria-label="Menu utama">' + MENU.map(function(it){
          return '<a href="' + E(navHref(it)) + '"' + (isCurrent(it) ? ' aria-current="page"' : '') + '>' + E(it.label) + '</a>';
        }).join('') + '</nav>' +
        '<button type="button" class="sh-bulat sh-tema" data-sh-tema></button>' +
        (dalam ? '<button type="button" class="sh-bulat" data-sh-search aria-label="Cari">' + I('search') + '</button>' : '') +
      '</div>';
    temaTerap();
  }

  /* ganti judul di kepala halaman (HP): SH.kepala({judul, sub, kembali:'#…'}) · SH.kepala(null) = kembali ke judul semula */
  SH.kepala = function(o){
    var host = document.querySelector('[data-sh-header]'), j = host && host.querySelector('.sh-judul'); if(!j) return;
    var lama = host.querySelector('.sh-kembali'); if(lama) lama.remove();
    host.classList.toggle('is-kembali', !!(o && o.kembali));
    j.innerHTML = o ? '<b>' + E(o.judul) + '</b>' + (o.sub ? '<small>' + E(o.sub) + '</small>' : '') : '<b>' + E(judulHalaman()) + '</b><small>' + E((C.brand || {}).name) + ', bukan situs resmi</small>';
    if(o && o.kembali) j.insertAdjacentHTML('beforebegin', '<a class="sh-bulat sh-kembali" href="' + E(o.kembali) + '" aria-label="Kembali">' + I('back') + '</a>');
  };

  /* ---------- lima tombol menu (HP): menempel di bawah layar, di semua halaman selain Beranda ----------
     Beranda tidak memakainya karena empat pintunya menuju tempat yang sama.
     Nama dan urutannya sama dengan menu laptop (SITE_CONFIG.menu). */
  function renderMenu5(){
    var host = document.querySelector('[data-sh-header]'); if(!host || page === 'home' || document.querySelector('.sh-menu5')) return;
    var nav = document.createElement('nav');
    nav.className = 'sh-menu5'; nav.setAttribute('aria-label', 'Menu utama');
    nav.innerHTML = [{ page:'home', pendek:'Beranda', ikon:'home' }].concat(MENU).map(function(it){
      return '<a href="' + E(navHref(it)) + '"' + (isCurrent(it) ? ' aria-current="page"' : '') + '><span class="wadah">' + I(it.ikon) + '</span>' + E(it.pendek || it.label) + '</a>';
    }).join('');
    host.insertAdjacentElement('afterend', nav);
    document.body.classList.add('sh-bermenu');
  }

  /* ---------- panel pencarian global ---------- */
  var sp = null, spReady = null, spFocus = null;
  /* saran saat kolom cari masih kosong: pekerjaan & usaha (→ hitung iuran), layanan, lalu yang terakhir dibuka */
  SH.saranCari = function(){
    var S = C.saran || {}, recent = SH.recent ? SH.recent.list().slice(0, 3) : [];
    function chip(x){ return '<button type="button" class="sh-chip" data-q="' + E((x.q || x.t || x).toLowerCase()) + '">' + E(x.t || x) + '</button>'; }
    return '<div class="sh-saran">' +
      ((S.usaha || []).length ? '<h2>Hitung iuran untuk</h2><div class="sh-chips">' + S.usaha.map(chip).join('') + '</div>' : '') +
      ((S.layanan || []).length ? '<h2>Sering dicari</h2><div class="sh-baris">' + S.layanan.map(function(x){
        return '<button type="button" data-q="' + E((x.q || x.t).toLowerCase()) + '"><span class="t">' + E(x.t) + '</span>' + I('chevron', 'sm') + '</button>';
      }).join('') + '</div>' : '') +
      (recent.length ? '<h2>Terakhir Anda buka</h2><div class="sh-baris">' + recent.map(function(r){
        return '<a href="' + E(r.u) + '"><span class="t">' + E(r.t) + '</span>' + I('chevron', 'sm') + '</a>';
      }).join('') + '</div>' : '') +
    '</div>';
  };
  function ensureSearchScripts(){
    if(!spReady){
      var need = [];
      if(!window.LAYANAN_INDEX) need.push('data/layanan.js');
      if(!window.BPU_PEKERJAAN) need.push('data/bpu-pekerjaan.js');
      if(!SH.initSiteSearch) need.push('assets/js/site-search.js');
      spReady = need.reduce(function(p, src){ return p.then(function(){ return SH.loadScript(src); }); }, Promise.resolve());
    }
    return spReady;
  }
  function buildSearchPanel(){
    sp = document.createElement('div');
    sp.className = 'sh-searchpanel'; sp.id = 'sh-searchpanel';
    sp.setAttribute('role', 'dialog'); sp.setAttribute('aria-modal', 'true'); sp.setAttribute('aria-label', 'Cari');
    sp.innerHTML =
      '<div class="sh-searchpanel-box">' +
        '<form class="sh-search is-garis" id="shq-form" role="search" action="' + SH.url('home') + '" method="get">' +
          '<button type="button" class="sh-bulat" data-close aria-label="Tutup pencarian">' + I('back') + '</button>' +
          '<label class="sh-sr" for="shq">Cari pekerjaan, usaha, atau layanan</label>' +
          '<input id="shq" name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Pekerjaan atau usaha">' +
          '<button type="button" class="sh-clear" hidden aria-label="Hapus teks">' + I('close', 'sm') + '</button>' +
          '<button type="button" class="sh-mic" hidden aria-label="Ucapkan yang Anda cari" aria-pressed="false">' + I('mic') + '</button>' +
        '</form>' +
        '<div class="sh-listen" id="shq-listen">Kami mendengarkan. Silakan berbicara.</div>' +
        '<div class="sh-searchpanel-body"><div id="shq-results" aria-live="polite"></div><div id="shq-idle">' + SH.saranCari() + '</div></div>' +
      '</div>';
    document.body.appendChild(sp);
    var input = sp.querySelector('#shq'), clear = sp.querySelector('.sh-clear');
    sp.addEventListener('click', function(e){
      if(e.target === sp || e.target.closest('[data-close]')) SH.closeSearch();
    });
    clear.addEventListener('click', function(){ input.value = ''; input.dispatchEvent(new Event('input', { bubbles:true })); input.focus(); });
    input.addEventListener('input', function(){ clear.hidden = !input.value; });
    SH.attachVoice(sp.querySelector('.sh-mic'), input, sp.querySelector('#shq-listen'));
  }
  SH.openSearch = function(q){
    var inline = document.querySelector('[data-sh-inline-search]');
    if(inline){
      if(q != null){ inline.value = q; inline.dispatchEvent(new Event('input', { bubbles:true })); }
      inline.focus();
      return;
    }
    if(!sp) buildSearchPanel();
    spFocus = document.activeElement;
    sp.classList.add('open'); document.body.classList.add('sh-no-scroll');
    var input = sp.querySelector('#shq');
    setTimeout(function(){ input.focus(); }, 30);
    ensureSearchScripts().then(function(){
      if(!sp.getAttribute('data-ready')){
        sp.setAttribute('data-ready', '1');
        SH.initSiteSearch({ form:'shq-form', input:'shq', results:'shq-results', root:sp, readUrl:false, updateUrl:false,
          onRender:function(out){ document.getElementById('shq-idle').hidden = !!(out && out.query && out.query.trim()); } });
      }
      if(q != null) input.value = q;
      // teks yang sudah diketik selagi skrip pencarian dimuat tetap diproses
      if(input.value.trim()) input.dispatchEvent(new Event('input', { bubbles:true }));
    }).catch(function(err){ document.getElementById('shq-results').innerHTML = '<div class="sh-res show"><div class="sh-res-note">' + E(err.message) + '</div></div>'; });
  };
  SH.closeSearch = function(){
    if(!sp || !sp.classList.contains('open')) return;
    sp.classList.remove('open'); document.body.classList.remove('sh-no-scroll');
    if(spFocus && spFocus.focus) spFocus.focus();
  };

  /* ---------- lembar pilihan: HP muncul dari bawah, laptop di tengah ----------
     SH.lembar.buka({ judul, html, tutup:fn }) · SH.lembar.tutup() */
  var LB = null, lbFokus = null, lbTutup = null;
  SH.lembar = {
    el: function(){ return LB; },
    buka: function(o){
      if(!LB){
        LB = document.createElement('div'); LB.className = 'sh-lembar-ov';
        LB.innerHTML = '<div class="sh-lembar" role="dialog" aria-modal="true" aria-labelledby="lbJudul"><div class="sh-lembar-kepala"><h2 id="lbJudul" tabindex="-1"></h2>' +
          '<button type="button" class="sh-bulat" data-lb-tutup aria-label="Tutup">' + I('close') + '</button></div><div class="sh-lembar-isi"></div></div>';
        document.body.appendChild(LB);
        LB.addEventListener('click', function(e){ if(e.target === LB || e.target.closest('[data-lb-tutup]')) SH.lembar.tutup(); });
        LB.addEventListener('keydown', function(e){
          if(e.key !== 'Tab') return;
          var f = Array.prototype.filter.call(LB.querySelectorAll('button, a[href], input, textarea, select'), function(x){ return x.offsetParent !== null && !x.disabled; });
          if(!f.length) return;
          if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); }
          else if(!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); }
        });
      }
      lbFokus = document.activeElement; lbTutup = o.tutup || null;
      LB.querySelector('#lbJudul').textContent = o.judul || '';
      LB.querySelector('.sh-lembar-isi').innerHTML = o.html || '';
      LB.classList.add('open'); document.body.classList.add('sh-no-scroll');
      setTimeout(function(){ var i = !SH.touch && LB.querySelector('.sh-lembar-isi input'); (i || LB.querySelector('#lbJudul')).focus(); }, 40);
      return LB.querySelector('.sh-lembar-isi');
    },
    tutup: function(){
      if(!LB || !LB.classList.contains('open')) return;
      LB.classList.remove('open'); document.body.classList.remove('sh-no-scroll');
      if(lbTutup) lbTutup();
      if(lbFokus && lbFokus.focus) lbFokus.focus();
    }
  };

  /* =====================================================================
     KONSULTASI LANGSUNG
     Alur: tombol "Minta dihubungi" → nomor HP → validasi format Indonesia
     (08…, 628…, +628…) → email ke pengelola
     (Google Apps Script bila appsScriptUrl diisi, selain itu FormSubmit ke emailTujuan)
     → pengelola menghubungi nomor tersebut secara manual.
     Tidak ada data selain nomor HP, waktu, dan halaman asal yang dikirim.
     ===================================================================== */
  /* Validasi nomor HP Indonesia. Spasi, tanda hubung, titik, dan kurung diabaikan. */
  SH.validasiHP = function(raw){
    var s = String(raw == null ? '' : raw).trim();
    if(!s) return { ok:false, pesan:'Mohon isi nomor HP Anda.' };
    if(/[^\d\s+().\-]/.test(s)) return { ok:false, pesan:'Mohon isi dengan angka saja, boleh diawali tanda +.' };
    var plus = s.charAt(0) === '+';
    if((s.match(/\+/g) || []).length > (plus ? 1 : 0)) return { ok:false, pesan:'Tanda + cukup di depan, contoh: +6281234567890.' };
    var d = s.replace(/\D/g, ''), nsn;
    if(plus){
      if(d.indexOf('62') !== 0) return { ok:false, pesan:'Mohon gunakan nomor Indonesia, contoh +6281234567890.' };
      nsn = d.slice(2);
    } else if(d.indexOf('62') === 0) nsn = d.slice(2);
    else if(d.charAt(0) === '0') nsn = d.slice(1);
    else return { ok:false, pesan:'Mohon awali nomor dengan 08, 628, atau +628.' };
    if(nsn.charAt(0) === '0') return { ok:false, pesan:'Setelah 62 langsung angka 8, tanpa 0. Contoh: 6281234567890.' };
    if(nsn.charAt(0) !== '8') return { ok:false, pesan:'Mohon gunakan nomor HP yang diawali 08. Telepon rumah atau kantor belum dapat dipakai.' };
    if(!/^8[1-9]/.test(nsn)) return { ok:false, pesan:'Mohon periksa kembali angka setelah 08.' };
    var len = nsn.length + 1;            // panjang dalam format 08…
    if(len < 10) return { ok:false, pesan:'Nomornya masih kurang. Umumnya 10 sampai 13 angka.' };
    if(len > 13) return { ok:false, pesan:'Nomornya terlalu panjang. Umumnya 10 sampai 13 angka.' };
    if(/^(\d)\1+$/.test(nsn.slice(2))) return { ok:false, pesan:'Mohon periksa kembali nomor HP Anda.' };
    var lok = '0' + nsn, rest = lok.slice(4), half = Math.ceil(rest.length / 2);
    return { ok:true, lokal:lok, intl:'62' + nsn, e164:'+62' + nsn, tampil:lok.slice(0, 4) + '-' + rest.slice(0, half) + '-' + rest.slice(half) };
  };
  var kState = { konteks:'', busy:false };
  function kcfg(){ return C.konsultasi || {}; }
  function kReady(){ var k = kcfg(); return !!(k.appsScriptUrl || k.emailTujuan); }
  /* waktu dalam WIB, apa pun zona waktu perangkat pengunjung */
  function wib(d){
    try{
      var tgl = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(d);
      var jam = new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', hour:'2-digit', minute:'2-digit', hour12:false }).format(d).replace(':', '.');
      return { panjang: tgl + ' pukul ' + jam + ' WIB', jam: jam, singkat: new Intl.DateTimeFormat('id-ID', { timeZone:'Asia/Jakarta', day:'2-digit', month:'2-digit' }).format(d) + ' ' + jam + ' WIB' };
    }catch(e){ var t = d.toLocaleString(); return { panjang:t, jam:t, singkat:t }; }
  }
  function kodeId(d){
    var p = function(n){ return ('0' + n).slice(-2); };
    var j = new Date(d.getTime() + (7 * 60 + d.getTimezoneOffset()) * 60000);   // WIB
    var r = Math.random().toString(36).slice(2, 5).toUpperCase();
    return 'KL-' + String(j.getFullYear()).slice(2) + p(j.getMonth() + 1) + p(j.getDate()) + '-' + p(j.getHours()) + p(j.getMinutes()) + '-' + r;
  }
  function pageLabel(){
    var h = document.querySelector('main h1, .container h1');
    var t = (h && h.textContent) || document.title || '';
    return t.replace(/\s+/g, ' ').trim().slice(0, 90);
  }
  function fetchTimeout(url, opt, ms){
    var ctl = window.AbortController ? new AbortController() : null, timer = null;
    if(ctl){ opt.signal = ctl.signal; timer = setTimeout(function(){ ctl.abort(); }, ms || 15000); }
    return fetch(url, opt).then(function(r){ clearTimeout(timer); return r; }, function(e){ clearTimeout(timer); throw e; });
  }
  /* kirim permintaan → Promise {id} */
  SH.kirimKonsultasi = function(v, konteks, trap){
    var k = kcfg(), now = new Date(), w = wib(now), id = kodeId(now);
    var halaman = pageLabel(), url = location.href.split('#')[0];
    var perangkat = SH.touch ? 'Ponsel/tablet' : 'Komputer';
    if(trap) return new Promise(function(res){ setTimeout(function(){ res({ id:id }); }, 600); });   // jebakan bot: pura-pura berhasil
    if(k.appsScriptUrl){
      // text/plain = "simple request" → tanpa preflight CORS; Apps Script membaca e.postData.contents
      return fetchTimeout(k.appsScriptUrl, { method:'POST', body:JSON.stringify({
        id:id, nomor:v.lokal, nomorIntl:v.intl, waktu:w.panjang, halaman:halaman, url:url, konteks:konteks || '', perangkat:perangkat, situs:(C.brand || {}).name || ''
      }) }).then(function(r){ return r.json(); }).then(function(j){
        if(!j || j.ok !== true) throw new Error((j && j.error) || 'Server menolak permintaan');
        return { id:j.id || id };
      });
    }
    if(k.emailTujuan){
      var brand = (C.brand || {}).name || 'Website';
      var body = {
        'Jenis permintaan':'KONSULTASI LANGSUNG — pengunjung minta dihubungi',
        'Nomor HP':v.tampil,
        'Nomor internasional':v.e164,
        'Chat WhatsApp':'https://wa.me/' + v.intl,
        'Waktu permintaan':w.panjang,
        'Dari halaman':halaman + ' — ' + url,
        'Konteks':konteks || '-',
        'Perangkat':perangkat,
        'ID permintaan':id,
        'Tindak lanjut':'Hubungi nomor di atas secara manual pada jam layanan.',
        _subject:'[' + brand + '] Konsultasi Langsung · ' + v.tampil + ' · ' + w.singkat,
        _template:'table', _captcha:'false', _honey:''
      };
      return fetchTimeout('https://formsubmit.co/ajax/' + encodeURIComponent(k.emailTujuan), {
        method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json' }, body:JSON.stringify(body)
      }).then(function(r){ return r.json(); }).then(function(j){
        if(!j || String(j.success) !== 'true'){
          var msg = (j && j.message) || '';
          var err = new Error(msg || 'Pengiriman gagal');
          if(/activat/i.test(msg)) err.kode = 'aktivasi';
          throw err;
        }
        return { id:id };
      });
    }
    return Promise.reject(Object.assign(new Error('Belum diatur'), { kode:'belum' }));
  };
  /* formulir nomor HP: dipakai di dialog dan langsung di halaman Tanya petugas */
  function formHtml(id){
    return '<form class="sh-hpform" id="' + id + '" novalidate>' +
      '<label class="sh-sr" for="' + id + 'Hp">Nomor HP atau WhatsApp yang aktif</label>' +
      '<div class="sh-hp">' + I('phone') +
        '<input id="' + id + 'Hp" name="hp" type="tel" inputmode="tel" autocomplete="tel" maxlength="22" placeholder="0812 3456 7890" aria-describedby="' + id + 'Msg" aria-invalid="false">' +
        '<span class="sh-hp-ok" aria-hidden="true">' + I('check', 'xs') + '</span></div>' +
      '<div class="sh-hp-msg" id="' + id + 'Msg" aria-live="polite"></div>' +
      '<div class="sh-hp-trap" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<button type="submit" class="sh-utama is-emas sh-konsul-send"><span>Minta dihubungi</span></button>' +
    '</form>';
  }
  /* pasang(form, {konteks:fn, selesai:fn(data), gagal:fn(pesan)}) */
  function pasangForm(form, opt){
    var input = form.querySelector('input[name="hp"]'), msg = form.querySelector('.sh-hp-msg'), wrap = form.querySelector('.sh-hp'), btn = form.querySelector('.sh-konsul-send'), touched = false;
    var cc = (C.contact || {}).callCenter || '175';
    function paint(v, force){
      var empty = !input.value.trim(), bad = !v.ok && (touched || force);
      wrap.classList.toggle('is-ok', !!v.ok); wrap.classList.toggle('is-bad', bad && !empty);
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
      msg.className = 'sh-hp-msg' + (bad && (!empty || force) ? ' bad' : '');
      msg.textContent = bad && (!empty || force) ? v.pesan : '';
    }
    function busy(on){ kState.busy = on; btn.disabled = on; btn.classList.toggle('is-busy', on); btn.querySelector('span').textContent = on ? 'Mohon tunggu…' : 'Minta dihubungi'; }
    input.addEventListener('input', function(){ paint(SH.validasiHP(input.value)); });
    input.addEventListener('blur', function(){ if(input.value.trim()){ touched = true; paint(SH.validasiHP(input.value)); } });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(kState.busy) return;
      var v = SH.validasiHP(input.value); touched = true; paint(v, true);
      if(!v.ok){ wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); input.focus(); return; }
      var K2 = kcfg(), last = SH.store.get('sh-konsul', null), now = Date.now();
      if(last && last.n === v.intl && now - last.t < (K2.ulangMenit || 30) * 60000){ opt.selesai({ id:last.id, tampil:v.tampil, waktu:last.w, ulang:true }); return; }
      if(last && now - last.t < (K2.jedaDetik || 60) * 1000){ msg.className = 'sh-hp-msg bad'; msg.textContent = 'Permintaan baru saja terkirim. Mohon tunggu sebentar sebelum mengirim lagi.'; return; }
      if(!kReady()){ opt.gagal('Layanan ini belum aktif. Silakan menelepon ' + cc + ' atau datang ke kantor cabang.'); return; }
      if(navigator.onLine === false){ opt.gagal('Perangkat Anda belum tersambung ke internet. Mohon periksa sambungan, lalu coba lagi.'); return; }
      busy(true);
      SH.kirimKonsultasi(v, opt.konteks ? opt.konteks() : '', (form.querySelector('input[name="website"]').value || '').trim()).then(function(r){
        var w = wib(new Date());
        SH.store.set('sh-konsul', { t:Date.now(), n:v.intl, id:r.id, w:w.panjang });
        busy(false); opt.selesai({ id:r.id, tampil:v.tampil, waktu:w.panjang });
      }).catch(function(err){
        busy(false);
        if(err && err.kode === 'aktivasi') opt.gagal('Layanan sedang kami siapkan. Silakan coba lagi nanti atau menelepon ' + cc + '.');
        else if(err && err.name === 'AbortError') opt.gagal('Sambungan terlalu lambat sehingga permintaan belum terkirim. Mohon coba lagi.');
        else opt.gagal('Permintaan belum terkirim. Mohon periksa sambungan internet, lalu coba lagi. Anda juga dapat menelepon ' + cc + ' atau datang ke kantor cabang.');
      });
    });
    return input;
  }
  function jamLayanan(){ return ((C.office || {}).hours || '').replace('–', ' sampai ').replace('–', ' sampai '); }
  SH.jamLayanan = jamLayanan;
  function doneHtml(o){
    return '<div class="sh-konsul-done"><span class="sh-konsul-badge">' + I('check') + '</span><h3 tabindex="-1">' + (o.ulang ? 'Permintaan Anda sudah kami terima' : 'Terima kasih, permintaan terkirim') + '</h3>' +
      '<p>Petugas kami akan menghubungi <b>' + E(o.tampil) + '</b>' + (jamLayanan() ? ' pada ' + E(jamLayanan()) : '') + '. Mohon pastikan HP Anda aktif.</p>' +
      '<small>Kode permintaan ' + E(o.id) + '</small></div>';
  }
  function errHtml(t){
    var cc = (C.contact || {}).callCenter || '175';
    return '<div class="sh-konsul-done is-err"><h3 tabindex="-1">Mohon maaf, belum terkirim</h3><p>' + E(t) + '</p>' +
      '<div class="sh-btn-row"><button type="button" class="sh-btn is-primary" data-k-retry>Coba lagi</button><a class="sh-btn" href="tel:' + E(cc) + '">Telepon ' + E(cc) + '</a></div></div>';
  }
  /* pasang formulir di dalam halaman (Tanya petugas) */
  SH.konsulInline = function(host, konteks){
    function form(){
      host.innerHTML = formHtml('ki');
      pasangForm(host.querySelector('form'), { konteks:function(){ return konteks || ''; },
        selesai:function(o){ host.innerHTML = doneHtml(o); host.querySelector('h3').focus(); },
        gagal:function(t){ host.innerHTML = errHtml(t); host.querySelector('[data-k-retry]').addEventListener('click', form); host.querySelector('h3').focus(); } });
    }
    form();
  };
  SH.konsultasi = {
    open: function(opt){
      opt = opt || {};
      SH.closeSearch();
      kState.konteks = String(opt.konteks || '').slice(0, 600);
      var cc = (C.contact || {}).callCenter || '175';
      function tampil(){
        var isi = SH.lembar.buka({ judul:'Silakan tinggalkan nomor HP Anda', html:
          '<p>Petugas kami akan menghubungi melalui telepon atau WhatsApp' + (jamLayanan() ? ' pada ' + E(jamLayanan()) : '') + '.</p>' + formHtml('sk') +
          '<p class="sh-kecil">Cukup nomor HP. Mohon tidak mengirim NIK, KPJ, OTP, atau kata sandi.' + (kState.konteks ? ' Ringkasan halaman yang Anda buka ikut kami terima.' : '') + '</p>' +
          '<p class="sh-kecil">Perlu jawaban sekarang? <a href="tel:' + E(cc) + '">Telepon ' + E(cc) + '</a>' + (SH.hasWhatsApp() ? ' atau <button type="button" class="sh-linkbtn" data-sh-wa>chat WhatsApp</button>' : '') + '.</p>' });
        var input = pasangForm(isi.querySelector('form'), { konteks:function(){ return kState.konteks; },
          selesai:function(o){ isi.innerHTML = doneHtml(o) + '<button type="button" class="sh-utama" data-lb-tutup>Selesai</button>'; isi.querySelector('h3').focus(); },
          gagal:function(t){ isi.innerHTML = errHtml(t); isi.querySelector('[data-k-retry]').addEventListener('click', tampil); isi.querySelector('h3').focus(); } });
        setTimeout(function(){ try{ input.focus({ preventScroll:true }); }catch(e){ input.focus(); } }, 80);
      }
      tampil();
    },
    close: function(){ SH.lembar.tutup(); },
    siap: kReady
  };

  /* ---------- kaki halaman: satu penjelasan ----------
     Tautan pendek sudah punya tempat sendiri: Cara daftar, Cara bayar, dan Kantor di bawah kolom cari Beranda
     (SITE_CONFIG.saran.pintas), Formulir di Klaim & manfaat, Telepon 175 dan situs resmi di Tanya petugas. */
  function renderFooter(){
    var host = document.querySelector('[data-sh-footer]');
    if(!host) return;
    host.classList.add('sh-kaki');
    host.innerHTML =
      '<div class="sh-kaki-in">' +
        '<p>Kami tidak pernah meminta OTP atau kata sandi. Isian formulir tidak kami simpan atau kirim ke mana pun. Halaman ini disusun staf ' + E(kantorPendek()) + ' sebagai panduan, bukan situs resmi. Pendaftaran dan pembayaran hanya melalui <a' + SH.aAttrs({ ext:'officialSite' }) + '>kanal resmi BPJS Ketenagakerjaan</a>.</p>' +
        (SH.pengelola ? '<p class="sh-kaki-kelola">' + E(C.version || '') + ' · <a href="' + SH.url('status') + '">Status konten</a></p>' : '') +
      '</div>';
  }

  /* jejak halaman tidak dipakai lagi sejak V8; fungsi dibiarkan agar halaman lama tidak galat */
  SH.crumbs = function(){ var h = document.querySelector('[data-sh-crumbs]'); if(h) h.remove(); };

  /* ---------- ilustrasi V7 (WebP, latar transparan) di assets/img/ilustrasi-v7/ ---------- */
  var ART7 = {
    beranda:['hero-pekerja', 900, 866], simulasi:['hitung-iuran', 480, 444], program:['info-program', 480, 440],
    kontak:['kontak', 480, 414], sipp:['panduan-sipp', 480, 430],
    pu:['segmen-pu', 460, 373], bpu:['segmen-bpu', 460, 447], jakon:['segmen-jakon', 460, 453], pmi:['segmen-pmi', 460, 423]
  };
  SH.artInfo = function(name){
    var a = ART7[name];
    return a ? { src:SH.base + 'assets/img/ilustrasi-v7/' + a[0] + '.webp', w:a[1], h:a[2] }
             : { src:SH.base + 'assets/img/ilustrasi/' + name + '.svg', w:320, h:240 };
  };
  SH.artSrc = function(name){ return SH.artInfo(name).src; };
  SH.art = function(name, cls){
    var a = SH.artInfo(name);
    return '<img class="sh-art' + (cls ? ' ' + cls : '') + '" src="' + E(a.src) + '" alt="" width="' + a.w + '" height="' + a.h + '" loading="lazy" decoding="async">';
  };
  /* ---------- lanjutkan: halaman terakhir dibuka (hanya di browser ini, tanpa data pribadi) ---------- */
  var PAGE_META = { simulasi:{ t:'Hitung iuran', i:'calculator' }, pu:{ t:'Hitung iuran pekerja badan usaha', i:'calculator' }, bpu:{ t:'Hitung iuran pekerja mandiri/informal', i:'calculator' },
    pmi:{ t:'Hitung iuran pekerja migran', i:'calculator' }, program:{ t:'Klaim & manfaat', i:'shield' }, kontak:{ t:'Tanya petugas', i:'headset' } };
  var SEG_OF = { pu:'pu', bpu:'bpu', pmi:'pmi' };
  SH.recent = {
    /* hanya halaman yang masih ada (riwayat lama bisa berisi halaman yang sudah dihapus) */
    list: function(){ var a = SH.store.get('sh-recent', []); return Array.isArray(a) ? a.filter(function(x){ return x && PAGE_META[x.p]; }) : []; },
    /* catat halaman ini; label/URL boleh diganti (mis. topik SIPP yang sedang dibuka) */
    touch: function(o){
      o = o || {};
      var m = PAGE_META[page]; if(!m || page === 'home' || page === 'status' || page === '404') return;
      var file = location.pathname.split('/').pop() || SH.url(page);
      var entry = { p:page, t:o.t || m.t, i:o.i || m.i, u:o.u || (file + location.search + location.hash), ts:Date.now() };
      var a = SH.recent.list().filter(function(x){ return x && x.p !== page; });
      a.unshift(entry); SH.store.set('sh-recent', a.slice(0, 6));
      if(SEG_OF[page]) SH.store.set('sh-segmen', SEG_OF[page]);
    }
  };

  /* ---------- lompat ke elemen (tautan #…) ----------
     Posisi mendarat konsisten di semua perangkat: jarak atas diatur satu variabel CSS
     (--anchor-offset). Setelah font & gambar selesai dimuat, posisi disetel ulang sekali
     agar pergeseran tata letak tidak membuat target bergeser — kecuali pengguna sudah menggulir. */
  SH.jumpTo = function(el, opt){
    if(!el) return;
    opt = opt || {};
    var de = document.documentElement;
    function go(){ var prev = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; el.scrollIntoView({ block:'start' }); de.style.scrollBehavior = prev; }
    if(el.classList.contains('sh-rv')) el.classList.add('sh-in');
    go();
    if(opt.settle === false) return;
    var moved = false, EV = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    function stop(){ moved = true; off(); }
    function off(){ EV.forEach(function(t){ window.removeEventListener(t, stop, true); }); }
    EV.forEach(function(t){ window.addEventListener(t, stop, { capture:true, passive:true }); });
    var waits = [];
    if(document.fonts && document.fonts.ready) waits.push(document.fonts.ready.catch(function(){}));
    if(document.readyState !== 'complete') waits.push(new Promise(function(r){ window.addEventListener('load', r, { once:true }); }));
    Promise.all(waits).then(function(){
      requestAnimationFrame(function(){ if(!moved) go(); });
      setTimeout(function(){ if(!moved) go(); off(); }, 400);
    });
  };

  /* ---------- efek muncul saat digulir ----------
     Hanya di layar lebar dengan mouse (desktop) dan bila gerak diizinkan. Di ponsel konten
     selalu langsung terlihat — tidak ada area kosong saat menggulir cepat, dan posisi
     tautan #… tidak bergeser. Halaman yang dibuka dengan #… juga tidak memakai efek ini. */
  SH.revealOn = SH.motion && mq('(min-width: 960px) and (hover: hover) and (pointer: fine)');
  SH.reveal = function(els){
    if(!SH.revealOn || !('IntersectionObserver' in window) || location.hash) return;
    var io = SH._io || (SH._io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('sh-in'); io.unobserve(en.target); } });
    }, { rootMargin:'0px 0px -4% 0px', threshold:0.01 }));
    var vh = window.innerHeight || 800;
    Array.prototype.forEach.call(els || [], function(el){
      if(!el || el.classList.contains('sh-rv')) return;
      if(el.getBoundingClientRect().top < vh * 0.92) return;   // yang sudah terlihat tidak dianimasikan
      el.classList.add('sh-rv'); io.observe(el);
    });
  };
  /* tautan # di halaman yang sama: target langsung ditampilkan sebelum digulir */
  window.addEventListener('hashchange', function(){
    var h = decodeURIComponent(location.hash.slice(1)), el = h && document.getElementById(h);
    if(el && el.classList.contains('sh-rv')) el.classList.add('sh-in');
  });

  /* Tautan kanal resmi dari konfigurasi: <a data-link="kunci"> → SITE_CONFIG.links[kunci] */
  SH.applyLinks = function(root){
    (root || document).querySelectorAll('[data-link]').forEach(function(a){
      var u = SH.link(a.getAttribute('data-link'));
      if(u) a.setAttribute('href', u);
    });
  };

  /* ---------- event bersama ---------- */
  document.addEventListener('click', function(e){
    var s = e.target.closest('[data-sh-search]');
    if(s){ e.preventDefault(); SH.openSearch(); return; }
    var k = e.target.closest('[data-sh-konsul]');
    if(k){ e.preventDefault(); SH.konsultasi.open({ konteks: k.getAttribute('data-sh-konsul') || '' }); return; }
    var w = e.target.closest('[data-sh-wa]');
    if(w){ e.preventDefault(); SH.openWhatsApp(w.getAttribute('data-sh-wa') || 'Halo Bapak/Ibu, saya memerlukan bantuan informasi layanan BPJS Ketenagakerjaan.'); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    if(LB && LB.classList.contains('open')) SH.lembar.tutup();
    else if(sp && sp.classList.contains('open')) SH.closeSearch();
  });

  renderHeader();
  renderMenu5();
  SH.ready(function(){
    renderFooter();
    SH.applyLinks();
    SH.recent.touch();
    // ?konsultasi=1 (mis. dari QR atau poster) langsung membuka formulir Konsultasi Langsung
    if(SH.param('konsultasi') === '1') setTimeout(function(){ SH.konsultasi.open({ konteks:'Dibuka dari tautan/QR konsultasi' }); }, 250);
  });
})();
