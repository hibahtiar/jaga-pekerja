/* =====================================================================
   JagaPekerja — hasil simulasi yang seragam + PDF
   Dipakai simulasi-pu.html (PU & Jasa Konstruksi), simulasi-bpu.html, simulasi-pmi.html.

   Setiap simulator cukup menyusun satu "model" hasil, lalu:
     SHR.render(elemen, model)  → tampilan hasil di layar
   Tombol di dalam tampilan hasil:
     Unduh PDF  → berkas PDF dibuat di browser (jsPDF, dimuat hanya saat diperlukan)
     Bagikan    → bagikan berkas PDF (bila perangkat mendukung) atau teks ringkas
     Cetak      → dialog cetak / "Simpan sebagai PDF" dengan tata letak A4

   Model:
   { kode:'PU', segmen:'Penerima Upah', judul:'…', label:'Total iuran per bulan', total:Number, sub:'…',
     split:[{label, nilai}], banner:{nada:'ok'|'info'|'warn', judul, teks, tautan:{label,url}},
     masukan:[[label, nilai]], program:[{kode, nama, ket, nilai, unit, coret, rincian, total}],
     programJudul:'Rincian per program', catatan:['…'], tabel:{judul, kolom:[], baris:[[]]} atau beberapa tabel [{…},{…}],
     dasar:['…'], tautan:'https://…', berkas:'simulasi-iuran-pu' }
   Tidak ada data pribadi di model maupun PDF.
   ===================================================================== */
