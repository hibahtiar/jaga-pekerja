/* =====================================================================
   HALAMAN ISI (V8) — satu berkas untuk Beranda, Hitung iuran (pintu + cara
   bayar), Klaim & manfaat, Tanya petugas, 404, dan Status konten.
   Renderer dipilih dari <body data-page="…">. Teks diubah di folder data/
   (klaim.js, program.js, konten.js, peraturan.js), bukan di sini.
   Pola V8: satu layar, satu pertanyaan atau satu jawaban; satu blok hijau
   berisi hal terpenting; penjelasan tambahan dilipat.
   ===================================================================== */
(function(){
  'use strict';
  window.SH.isi.pasang();
  var SH = window.SH, C = SH.config, K = window.KONTEN || {}, KL = window.KLAIM || { kejadian:[] },
      PG = window.PROGRAM_BPJSTK || { program:[], segmen:[], iuran:{} };
  var esc = SH.esc, I = SH.icon, R = {};
  var lebar = function(){ return window.matchMedia && matchMedia('(min-width:960px)').matches; };

  /* simulator untuk setiap jenis peserta */
  var SIM_OF = { pu:{ page:'pu' }, bpu:{ page:'bpu' }, jakon:{ page:'pu', query:{ view:'konstruksi' } }, pmi:{ page:'pmi' } };
  var BADGE = { wajib:'Wajib', pilihan:'Pilihan', otomatis:'Otomatis', skala:'Menurut ukuran usaha' };
  function progById(id){ return PG.program.filter(function(p){ return p.id === id; })[0]; }

  /* ---------- potongan HTML ---------- */
  function gambar(nama, cls){ var a = SH.artInfo(nama); return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(a.src) + '" alt="" width="' + a.w + '" height="' + a.h + '" decoding="async">'; }
  function ikonProgram(id, s){ return '<img class="sh-picon" src="' + esc((SH.base || '') + 'assets/img/ilustrasi-v7/ikon-' + id + '.webp') + '" alt="" width="' + (s || 52) + '" height="' + (s || 52) + '" decoding="async">'; }
  function centang(list){
    return '<ul class="sh-centang">' + list.map(function(x){
      var a = Array.isArray(x) ? x : [x];
      return '<li>' + I('check', 'sm') + '<span>' + esc(a[0]) + '</span>' + (a[1] ? '<b>' + esc(a[1]) + '</b>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function bullets(list){ return list && list.length ? '<ul class="sh-bullets">' + list.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : ''; }
  function tombol(o, cls){
    var ext = SH.isExternal(o);
    return '<a class="' + cls + '"' + SH.aAttrs(o) + '>' + esc(o.label) + (ext ? ' ' + I('external', 'xs') : '') + '</a>';
  }
  function btnRow(list, firstCls){
    return list && list.length ? '<div class="sh-btn-row">' + list.map(function(o, i){ return tombol(o, 'sh-btn' + (i === 0 && firstCls ? ' ' + firstCls : '')); }).join('') + '</div>' : '';
  }
  function lipat(judul, isi, id, buka){
    return '<details class="sh-lipat"' + (id ? ' id="' + id + '"' : '') + (buka ? ' open' : '') + '><summary>' + judul + I('turun', 'sm') + '</summary><div class="sh-lipat-isi">' + isi + '</div></details>';
  }
  function badge(v){ return v ? '<span class="sh-badge ' + v + '">' + BADGE[v] + '</span>' : '<span class="sh-badge tidak" title="Tidak tersedia">–<span class="sh-sr">Tidak tersedia</span></span>'; }
  function noteBox(html){ return '<div class="sh-note">' + I('info', 'sm') + '<div>' + html + '</div></div>'; }
  function jumpTo(el){ SH.jumpTo(el); }

  /* empat pintu bergambar (Beranda & 404) */
  var PINTU = [
    { page:'simulasi', label:'Hitung iuran', art:'simulasi' },
    { page:'sipp', label:'Panduan SIPP', ket:'untuk HRD', art:'sipp' },
    { page:'program', label:'Klaim & manfaat', ket:'dan formulir', art:'program' },
    { page:'kontak', label:'Tanya petugas', art:'kontak' }
  ];
  function pintuHtml(){
    return '<nav class="sh-pintu" aria-label="Pilih layanan">' + PINTU.map(function(p){
      return '<a href="' + esc(SH.url(p.page)) + '"><b>' + esc(p.label) + '</b>' + (p.ket ? '<small>' + esc(p.ket) + '</small>' : '') + gambar(p.art) + '</a>';
    }).join('') + '</nav>';
  }

  /* kolom cari yang menyatu dengan halaman: mode 'awal' | 'saran' (HP, kolom kosong) | 'hasil' */
  function pasangCari(o){
    var root = o.root, input = root.querySelector('input[type="search"]'), clear = root.querySelector('.sh-clear'), back = root.querySelector('[data-cari-tutup]');
    var saran = o.saran, mode = 'awal', masuk = false;
    function set(m, sejarah){
      if(m === mode) return;
      if(mode === 'awal' && sejarah !== false && !masuk){ masuk = true; try{ history.pushState({ cari:1 }, ''); }catch(e){} }
      mode = m; root.setAttribute('data-mode', m);
      if(saran){ saran.hidden = m !== 'saran'; if(m === 'saran') saran.innerHTML = SH.saranCari(); }
      if(m !== 'awal') window.scrollTo(0, 0);
    }
    function kosongkan(){ input.value = ''; clear.hidden = true; input.dispatchEvent(new Event('input', { bubbles:true })); }
    SH.initSiteSearch({ form:o.form, input:input.id, results:o.results, root:root,
      onRender:function(out){ var ada = !!(out && out.query && out.query.trim()); if(ada) set('hasil'); else if(mode === 'hasil') set(document.activeElement === input && SH.touch && saran ? 'saran' : 'awal'); } });
    SH.attachVoice(root.querySelector('.sh-mic'), input, root.querySelector('.sh-listen'));
    input.addEventListener('focus', function(){ if(!input.value.trim() && SH.touch && saran) set('saran'); });
    input.addEventListener('input', function(){ clear.hidden = !input.value; if(!input.value && mode === 'awal') return; });
    clear.addEventListener('click', function(){ kosongkan(); input.focus(); });
    function tutup(){ kosongkan(); set('awal'); input.blur(); try{ var u = new URL(location.href); if(u.searchParams.has('q')){ u.searchParams.delete('q'); history.replaceState(null, '', u.toString()); } }catch(e){} }
    if(back) back.addEventListener('click', function(){ if(masuk) history.back(); else tutup(); });
    window.addEventListener('popstate', function(){ if(masuk){ masuk = false; tutup(); } });
    if(input.value){ clear.hidden = false; }
  }

  /* =================================================================
     BERANDA: kolom Cari (pekerjaan, usaha, layanan), empat pintu
     ================================================================= */
  R.home = function(app){
    var main = document.getElementById('main'), contoh = document.getElementById('heroContoh');
    if(contoh) contoh.innerHTML = ((C.saran || {}).contoh || []).concat((C.saran || {}).pintas || []).map(function(x){
      return x.page ? '<a href="' + esc(SH.url(x.page, x.query, x.hash)) + '">' + esc(x.t) + '</a>' : '<button type="button" data-q="' + esc((x.q || x.t || x).toLowerCase()) + '">' + esc(x.t || x) + '</button>';
    }).join('');
    pasangCari({ root:main, form:'homeSearch', results:'results', saran:document.getElementById('saran') });
    app.innerHTML = pintuHtml();
    umumkan();
  };
  /* pengumuman dari pemilik: di atas kolom cari, hilang sendiri setelah tanggal berakhir */
  function umumkan(){
    var main = document.getElementById('main'), w = document.getElementById('umum'), a = SH.isi.pengumuman(); if(!main) return;
    if(!a.length){ if(w) w.remove(); return; }
    if(!w){ w = document.createElement('section'); w.id = 'umum'; w.className = 'sh-umum sh-awal'; w.setAttribute('aria-label', 'Pengumuman'); main.insertBefore(w, main.firstChild); }
    w.innerHTML = a.map(function(p){ var h = I('info', 'sm') + '<span>' + esc(p.teks) + '</span>'; return p.tautan ? '<a href="' + esc(p.tautan) + '" target="_blank" rel="noopener noreferrer">' + h + I('external', 'xs') + '</a>' : '<p>' + h + '</p>'; }).join('');
  }

  /* =================================================================
     HITUNG IURAN: siapa yang dihitung · cara bayar (#bayar-iuran)
     ================================================================= */
  function bayarHash(){ var m = /^#bayar-iuran(?:[\/-](\d+|selesai))?$/.exec(location.hash); return m ? (m[1] || '0') : null; }
  function bayarView(app, pos){
    var B = K.bayarIuran, L = B.langkah, n = L.length, dir = (SH.base || '') + 'assets/tutorial/';
    var i = pos === 'selesai' ? n + 1 : Math.max(0, Math.min(n, +pos || 0)), l = L[i - 1];
    var ke = function(x){ return '#bayar-iuran' + (x > n ? '/selesai' : x ? '/' + x : ''); };
    SH.statusBadge(B.status, B.diperiksa);
    var isi;
    if(i === 0){
      isi = '<div class="sh-fokus-teks"><h1 class="sh-tanya">Cara bayar iuran</h1><p>Dapat dilakukan dari HP dengan kode iuran dan QRIS, tanpa perlu antre.</p>' +
        '<h2>Yang perlu disiapkan</h2>' + centang(['Kode iuran', 'Aplikasi bank atau dompet digital yang dapat memindai QRIS', 'Saldo sesuai total iuran']) +
        lipat('Bentuk kode iuran menurut jenis peserta', '<div class="sh-baris is-rapat">' + B.kode.map(function(k){ return '<div><span class="t">' + esc(k.segmen) + '<small>' + esc(k.format) + '</small></span></div>'; }).join('') + '</div>' +
          '<p>Belum mengetahui kode iuran Anda? <button type="button" class="sh-linkbtn" data-sh-konsul="Cara bayar iuran: menanyakan kode iuran">Petugas kami siap membantu</button>.</p>') +
        (B.status !== 'terverifikasi' && !SH.pengelola ? '<p class="sh-kecil">Sebagian isi panduan ini masih kami tinjau. Mohon mengikuti ketentuan di kanal resmi.</p>' : '') + '</div>' +
        '<figure class="sh-fokus-gambar is-sampul">' + gambar('simulasi') + '</figure>';
    } else if(i <= n){
      isi = '<figure class="sh-fokus-gambar"><img src="' + esc(dir + l.gambar) + '" alt="' + esc('Langkah ' + i + ': ' + l.judul) + '" width="560" height="700" decoding="async"></figure>' +
        '<div class="sh-fokus-teks"><small>Cara bayar iuran, langkah ' + i + ' dari ' + n + '</small><h1>' + esc(l.judul) + '</h1><p>' + esc(l.teks) + '</p>' +
        (i === 1 ? tombol(B.kanal, 'sh-btn') : '') + (i === 2 ? '<a class="sh-tautan" href="#bayar-iuran">Lihat bentuk kode iuran</a>' : '') + '</div>';
    } else {
      isi = '<div class="sh-fokus-teks"><h1 class="sh-tanya">Selesai. Mohon simpan bukti bayarnya.</h1><p>Bukti bayar tersedia di aplikasi bank atau dompet digital Anda.</p>' +
        lipat('Saran saat membayar dengan QRIS', bullets(B.tipsQris)) +
        (B.metodeLain ? lipat('Membayar tanpa QRIS', '<p>' + esc(B.metodeLain.teks) + '</p>' + (B.metodeLain.grup || []).map(function(g){ return '<p><b>' + esc(g.judul) + '</b><br>' + esc(g.isi) + '</p>'; }).join('') + '<p class="sh-kecil">' + esc(B.metodeLain.catatan || '') + '</p>') : '') +
        '<p class="sh-kecil">' + esc(B.keamanan) + '</p>' + tombol(B.kanal, 'sh-btn') + '</div><figure class="sh-fokus-gambar is-sampul">' + gambar('kontak') + '</figure>';
    }
    document.body.classList.add('sh-modefokus');
    app.innerHTML = '<section class="sh-fokus" id="bayar-iuran" aria-label="Cara bayar iuran">' +
      '<div class="sh-bilah"><a class="sh-bulat" href="' + (i ? ke(i - 1) : '#') + '" aria-label="Kembali">' + I('back') + '</a>' +
        '<div class="sh-maju" role="img" aria-label="' + (i > n ? 'Selesai' : i ? 'Langkah ' + i + ' dari ' + n : 'Persiapan') + '">' + L.map(function(_, k){ return '<i' + (k < i ? ' class="ya"' : '') + '></i>'; }).join('') + '</div>' +
        '<a class="sh-bulat" href="#" aria-label="Tutup">' + I('close') + '</a></div>' +
      '<div class="sh-fokus-isi' + (i && i <= n ? '' : ' is-teks') + '">' + isi + '</div>' +
      '<div class="sh-bawah"><a class="sh-utama" href="' + (i > n ? '#' : ke(i + 1)) + '">' + (i === 0 ? 'Mulai' : i > n ? 'Selesai' : 'Lanjut') + '</a></div></section>';
    if(L[i]) new Image().src = dir + L[i].gambar;
    window.scrollTo(0, 0);
    var h = app.querySelector('h1'); if(h && bayarView.siap){ h.tabIndex = -1; h.focus({ preventScroll:true }); } bayarView.siap = true;
  }
  R.simulasi = function(app){
    var OPSI = [
      { s:'pu', t:'Pekerja Badan Usaha', d:'Karyawan toko, warung, bengkel, pabrik, kantor' },
      { s:'bpu', t:'Pekerja Mandiri/Informal', d:'Ojek online, petani, nelayan, pedagang' },
      { s:'jakon', t:'Pekerja Proyek', d:'Proyek bangunan, jalan, dan renovasi' },
      { s:'pmi', t:'Pekerja Migran', d:'Bekerja di luar negeri' }
    ];
    function pintu(){
      document.body.classList.remove('sh-modefokus');
      app.innerHTML = '<div class="sh-hitung" id="hitungAwal" data-mode="awal">' +
        '<h1 class="sh-tanya">Siapa yang akan dihitung iurannya?</h1>' +
        '<div class="sh-carirow"><form class="sh-search is-garis" id="simSearch" role="search" action="' + SH.url('simulasi') + '" method="get">' + I('search') +
          '<label class="sh-sr" for="simInput">Ketik pekerjaan atau jenis usaha</label><input id="simInput" name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Pekerjaan atau usahanya">' +
          '<button type="button" class="sh-clear" hidden aria-label="Hapus teks">' + I('close', 'sm') + '</button><button type="button" class="sh-mic" hidden aria-label="Ucapkan pekerjaan atau usahanya" aria-pressed="false">' + I('mic') + '</button></form>' +
          '<div class="sh-listen">Kami mendengarkan. Silakan berbicara.</div></div>' +
        '<div id="simResults" aria-live="polite"></div>' +
        '<div class="sh-awal"><p class="sh-kecil">atau pilih langsung</p><nav class="sh-pilih is-dua" aria-label="Jenis peserta">' + OPSI.map(function(o){
          return '<a href="' + esc(SH.href(SIM_OF[o.s])) + '">' + gambar(o.s) + '<span><b>' + esc(o.t) + '</b><small>' + esc(o.d) + '</small></span></a>';
        }).join('') + '</nav><a class="sh-tautan" href="#bayar-iuran">Sudah menjadi peserta? Lihat cara bayar iuran</a></div></div>';
      var root = document.getElementById('hitungAwal');
      pasangCari({ root:root, form:'simSearch', results:'simResults' });
    }
    function tampil(){ var b = bayarHash(); if(b !== null && K.bayarIuran) bayarView(app, b); else pintu(); }
    window.addEventListener('hashchange', tampil);
    tampil();
  };

  /* =================================================================
     KLAIM & MANFAAT: pilih keadaan → jawaban, dokumen, rincian program
     Hash lama tetap berlaku: #jkk #jkm #jht #jp #jkp #skala-usaha #dasar-hukum
     ================================================================= */
  var HUKUM = window.PERATURAN || { items:[], programs:{} };
  function kejadian(id){ return KL.kejadian.filter(function(x){ return x.id === id; })[0]; }
  function ikutHtml(p){
    return '<div class="sh-baris is-rapat">' + PG.segmen.filter(function(s){ return (s.program || {})[p.id]; }).map(function(s){
      return '<div><span class="t">' + esc(s.nama) + ' ' + badge(s.program[p.id]) + ((p.iuran || {})[s.id] ? '<small>' + esc(p.iuran[s.id]) + '</small>' : '') + '</span></div>';
    }).join('') + '</div>';
  }
  /* formulir resmi (data/formulir.js) */
  function semuaFormulir(){ var F = window.FORMULIR, o = []; if(F) F.kelompok.forEach(function(g){ g.isi.forEach(function(x){ o.push(x); }); }); return o; }
  function barisFormulir(x){
    if(x.isi) return '<a id="' + esc(x.id) + '" href="' + esc(SH.url('isi', null, x.id)) + '"><span class="t">' + esc(x.judul) + '<small>' + esc(x.nomor) + ', isi di sini lalu unduh</small></span>' + I('chevron', 'sm') + '</a>';
    return '<a id="' + esc(x.id) + '" href="' + esc(SH.tautanFormulir(x)) + '" target="_blank" rel="noopener noreferrer"><span class="t">' + esc(x.judul) + '<small>' + esc(x.nomor) + '</small></span>' + I('external', 'sm') + '</a>';
  }
  function formulirKlaim(k){
    var f = semuaFormulir().filter(function(x){ return (k.formulir || []).indexOf(x.id) >= 0; });
    return f.length ? '<section><h3>Formulir</h3><div class="sh-baris">' + f.map(barisFormulir).join('') + '</div><a class="sh-tautan" href="' + esc(SH.url('formulir')) + '">Semua formulir</a></section>' : '';
  }
  function rinciHtml(k){
    var p = progById(k.id) || {}, t = k.tombol || [];
    return '<section class="sh-blok">' + (k.sapa ? '<p class="ket">' + esc(k.sapa) + '</p>' : '') + '<h2>' + esc(k.utama) + '</h2><p class="ket">' + esc(k.ket) + '</p>' +
        '<div class="sh-aksi">' + t.map(function(o, i){ return tombol(o, i ? 'sh-kedua' : 'sh-utama is-putih'); }).join('') + '</div></section>' +
      '<section><h3>' + esc(k.daftarJudul) + '</h3>' + centang(k.daftar) + '</section>' +
      '<section><h3>' + esc(k.siapkanJudul) + '</h3>' + centang(k.siapkan) + (k.catatan ? '<p class="sh-kecil">' + esc(k.catatan) + '</p>' : '') + '</section>' + formulirKlaim(k) +
      '<div class="sh-lipatgrup">' +
        lipat('Manfaat lengkap ' + esc(p.kode || ''), '<p>' + esc(p.singkat || '') + '</p>' + bullets(p.manfaat) + SH.sourceHtml(p.sumber, 'Sumber')) +
        lipat('Siapa yang ikut dan iurannya', ikutHtml(p) + '<p class="sh-kecil"><a href="' + esc(SH.url('simulasi')) + '">Hitung iurannya</a></p>') +
      '</div>' +
      '<button type="button" class="sh-tautan" data-sh-konsul="Klaim &amp; manfaat: ' + esc(k.judul) + '">' + I('headset', 'sm') + 'Minta dibantu petugas</button>' +
      SH.statusBadge(KL.status, KL.diperiksa);
  }
  function matriks(){
    return '<div class="sh-table-wrap"><table class="sh-table sh-matriks"><thead><tr><th>Program</th>' + PG.segmen.map(function(s){ return '<th scope="col">' + esc(s.nama) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      PG.program.map(function(p){ return '<tr><th scope="row"><a href="#' + p.id + '">' + esc(p.nama.replace('Jaminan ', '')) + '</a></th>' + PG.segmen.map(function(s){ return '<td>' + badge((s.program || {})[p.id] || '') + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="sh-kecil">Karyawan tetap perusahaan konstruksi termasuk Pekerja Badan Usaha.</p>';
  }
  function skalaHtml(){
    var S = PG.skalaUsaha; if(!S) return '';
    return '<p>' + esc(S.sub) + '</p><div class="sh-baris is-rapat">' + S.baris.map(function(r){
      return '<div><span class="t">' + esc(r.skala) + '<small>' + esc(r.acuan) + '</small></span><span class="u">' + r.wajib.map(function(id){ return progById(id).kode; }).join(', ') + '</span></div>';
    }).join('') + '</div><p class="sh-kecil">' + esc(S.catatan) + '</p>' + SH.sourceHtml(S.sumber, 'Dasar');
  }
  function hukumHtml(){
    return '<div class="sh-chips" role="group" aria-label="Saring menurut program">' + [''].concat(Object.keys(HUKUM.programs)).map(function(k){
        return '<button type="button" class="sh-chip" data-prog="' + k + '" aria-pressed="false">' + esc(k ? HUKUM.programs[k] : 'Semua') + '</button>'; }).join('') + '</div>' +
      '<div id="perList" class="sh-hukum"></div><p class="sh-kecil">Ringkasan ini bukan pengganti teks resmi.' + (HUKUM.diperiksa ? ' Tautan diperiksa ' + esc(SH.fmtDate(HUKUM.diperiksa)) + '.' : '') + '</p>';
  }
  function hukumInit(app){
    var box = document.getElementById('dasar-hukum'); if(!box) return;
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
      }).join('') || '<p>Belum ada peraturan untuk program ini.</p>';
    }
    function open(p){
      if(p != null) prog = HUKUM.programs[p] ? p : '';
      draw(); box.open = true;
      setTimeout(function(){ jumpTo(box); }, 0);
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
  R.program = function(app){
    app.innerHTML =
      '<div class="sh-klaim" id="klaimDua"><div class="sh-klaim-pilih"><h1 class="sh-tanya">' + esc(KL.tanya) + '</h1><nav class="sh-pilih" aria-label="Keadaan">' + KL.kejadian.map(function(k){
          return '<a href="#' + k.id + '" data-kej="' + k.id + '">' + ikonProgram(k.id) + '<span><b>' + esc(k.judul) + '</b><small>' + esc((progById(k.id) || {}).nama || '') + '</small></span></a>';
        }).join('') + '</nav></div>' +
        '<div class="sh-klaim-isi" id="klaimIsi" aria-live="polite"></div></div>' +
      '<section class="sh-lipatgrup sh-klaim-lain" aria-label="Penjelasan lain">' +
        '<a href="' + esc(SH.url('formulir')) + '">Formulir klaim dan kepesertaan' + I('chevron', 'sm') + '</a>' +
        lipat('Siapa ikut program apa', matriks(), 'siapa-ikut') + lipat(esc((PG.skalaUsaha || {}).judul || 'Program menurut ukuran usaha'), skalaHtml(), 'skala-usaha') +
        ((HUKUM.items || []).length ? lipat('Dasar hukum (' + HUKUM.items.length + ' peraturan)', hukumHtml(), 'dasar-hukum') : '') + '</section>';
    var dua = document.getElementById('klaimDua'), isi = document.getElementById('klaimIsi'), pertama = true;
    function tampil(){
      var h = decodeURIComponent(location.hash.slice(1)), k = kejadian(h), d = document.getElementById(h);
      dua.classList.toggle('is-rinci', !!k);
      app.classList.toggle('is-rinci', !!k);
      SH.kepala(k ? { judul:k.pendek || k.judul, sub:(progById(k.id) || {}).nama, kembali:'#' } : null);
      var x = k || KL.kejadian[0];
      if(isi.getAttribute('data-id') !== x.id){ isi.setAttribute('data-id', x.id); isi.innerHTML = rinciHtml(x); SH.applyLinks(isi); }
      dua.querySelectorAll('[data-kej]').forEach(function(a){ if(a.getAttribute('data-kej') === x.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if(!k && d && d.tagName === 'DETAILS'){ d.open = true; setTimeout(function(){ jumpTo(d); }, 0); }
      else if(!pertama || k) window.scrollTo(0, 0);
      pertama = false;
    }
    hukumInit(app);
    window.addEventListener('hashchange', tampil);
    tampil();
  };

  /* =================================================================
     TANYA PETUGAS: nomor HP langsung di layar, kantor, kanal resmi
     ================================================================= */
  R.kontak = function(app){
    var o = C.office || {}, cc = (C.contact || {}).callCenter || '175';
    var KANAL = [
      { label:'Aplikasi JMO', desc:'Untuk peserta', ext:'jmo' },
      { label:'Lapak Asik', desc:'Klaim dari rumah', ext:'lapakAsik' },
      { label:'Lacak status klaim', ext:'trackingKlaim' },
      { label:'SIPP Online', desc:'Untuk perusahaan', ext:'sipp' },
      { label:'E-Jakon', desc:'Proyek konstruksi', ext:'ejakon' },
      { label:'Portal PMI', desc:'Pekerja migran', ext:'pmiPortal' },
      { label:'SIAPkerja', desc:'Lapor PHK dan klaim JKP (Kemnaker)', ext:'siapKerja' },
      { label:'Situs resmi', desc:'bpjsketenagakerjaan.go.id', ext:'officialSite' }
    ];
    app.innerHTML = '<div class="sh-tanyadua">' +
      '<section class="sh-blok" id="konsultasi"><h1 id="petugas">Silakan tinggalkan nomor HP Anda</h1>' +
        '<p class="ket">Petugas kami akan menghubungi melalui telepon atau WhatsApp' + (SH.jamLayanan() ? ' pada ' + esc(SH.jamLayanan()) : '') + '.</p><div id="kiForm"></div>' +
        '<p class="ket sh-kecil">Cukup nomor HP. Mohon tidak mengirim NIK, KPJ, OTP, atau kata sandi.</p></section>' +
      '<div class="sh-tanyalain">' +
        '<a class="sh-kanal" href="tel:' + esc(cc) + '"><span class="wadah">' + I('phone') + '</span><span class="t"><b>Telepon ' + esc(cc) + '</b><small>Contact Center resmi</small></span>' + I('chevron', 'sm') + '</a>' +
        '<section class="sh-kanal is-kantor sh-anchor" id="kantor"><span class="wadah">' + I('pin') + '</span><div class="t"><b>' + esc((o.name || 'Kantor cabang').replace(/^BPJS Ketenagakerjaan\s+/, '')) + '</b>' +
          '<small>' + esc(o.address || '') + '</small>' + (o.hours ? '<small>' + esc(SH.jamLayanan()) + '</small>' : '') +
          '<div class="sh-btn-row">' + (o.mapsUrl ? '<a class="sh-btn is-primary" href="' + esc(o.mapsUrl) + '" target="_blank" rel="noopener noreferrer">Petunjuk arah</a>' : '') +
          (o.address ? '<button type="button" class="sh-btn" data-copy-address>Salin alamat</button>' : '') + '<a class="sh-btn"' + SH.aAttrs({ ext:'officeDirectory' }) + '>Kantor lain</a></div></div></section>' +
        '<details class="sh-kanal is-lipat" id="kanal"><summary><span class="wadah">' + I('globe') + '</span><span class="t"><b id="kanal-resmi">Situs dan aplikasi resmi</b><small>JMO, Lapak Asik, SIPP, E-Jakon, dan lainnya</small></span>' + I('turun', 'sm') + '</summary>' +
          '<div class="sh-baris">' + KANAL.map(function(k){ return '<a' + SH.aAttrs(k) + '><span class="t">' + esc(k.label) + (k.desc ? '<small>' + esc(k.desc) + '</small>' : '') + '</span>' + I('external', 'sm') + '</a>'; }).join('') + '</div></details>' +
      '</div></div>';
    SH.konsulInline(document.getElementById('kiForm'), 'Halaman Tanya petugas');
    app.addEventListener('click', function(e){
      if(e.target.closest('[data-copy-address]')) SH.copyText((o.name ? o.name + ', ' : '') + o.address, 'Alamat kantor sudah disalin.');
    });
    function bukaKanal(){ if(/^#kanal/.test(location.hash)) document.getElementById('kanal').open = true; }
    window.addEventListener('hashchange', bukaKanal); bukaKanal();
  };

  /* =================================================================
     404: alamat halaman lama diarahkan ke pengganti yang setara
     ================================================================= */
  /* =================================================================
     FORMULIR: tautan unduhan dari situs resmi (data/formulir.js)
     ================================================================= */
  R.formulir = function(app){
    var F = window.FORMULIR;
    if(!F){ SH.loadScript('data/formulir.js').then(function(){ if(window.FORMULIR) R.formulir(app); }); return; }
    app.innerHTML = '<h1 class="sh-tanya">Formulir apa yang Anda perlukan?</h1>' +
      '<p class="sh-kecil">Formulir klaim diunduh dari situs resmi. Formulir kepesertaan dapat diisi di sini, lalu diunduh dan dicetak.</p>' +
      '<nav class="sh-tab" aria-label="Kelompok formulir">' + F.kelompok.map(function(g){ return '<button type="button" data-kel="' + g.id + '">' + esc(g.pendek || g.judul) + '</button>'; }).join('') + '</nav>' +
      '<div class="sh-duakol" id="formKel">' + F.kelompok.map(function(g){ 
        var kosong = g.isi.filter(function(x){ return x.isi; });
        return '<section data-kel-isi="' + g.id + '"><h2>' + esc(g.judul) + '</h2>' +
          (g.id === 'klaim' ? '<a class="sh-resmi" href="' + esc(F.halaman) + '" target="_blank" rel="noopener noreferrer"><span class="t"><b>Halaman formulir di situs resmi</b><small>Setelah terbuka, silakan pilih tab Formulir</small></span>' + I('external', 'sm') + '</a>' : '') +
          '<div class="sh-baris">' + g.isi.map(barisFormulir).join('') + '</div>' +
          (kosong.length ? '<div class="sh-lipatgrup">' + lipat('Perlu formulir yang masih kosong?', '<div class="sh-baris">' + kosong.map(function(x){ return '<a href="' + esc(SH.tautanFormulir(x)) + '" target="_blank" rel="noopener noreferrer"><span class="t">' + esc(x.nomor) + '<small>Dari situs resmi</small></span>' + I('external', 'sm') + '</a>'; }).join('') + '</div>') + '</div>' : '') + '</section>'; }).join('') + '</div>' +
      '<button type="button" class="sh-tautan" data-sh-konsul="Formulir: bantuan memilih atau mengisi formulir">' + I('headset', 'sm') + 'Belum yakin? Tanya petugas kami</button>' +
      '<p class="sh-ditinjau">Tautan diperiksa ' + esc(SH.fmtDate(F.diperiksa)) + '. Bila ada yang tidak terbuka, silakan membuka <a href="' + esc(F.halaman) + '" target="_blank" rel="noopener noreferrer">halaman formulir resmi</a>.</p>';
    function pilih(id){
      app.querySelectorAll('[data-kel]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-kel') === id ? 'true' : 'false'); });
      app.querySelectorAll('[data-kel-isi]').forEach(function(s){ s.classList.toggle('is-on', s.getAttribute('data-kel-isi') === id); });
    }
    app.addEventListener('click', function(e){ var b = e.target.closest('[data-kel]'); if(b) pilih(b.getAttribute('data-kel')); });
    function tuju(){
      var h = decodeURIComponent(location.hash.slice(1)), el = h && document.getElementById(h), g = el && el.closest('[data-kel-isi]');
      pilih(g ? g.getAttribute('data-kel-isi') : (h === 'peserta' ? 'peserta' : F.kelompok[0].id));
      if(g){ el.classList.add('is-tuju'); setTimeout(function(){ jumpTo(el); }, 0); }
    }
    window.addEventListener('hashchange', tuju); tuju();
  };

  var PINDAH = {
    'daftar': { q:'daftar', hash:{ pu:'daftar perusahaan', bpu:'daftar bpu', jakon:'daftar proyek konstruksi', pmi:'daftar pmi' } },
    'klaim': { page:'program', keepHash:true },
    'jmo': { q:'aplikasi jmo', hash:{ akun:'aktivasi jmo', saldo:'cek saldo jht', 'klaim-jht':'klaim jht', status:'lacak status klaim' } },
    'formulir': { page:'formulir' },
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
    if(to){ app.innerHTML = '<p>Halaman ini sudah dipindahkan. Mohon tunggu sebentar.</p>'; location.replace(to); return; }
    app.innerHTML = '<div class="sh-hitung" id="nfWrap" data-mode="awal"><h1 class="sh-tanya">Mohon maaf, halaman ini tidak ditemukan</h1>' +
      '<div class="sh-carirow"><form class="sh-search is-garis" id="nfSearch" role="search" action="' + SH.url('home') + '" method="get">' + I('search') + '<label class="sh-sr" for="nfInput">Cari pekerjaan, usaha, atau layanan</label>' +
        '<input id="nfInput" name="q" type="search" autocomplete="off" placeholder="Silakan ketik yang Anda cari"><button type="button" class="sh-clear" hidden aria-label="Hapus teks">' + I('close', 'sm') + '</button></form></div>' +
      '<div id="nfResults" aria-live="polite"></div><div class="sh-awal">' + pintuHtml() + '</div></div>';
    if(SH.initSiteSearch) pasangCari({ root:document.getElementById('nfWrap'), form:'nfSearch', results:'nfResults' });
  };

  /* =================================================================
     STATUS KONTEN (untuk pengelola)
     ================================================================= */
  R.status = function(app){
    var rows = [], ext = [], cards = [];
    function stat(section, label, status, href, date){ rows.push({ section:section, label:label, status:status || 'draf', href:href, date:date }); }
    if(KL.kejadian) stat('Klaim', 'Lima keadaan di Klaim & manfaat', KL.status, SH.url('program'), KL.diperiksa);
    PG.program.forEach(function(p){ stat('Program', p.kode + ' — ' + p.nama, p.status, SH.url('program', null, p.id), p.diperiksa); });
    PG.segmen.forEach(function(s){ stat('Segmen', s.nama + ' (' + s.kode + ')', s.status, SH.url('program'), s.diperiksa); });
    if(PG.skalaUsaha) stat('Program', 'Program wajib menurut ukuran usaha', PG.skalaUsaha.status, SH.url('program', null, 'skala-usaha'), PG.skalaUsaha.diperiksa);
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
    semuaFormulir().forEach(function(x){ ext.push({ label:x.nomor, url:SH.tautanFormulir(x) }); });
    Object.keys(C.links || {}).reverse().forEach(function(k){ if(C.links[k]) ext.unshift({ label:'links.' + k, url:C.links[k] }); });
    var seenU = {}; ext = ext.filter(function(x){ if(seenU[x.url]) return false; seenU[x.url] = 1; return true; });

    var ok = rows.filter(function(r){ return r.status === 'terverifikasi'; }).length;
    var o = C.office || {}, KS = C.konsultasi || {}, SIM = C.simulasi || {};
    var kCara = KS.appsScriptUrl ? 'Google Apps Script (email + rekap Sheets)' : (KS.emailTujuan ? 'FormSubmit → ' + KS.emailTujuan : '');
    /* [label, kunci, nilai, wajib?] — isian opsional yang kosong tidak dihitung kurang */
    var cfg = [
      ['Nama kantor cabang', 'office.name', o.name, 1], ['Alamat kantor', 'office.address', o.address, 1],
      ['Jam layanan', 'office.hours', o.hours, 1], ['Tautan Google Maps', 'office.mapsUrl', o.mapsUrl, 1],
      ['Minta dihubungi: cara kirim', 'konsultasi.appsScriptUrl / emailTujuan', kCara, 1],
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
        '<p class="sh-sub" style="margin-top:10px">Mode pemilik (Google Sheet): <b id="isiPemilik">' + (SH.isi.aktif ? 'memeriksa sambungan…' : 'belum dipasang') + '</b>. Cara memasang dan memakainya ada di README bagian 12.</p>' +
        (KS.emailTujuan && !KS.appsScriptUrl ? '<p class="sh-sub" style="margin-top:10px">Permintaan dihubungi memakai FormSubmit. Kirim satu permintaan uji dari website yang sudah online, lalu klik <b>Activate Form</b> di email yang masuk ke ' + esc(KS.emailTujuan) + '. Untuk rekap otomatis di Google Sheets, pakai <code>tools/konsultasi-apps-script.gs</code> (README bagian 11).</p>' : '') +
        '<div class="sh-btn-row"><button type="button" class="sh-btn is-soft is-small" data-sh-konsul="Uji dari halaman Status Konten">' + I('headset', 'xs') + 'Uji formulir Minta dihubungi</button></div>' +
      '</section>' +
      '<section class="sh-section"><h2 class="sh-h2">Status konten</h2><p class="sh-sub">Setelah dicek terhadap sumber resmi, ubah <code>status</code> menjadi <code>\'terverifikasi\'</code> dan isi <code>diperiksa</code> (YYYY-MM-DD) di <code>data/klaim.js</code>, <code>data/program.js</code>, <code>data/konten.js</code>, atau <code>data/layanan.js</code> (kartu jawaban).</p>' +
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

    if(SH.isi.aktif) SH.isi.ambil().then(function(j){ document.getElementById('isiPemilik').textContent = 'terhubung, isi yang tayang dari ' + (j.waktu || '-') + ' WIB'; },
      function(){ var x = document.getElementById('isiPemilik'); x.textContent = 'belum terbaca. Mohon periksa alamat isi.url, dan pastikan akses deployment PUBLIK adalah Siapa saja'; x.className = 'unset'; });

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
      '</div>' + btnRow([{ label:'Buka mode kurator kamus PU', page:'pu', query:{ kurator:1 } }], '');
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
  /* isi baru dari pemilik tiba setelah halaman tampil: perbarui selama pengunjung belum menyentuh halaman */
  document.addEventListener('jp-isi', function(){
    if(SH.page === 'home'){ umumkan(); return; }
    var app = document.getElementById('app'); if(!app || SH.isi.tersentuh() || !/^(program|kontak|formulir)$/.test(SH.page)) return;
    var baru = app.cloneNode(false); app.parentNode.replaceChild(baru, app); R[SH.page](baru); SH.applyLinks(baru); SH.reviewPill();
  });
  SH.ready(function(){
    var app = document.getElementById('app'), pg = SH.page;
    if(!app || !R[pg]) return;
    try { R[pg](app); }
    catch(err){
      app.innerHTML = '<div class="sh-note">' + I('info', 'sm') + '<div>Mohon maaf, isi halaman belum dapat dimuat. Silakan muat ulang halaman, atau telepon 175.</div></div>';
      if(window.console) console.error(err);
      return;
    }
    SH.applyLinks(app);
    SH.reviewPill();
    // hash menuju elemen yang baru dirender. Saat pengguna menekan "Kembali", posisi gulir dipulihkan peramban.
    var h = decodeURIComponent(location.hash.slice(1)), el = h && document.getElementById(h);
    if(el && pg !== 'program' && pg !== 'simulasi' && SH.navType !== 'back_forward') setTimeout(function(){ jumpTo(el); }, 0);
  });
})();
