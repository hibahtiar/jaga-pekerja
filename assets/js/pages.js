/* =====================================================================
   HALAMAN KONTEN — dirender dari data/konten.js, data/program.js,
   data/peraturan.js, data/layanan.js, dan SITE_CONFIG. Satu berkas untuk semua halaman;
   renderer dipilih dari <body data-page="…">.
   Isi teks diubah di folder data/, bukan di sini.
   ===================================================================== */
(function(){
  'use strict';
  var SH = window.SH, C = SH.config, K = window.KONTEN || {}, PG = window.PROGRAM_BPJSTK || { program:[], segmen:[], iuran:{} };
  var esc = SH.esc, I = SH.icon, R = {};

  var TITLES = { program:'Info program', simulasi:'Hitung iuran', kontak:'Tanya petugas', status:'Status konten' };
  /* simulator untuk setiap segmen (pengganti halaman segmen yang dihapus) */
  var SIM_OF = { pu:{ page:'pu', label:'Hitung iuran PU' }, bpu:{ page:'bpu', label:'Hitung iuran BPU' },
    jakon:{ page:'pu', query:{ view:'konstruksi' }, label:'Hitung iuran proyek' }, pmi:{ page:'pmi', label:'Hitung iuran PMI' } };
  /* 'skala' = wajib atau boleh ditambah tergantung skala usaha (Penerima Upah: JHT & JP) */
  var BADGE = { wajib:'Wajib', pilihan:'Pilihan', otomatis:'Otomatis', skala:'Sesuai skala usaha', '':'—' };
  var BADGE_SHORT = { skala:'Sesuai skala' };
  function progById(id){ return PG.program.filter(function(p){ return p.id === id; })[0]; }

  /* ---------- potongan HTML ---------- */
  function bullets(list){
    return list && list.length ? '<ul class="sh-bullets">' + list.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '';
  }
  function checklist(list){
    return list && list.length ? '<ul class="sh-checklist">' + list.map(function(x){ return '<li>' + I('check') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' : '';
  }
  function btn(o, cls){
    if(!SH.href(o)) return '<span class="sh-chip">' + esc(o.label) + '</span>';
    return '<a class="sh-btn ' + (cls || 'is-outline') + ' is-small"' + SH.aAttrs(o) + '>' + esc(o.label) + ' ' + I(SH.isExternal(o) ? 'external' : 'arrow', 'xs') + '</a>';
  }
  function btnRow(list, firstCls){
    return list && list.length ? '<div class="sh-btn-row">' + list.map(function(o, i){ return btn(o, i === 0 && firstCls ? firstCls : 'is-outline'); }).join('') + '</div>' : '';
  }
  function sectionHead(title, sub, more, id){
    return '<div class="sh-section-head"><div><h2 class="sh-h2"' + (id ? ' id="' + id + '"' : '') + '>' + esc(title) + '</h2>' + (sub ? '<p class="sh-sub">' + sub + '</p>' : '') + '</div>' +
      (more ? '<a href="' + esc(more.href) + '">' + esc(more.label) + ' →</a>' : '') + '</div>';
  }
  /* pintu beranda & 404: {q, label, desc, ikon, page, primary} */
  function door(o){
    return '<a class="sh-door' + (o.primary ? ' is-main' : '') + '"' + SH.aAttrs(o) + '>' +
      '<span class="ic">' + I(o.ikon || 'arrow') + '</span>' +
      '<span><span class="q">' + esc(o.q) + '</span><span class="ttl">' + esc(o.label) + '</span>' + (o.desc ? '<span class="desc">' + esc(o.desc) + '</span>' : '') + '</span>' +
      '<span class="arw">' + I('arrow', 'sm') + '</span></a>';
  }
  var DOORS = [
    { q:'Berapa iurannya?', label:'Hitung iuran', desc:'Karyawan, pekerja mandiri, proyek, dan migran.', ikon:'calculator', page:'simulasi', primary:true },
    { q:'Harus klik apa di SIPP?', label:'Panduan SIPP', desc:'Langkah bergambar untuk HRD.', ikon:'monitor', page:'sipp' },
    { q:'Mau dibantu orang?', label:'Tanya petugas', desc:'Tinggalkan nomor HP, kami yang menghubungi.', ikon:'headset', page:'kontak' }
  ];
  /* baris daftar: {label, desc, note, ikon, code, badge, page|ext|url} */
  function item(o){
    var ext = SH.isExternal(o), u = SH.href(o);
    var ic = o.code ? '<span class="ic code">' + esc(o.code) + '</span>' : '<span class="ic">' + I(o.ikon || 'chevron', 'sm') + '</span>';
    var body = '<span class="body"><span class="t">' + esc(o.label) + (o.badge ? ' ' + o.badge : '') + '</span>' +
      (o.desc ? '<span class="d">' + esc(o.desc) + '</span>' : '') + (o.note ? '<span class="n">' + o.note + '</span>' : '') + '</span>';
    if(!u) return '<div class="sh-item">' + ic + body + '</div>';
    return '<a class="sh-item"' + SH.aAttrs(o) + '>' + ic + body + '<span class="chev">' + I(ext ? 'external' : 'chevron', 'xs') + '</span></a>';
  }
  function list(items){ return items && items.length ? '<div class="sh-list">' + items.map(item).join('') + '</div>' : ''; }
  function badge(v, short){
    if(!v) return '<span class="sh-badge tidak"><span aria-hidden="true">—</span><span class="sh-sr">Tidak tersedia</span></span>';
    return '<span class="sh-badge ' + v + '">' + ((short && BADGE_SHORT[v]) || BADGE[v]) + '</span>';
  }
  function noteBox(html, warn){ return '<div class="' + (warn ? 'sh-warn' : 'sh-note') + '">' + I(warn ? 'alert' : 'info', 'sm') + '<div>' + html + '</div></div>'; }
  /* lompat ke elemen (SH.jumpTo menyetel ulang posisi setelah font & gambar termuat) */
  function jumpTo(el){ SH.jumpTo(el); }
  function ago(ts){
    var m = Math.round((Date.now() - (ts || 0)) / 60000);
    if(m < 2) return 'Baru saja'; if(m < 60) return m + ' menit lalu';
    var h = Math.round(m / 60); if(h < 24) return h + ' jam lalu';
    var d = Math.round(h / 24); return d === 1 ? 'Kemarin' : d + ' hari lalu';
  }


  /* ---------- matriks program × segmen ---------- */
  function matrix(){
    var segs = PG.segmen, progs = PG.program;
    return '<div class="sh-matrix-wrap"><table class="sh-matrix"><caption class="sh-sr">Program yang dapat diikuti setiap segmen peserta</caption>' +
      '<thead><tr><th scope="col">Program</th>' + segs.map(function(s){ var sim = SIM_OF[s.id]; return '<th scope="col"><a' + SH.aAttrs(sim) + ' title="' + esc(s.nama + ': ' + sim.label) + '">' + esc(s.kode) + '</a></th>'; }).join('') + '</tr></thead><tbody>' +
      progs.map(function(p){
        return '<tr><th scope="row"><a href="' + esc(SH.url('program', null, p.id)) + '">' + esc(p.kode) + '<small>' + esc(p.nama.replace('Jaminan ', '')) + '</small></a></th>' +
          segs.map(function(s){ return '<td>' + badge((s.program || {})[p.id] || '', true) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>' +
      '<div class="sh-matrix-legend"><span>' + badge('wajib') + ' harus diikuti</span>' +
        (hasSkala ? '<span>' + badge('skala', true) + ' wajib atau boleh ditambah, tergantung <a href="' + esc(SH.url('program', null, 'skala-usaha')) + '">skala usaha</a></span>' : '') +
        '<span>' + badge('pilihan') + ' boleh ditambah</span><span>' + badge('otomatis') + ' tanpa iuran tambahan</span></div></div>';
  }
  var hasSkala = PG.segmen.some(function(s){ return Object.keys(s.program || {}).some(function(k){ return s.program[k] === 'skala'; }); });

  /* ---------- Penerima Upah: program wajib menurut skala usaha (data: PROGRAM_BPJSTK.skalaUsaha) ---------- */
  function skalaHtml(){
    var S = PG.skalaUsaha; if(!S || !S.baris) return '';
    var ids = S.program || ['jkk','jkm','jht','jp'];
    return '<div class="sh-skala">' + S.baris.map(function(r){
      return '<div class="sh-skala-row"><div><strong>' + esc(r.skala) + '</strong></div>' +
        '<div class="sh-skala-progs">' + ids.map(function(id){
          var p = progById(id), w = r.wajib.indexOf(id) >= 0;
          if(!p) return '';
          return '<span class="' + (w ? 'is-w' : 'opt') + '">' + (w ? I('check', 'xs') : '+') + esc(p.kode) + '<i class="sh-sr">' + (w ? ' wajib' : ' boleh ditambah') + '</i></span>';
        }).join('') + '</div></div>';
    }).join('') +
    '<div class="sh-skala-foot"><b>' + I('check', 'xs') + ' = wajib</b> · <b>+ = boleh ditambah</b>. ' + SH.statusBadge(S.status, S.diperiksa) +
      '<details class="sh-disclosure" style="margin-top:10px"><summary>Kriteria skala usaha</summary><div class="sh-disclosure-body">' +
        S.baris.map(function(r){ return r.acuan ? '<p style="margin:0 0 8px"><strong>' + esc(r.skala) + ':</strong> ' + esc(r.acuan) + '</p>' : ''; }).join('') +
        (S.catatan ? '<p class="sh-sub" style="margin:0">' + esc(S.catatan) + '</p>' : '') + SH.sourceHtml(S.sumber, 'Dasar') +
      '</div></details></div></div>';
  }

  /* ---------- halaman Program: pemilih menempel + penanda program yang sedang dibaca ---------- */
  function progSwitch(app){
    var nav = app.querySelector('.sh-progswitch'); if(!nav) return;
    var chips = {}, secs = [];
    nav.querySelectorAll('[data-prog-chip]').forEach(function(c){ chips[c.getAttribute('data-prog-chip')] = c; });
    PG.program.forEach(function(p){ var s = document.getElementById(p.id); if(s) secs.push(s); });
    var cur = null, ticking = false;
    function set(id){
      if(id === cur) return; cur = id;
      Object.keys(chips).forEach(function(k){ if(k === id) chips[k].setAttribute('aria-current', 'true'); else chips[k].removeAttribute('aria-current'); });
      var c = chips[id];
      if(c && nav.scrollWidth > nav.clientWidth){
        var left = Math.max(0, c.offsetLeft - (nav.clientWidth - c.offsetWidth) / 2);
        try{ nav.scrollTo({ left:left, behavior:SH.motion ? 'smooth' : 'auto' }); }catch(e){ nav.scrollLeft = left; }
      }
    }
    function update(){
      ticking = false;
      var top = parseFloat(getComputedStyle(nav).top) || 0, nr = nav.getBoundingClientRect();
      nav.classList.toggle('is-stuck', nr.top <= top + 1 && window.scrollY > 0);
      var line = Math.max(nr.bottom + 24, (window.innerHeight || 700) * 0.35), id = null;
      secs.forEach(function(s){ if(s.getBoundingClientRect().top <= line) id = s.id; });
      set(id);
    }
    window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(update); } }, { passive:true });
    window.addEventListener('resize', update);
    update();
  }


  /* =================================================================
     BERANDA: kotak Cari di tengah, tiga pintu, Lanjutkan
     ================================================================= */
  R.home = function(app){
    var hero = document.getElementById('heroSearch');
    if(hero){
      var input = document.getElementById('searchInput'), chips = document.getElementById('heroChips'), clear = hero.querySelector('.sh-clear');
      chips.innerHTML = '<span class="sh-chips-pre">Sering dicari:</span>' + SH.popularChips(true);
      if(SH.initSiteSearch) SH.initSiteSearch({ form:'homeSearch', input:'searchInput', results:'results', root:hero,
        onRender:function(out){ chips.hidden = !!(out && out.query && out.query.trim()); } });
      SH.attachVoice(hero.querySelector('.sh-mic'), input, document.getElementById('heroListen'));
      input.addEventListener('input', function(){ clear.hidden = !input.value; });
      clear.addEventListener('click', function(){ input.value = ''; input.dispatchEvent(new Event('input', { bubbles:true })); input.focus(); });
      if(input.value) clear.hidden = false;
    }
    var recent = SH.recent.list().slice(0, 3);
    app.innerHTML =
      '<section class="sh-section" style="margin-top:28px" aria-labelledby="doorTitle">' + sectionHead('Mulai dari kebutuhan Anda', '', null, 'doorTitle') +
        '<div class="sh-doors">' + DOORS.map(door).join('') + '</div>' +
        (recent.length ? '<div class="sh-recent" style="margin-top:14px" aria-label="Terakhir dibuka"><span>Terakhir dibuka:</span>' + recent.map(function(r){
          return '<a class="sh-chip" href="' + esc(r.u) + '" title="' + esc(ago(r.ts)) + '">' + I(r.i || 'history', 'xs') + esc(r.t) + '</a>';
        }).join('') + '</div>' : '') +
      '</section>';
  };

  /* =================================================================
     INFO PROGRAM: siapa ikut apa, skala usaha, 5 program, dasar hukum
     (menggantikan halaman Program, Segmen Peserta, dan Peraturan)
     ================================================================= */
  var HUKUM = window.PERATURAN || { items:[], programs:{} };
  function hukumHtml(){
    if(!(HUKUM.items || []).length) return '';
    return '<section class="sh-section sh-anchor" id="dasar-hukum" aria-label="Dasar hukum">' +
      '<details class="sh-disclosure" id="dhBox"><summary>Dasar hukum (' + HUKUM.items.length + ' peraturan)</summary><div class="sh-disclosure-body">' +
        '<div class="sh-chips" role="group" aria-label="Saring menurut program">' +
          [''].concat(Object.keys(HUKUM.programs)).map(function(k){
            return '<button type="button" class="sh-chip" data-prog="' + k + '" aria-pressed="false">' + esc(k ? HUKUM.programs[k] : 'Semua') + '</button>';
          }).join('') + '</div>' +
        '<div id="perList" class="sh-hukum"></div>' +
        '<p class="sh-sub" style="margin:10px 0 0">Ringkasan bukan pengganti teks resmi.' + (HUKUM.diperiksa ? ' Tautan diperiksa ' + esc(SH.fmtDate(HUKUM.diperiksa)) + '.' : '') + '</p>' +
      '</div></details></section>';
  }
  function hukumInit(app){
    var box = document.getElementById('dhBox'); if(!box) return;
    var prog = SH.param('program') || '';
    if(!HUKUM.programs[prog]) prog = '';
    function draw(){
      app.querySelectorAll('[data-prog]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-prog') === prog ? 'true' : 'false'); });
      var items = HUKUM.items.filter(function(it){ return !prog || it.program.indexOf(prog) >= 0; });
      document.getElementById('perList').innerHTML = items.map(function(it){
        return '<div class="sh-hukum-item"><strong>' + esc(it.nomor) + '</strong><span>' + esc(it.judul) + '</span>' +
          '<small>' + esc(it.ringkas) + '</small>' +
          ((it.tautan || []).length ? '<span class="sh-hukum-links">' + it.tautan.map(function(t){ return '<a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.label) + ' ' + I('external', 'xs') + '</a>'; }).join('') + '</span>' : '') +
        '</div>';
      }).join('') || '<div class="sh-empty">Belum ada peraturan untuk program ini.</div>';
    }
    function open(p){
      if(p != null) prog = HUKUM.programs[p] ? p : '';
      draw(); box.open = true;
      setTimeout(function(){ jumpTo(document.getElementById('dasar-hukum')); }, 0);
    }
    app.addEventListener('click', function(e){
      var b = e.target.closest('[data-prog]');
      if(b){ prog = b.getAttribute('data-prog'); draw(); return; }
      var h = e.target.closest('[data-hukum]');
      if(h){ e.preventDefault(); open(h.getAttribute('data-hukum')); }
    });
    draw();
    if(prog || location.hash === '#dasar-hukum') open();
  }
  /* ikon program V7 (assets/img/ilustrasi-v7/ikon-<id>.webp); program lain memakai ikon garis */
  var PROG_IKON = { jkk:1, jkm:1, jht:1, jp:1, jkp:1 };
  function progIcon(p, small){
    if(!PROG_IKON[p.id]) return small ? '' : '<span class="ic">' + I(p.ikon) + '</span>';
    var s = small ? 20 : 52;
    return '<img class="picon" src="' + esc((SH.base || '') + 'assets/img/ilustrasi-v7/ikon-' + p.id + '.webp') + '" alt="" width="' + s + '" height="' + s + '" loading="lazy" decoding="async">';
  }
  R.program = function(app){
    var S = PG.skalaUsaha;
    app.innerHTML =
      '<nav class="sh-chips sh-progswitch" aria-label="Pilih program">' + PG.program.map(function(p){
        return '<a class="sh-chip" href="#' + esc(p.id) + '" data-prog-chip="' + esc(p.id) + '">' + progIcon(p, true) + esc(p.kode) + ' · ' + esc(p.nama.replace('Jaminan ', '')) + '</a>';
      }).join('') + '</nav>' +
      '<section class="sh-section" aria-labelledby="mxTitle">' + sectionHead('Siapa ikut program apa?', 'Ketuk kode segmen untuk menghitung iurannya.', null, 'mxTitle') +
        matrix() + '<p class="sh-sub" style="margin-top:10px">Karyawan tetap perusahaan konstruksi (staf kantor, admin) termasuk <b>Penerima Upah</b>.</p></section>' +
      (S ? '<section class="sh-section sh-anchor" id="skala-usaha" aria-labelledby="skTitle">' + sectionHead(S.judul, esc(S.sub || ''), null, 'skTitle') + skalaHtml() + '</section>' : '') +
      PG.program.map(function(p){
        var segs = PG.segmen.filter(function(s){ return (s.program || {})[p.id]; });
        var iur = PG.segmen.filter(function(s){ return (p.iuran || {})[s.id]; });
        var hukum = (HUKUM.items || []).some(function(it){ return it.program.indexOf(p.id) >= 0; });
        return '<section class="sh-card sh-progcard sh-anchor" id="' + esc(p.id) + '">' +
          '<div class="sh-block-head"><div class="sh-prog-head">' + progIcon(p) + '<div><div class="code">' + esc(p.kode) + '</div><h2 class="sh-h2">' + esc(p.nama) + '</h2></div></div>' + SH.statusBadge(p.status, p.diperiksa) + '</div>' +
          '<p>' + esc(p.singkat) + '</p>' + bullets(p.manfaat) +
          '<details class="sh-disclosure"><summary>Siapa yang ikut' + (iur.length ? ', iuran,' : '') + ' & sumber</summary><div class="sh-disclosure-body">' +
            '<div class="sh-prog-for" style="margin-top:0">' + segs.map(function(s){ return '<a' + SH.aAttrs(SIM_OF[s.id]) + '>' + esc(s.nama) + ' ' + badge(s.program[p.id]) + '</a>'; }).join('') + '</div>' +
            (iur.length ? '<div class="sh-iuran">' + iur.map(function(s){ return '<div><b>' + esc(s.kode) + '</b><span>' + esc(p.iuran[s.id]) + '</span></div>'; }).join('') + '</div>' : '') +
            SH.sourceHtml(p.sumber) +
          '</div></details>' +
          '<div class="sh-btn-row">' +
            btn({ label:'Cara klaim ' + p.kode, page:'home', query:{ q:(p.klaim && p.klaim.q) || 'klaim ' + p.kode.toLowerCase() } }, 'is-primary') +
            btn({ label:'Hitung iuran', page:'simulasi' }) +
            (hukum ? '<a class="sh-btn is-outline is-small" href="#dasar-hukum" data-hukum="' + esc(p.id) + '">Dasar hukum ' + I('arrow', 'xs') + '</a>' : '') +
          '</div>' +
        '</section>';
      }).join('') +
      hukumHtml();
    progSwitch(app);
    hukumInit(app);
  };

  /* =================================================================
     SIMULASI (hub)
     ================================================================= */
  /* ---------- cara bayar iuran (data: KONTEN.bayarIuran) — tampil di simulasi.html#bayar-iuran ---------- */
  function bayarHtml(){
    var B = K.bayarIuran; if(!B || !(B.langkah || []).length) return '';
    var dir = (SH.base || '') + 'assets/tutorial/', n = B.langkah.length;
    var qrisAt = B.langkah.map(function(l){ return !!l.qris; }).indexOf(true);
    function shot(src, alt){
      return '<a class="pb-shot" href="' + esc(dir + src) + '" target="_blank" rel="noopener" aria-label="Perbesar gambar: ' + esc(alt) + '">' +
        '<img src="' + esc(dir + src) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async" width="560" height="700"></a>';
    }
    var dots = B.langkah.map(function(l, i){ return '<button type="button" class="pb-dot' + (l.qris ? ' is-qris' : '') + '" data-pb-go="' + i + '" aria-label="Langkah ' + (i + 1) + ': ' + esc(l.judul) + '"></button>'; }).join('');
    return '<section class="sh-section sh-anchor pb" id="bayar-iuran" aria-labelledby="pbTitle">' +
      sectionHead(B.judul, esc(B.ringkas), null, 'pbTitle') +
      '<div class="sh-card is-accent pb-intro">' +
        '<div class="pb-qris"><span class="pb-qris-badge">QRIS</span><div><strong>Paling mudah: bayar dengan QRIS</strong>' +
          '<small>Bisa dari hampir semua aplikasi bank dan e-wallet. Langkah ' + (qrisAt + 1) + '–' + n + ' di bawah.</small></div></div>' +
        ((B.siapkan || []).length ? '<details class="sh-disclosure"><summary>Yang perlu disiapkan</summary><div class="sh-disclosure-body">' + checklist(B.siapkan) + '</div></details>' : '') +
        '<details class="sh-disclosure pb-kode"><summary>Format kode iuran per segmen</summary><div class="sh-disclosure-body">' +
          '<div class="sh-table-wrap"><table class="sh-table"><thead><tr><th>Segmen</th><th>Kode iuran</th></tr></thead><tbody>' +
          (B.kode || []).map(function(k){ return '<tr><td>' + esc(k.segmen) + '</td><td>' + esc(k.format) + '<br><code>' + esc(k.contoh) + '</code></td></tr>'; }).join('') +
          '</tbody></table></div>' +
          '<p class="sh-sub" style="margin:10px 0 0">Belum tahu kode iuran Anda? <button type="button" class="sh-linkbtn" data-sh-konsul="Cara bayar iuran: menanyakan kode iuran">Konsultasi Langsung</button> atau datangi kantor cabang.</p>' +
        '</div></details>' +
        '<div class="sh-btn-row"><a class="sh-btn is-primary"' + SH.aAttrs(B.kanal) + '>' + I('wallet', 'sm') + esc(B.kanal.label) + ' ' + I('external', 'xs') + '</a></div>' +
      '</div>' +
      '<div class="pb-stepper">' +
        '<div class="pb-bar"><span class="pb-count" aria-live="polite">Langkah <b data-pb-now>1</b> dari ' + n + '</span>' +
          '<span class="pb-nav"><button type="button" class="pb-arrow" data-pb-dir="-1" aria-label="Langkah sebelumnya">' + I('back', 'sm') + '</button>' +
          '<button type="button" class="pb-arrow" data-pb-dir="1" aria-label="Langkah berikutnya">' + I('arrow', 'sm') + '</button></span></div>' +
        '<ol class="pb-track" tabindex="0" aria-label="Langkah pembayaran, geser ke samping">' + B.langkah.map(function(l, i){
          return '<li class="pb-step' + (l.qris ? ' is-qris' : '') + '">' +
            shot(l.gambar, 'Langkah ' + (i + 1) + ': ' + l.judul) +
            '<div class="pb-text"><div class="pb-num"><span>' + (i + 1) + '</span>' + (l.qris ? '<em>QRIS</em>' : '') + '</div>' +
            '<h3>' + esc(l.judul) + '</h3><p>' + esc(l.teks) + '</p></div></li>';
        }).join('') + '</ol>' +
        '<div class="pb-dots">' + dots + '</div>' +
      '</div>' +
      ((B.tipsQris || []).length ? '<details class="sh-disclosure pb-tips"><summary>Tips bayar dengan QRIS</summary><div class="sh-disclosure-body">' + bullets(B.tipsQris) + '</div></details>' : '') +
      (B.metodeLain ? '<details class="sh-disclosure pb-lain"><summary>Metode lain: mobile banking, internet banking, bank</summary><div class="sh-disclosure-body pb-lain-body">' +
          shot(B.metodeLain.gambar, 'Pilihan metode pembayaran lain') +
          '<div><p style="margin-top:0">' + esc(B.metodeLain.teks) + '</p>' +
          (B.metodeLain.grup || []).map(function(g){ return '<p class="pb-grup"><strong>' + esc(g.judul) + '</strong><span>' + esc(g.isi) + '</span></p>'; }).join('') +
          (B.metodeLain.catatan ? '<p class="sh-sub">' + esc(B.metodeLain.catatan) + '</p>' : '') + '</div>' +
        '</div></details>' : '') +
      (B.keamanan ? SH.safe(esc(B.keamanan)) : '') +
      '<div class="sh-block-head" style="margin-top:6px">' + SH.statusBadge(B.status, B.diperiksa) + '</div>' +
      SH.sourceHtml(B.sumber) +
    '</section>';
  }
  function bayarInit(root){
    var sec = root.querySelector('#bayar-iuran'); if(!sec) return;
    var track = sec.querySelector('.pb-track'), items = [].slice.call(track.children);
    var dots = [].slice.call(sec.querySelectorAll('.pb-dot')), now = sec.querySelector('[data-pb-now]');
    var prev = sec.querySelector('[data-pb-dir="-1"]'), next = sec.querySelector('[data-pb-dir="1"]');
    function cur(){
      var x = track.scrollLeft, best = 0, d = 1e9;
      items.forEach(function(it, i){ var dd = Math.abs(it.offsetLeft - track.offsetLeft - x); if(dd < d){ d = dd; best = i; } });
      return best;
    }
    function go(i){
      i = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ left:items[i].offsetLeft - track.offsetLeft, behavior:'smooth' });
    }
    function sync(){
      var i = cur(), end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      var vis = Math.max(1, Math.floor((track.clientWidth + 12) / ((items[0].offsetWidth || 1) + 12)));
      if(end) i = Math.max(i, items.length - vis);
      now.textContent = vis > 1 ? (i + 1) + '–' + Math.min(items.length, i + vis) : (i + 1);
      dots.forEach(function(d, k){ d.classList.toggle('is-on', k === i); d.setAttribute('aria-current', k === i ? 'step' : 'false'); });
      prev.disabled = track.scrollLeft <= 4; next.disabled = end;
    }
    var t; track.addEventListener('scroll', function(){ clearTimeout(t); t = setTimeout(sync, 60); }, { passive:true });
    sec.addEventListener('click', function(e){
      var a = e.target.closest('[data-pb-dir]'); if(a){ go(cur() + (+a.getAttribute('data-pb-dir'))); return; }
      var g = e.target.closest('[data-pb-go]'); if(g) go(+g.getAttribute('data-pb-go'));
    });
    track.addEventListener('keydown', function(e){
      if(e.key === 'ArrowRight'){ e.preventDefault(); go(cur() + 1); }
      if(e.key === 'ArrowLeft'){ e.preventDefault(); go(cur() - 1); }
    });
    window.addEventListener('resize', sync);
    sync();
  }


  R.simulasi = function(app){
    var S = K.simulasi || {}, segs = S.segmen || [], P = S.pertanyaan || { opsi:[] }, by = {};
    segs.forEach(function(s){ by[s.id] = s; });
    var ICON = { pu:'building', bpu:'user', jakon:'helmet', pmi:'plane' };
    app.innerHTML =
      '<section class="sh-section" style="margin-top:4px" aria-labelledby="simQ">' + sectionHead(P.judul, '', null, 'simQ') +
        '<div class="sh-simcards">' + P.opsi.map(function(o){
          var s = by[o.ke]; if(!s) return '';
          return '<a class="sh-simcard"' + SH.aAttrs({ page:s.page, query:s.query }) + '>' +
            (function(a){ return '<span class="art"><img src="' + esc(a.src) + '" alt="" width="' + a.w + '" height="' + a.h + '" loading="lazy" decoding="async"></span>'; })(SH.artInfo(s.id)) +
            '<span class="tx"><small class="seg">' + I(ICON[s.id], 'xs') + esc(s.label) + '</small><strong>' + esc(o.label) + '</strong>' +
              '<small class="ex">Contoh: ' + esc(s.contoh) + '</small>' +
              '<span class="go">Mulai hitung ' + I('arrow', 'xs') + '</span></span></a>';
        }).join('') + '</div></section>' +
      '<section class="sh-section" id="cari" aria-labelledby="simCari">' + sectionHead('Belum yakin? Ketik usaha atau pekerjaan', '', null, 'simCari') +
        '<div id="simSearchWrap"><form class="sh-search" id="simSearch" role="search" action="' + SH.url('simulasi') + '" method="get">' + I('search') +
          '<label class="sh-sr" for="simInput">Cari jenis usaha atau pekerjaan</label>' +
          '<input id="simInput" name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Contoh: bengkel las, ojol, kontraktor"><button type="submit" class="sh-go">Cari</button></form>' +
        '<div id="simResults" aria-live="polite"></div></div></section>' +
      bayarHtml() +
      '<p class="sh-sub">Hasil hitung adalah perkiraan. Besaran resmi mengikuti tagihan dari kanal resmi.</p>';
    if(SH.initSiteSearch) SH.initSiteSearch({ form:'simSearch', input:'simInput', results:'simResults', root:document.getElementById('simSearchWrap') });
    bayarInit(app);
  };


  /* =================================================================
     TANYA PETUGAS: Konsultasi Langsung, kantor cabang, kanal resmi
     ================================================================= */
  R.kontak = function(app){
    var o = C.office || {}, ct = C.contact || {}, cc = ct.callCenter || '175';
    var hasOffice = !!(o.name || o.address || o.hours || o.mapsUrl);
    var rows = [
      o.address ? ['pin', 'Alamat', esc(o.address)] : null,
      o.hours ? ['clock', 'Jam layanan', esc(o.hours)] : null,
      o.phone ? ['phone', 'Telepon', '<a href="tel:' + esc(String(o.phone).replace(/[^\d+]/g, '')) + '">' + esc(o.phone) + '</a>'] : null
    ].filter(Boolean);
    var CHANNELS = [
      { ikon:'phone', label:'Contact Center ' + cc, desc:'Telepon layanan resmi', url:'tel:' + cc },
      { ikon:'globe', label:'Situs resmi', desc:'bpjsketenagakerjaan.go.id', ext:'officialSite' },
      { ikon:'smartphone', label:'Aplikasi JMO', desc:'Untuk peserta', page:'home', query:{ q:'aplikasi jmo' } },
      { ikon:'wallet', label:'Lapak Asik', desc:'Klaim online', ext:'lapakAsik' },
      { ikon:'search', label:'Lacak status klaim', ext:'trackingKlaim' },
      { ikon:'monitor', label:'SIPP Online', desc:'Untuk perusahaan', ext:'sipp' },
      { ikon:'helmet', label:'E-Jakon', desc:'Proyek konstruksi', ext:'ejakon' },
      { ikon:'plane', label:'Portal PMI', desc:'Pekerja migran', ext:'pmiPortal' },
      { ikon:'briefcase', label:'SIAPkerja (Kemnaker)', desc:'Lapor PHK dan klaim JKP', ext:'siapKerja' }
    ];
    var MAIN = CHANNELS.slice(0, 3).concat([CHANNELS[5]]), OTHER = CHANNELS.filter(function(c){ return MAIN.indexOf(c) < 0; });
    function tile(o){
      return '<a' + SH.aAttrs(o) + '><span class="ic">' + I(o.ikon, 'sm') + '</span><span class="tx">' + esc(o.label) + (o.desc ? '<small>' + esc(o.desc) + '</small>' : '') + '</span>' +
        '<span class="go">' + I(SH.isExternal(o) ? 'external' : 'chevron', 'xs') + '</span></a>';
    }
    app.innerHTML =
      '<div class="sh-kontak-grid">' +
      '<section class="sh-anchor" id="kantor">' +
        (hasOffice
          ? '<div class="sh-office">' +
              '<div class="sh-office-head"><span class="ic">' + I('building') + '</span><div><small>Kantor cabang</small><h3>' + esc(o.name || 'Kantor cabang') + '</h3></div></div>' +
              (rows.length ? '<dl class="sh-office-dl">' + rows.map(function(r){ return '<div><dt>' + I(r[0], 'sm') + esc(r[1]) + '</dt><dd>' + r[2] + '</dd></div>'; }).join('') + '</dl>' : '') +
              '<div class="sh-btn-row">' +
                (o.mapsUrl ? '<a class="sh-btn is-primary" href="' + esc(o.mapsUrl) + '" target="_blank" rel="noopener noreferrer">' + I('navigate', 'sm') + 'Petunjuk arah</a>' : '') +
                (o.address ? '<button type="button" class="sh-btn is-outline" data-copy-address>' + I('copy', 'sm') + 'Salin alamat</button>' : '') +
                '<a class="sh-btn is-outline"' + SH.aAttrs({ ext:'officeDirectory' }) + '>' + I('pin', 'sm') + 'Kantor lain ' + I('external', 'xs') + '</a>' +
              '</div>' +
            '</div>'
          : '<div class="sh-card" style="margin-top:0"><h2 class="sh-h2" style="margin-bottom:8px">Kantor cabang</h2><p><span class="sh-status draft">Belum diatur</span> Alamat kantor belum diisi pengelola. Gunakan direktori kantor resmi.</p>' + btnRow([{ label:'Direktori kantor resmi', ext:'officeDirectory' }], 'is-primary') + '</div>') +
      '</section>' +
      '<section class="sh-card sh-konsul-card sh-anchor" id="konsultasi"><span id="petugas"></span>' +
        '<div class="sh-kicker" style="margin-bottom:8px">Konsultasi Langsung</div>' +
        '<h2 class="sh-h2" style="margin:0 0 6px">Minta dihubungi</h2>' +
        '<p style="margin-top:0">Tinggalkan nomor HP, kami yang menghubungi lewat telepon atau WhatsApp' + (o.hours ? ' (' + esc(o.hours) + ')' : '') + '.</p>' +
        '<div class="sh-btn-row"><button type="button" class="sh-btn is-primary is-block" data-sh-konsul="Halaman Tanya petugas">' + I('headset', 'sm') + 'Konsultasi Langsung</button>' +
          (SH.hasWhatsApp() ? '<button type="button" class="sh-btn is-outline" data-sh-wa="">' + I('chat', 'sm') + 'Chat WhatsApp</button>' : '') +
          '<a class="sh-btn is-outline" href="tel:' + esc(cc) + '">' + I('phone', 'sm') + 'Telepon ' + esc(cc) + '</a></div>' +
        SH.safe('Cukup nomor HP. Jangan kirim NIK, KPJ, foto KTP/KK, rekening, OTP, atau kata sandi.') +
      '</section>' +
      '</div>' +
      '<section class="sh-section sh-anchor" id="kanal"><span id="kanal-resmi"></span>' +
        sectionHead('Kanal resmi BPJS Ketenagakerjaan', 'Transaksi dan data pribadi hanya di kanal resmi berakhiran <b>bpjsketenagakerjaan.go.id</b>.', null, 'kanalTitle') +
        '<div class="sh-linkgrid">' + MAIN.map(tile).join('') + '</div>' +
        '<details class="sh-disclosure"><summary>Kanal lain (' + OTHER.length + ')</summary><div class="sh-disclosure-body">' + list(OTHER) + '</div></details>' +
      '</section>';
    app.addEventListener('click', function(e){
      if(e.target.closest('[data-copy-address]')) SH.copyText((o.name ? o.name + ', ' : '') + o.address, 'Alamat kantor disalin.');
    });
  };

  /* =================================================================
     404: alamat halaman lama diarahkan ke pengganti yang setara
     ================================================================= */
  var PINDAH = {
    'daftar': { q:'daftar', hash:{ pu:'daftar perusahaan', bpu:'daftar bpu', jakon:'daftar proyek konstruksi', pmi:'daftar pmi' } },
    'klaim': { q:'klaim', hash:{ jht:'klaim jht', jkk:'klaim jkk', jkm:'klaim jkm', jp:'klaim jp', jkp:'klaim jkp' } },
    'jmo': { q:'aplikasi jmo', hash:{ akun:'aktivasi jmo', saldo:'cek saldo jht', 'klaim-jht':'klaim jht', status:'lacak status klaim' } },
    'formulir': { q:'formulir' },
    'administrasi-pekerja': { q:'tambah karyawan' },
    'segmen': { page:'program' },
    'peraturan': { page:'program', hash:'dasar-hukum', keepQuery:true },
    'segmen-pu': { page:'pu' }, 'segmen-bpu': { page:'bpu', keepQuery:true },
    'segmen-jakon': { page:'pu', query:{ view:'konstruksi' } }, 'segmen-pmi': { page:'pmi' },
    'sipp': { page:'sipp', keepHash:true }, 'mutasi-data': { page:'sipp', hash:'siklus' }
  };
  function pindahUrl(){
    var name = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html?$/i, '').toLowerCase();
    var m = PINDAH[name]; if(!m) return '';
    var h = decodeURIComponent(location.hash.slice(1));
    if(m.q) return SH.url('home', { q:(m.hash && m.hash[h]) || m.q });
    var q = Object.assign({}, m.query || {});
    if(m.keepQuery) new URLSearchParams(location.search).forEach(function(v, k){ q[k] = v; });
    return SH.url(m.page, q, m.keepHash ? h : m.hash);
  }
  R['404'] = function(app){
    var to = pindahUrl();
    if(to){ app.innerHTML = '<p class="sh-sub">Halaman ini sudah dipindahkan. Membuka penggantinya…</p>'; location.replace(to); return; }
    app.innerHTML =
      '<div id="nfWrap"><form class="sh-search" id="nfSearch" role="search" action="' + SH.url('home') + '" method="get">' + I('search') + '<label class="sh-sr" for="nfInput">Cari layanan</label>' +
        '<input id="nfInput" name="q" type="search" autocomplete="off" placeholder="Contoh: klaim JHT, daftar BPU, bengkel"><button type="submit" class="sh-go">Cari</button></form>' +
      '<div id="nfResults" aria-live="polite"></div></div>' +
      '<section class="sh-section"><div class="sh-doors">' + DOORS.map(door).join('') + '</div></section>';
    if(SH.initSiteSearch){
      SH.initSiteSearch({ form:'nfSearch', input:'nfInput', results:'nfResults', root:document.getElementById('nfWrap'), readUrl:false, updateUrl:false });
      var guess = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html?$/i, '').replace(/[-_]+/g, ' ').trim();
      if(guess && guess !== '404' && SH.siteSearch && SH.siteSearch.run){ document.getElementById('nfInput').value = guess; SH.siteSearch.run(guess); }
    }
  };

  /* =================================================================
     STATUS KONTEN (untuk pengelola)
     ================================================================= */
  R.status = function(app){
    var rows = [], ext = [], cards = [];
    function stat(section, label, status, href, date){ rows.push({ section:section, label:label, status:status || 'draf', href:href, date:date }); }
    PG.program.forEach(function(p){ stat('Program', p.kode + ' — ' + p.nama, p.status, SH.url('program', null, p.id), p.diperiksa); });
    PG.segmen.forEach(function(s){ stat('Segmen', s.nama + ' (' + s.kode + ')', s.status, SH.url('program'), s.diperiksa); });
    if(PG.skalaUsaha) stat('Program', 'Program wajib menurut skala usaha', PG.skalaUsaha.status, SH.url('program', null, 'skala-usaha'), PG.skalaUsaha.diperiksa);
    if(K.bayarIuran) stat('Hitung iuran', 'Cara bayar iuran (QRIS)', K.bayarIuran.status, SH.url('simulasi', null, 'bayar-iuran'), K.bayarIuran.diperiksa);
    /* kartu jawaban pencarian (data/layanan.js): kalimat jawaban baru tampil untuk umum setelah terverifikasi */
    ((window.LAYANAN_INDEX || {}).docs || []).forEach(function(d){
      if(!d.tombol) return;
      var href = SH.url('home', { q:d.kunci || d.judul });
      if(d.jawab) stat('Kartu jawaban', d.judul, d.status, href, d.diperiksa);
      cards.push({ d:d, href:href });
      d.tombol.forEach(function(t){ if(t.url) ext.push({ label:'Kartu ' + d.id + ' — ' + t.label, url:t.url }); });
    });
    ((window.PERATURAN || {}).items || []).forEach(function(it){ (it.tautan || []).forEach(function(t){ ext.push({ label:it.nomor + ' — ' + t.label, url:t.url }); }); });
    PG.program.concat(PG.segmen).forEach(function(x){ (x.sumber || []).forEach(function(s){ if(s.url) ext.push({ label:'Sumber ' + (x.kode || '') + ' — ' + s.label, url:s.url }); }); });
    Object.keys(C.links || {}).reverse().forEach(function(k){ if(C.links[k]) ext.unshift({ label:'links.' + k, url:C.links[k] }); });
    var seenU = {}; ext = ext.filter(function(x){ if(seenU[x.url]) return false; seenU[x.url] = 1; return true; });

    var ok = rows.filter(function(r){ return r.status === 'terverifikasi'; }).length;
    var o = C.office || {}, KS = C.konsultasi || {}, SIM = C.simulasi || {};
    var kCara = KS.appsScriptUrl ? 'Google Apps Script (email + rekap Sheets)' : (KS.emailTujuan ? 'FormSubmit → ' + KS.emailTujuan : '');
    /* [label, kunci, nilai, wajib?] — isian opsional yang kosong tidak dihitung kurang */
    var cfg = [
      ['Nama kantor cabang', 'office.name', o.name, 1], ['Alamat kantor', 'office.address', o.address, 1],
      ['Jam layanan', 'office.hours', o.hours, 1], ['Tautan Google Maps', 'office.mapsUrl', o.mapsUrl, 1],
      ['Konsultasi Langsung: cara kirim', 'konsultasi.appsScriptUrl / emailTujuan', kCara, 1],
      ['Telepon kantor (opsional)', 'office.phone', o.phone, 0],
      ['Nomor WhatsApp petugas (opsional)', 'contact.whatsappNumber', (C.contact || {}).whatsappNumber, 0],
      ['Batas upah minimal simulasi PU / BPU', 'simulasi.minUpahPU / minPenghasilanBPU', (SIM.minUpahPU ? SH.rupiah(SIM.minUpahPU) : '—') + ' / ' + (SIM.minPenghasilanBPU ? SH.rupiah(SIM.minPenghasilanBPU) : '—'), 0]
    ];
    var cfgNeed = cfg.filter(function(c){ return c[3]; }), cfgOk = cfgNeed.filter(function(c){ return c[2]; }).length;
    function table(headCells, bodyRows){ return '<div class="sh-table-wrap"><table class="sh-table"><thead><tr>' + headCells.map(function(h){ return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + bodyRows.join('') + '</tbody></table></div>'; }
    app.innerHTML =
      noteBox('Halaman ini untuk <strong>pengelola</strong>. Ringkasan dibuat otomatis dari berkas di folder <code>data/</code> dan <code>assets/js/site-config.js</code>.') +
      '<div class="sh-kv">' +
        '<div><small>Konten terverifikasi</small><b>' + ok + ' dari ' + rows.length + ' blok</b></div>' +
        '<div><small>Konfigurasi wajib (kantor & konsultasi)</small><b' + (cfgOk < cfgNeed.length ? ' class="unset"' : '') + '>' + cfgOk + ' dari ' + cfgNeed.length + ' terisi</b></div>' +
        '<div><small>Uji pencarian beranda</small><b id="testSummary">Menjalankan…</b></div>' +
      '</div>' +
      '<section class="sh-section"><h2 class="sh-h2">Konfigurasi</h2><p class="sh-sub">Ubah di <code>assets/js/site-config.js</code>.</p>' +
        table(['Isian','Kunci','Status'], cfg.map(function(c){
          return '<tr><td>' + esc(c[0]) + (c[2] && typeof c[2] === 'string' && c[2].length < 70 ? '<br><small class="sh-muted">' + esc(c[2]) + '</small>' : '') + '</td><td><code>' + esc(c[1]) + '</code></td><td>' +
            (c[2] ? '<span class="sh-status ok">Terisi</span>' : (c[3] ? '<span class="sh-status draft">Kosong</span>' : '<span class="sh-badge tidak">Kosong</span>')) + '</td></tr>';
        })) +
        (KS.emailTujuan && !KS.appsScriptUrl ? '<p class="sh-sub" style="margin-top:10px">Konsultasi Langsung memakai FormSubmit. Kirim satu permintaan uji dari website yang sudah online, lalu klik <b>Activate Form</b> di email yang masuk ke ' + esc(KS.emailTujuan) + '. Untuk rekap otomatis di Google Sheets, pakai <code>tools/konsultasi-apps-script.gs</code> (README bagian 11).</p>' : '') +
        '<div class="sh-btn-row"><button type="button" class="sh-btn is-soft is-small" data-sh-konsul="Uji dari halaman Status Konten">' + I('headset', 'xs') + 'Uji formulir Konsultasi Langsung</button></div>' +
      '</section>' +
      '<section class="sh-section"><h2 class="sh-h2">Status konten</h2><p class="sh-sub">Setelah dicek terhadap sumber resmi, ubah <code>status</code> menjadi <code>\'terverifikasi\'</code> dan isi <code>diperiksa</code> (YYYY-MM-DD) di <code>data/program.js</code>, <code>data/konten.js</code>, atau <code>data/layanan.js</code> (kartu jawaban).</p>' +
        table(['Bagian','Blok','Status'], rows.map(function(r){ return '<tr><td>' + esc(r.section) + '</td><td><a href="' + esc(r.href) + '">' + esc(r.label) + '</a></td><td>' + SH.statusBadge(r.status, r.date) + '</td></tr>'; })) + '</section>' +
      '<section class="sh-section"><h2 class="sh-h2">Kartu jawaban pencarian (' + cards.length + ')</h2><p class="sh-sub">Kalimat jawaban hanya tampil untuk umum bila <code>status: \'terverifikasi\'</code>. Selama draf, kartu hanya menampilkan judul, keterangan singkat, dan tombol. Ubah di <code>data/layanan.js</code>.</p>' +
        table(['Kartu','Kalimat jawaban','Tombol','Status'], cards.map(function(c){
          var d = c.d;
          return '<tr><td><a href="' + esc(c.href) + '">' + esc(d.judul) + '</a><br><small class="sh-muted">' + esc(d.id) + '</small></td><td>' + (d.jawab ? esc(d.jawab) : '<small class="sh-muted">(tanpa kalimat)</small>') + '</td><td>' +
            d.tombol.map(function(t){ return '<a' + SH.aAttrs(t) + '>' + esc(t.label) + '</a>'; }).join('<br>') + '</td><td>' + (d.jawab ? SH.statusBadge(d.status, d.diperiksa) : '—') + '</td></tr>';
        })) + '</section>' +
      '<section class="sh-section"><h2 class="sh-h2">Kamus & data pencarian</h2><div id="dataStats" class="sh-card"><p>Memuat kamus…</p></div></section>' +
      '<section class="sh-section"><h2 class="sh-h2">Uji pencarian beranda</h2><p class="sh-sub">Kasus uji ada di <code>data/uji-pencarian.js</code>. Jalankan ulang setelah mengubah kata kunci.</p><div id="testTable"></div></section>' +
      '<section class="sh-section"><h2 class="sh-h2">Tautan eksternal (' + ext.length + ')</h2><p class="sh-sub">Periksa berkala; tautan resmi dapat berubah sewaktu-waktu.</p>' +
        '<details class="sh-disclosure"><summary>Tampilkan daftar tautan</summary><div class="sh-disclosure-body">' +
        table(['Label','URL'], ext.map(function(x){ return '<tr><td>' + esc(x.label) + '</td><td style="word-break:break-all"><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.url) + '</a></td></tr>'; })) +
      '</div></details></section>';

    if(!SH.siteSearch) return;
    SH.siteSearch.engine().then(function(eng){
      var au = eng.audit(), jobs = 0;
      ((window.BPU_PEKERJAAN || {}).groups || []).forEach(function(g){ jobs += g.jobs.length; });
      var meta = (window.KAMUS_USAHA_PU || {}).metadata || {};
      document.getElementById('dataStats').innerHTML = '<div class="sh-kv">' +
        '<div><small>Kamus jenis usaha PU</small><b>v' + esc(meta.version || eng.version || '?') + ' · ' + au.entries + ' jenis usaha</b></div>' +
        '<div><small>Alias kamus PU</small><b>' + au.aliases + ' alias + ' + au.inferred + ' turunan</b></div>' +
        '<div><small>Alias berstatus draf</small><b' + (au.draft ? ' class="unset"' : '') + '>' + au.draft + ' jenis usaha</b></div>' +
        '<div><small>Pekerjaan BPU · layanan terindeks</small><b>' + jobs + ' pekerjaan · ' + (((window.LAYANAN_INDEX || {}).docs || []).length) + ' layanan</b></div>' +
        (function(st){ return '<div><small>Panduan SIPP di pencarian (sipp/data/sipp-data.js)</small><b' + (st ? '' : ' class="unset"') + '>' +
          (st ? st.tutorial + ' tutorial · ' + st.langkah + ' langkah · ' + st.gagal + ' masalah · ' + st.istilah + ' istilah' : 'Gagal dimuat') + '</b></div>'; })(SH.siteSearch.statSipp && SH.siteSearch.statSipp()) +
      '</div>' + btnRow([{ label:'Buka mode kurator kamus PU', page:'pu', query:{ kurator:1 } }], 'is-soft');
      var cases = window.UJI_PENCARIAN || [], pass = 0, out = [];
      var chain = Promise.resolve();
      cases.forEach(function(c){
        chain = chain.then(function(){ return SH.siteSearch.search(c.q); }).then(function(r){
          var top = r.items[0] ? r.items[0].href : '', good = top.indexOf(c.top) === 0;
          if(good) pass++;
          out.push('<tr><td><a href="' + esc(SH.url('home', { q:c.q })) + '">' + esc(c.q) + '</a></td><td><code>' + esc(c.top) + '</code></td><td>' + (good ? '<span class="sh-status ok">Lulus</span>' : '<span class="sh-status draft">Gagal</span><br><small>' + esc(top || '(tanpa hasil)') + '</small>') + '</td></tr>');
        });
      });
      chain.then(function(){
        var el = document.getElementById('testSummary');
        el.textContent = pass + ' dari ' + cases.length + ' lulus';
        if(pass < cases.length) el.className = 'unset';
        document.getElementById('testTable').innerHTML = table(['Kueri','Hasil teratas diharapkan','Status'], out);
      });
    }).catch(function(e){ document.getElementById('dataStats').innerHTML = '<p>' + esc(e.message) + '</p>'; });
  };

  /* ---------- jalankan ---------- */
  SH.ready(function(){
    var app = document.getElementById('app'), pg = SH.page;
    if(TITLES[pg]) SH.crumbs([{ label:TITLES[pg] }]);
    if(!app) return;
    try {
      if(R[pg]) R[pg](app);
      else return;
    } catch(err){
      app.innerHTML = '<div class="sh-warn">Konten gagal dimuat: ' + esc(err.message) + '. Periksa berkas di folder data/.</div>';
      if(window.console) console.error(err);
      return;
    }
    SH.applyLinks(app);
    SH.reviewPill();
    SH.reveal(app.children);
    // hash menuju elemen yang baru dirender (bukan tab). Saat pengguna menekan "Kembali",
    // posisi gulir terakhir dipulihkan browser — jangan dipaksa kembali ke #target.
    var h = decodeURIComponent(location.hash.slice(1)), el = h && document.getElementById(h);
    if(el && !el.hasAttribute('role') && SH.navType !== 'back_forward') setTimeout(function(){ jumpTo(el); }, 0);
  });
})();