(function(){
  'use strict';
  var SH = window.SH, esc = SH.esc, I = SH.icon, R = SH.rupiah;
  var JSPDF = 'assets/vendor/jspdf.umd.min.js';
  var SHR = window.SHR = {};
  /* nama situs untuk kepala PDF/cetak & teks bagikan (SITE_CONFIG.brand) */
  function brand(){ var b = (SH.config || {}).brand || {}; return (b.name || 'JagaPekerja') + (b.sub ? ' · ' + b.sub : ''); }

  function fmtNow(){
    try{ return new Intl.DateTimeFormat('id-ID', { dateStyle:'long', timeStyle:'short' }).format(new Date()); }
    catch(e){ return new Date().toLocaleString(); }
  }
  function ymd(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function money(v){ return typeof v === 'number' ? R(v) : String(v == null ? '' : v); }

  /* ---------- tampilan di layar ---------- */
  /* pembagian iuran → persen bulat yang jumlahnya tepat 100 */
  function shares(split){
    var sum = split.reduce(function(s, x){ return s + Math.max(0, x.nilai || 0); }, 0) || 1;
    var raw = split.map(function(x){ return Math.max(0, x.nilai || 0) / sum * 100; });
    var p = raw.map(Math.floor), rest = 100 - p.reduce(function(a, b){ return a + b; }, 0);
    raw.map(function(v, i){ return [v - Math.floor(v), i]; }).sort(function(a, b){ return b[0] - a[0]; })
      .slice(0, rest).forEach(function(x){ p[x[1]]++; });
    return { pct:p, raw:raw, sum:sum };
  }
  SHR.shares = shares;
  function splitTitle(m){ return m.splitJudul || (m.kode === 'PU' ? 'Siapa yang membayar' : 'Pembagian iuran'); }
  function programHtml(p){
    var bar = '';
    if(p.bagi && p.bagi[0] > 0 && p.bagi[1] > 0){
      var s = shares([{ nilai:p.bagi[0] }, { nilai:p.bagi[1] }]);
      bar = '<span class="rs-mini" role="img" aria-label="Perusahaan ' + s.pct[0] + ' persen, dipotong dari upah ' + s.pct[1] + ' persen">' +
        '<i class="e" style="width:' + s.raw[0].toFixed(1) + '%"></i><i class="w" style="width:' + s.raw[1].toFixed(1) + '%"></i></span>';
    }
    return '<div class="rs-prog">' +
      '<span class="rs-code' + (/^(JHT|JP)$/.test(p.kode) ? ' kuning' : '') + '">' + esc(p.kode) + '</span>' +
      '<div class="rs-prog-body"><strong>' + esc(p.nama) + '</strong>' + (p.ket ? '<small>' + esc(p.ket) + '</small>' : '') +
        (p.rincian ? '<small class="rs-rinci">' + esc(p.rincian) + '</small>' : '') + bar + '</div>' +
      '<div class="rs-prog-amt">' + (p.coret != null ? '<s>' + esc(money(p.coret)) + '</s>' : '') +
        '<b>' + esc(money(p.nilai)) + '</b>' + (p.unit ? '<small>' + esc(p.unit) + '</small>' : '') +
        (p.total != null ? '<small class="rs-x">' + esc(p.totalLabel || 'Total') + ' ' + esc(money(p.total)) + '</small>' : '') + '</div>' +
    '</div>';
  }
  /* panel pembagian: daftar bagian + batang bersegmen tinggi berlabel persen
     (bukan diagram lingkaran: dua bagian lebih mudah dibaca sebagai batang + angka) */
  function splitHtml(m){
    var split = m.split;
    if(!split || split.length < 2) return '';
    var s = shares(split);
    return '<div class="rs-split"><div class="rs-split-h">' + esc(splitTitle(m)) + '</div>' +
      '<div class="rs-split-rows">' + split.map(function(x, i){
        var small = s.pct[i] < 12 ? ' <em>(' + s.pct[i] + '%)</em>' : '';
        return '<div class="r"><i class="t' + i + '" aria-hidden="true"></i><span>' + esc(x.label) + small + (x.ket ? '<small>' + esc(x.ket) + '</small>' : '') + '</span><b>' + esc(money(x.nilai)) + '</b></div>';
      }).join('') + '</div>' +
      '<div class="rs-seg" role="img" aria-label="' + esc(split.map(function(x, i){ return x.label + ' ' + money(x.nilai) + ' (' + s.pct[i] + '%)'; }).join(', ')) + '">' +
        split.map(function(x, i){
          return '<span class="t' + i + '" style="flex-grow:' + s.raw[i].toFixed(2) + '" title="' + esc(x.label + ': ' + money(x.nilai) + ' (' + s.pct[i] + '%)') + '">' + (s.pct[i] >= 12 ? s.pct[i] + '%' : '') + '</span>';
        }).join('') + '</div></div>';
  }
  function bannerHtml(b){
    if(!b) return '';
    return '<div class="rs-banner ' + esc(b.nada || 'info') + '">' + I(b.nada === 'ok' ? 'check' : b.nada === 'warn' ? 'alert' : 'info', 'sm') +
      '<div><strong>' + esc(b.judul) + '</strong>' + (b.teks ? '<span>' + esc(b.teks) + '</span>' : '') +
      (b.tautan ? '<a href="' + esc(b.tautan.url) + '" target="_blank" rel="noopener noreferrer">' + esc(b.tautan.label) + ' ↗</a>' : '') + '</div></div>';
  }
  /* m.tabel boleh satu tabel atau daftar tabel */
  function tables(m){ return [].concat(m.tabel || []).filter(function(t){ return t && t.baris && t.baris.length; }); }
  function tableHtml(t){
    if(!t || !t.baris || !t.baris.length) return '';
    return '<details class="legal-box rs-table-box"' + (t.buka ? ' open' : '') + '><summary>' + esc(t.judul) + '</summary><div class="legal-content"><div class="rs-table-wrap"><table class="rs-table"><thead><tr>' +
      t.kolom.map(function(k){ return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.baris.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(money(c)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div></div></details>';
  }
  SHR.render = function(el, m){
    if(!el || !m) return;
    SHR.last = m; cache = null;
    el.innerHTML =
      '<div class="rs-hero' + (m.split && m.split.length > 1 ? ' has-split' : '') + '"><span class="rs-dots" aria-hidden="true"></span>' +
        '<div class="rs-hero-main"><span class="rs-label">' + esc(m.label) + '</span>' +
          (m.totalCoret != null ? '<s class="rs-was">' + esc(money(m.totalCoret)) + '</s>' : '') +
          '<strong class="rs-amount">' + esc(money(m.total)) + '</strong>' +
          (m.sub ? '<span class="rs-sub">' + esc(m.sub) + '</span>' : '') + '</div>' +
        splitHtml(m) +
      '</div>' +
      bannerHtml(m.banner) +
      (m.masukan && m.masukan.length ? '<div class="rs-inputs"><div class="rs-inputs-head"><span>Data yang dihitung</span>' +
        (m.ubah ? '<button type="button" class="rs-edit" data-rs-edit>' + I('back', 'xs') + 'Ubah</button>' : '') + '</div>' +
        '<dl>' + m.masukan.map(function(x){ return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(money(x[1])) + '</dd></div>'; }).join('') + '</dl></div>' : '') +
      (m.program && m.program.length ? '<div class="rs-h2-row"><h2 class="rs-h2">' + esc(m.programJudul || 'Rincian per program') + '</h2>' +
        (m.program.some(function(p){ return p.bagi && p.bagi[0] > 0 && p.bagi[1] > 0; }) ? '<span class="rs-mini-leg"><i class="e"></i>Perusahaan <i class="w"></i>Dipotong dari upah</span>' : '') + '</div><div class="rs-list">' + m.program.map(programHtml).join('') +
        (m.programTotal ? '<div class="rs-prog rs-prog-total"><span class="rs-code">Σ</span><div class="rs-prog-body"><strong>' + esc(m.programTotal.label) + '</strong></div>' +
          '<div class="rs-prog-amt"><b>' + esc(money(m.programTotal.nilai)) + '</b>' + (m.programTotal.unit ? '<small>' + esc(m.programTotal.unit) + '</small>' : '') + '</div></div>' : '') +
        '</div>' : '') +
      (m.extraHtml || '') +
      tables(m).map(tableHtml).join('') +
      (m.catatan && m.catatan.length ? '<ul class="rs-notes">' + m.catatan.map(function(c){ return '<li>' + I('info', 'xs') + '<span>' + esc(c) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<div class="rs-save"><div class="rs-save-head"><strong>Simpan atau bagikan hasil ini</strong><span>PDF ringkas satu halaman, tanpa data pribadi.</span></div>' +
        '<div class="rs-save-btns">' +
          '<button type="button" class="rs-btn is-main" data-rs="pdf">' + I('pdf', 'sm') + 'Unduh PDF</button>' +
          '<button type="button" class="rs-btn" data-rs="share">' + I('share', 'sm') + 'Bagikan</button>' +
          '<button type="button" class="rs-btn" data-rs="print">' + I('printer', 'sm') + 'Cetak</button>' +
        '</div></div>';
    if(SH.fabAvoid) SH.fabAvoid(el);   // tombol Konsultasi mengambang tidak menutupi tombol simpan
    if(!el._rsBound){
      el._rsBound = true;
      el.addEventListener('click', function(e){
        var b = e.target.closest('[data-rs]');
        if(b){ var a = b.getAttribute('data-rs'); if(a === 'pdf') SHR.download(SHR.last); else if(a === 'share') SHR.share(SHR.last); else SHR.print(SHR.last); return; }
        if(e.target.closest('[data-rs-edit]') && SHR.last && SHR.last.ubah) SHR.last.ubah();
      });
    }
  };

  /* ---------- teks ringkas (WhatsApp / bagikan) ---------- */
  SHR.text = function(m){
    var L = ['Simulasi iuran ' + m.segmen + ' — ' + (((SH.config || {}).brand || {}).name || 'JagaPekerja'), m.label + ': ' + money(m.total) + (m.sub ? ' (' + m.sub + ')' : '')];
    var sh = m.split && m.split.length > 1 ? shares(m.split) : null;
    (m.split || []).forEach(function(x, i){ L.push('• ' + x.label + ': ' + money(x.nilai) + (sh ? ' (' + sh.pct[i] + '%)' : '')); });
    if(m.banner && m.banner.judul) L.push(m.banner.judul);
    (m.masukan || []).forEach(function(x){ L.push(x[0] + ': ' + money(x[1])); });
    L.push('Hasil ini perkiraan, bukan tagihan resmi.');
    if(m.tautan) L.push(m.tautan);
    return L.join('\n');
  };

  /* ---------- CETAK (opsi A): tata letak A4 khusus cetak, gaya V7 ---------- */
  function reportHtml(m){
    var b = (SH.config || {}).brand || {}, logo = b.logo ? (SH.base || '') + b.logo : '';
    var sh = m.split && m.split.length > 1 ? shares(m.split) : null;
    function rows(list){ return list.map(function(x){ return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(money(x[1])) + '</dd></div>'; }).join(''); }
    return '<div class="shr-doc">' +
      '<header class="shr-head"><span class="shr-pita" aria-hidden="true"><i></i><i></i></span>' +
        '<div class="shr-top"><div class="shr-brand">' + (logo ? '<span class="shr-logo"><img src="' + esc(logo) + '" alt=""></span>' : '') +
          '<div><b><i>Jaga</i>Pekerja</b><small>Panduan bantu dari staf KC Pamekasan · bukan situs resmi</small></div></div>' +
          '<span class="shr-date">Dibuat ' + esc(fmtNow()) + '</span></div>' +
        '<h1>Ringkasan simulasi iuran</h1><p>' + esc(m.segmen) + '</p></header>' +
      '<section class="shr-main' + (sh ? ' has-split' : '') + '"><div class="shr-total"><span>' + esc(m.label) + '</span><strong>' + esc(money(m.total)) + '</strong>' + (m.sub ? '<em>' + esc(m.sub) + '</em>' : '') + '</div>' +
        (sh ? '<div class="shr-split"><h3>' + esc(splitTitle(m)) + '</h3>' + m.split.map(function(x, i){
            return '<div class="r"><i class="t' + i + '"></i><span>' + esc(x.label) + (sh.pct[i] < 12 ? ' (' + sh.pct[i] + '%)' : '') + (x.ket ? '<small>' + esc(x.ket) + '</small>' : '') + '</span><b>' + esc(money(x.nilai)) + '</b></div>';
          }).join('') +
          '<div class="shr-seg">' + m.split.map(function(x, i){ return '<span class="t' + i + '" style="flex-grow:' + sh.raw[i].toFixed(2) + '">' + (sh.pct[i] >= 12 ? sh.pct[i] + '%' : '') + '</span>'; }).join('') + '</div></div>' : '') +
      '</section>' +
      (m.banner ? '<p class="shr-banner ' + esc(m.banner.nada || 'info') + '"><b>' + esc(m.banner.judul) + '.</b> ' + esc(m.banner.teks || '') + '</p>' : '') +
      (m.masukan && m.masukan.length ? '<section><h2>Data yang dihitung</h2><dl class="shr-kv">' + rows(m.masukan) + '</dl></section>' : '') +
      (m.program && m.program.length ? '<section><h2>' + esc(m.programJudul || 'Rincian per program') + '</h2><table class="shr-prog"><tbody>' + m.program.map(function(p){
          var desc = [p.ket, p.rincian].filter(Boolean).join(' · ');
          return '<tr><td class="k"><span class="shr-code' + (/^(JHT|JP)$/.test(p.kode) ? ' kuning' : '') + '">' + esc(p.kode) + '</span></td><th>' + esc(p.nama) + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</th>' +
            '<td class="v">' + esc(money(p.nilai)) + (p.unit ? '<small>' + esc(p.unit) + '</small>' : '') + (p.total != null ? '<small class="x">' + esc(p.totalLabel || 'Total') + ' ' + esc(money(p.total)) + '</small>' : '') + '</td></tr>';
        }).join('') + (m.programTotal ? '<tr class="tot"><td></td><th>' + esc(m.programTotal.label) + '</th><td class="v">' + esc(money(m.programTotal.nilai)) + '</td></tr>' : '') + '</tbody></table></section>' : '') +
      tables(m).map(function(t){ return '<section><h2>' + esc(t.judul) + '</h2><table class="shr-grid"><thead><tr>' + t.kolom.map(function(k){ return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        t.baris.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(money(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>'; }).join('') +
      (m.catatan && m.catatan.length ? '<section><h2>Catatan</h2><ul>' + m.catatan.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></section>' : '') +
      (m.dasar && m.dasar.length ? '<section class="shr-dasar"><h2>Dasar perhitungan</h2><p>' + esc(m.dasar.join('; ')) + '.</p></section>' : '') +
      '<footer class="shr-foot">Perkiraan untuk persiapan, bukan tagihan resmi; besaran resmi mengikuti tagihan dari kanal resmi BPJS Ketenagakerjaan. ' +
        'Pendaftaran, pembayaran, dan data pribadi hanya lewat kanal resmi; website ini tidak pernah meminta NIK, OTP, atau kata sandi. Contact Center ' + esc(((SH.config || {}).contact || {}).callCenter || '175') + '.' +
        (m.tautan ? '<br>Buka kembali simulasi: ' + esc(m.tautan) : '') + '</footer>' +
    '</div>';
  }
  SHR.print = function(m){
    if(!m) return;
    var box = document.getElementById('shReport');
    if(!box){ box = document.createElement('div'); box.id = 'shReport'; box.className = 'shr-print'; document.body.appendChild(box); }
    box.innerHTML = reportHtml(m);
    var t = document.title; document.title = (m.berkas || 'simulasi-iuran') + '-' + ymd();
    document.body.classList.add('shr-printing');
    var restore = function(){ document.title = t; document.body.classList.remove('shr-printing'); window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    setTimeout(function(){ window.print(); setTimeout(restore, 1500); }, 30);
    SHR._restorePrint = restore;
  };

  /* ---------- PDF (opsi B): dibuat di browser dengan jsPDF, gaya V7 ---------- */
  function clean(s){
    return String(s == null ? '' : s).replace(/ | /g, ' ').replace(/−/g, '-').replace(/[→➜]/g, '->').replace(/[↗✓✔]/g, '').replace(/≈/g, '~')
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/Σ/g, '').replace(/[^\x00-\xff–—•…€]/g, '');
  }
  /* lambang situs (PNG) sebagai data URL untuk kepala PDF; gagal → PDF tetap dibuat tanpa lambang */
  var logoCache;
  function loadLogo(){
    if(logoCache !== undefined) return Promise.resolve(logoCache);
    var b = (SH.config || {}).brand || {};
    if(!b.logo) return Promise.resolve(logoCache = null);
    return new Promise(function(done){
      var img = new Image();
      img.onload = function(){
        try{ var c = document.createElement('canvas'); c.width = img.naturalWidth || 160; c.height = img.naturalHeight || 160;
          c.getContext('2d').drawImage(img, 0, 0); logoCache = c.toDataURL('image/png'); }
        catch(e){ logoCache = null; }
        done(logoCache);
      };
      img.onerror = function(){ done(logoCache = null); };
      img.src = (SH.base || '') + b.logo;
    });
  }
  function build(m, logo){
    var J = window.jspdf && window.jspdf.jsPDF; if(!J) throw new Error('jsPDF belum termuat');
    var doc = new J({ unit:'mm', format:'a4', compress:true });
    var W = 210, M = 16, CW = W - 2 * M, FOOT = 276, y = 0;
    // palet V7 (jp-tokens.css)
    var C = { forest:[18,60,54], brand:[8,127,115], dark:[8,107,97], ink:[24,49,47], ink2:[52,78,73], muted:[91,111,106],
      line:[220,235,230], soft:[239,250,247], mint:[223,245,238], mintText:[191,235,221], mintBright:[127,217,198],
      gold:[235,203,100], goldKode:[243,213,106], goldSoft:[255,246,216], info:[53,108,154], infoSoft:[234,243,250], white:[255,255,255] };
    var SEG = [C.brand, C.gold, C.forest], SEGTXT = [C.white, C.ink, C.white];
    function col(c, what){ if(what === 'f') doc.setFillColor(c[0], c[1], c[2]); else if(what === 'd') doc.setDrawColor(c[0], c[1], c[2]); else doc.setTextColor(c[0], c[1], c[2]); }
    function font(style, size, c){ doc.setFont('helvetica', style); doc.setFontSize(size); col(c || C.ink); }
    function lh(size, k){ return (k || 1.32) * size * 0.3528; }
    function slant(x, yb, w, h, k, c){ col(c, 'f'); doc.lines([[k, -h], [w, 0], [-k, h]], x, yb, [1, 1], 'F', true); }
    function contHeader(){
      col(C.forest, 'f'); doc.rect(0, 0, W, 11, 'F');
      slant(W - 40, 11, 12, 11, 6, C.brand); slant(W - 22, 11, 8, 11, 6, C.gold);
      font('bold', 8, C.white); doc.text(clean('JagaPekerja · Ringkasan simulasi iuran · ' + m.segmen), M, 7);
      y = 21;
    }
    function need(h){ if(y + h > FOOT - 2){ doc.addPage(); contHeader(); } }
    function para(t, x, w, size, style, c, k){
      font(style || 'normal', size || 9, c); var lines = doc.splitTextToSize(clean(t), w), step = lh(size || 9, k);
      lines.forEach(function(ln){ need(step); font(style || 'normal', size || 9, c); doc.text(ln, x, y); y += step; });
    }
    function h2(t){
      y += 2.6; need(13);
      for(var i = 0; i < 3; i++) slant(M + i * 1.9, y + 0.3, 1.1, 3.3, 1.2, C.gold);
      font('bold', 8.4, C.dark); doc.text(clean(t).toUpperCase(), M + 7.6, y, { charSpace:0.35 });
      y += 4.8;
    }

    /* kepala: pita hutan dengan lambang, judul, dan pita miring teal–emas */
    var HB = 35;
    col(C.forest, 'f'); doc.rect(0, 0, W, HB, 'F');
    try{ doc.setGState(new doc.GState({ opacity:0.10 })); slant(W - 116, HB, 24, HB, 26, C.mintBright); slant(W - 82, HB, 20, HB, 26, C.mintBright); doc.setGState(new doc.GState({ opacity:1 })); }catch(e){}
    slant(W - 60, HB, 23, 11, 9.5, C.brand); slant(W - 29, HB, 15, 11, 9.5, C.gold);
    col(C.white, 'f'); doc.roundedRect(M, 6, 12.5, 12.5, 2.4, 2.4, 'F');
    if(logo){ try{ doc.addImage(logo, 'PNG', M + 1.25, 7.25, 10, 10); }catch(e){} }
    var bx = logo ? M + 17 : M;
    font('bold', 13, C.mintBright); doc.text('Jaga', bx, 11.8); var jw = doc.getTextWidth('Jaga');
    font('bold', 13, C.white); doc.text('Pekerja', bx + jw, 11.8);
    font('normal', 7.4, C.mintText); doc.text('Panduan bantu dari staf KC Pamekasan · bukan situs resmi', bx, 16.6);
    font('normal', 7.4, C.mintText); doc.text(clean('Dibuat ' + fmtNow()), W - M, 11.8, { align:'right' });
    font('bold', 17, C.white); doc.text('Ringkasan simulasi iuran', M, 26.4);
    font('normal', 9.2, C.mintText); doc.text(clean(m.segmen), M, 31.6);
    y = 41.5;

    /* kartu angka utama + panel pembagian */
    var hasSplit = m.split && m.split.length > 1, sh = hasSplit ? shares(m.split) : null;
    var lx = M + 7, lw = hasSplit ? CW * 0.47 - 10 : CW - 14, rx = M + CW * 0.5 + 2, rw = CW * 0.5 - 8;
    font('normal', 8.5); var subL = m.sub ? doc.splitTextToSize(clean(m.sub), lw) : [];
    var leftH = 7 + 11 + subL.length * lh(8.5) + 3;
    var rowsH = 0; if(hasSplit) m.split.forEach(function(x){ rowsH += x.ket ? 8.6 : 6; });
    var rightH = hasSplit ? 5.4 + rowsH + 8 : 0, cardH = Math.max(leftH, rightH, 28) + 5;
    col(C.soft, 'f'); col(C.line, 'd'); doc.setLineWidth(0.3); doc.roundedRect(M, y, CW, cardH, 3, 3, 'FD');
    col(C.brand, 'f'); doc.roundedRect(M, y, 2.2, cardH, 1.1, 1.1, 'F');
    var ty = y + (cardH - leftH) / 2 + 6.5;
    font('bold', 8.5, C.muted); doc.text(clean(m.label), lx, ty);
    font('bold', 25, C.dark); doc.text(clean(money(m.total)), lx, ty + 11);
    if(subL.length){ font('normal', 8.5, C.muted); doc.text(subL, lx, ty + 16.5); }
    if(hasSplit){
      col(C.line, 'd'); doc.setLineWidth(0.3); doc.line(rx - 5, y + 5, rx - 5, y + cardH - 5);
      var ry = y + 7.5;
      font('bold', 7.4, C.dark); doc.text(clean(splitTitle(m)).toUpperCase(), rx, ry, { charSpace:0.3 }); ry += 5.4;
      m.split.forEach(function(x, i){
        col(SEG[i] || C.muted, 'f'); doc.roundedRect(rx, ry - 2.7, 3, 3, 0.6, 0.6, 'F');
        font('normal', 8.6, C.ink2); doc.text(clean(x.label + (sh.pct[i] < 12 ? ' (' + sh.pct[i] + '%)' : '')), rx + 5, ry);
        font('bold', 9.6, C.ink); doc.text(clean(money(x.nilai)), rx + rw, ry, { align:'right' });
        if(x.ket){ font('normal', 7.2, C.muted); doc.text(clean(x.ket), rx + 5, ry + 3.6); }
        ry += x.ket ? 8.6 : 6;
      });
      // batang bersegmen tinggi: persen tercetak di dalam tiap bagian
      var bx2 = rx, gap = 0.8, bw = rw - gap * (m.split.length - 1), bh = 6.2; ry += 0.4;
      m.split.forEach(function(x, i){
        var w = Math.max(0, sh.raw[i] / 100 * bw); if(w <= 0) return;
        col(SEG[i] || C.muted, 'f'); doc.roundedRect(bx2, ry, w, bh, 1, 1, 'F');
        if(sh.pct[i] >= 12){ font('bold', 7.6, SEGTXT[i] || C.white); doc.text(sh.pct[i] + '%', bx2 + 2, ry + 4.2); }
        bx2 += w + gap;
      });
    }
    y += cardH + 4;

    if(m.banner){
      var bt = clean(m.banner.judul + '. ' + (m.banner.teks || '')), warn = m.banner.nada === 'warn';
      font('normal', 8.8); var bl = doc.splitTextToSize(bt, CW - 10), bhh = bl.length * lh(8.8) + 5.4;
      need(bhh + 2); col(warn ? C.goldSoft : C.infoSoft, 'f'); doc.roundedRect(M, y, CW, bhh, 2.2, 2.2, 'F');
      col(warn ? C.gold : C.info, 'f'); doc.rect(M, y, 1.6, bhh, 'F');
      font('normal', 8.8, C.ink); bl.forEach(function(ln, i){ doc.text(ln, M + 5, y + 5 + i * lh(8.8)); });
      y += bhh + 3;
    }

    /* data yang dihitung: dua kolom */
    if(m.masukan && m.masukan.length){
      h2('Data yang dihitung');
      var NC = 3, gapC = 6, cw2 = (CW - gapC * (NC - 1)) / NC;
      for(var r = 0; r < m.masukan.length; r += NC){
        var pair = m.masukan.slice(r, r + NC), cells = pair.map(function(x){ font('bold', 9.2); return doc.splitTextToSize(clean(money(x[1])), cw2); });
        var hh = 4.2 + Math.max.apply(null, cells.map(function(c){ return c.length; })) * lh(9.2) + 2.2;
        need(hh);
        col(C.line, 'd'); doc.setLineWidth(0.25); doc.line(M, y - 3.4, W - M, y - 3.4);
        pair.forEach(function(x, k){
          var cx = M + k * (cw2 + gapC);
          font('normal', 7.4, C.muted); doc.text(clean(x[0]), cx, y);
          font('bold', 9.2, C.ink); doc.text(cells[k], cx, y + 4.2);
        });
        y += hh;
      }
    }

    /* rincian per program: lencana kode berwarna */
    if(m.program && m.program.length){
      h2(m.programJudul || 'Rincian per program');
      m.program.forEach(function(p){
        var desc = [p.ket, p.rincian].filter(Boolean).map(clean).join(' · ');
        font('bold', 9.6); var nl = doc.splitTextToSize(clean(p.nama), CW - 70);
        font('normal', 8); var dl = desc ? doc.splitTextToSize(desc, CW - 70) : [];
        var h = Math.max(nl.length * lh(9.6) + dl.length * lh(8), (p.unit ? 7.4 : 4.6) + (p.total != null ? 3.4 : 0)) + 3.6;
        if(p.coret != null){ need(h + 3.4); y += 3.4; } else need(h);
        var gold = /^(JHT|JP)$/.test(p.kode);
        col(gold ? C.goldKode : C.brand, 'f'); doc.roundedRect(M, y - 3.7, 14, 5.6, 1.2, 1.2, 'F');
        font('bold', 7.8, gold ? C.ink : C.white); doc.text(clean(p.kode), M + 7, y + 0.3, { align:'center' });
        font('bold', 9.6, C.ink); doc.text(nl, M + 18, y + 0.3);
        if(dl.length){ font('normal', 8, C.muted); doc.text(dl, M + 18, y + 0.3 + nl.length * lh(9.6)); }
        font('bold', 10.4, C.ink); doc.text(clean(money(p.nilai)), W - M, y + 0.3, { align:'right' });
        if(p.unit){ font('normal', 7.2, C.muted); doc.text(clean(p.unit), W - M, y + 4.2, { align:'right' }); }
        if(p.total != null){ font('bold', 7.4, C.dark); doc.text(clean((p.totalLabel || 'Total') + ' ' + money(p.total)), W - M, y + 7.6, { align:'right' }); }
        if(p.coret != null){ font('normal', 7.2, C.muted); doc.text(clean('Normal ' + money(p.coret)), W - M, y - 3.8, { align:'right' }); }
        y += h;
        col(C.line, 'd'); doc.setLineWidth(0.2); doc.line(M, y - 3.6, W - M, y - 3.6);
      });
      if(m.programTotal){
        need(10); col(C.ink, 'd'); doc.setLineWidth(0.55); doc.line(M, y - 3.6, W - M, y - 3.6);
        y += 1.6;
        font('bold', 10, C.ink); doc.text(clean(m.programTotal.label), M + 18, y + 0.4);
        font('bold', 12, C.dark); doc.text(clean(money(m.programTotal.nilai)), W - M, y + 0.6, { align:'right' });
        y += 7;
      }
    }

    /* tabel tambahan: kepala bergaris mint */
    tables(m).forEach(function(t){
      h2(t.judul);
      var n = t.kolom.length, first = CW * 0.4, cw = (CW - first) / (n - 1);
      var xs = [M + 2]; for(var i = 1; i < n; i++) xs.push(M + first + i * cw - 2);
      need(14); col(C.mint, 'f'); doc.roundedRect(M, y - 4.2, CW, 6.6, 1.4, 1.4, 'F');
      font('bold', 7.6, C.ink2); t.kolom.forEach(function(k, i){ doc.text(clean(k), xs[i], y, i ? { align:'right' } : undefined); });
      y += 6.6;
      t.baris.forEach(function(r){
        need(5.8); font('normal', 8.4, C.ink);
        r.forEach(function(c, i){ doc.text(clean(money(c)), xs[i], y, i ? { align:'right' } : undefined); });
        col(C.line, 'd'); doc.setLineWidth(0.2); doc.line(M, y + 2, W - M, y + 2);
        y += 5.6;
      });
    });

    function bullets(list, size, c){
      list.forEach(function(t){
        font('normal', size); var ls = doc.splitTextToSize(clean(t), CW - 6), step = lh(size, 1.3);
        need(ls.length * step + 1);
        col(C.brand, 'f'); doc.rect(M + 0.4, y - 2, 1.4, 1.4, 'F');
        font('normal', size, c); ls.forEach(function(ln, i){ doc.text(ln, M + 5, y + i * step); });
        y += ls.length * step + 1.2;
      });
    }
    if(m.catatan && m.catatan.length){ h2('Catatan'); bullets(m.catatan, 8.2, C.ink); }
    if(m.dasar && m.dasar.length){ h2('Dasar perhitungan'); para(m.dasar.join('; ') + '.', M, CW, 7.2, 'normal', C.muted, 1.3); }

    /* kaki setiap halaman */
    /* kaki setiap halaman: catatan resmi (perkiraan, kanal resmi, tanpa data pribadi) + tautan buka kembali */
    var disc = 'Perkiraan untuk persiapan, bukan tagihan resmi; besaran resmi mengikuti tagihan dari kanal resmi BPJS Ketenagakerjaan. ' +
      'Pendaftaran, pembayaran, dan data pribadi hanya lewat kanal resmi; website ini tidak pernah meminta NIK, OTP, atau kata sandi. Contact Center ' + (((SH.config || {}).contact || {}).callCenter || '175') + '.';
    font('normal', 6.8); var dls = doc.splitTextToSize(clean(disc), CW - 4).slice(0, 2);
    var link = m.tautan ? clean(m.tautan) : 'hibahtiar.github.io/jaga-pekerja';
    var pages = doc.getNumberOfPages();
    for(var pg = 1; pg <= pages; pg++){
      doc.setPage(pg);
      col(C.gold, 'f'); doc.rect(M, 278.4, 1, 6, 'F');
      font('normal', 6.8, C.muted); dls.forEach(function(ln, i){ doc.text(ln, M + 3, 280.6 + i * 3.1); });
      col(C.line, 'd'); doc.setLineWidth(0.3); doc.line(M, 286.4, W - M, 286.4);
      font('bold', 7, C.dark);
      var lt = clean('Buka kembali: ') + (link.length > 104 ? link.slice(0, 101) + '...' : link);
      if(m.tautan) doc.textWithLink(lt, M, 290.6, { url:m.tautan }); else doc.text(lt, M, 290.6);
      font('normal', 7, C.muted); doc.text('Halaman ' + pg + ' dari ' + pages, W - M - 22, 290.6, { align:'right' });
      slant(W - 18, 297, 7, 5, 3, C.brand); slant(W - 9, 297, 5, 5, 3, C.gold);
    }
    return doc;
  }
  var cache = null;   // {m, blob}
  function makeBlob(m){
    if(cache && cache.m === m) return Promise.resolve(cache.blob);
    return Promise.all([SH.loadScript(JSPDF), loadLogo()]).then(function(r){ var b = build(m, r[1]).output('blob'); cache = { m:m, blob:b }; return b; });
  }
  function fileName(m){ return (m.berkas || 'simulasi-iuran') + '-' + ymd() + '.pdf'; }
  function saveBlob(blob, name){
    var a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); }, 1500);
  }
  function busy(on){ document.querySelectorAll('[data-rs]').forEach(function(b){ b.disabled = on; }); }
  SHR.download = function(m){
    if(!m) return;
    busy(true); SH.toast('Menyiapkan PDF…', 1600);
    makeBlob(m).then(function(blob){ saveBlob(blob, fileName(m)); SH.toast('PDF tersimpan: ' + fileName(m)); })
      .catch(function(){ SH.toast('PDF belum bisa dibuat di perangkat ini. Gunakan tombol Cetak lalu pilih "Simpan sebagai PDF".', 6000); })
      .then(function(){ busy(false); });
  };
  SHR.share = function(m){
    if(!m) return;
    var text = SHR.text(m);
    function shareText(){ return SH.share({ title:'Simulasi iuran ' + m.segmen, text:text }); }
    if(!(navigator.canShare && window.File)) return shareText();
    var ready = cache && cache.m === m;
    if(ready){
      var f = new File([cache.blob], fileName(m), { type:'application/pdf' });
      if(!navigator.canShare({ files:[f] })) return shareText();
      return navigator.share({ files:[f], title:'Simulasi iuran ' + m.segmen, text:text }).catch(function(e){
        if(e && e.name === 'AbortError') return;
        return shareText();
      });
    }
    // Berkas belum siap: buat dulu. Bila izin berbagi sudah kedaluwarsa, minta ketuk sekali lagi.
    busy(true); SH.toast('Menyiapkan PDF untuk dibagikan…', 1800);
    makeBlob(m).then(function(){
      busy(false);
      var f = new File([cache.blob], fileName(m), { type:'application/pdf' });
      if(!navigator.canShare({ files:[f] })) return shareText();
      return navigator.share({ files:[f], title:'Simulasi iuran ' + m.segmen, text:text }).catch(function(e){
        if(e && e.name === 'AbortError') return;
        SH.toast('PDF siap. Ketuk "Bagikan" sekali lagi.', 5000);
      });
    }).catch(function(){ busy(false); shareText(); });
  };
  SHR.build = build;   // untuk pengujian
  SHR.loadLogo = loadLogo;
})();
