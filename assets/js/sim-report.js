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
   Tambahan V7.4 untuk PDF/cetak: judulPdf, labelPdf, konteks, pembayar:[{label,nilai,ket}] atau fakta:[[label,nilai]],
     porsi:[{kode,nama,ket,nilai,bagi}], satuanTotal, langkah:[[judul,teks]], catatanPdf, dasarSingkat, tabel[].pdf=false,
     namaBoleh:true (kolom opsional "Nama badan usaha" → m.namaUsaha; tidak dikirim, tidak disimpan, tidak masuk tautan).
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
  /* nama badan usaha (opsional): hanya di memori halaman ini — tidak dikirim, tidak disimpan, tidak masuk tautan */
  SHR.nama = '';
  function forHtml(m){ var n = m.namaUsaha ? SHR.cleanName(m.namaUsaha) : ''; return n ? 'Disiapkan untuk <b>' + esc(n) + '</b>' : ''; }
  function namaHtml(m){
    if(!m.namaBoleh) return '';
    return '<div class="rs-nama"><label for="rsNama">Nama badan usaha <small>opsional</small></label>' +
      '<input id="rsNama" type="text" maxlength="60" autocomplete="off" spellcheck="false" placeholder="mis. CV Maju Bersama" value="' + esc(m.namaUsaha || '') + '" data-rs-nama>' +
      '<small>Tampil di hasil, PDF, dan cetakan agar lebih personal. Tidak dikirim atau disimpan.</small></div>';
  }
  SHR.render = function(el, m){
    if(!el || !m) return;
    if(m.namaBoleh && m.namaUsaha == null) m.namaUsaha = SHR.nama;
    SHR.last = m; cache = null;
    el.innerHTML =
      '<div class="rs-hero' + (m.split && m.split.length > 1 ? ' has-split' : '') + '"><span class="rs-dots" aria-hidden="true"></span>' +
        '<div class="rs-hero-main">' + (m.namaBoleh ? '<span class="rs-for" data-rs-for' + (m.namaUsaha ? '' : ' hidden') + '>' + forHtml(m) + '</span>' : '') +
          '<span class="rs-label">' + esc(m.label) + '</span>' +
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
      tables(m).filter(function(t){ return t.layar !== false; }).map(tableHtml).join('') +
      (m.catatan && m.catatan.length ? '<ul class="rs-notes">' + m.catatan.map(function(c){ return '<li>' + I('info', 'xs') + '<span>' + esc(c) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<div class="rs-save"><div class="rs-save-head"><strong>Simpan atau bagikan hasil ini</strong><span>PDF ringkas siap dibagikan, tanpa data pribadi.</span></div>' +
        namaHtml(m) +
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
      el.addEventListener('input', function(e){
        if(!e.target.matches('[data-rs-nama]') || !SHR.last) return;
        var n = SHR.cleanName(e.target.value);
        SHR.nama = n; SHR.last.namaUsaha = n; cache = null;
        var f = el.querySelector('[data-rs-for]');
        if(f){ f.innerHTML = forHtml(SHR.last); f.hidden = !n; }
      });
    }
  };

  /* ---------- teks ringkas (WhatsApp / bagikan) ---------- */
  SHR.text = function(m){
    var L = ['Simulasi iuran ' + m.segmen + ' — ' + (((SH.config || {}).brand || {}).name || 'JagaPekerja')];
    if(m.namaUsaha) L.push('Disiapkan untuk: ' + SHR.cleanName(m.namaUsaha));
    L.push(m.label + ': ' + money(m.total) + (m.sub ? ' (' + m.sub + ')' : ''));
    var sh = m.split && m.split.length > 1 ? shares(m.split) : null;
    (m.split || []).forEach(function(x, i){ L.push('• ' + x.label + ': ' + money(x.nilai) + (sh ? ' (' + sh.pct[i] + '%)' : '')); });
    if(m.banner && m.banner.judul) L.push(m.banner.judul);
    (m.masukan || []).forEach(function(x){ L.push(x[0] + ': ' + money(x[1])); });
    L.push('Hasil ini perkiraan, bukan tagihan resmi.');
    if(m.tautan) L.push(m.tautan);
    return L.join('\n');
  };

  /* ---------- isi laporan bersama (cetak & PDF) — V7.4 ----------
     Susunan: kepala bergelombang (Recraft) · kartu angka utama (+ "Disiapkan untuk" bila diisi)
     · catatan penting · "Untuk apa saja iuran ini" (porsi per program, batang dua warna)
     · tabel rincian · langkah berikutnya · catatan · kaki ringkas. */
  var MANFAAT = {
    JKK:'Biaya berobat dan santunan bila celaka saat bekerja',
    JKM:'Santunan untuk ahli waris bila peserta meninggal',
    JHT:'Tabungan hari tua, cair saat berhenti kerja atau pensiun',
    JP:'Uang pensiun bulanan di hari tua'
  };
  var IKON = { JKK:1, JKM:1, JHT:1, JP:1, JKP:1 };
  function segName(m){ return m.judulPdf || String(m.segmen || '').replace(/\s*\([^)]*\)\s*$/, ''); }
  function satuan(m){ return m.satuanTotal || 'per bulan'; }
  /* baris porsi: dari m.porsi (bila disiapkan simulator) atau dari m.program; nilai selalu total */
  function porsiRows(m){
    var src = m.porsi || (m.program || []).filter(function(p){ return typeof p.nilai === 'number' && !p.luar; }).map(function(p){
      var v = p.total != null ? p.total : p.nilai, k = p.nilai ? v / p.nilai : 1;
      return { kode:p.kode, nama:p.nama, ket:p.manfaat, nilai:v, coret:p.coret != null ? p.coret * k : null,
        bagi:p.bagi ? [(p.bagi[0] || 0) * k, (p.bagi[1] || 0) * k] : null };
    });
    var rows = src.filter(function(r){ return r && r.nilai > 0; }).map(function(r){
      var o = {}; for(var k in r) o[k] = r[k];
      o.judul = (r.nama || r.kode) + (r.nama && r.kode && r.nama.indexOf(r.kode) < 0 && IKON[r.kode] ? ' (' + r.kode + ')' : '');
      o.ket = r.ket || MANFAAT[r.kode] || '';
      return o;
    });
    if(!rows.length) return rows;
    var s = shares(rows);
    rows.forEach(function(r, i){ r.pct = s.pct[i]; r.raw = s.raw[i]; });
    rows.sort(function(a, b){ return b.nilai - a.nilai; });
    rows[0].top = rows.length > 1;
    rows.sum = s.sum;
    return rows;
  }
  function hasBagi(rows){ return rows.some(function(r){ return r.bagi && r.bagi[1] > 0; }); }
  function bagiText(r, any){
    if(r.bagi && r.bagi[0] > 0 && r.bagi[1] > 0) return 'Perusahaan ' + money(r.bagi[0]) + ' · Upah ' + money(r.bagi[1]);
    if(any && r.bagi && r.bagi[0] > 0) return 'Seluruhnya dibayar perusahaan';
    if(r.coret != null) return 'Tarif normal ' + money(r.coret);
    return '';
  }
  function nameOf(m){ return cleanName(m.namaUsaha); }
  function cleanName(s){ return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  SHR.cleanName = cleanName;
  function discText(){
    return 'Perkiraan untuk persiapan, bukan tagihan resmi. Pendaftaran, pembayaran, dan data pribadi hanya lewat kanal resmi BPJS Ketenagakerjaan; ' +
      'website ini tidak pernah meminta NIK, OTP, atau kata sandi. Contact Center ' + (((SH.config || {}).contact || {}).callCenter || '175') + '.';
  }

  /* ---------- CETAK: tata letak A4 khusus cetak, sama dengan PDF ---------- */
  function reportHtml(m){
    var b = (SH.config || {}).brand || {}, base = SH.base || '', logo = b.logo ? base + b.logo : '';
    var nama = nameOf(m), rows = porsiRows(m), any = hasBagi(rows);
    var boxes = m.pembayar && m.pembayar.length ? m.pembayar : null;
    return '<div class="shr-doc">' +
      '<header class="shr-head"><img class="shr-bg" src="' + esc(base + 'assets/img/pdf/kepala.jpg') + '" alt="">' +
        '<div class="shr-brand">' + (logo ? '<span class="shr-logo"><img src="' + esc(logo) + '" alt=""></span>' : '') +
          '<div><b><i>Jaga</i>Pekerja</b><small>Panduan bantu staf KC Pamekasan · bukan situs resmi</small></div></div>' +
        '<span class="shr-eyebrow">Perkiraan iuran</span><h1>' + esc(segName(m)) + '</h1>' +
        '<span class="shr-date">Dibuat ' + esc(fmtNow()) + '</span></header>' +
      '<section class="shr-card">' +
        (nama ? '<div class="shr-for"><small>Disiapkan untuk</small><b>' + esc(nama) + '</b></div>' : '') +
        '<span class="shr-label">' + esc(m.labelPdf || m.label) + '</span>' +
        '<div class="shr-amt"><strong>' + esc(money(m.total)) + '</strong>' + (m.totalCoret != null ? '<s>' + esc(money(m.totalCoret)) + '</s>' : '') + '</div>' +
        (m.konteks ? '<p class="shr-ctx">' + esc(m.konteks) + '</p>' : '') +
        (boxes ? '<div class="shr-boxes pay">' + boxes.map(function(x, i){
            return '<div class="b' + i + '"><span><i></i>' + esc(x.label) + '</span><strong>' + esc(money(x.nilai)) + '</strong>' + (x.ket ? '<small>' + esc(x.ket) + '</small>' : '') + '</div>';
          }).join('') + '</div>'
          : (m.fakta && m.fakta.length ? '<div class="shr-boxes">' + m.fakta.slice(0, 3).map(function(x){
            return '<div><span>' + esc(x[0]) + '</span><b>' + esc(money(x[1])) + '</b></div>'; }).join('') + '</div>' : '')) +
      '</section>' +
      (m.banner ? '<p class="shr-banner ' + esc(m.banner.nada || 'info') + '"><b>' + esc(m.banner.judul) + '</b>' + esc(m.banner.teks || '') + '</p>' : '') +
      (rows.length ? '<section><h2>Untuk apa saja iuran ini' + (rows.length > 1 ? '<span>Porsi terbesar: ' + esc(rows[0].kode) + ' (' + rows[0].pct + '%)</span>' : '') + '</h2>' +
        (any ? '<p class="shr-leg"><i class="e"></i>Dibayar perusahaan <i class="w"></i>Dipotong dari upah pekerja</p>' : '') +
        '<div class="shr-porsi">' + rows.map(function(r){
          var both = r.bagi && r.bagi[0] > 0 && r.bagi[1] > 0, ew = both ? r.bagi[0] / (r.bagi[0] + r.bagi[1]) * 100 : (r.bagi && !(r.bagi[0] > 0) ? 0 : 100);
          var sub = bagiText(r, any);
          return '<div class="r' + (r.top ? ' top' : '') + '"><span class="ic">' + (IKON[r.kode] ? '<img src="' + esc(base + 'assets/img/pdf/ikon-' + r.kode.toLowerCase() + '.png') + '" alt="">' : '<em>' + esc(r.kode) + '</em>') + '</span>' +
            '<div class="tx"><b>' + esc(r.judul) + (r.top ? '<u>Terbesar</u>' : '') + '</b><small>' + esc(r.ket) + '</small>' +
            '<span class="bar"><span style="width:' + Math.max(1, r.raw).toFixed(1) + '%"><i class="e" style="width:' + ew.toFixed(1) + '%"></i><i class="w"></i></span></span></div>' +
            '<div class="v"><strong>' + esc(money(r.nilai)) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '<b>' + r.pct + '%</b></div></div>';
        }).join('') +
        '<div class="r tot"><span class="ic"></span><div class="tx"><b>Total ' + esc(satuan(m)) + ' · ' + rows.length + ' program</b></div><div class="v"><strong>' + esc(money(rows.sum)) + '</strong></div></div>' +
        '</div></section>' : '') +
      tables(m).filter(function(t){ return t.pdf !== false; }).map(function(t){ return '<section><h2>' + esc(t.judul) + '</h2><table class="shr-grid"><thead><tr>' + t.kolom.map(function(k){ return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        t.baris.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(money(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>'; }).join('') +
      (m.langkah && m.langkah.length ? '<section><h2>Langkah berikutnya</h2><ol class="shr-steps">' + m.langkah.slice(0, 3).map(function(s){
          return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol></section>' : '') +
      ((m.catatanPdf || m.catatan || []).length ? '<section><h2>Catatan</h2><ul>' + (m.catatanPdf || m.catatan).slice(0, 4).map(function(c){ return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></section>' : '') +
      '<footer class="shr-foot"><p>' + esc(discText()) + '</p>' + (m.dasarSingkat ? '<p>Dasar: ' + esc(m.dasarSingkat) + '</p>' : '') +
        (m.tautan ? '<p class="l">Buka kembali: ' + esc(m.tautan) + '</p>' : '') + '</footer>' +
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
    /* tunggu gambar kepala & ikon termuat agar ikut tercetak */
    var imgs = [].slice.call(box.querySelectorAll('img')).filter(function(i){ return !i.complete; });
    var go = function(){ window.print(); setTimeout(restore, 1500); };
    if(!imgs.length) setTimeout(go, 30);
    else{ var left = imgs.length, done = false, fin = function(){ if(!done && --left <= 0){ done = true; go(); } };
      imgs.forEach(function(i){ i.addEventListener('load', fin); i.addEventListener('error', fin); });
      setTimeout(function(){ if(!done){ done = true; go(); } }, 2500); }
    SHR._restorePrint = restore;
  };

  /* ---------- PDF: dibuat di browser dengan jsPDF ---------- */
  function clean(s){
    return String(s == null ? '' : s).replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2010\u2011]/g, '-').replace(/−/g, '-').replace(/[→➜]/g, '->').replace(/[↗✓✔]/g, '').replace(/≈/g, '~')
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/Σ/g, '').replace(/[^\x00-\xff–—•…€]/g, '');
  }
  /* aset PDF: dimuat hanya saat membuat PDF; bila gagal, PDF tetap dibuat dengan huruf bawaan & tanpa gambar */
  var PDF_FONTS = [['Inter-Regular.ttf', 'JpSans', 'normal'], ['Inter-SemiBold.ttf', 'JpSans', 'bold'],
    ['PlusJakartaSans-Bold.ttf', 'JpHead', 'normal'], ['PlusJakartaSans-ExtraBold.ttf', 'JpHead', 'bold']];
  var PDF_IMG = { kepala:'kepala.jpg', tipis:'kepala-tipis.jpg', JKK:'ikon-jkk.png', JKM:'ikon-jkm.png', JHT:'ikon-jht.png', JP:'ikon-jp.png', JKP:'ikon-jkp.png' };
  function fetchBin(path){
    return fetch((SH.base || '') + path).then(function(r){ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function(b){ return new Uint8Array(b); });
  }
  function binStr(u8){ var s = '', CH = 0x8000; for(var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return s; }
  var assetCache = null;
  function loadAssets(){
    if(assetCache) return assetCache;
    var A = { fonts:{}, img:{} }, jobs = [];
    PDF_FONTS.forEach(function(f){ jobs.push(fetchBin('assets/fonts/pdf/' + f[0]).then(function(u){ A.fonts[f[0]] = binStr(u); }).catch(function(){})); });
    Object.keys(PDF_IMG).forEach(function(k){ jobs.push(fetchBin('assets/img/pdf/' + PDF_IMG[k]).then(function(u){ A.img[k] = u; }).catch(function(){})); });
    assetCache = Promise.all(jobs).then(function(){ return A; });
    return assetCache;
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
  function build(m, logo, A){
    A = A || { fonts:{}, img:{} };
    var J = window.jspdf && window.jspdf.jsPDF; if(!J) throw new Error('jsPDF belum termuat');
    var doc = new J({ unit:'mm', format:'a4', compress:true });
    var W = 210, M = 15, CW = W - 2 * M, FOOT = 279, y = 0;
    var C = { forest:[18,60,54], brand:[8,127,115], bar:[0,137,123], ink:[24,49,47], ink2:[52,78,73], muted:[91,111,106],
      line:[220,235,230], soft:[243,249,247], mint:[225,245,239], mintText:[191,235,221], mintBright:[127,217,198],
      goldBar:[217,169,46], goldLight:[240,206,112], goldSoft:[255,245,214], goldText:[124,88,0], track:[234,242,239],
      info:[53,108,154], infoSoft:[234,243,250], okSoft:[226,245,238], white:[255,255,255] };
    var custom = PDF_FONTS.every(function(f){ return A.fonts[f[0]]; });
    if(custom){ try{ PDF_FONTS.forEach(function(f){ doc.addFileToVFS(f[0], A.fonts[f[0]]); doc.addFont(f[0], f[1], f[2]); }); doc.setFont('JpSans', 'normal'); }catch(e){ custom = false; } }
    function col(c, what){ if(what === 'f') doc.setFillColor(c[0], c[1], c[2]); else if(what === 'd') doc.setDrawColor(c[0], c[1], c[2]); else doc.setTextColor(c[0], c[1], c[2]); }
    /* peran huruf: r = isi, s = isi tebal, h = judul, x = judul paling tebal */
    function F(role, size, c){
      if(custom) doc.setFont(role === 'r' || role === 's' ? 'JpSans' : 'JpHead', role === 's' || role === 'x' ? 'bold' : 'normal');
      else doc.setFont('helvetica', role === 'r' ? 'normal' : 'bold');
      doc.setFontSize(size); col(c || C.ink);
    }
    function lh(size, k){ return (k || 1.34) * size * 0.3528; }
    var T = clean;
    function img(key, x, yy, w, h){
      var d = A.img[key]; if(!d) return false;
      try{ doc.addImage(d, /\.png$/.test(PDF_IMG[key]) ? 'PNG' : 'JPEG', x, yy, w, h, 'jp-' + key, 'FAST'); return true; }catch(e){ return false; }
    }
    function alpha(a, fn){ try{ doc.setGState(new doc.GState({ opacity:a })); fn(); doc.setGState(new doc.GState({ opacity:1 })); }catch(e){} }
    function fit(text, w){
      var s = T(text); if(doc.getTextWidth(s) <= w) return s;
      while(s.length > 1 && doc.getTextWidth(s + '...') > w) s = s.slice(0, -1);
      return s.replace(/[\s·,]+$/, '') + '...';
    }
    function rr(x, yy, w, h, r, style){ r = Math.max(0, Math.min(r, w / 2, h / 2)); doc.roundedRect(x, yy, w, h, r, r, style || 'F'); }
    var nama = nameOf(m);
    function contHeader(){
      if(!img('tipis', 0, 0, W, 12)){ col(C.forest, 'f'); doc.rect(0, 0, W, 12, 'F'); }
      F('s', 7.6, C.white); doc.text(fit('JagaPekerja · Perkiraan iuran ' + segName(m) + (nama ? ' · ' + nama : ''), CW - 30), M, 7.6);
      y = 22;
    }
    function need(h){ if(y + h > FOOT){ doc.addPage(); contHeader(); } }
    /* judul bagian; 'after' = tinggi isi pertama agar judul tidak tertinggal sendirian di bawah halaman */
    function h2(t, right, after){
      y += 3.2; need(13 + (after || 0));
      col(C.bar, 'f'); rr(M, y - 3.5, 1.3, 4.5, 0.6);
      F('x', 8.6, C.forest); doc.text(T(t).toUpperCase(), M + 3.8, y, { charSpace:0.22 });
      if(right){ F('r', 7.4, C.muted); doc.text(T(right), W - M, y, { align:'right' }); }
      y += 6;
    }

    /* 1 · kepala: latar gelombang (Recraft) + lambang + judul segmen */
    var HH = 54;
    if(!img('kepala', 0, 0, W, HH)){ col(C.forest, 'f'); doc.rect(0, 0, W, HH, 'F'); }
    col(C.white, 'f'); rr(M, 9, 10.5, 10.5, 2.4);
    if(logo){ try{ doc.addImage(logo, 'PNG', M + 1.1, 10.1, 8.3, 8.3, 'jp-logo'); }catch(e){} }
    var bx = M + 14;
    F('h', 11.5, C.mintBright); doc.text('Jaga', bx, 14.3); var jw = doc.getTextWidth('Jaga');
    F('h', 11.5, C.white); doc.text('Pekerja', bx + jw, 14.3);
    F('r', 6.6, C.mintText); doc.text('Panduan bantu staf KC Pamekasan · bukan situs resmi', bx, 18.5);
    F('s', 7, C.goldLight); doc.text('PERKIRAAN IURAN', M, 29.6, { charSpace:0.45 });
    F('x', 22, C.white); doc.text(fit(segName(m), 118), M, 38.6);
    F('r', 7.2, C.mintText); doc.text(T('Dibuat ' + fmtNow()), M, 44.4);

    /* 2 · kartu angka utama (melayang di atas tepi kepala) */
    var P = 7, y0 = 47.5, iw = CW - 2 * P;
    F('r', 8.2); var kon = m.konteks ? doc.splitTextToSize(T(m.konteks), iw) : [];
    var pay = m.pembayar && m.pembayar.length ? m.pembayar.slice(0, 2) : null;
    var boxes = pay || (m.fakta || []).slice(0, 3), nb = boxes.length, gapB = 4, bw = nb ? (iw - gapB * (nb - 1)) / nb : 0;
    var factL = [], boxH = 0;
    if(nb && pay) boxH = 17;
    else if(nb){
      F('s', 8.8); factL = boxes.map(function(x){ return doc.splitTextToSize(T(money(x[1])), bw - 8).slice(0, 2); });
      boxH = 7.4 + Math.max.apply(null, factL.map(function(l){ return l.length; })) * lh(8.8) + 2.6;
    }
    var cardH = P + (nama ? 13.5 : 0) + 15 + (kon.length ? 3.8 + kon.length * lh(8.2) : 0) + (nb ? 3.6 + boxH : 0) + P - 1.5;
    alpha(0.045, function(){ col(C.forest, 'f'); rr(M + 0.6, y0 + 0.9, CW - 1.2, cardH, 4); });
    alpha(0.035, function(){ col(C.forest, 'f'); rr(M + 1.4, y0 + 1.8, CW - 2.8, cardH, 4); });
    col(C.white, 'f'); col(C.line, 'd'); doc.setLineWidth(0.25); rr(M, y0, CW, cardH, 4, 'FD');
    var cy = y0 + P, ix = M + P;
    if(nama){
      F('s', 6.4, C.muted); doc.text('DISIAPKAN UNTUK', ix, cy + 2.2, { charSpace:0.3 });
      F('h', 11, C.ink); doc.text(fit(nama, iw), ix, cy + 7.7);
      col(C.line, 'd'); doc.setLineWidth(0.25); doc.line(ix, cy + 10.7, M + CW - P, cy + 10.7);
      cy += 13.5;
    }
    F('s', 7, C.brand); doc.text(T(m.labelPdf || m.label).toUpperCase(), ix, cy + 2.6, { charSpace:0.3 });
    F('x', 27, C.forest); var tot = T(money(m.total)); doc.text(tot, ix, cy + 13.6);
    if(m.totalCoret != null){
      var tw = doc.getTextWidth(tot); F('r', 9.5, C.muted); var ct = T(money(m.totalCoret)), ccx = ix + tw + 4;
      doc.text(ct, ccx, cy + 13.1); col(C.muted, 'd'); doc.setLineWidth(0.3); doc.line(ccx - 0.3, cy + 11.9, ccx + doc.getTextWidth(ct) + 0.3, cy + 11.9);
    }
    cy += 15;
    if(kon.length){ F('r', 8.2, C.ink2); kon.forEach(function(ln, i){ doc.text(ln, ix, cy + 3.2 + i * lh(8.2)); }); cy += 3.8 + kon.length * lh(8.2); }
    if(nb){
      cy += 3.6;
      boxes.forEach(function(b, i){
        var x = ix + i * (bw + gapB);
        if(pay){
          col(i === 0 ? C.mint : C.goldSoft, 'f'); rr(x, cy, bw, boxH, 2.6);
          col(i === 0 ? C.bar : C.goldBar, 'f'); rr(x + 4, cy + 3.5, 2.6, 2.6, 0.6);
          F('s', 7.4, C.ink2); doc.text(fit(b.label, bw - 13), x + 8.2, cy + 5.6);
          F('x', 13, i === 0 ? C.forest : C.ink); var vt = T(money(b.nilai)); doc.text(vt, x + 4, cy + 12.8);
          if(b.ket){ F('r', 6.8, C.muted); doc.text(fit(b.ket, bw - 12 - doc.getTextWidth(vt)), x + bw - 4, cy + 12.6, { align:'right' }); }
        }else{
          col(C.soft, 'f'); rr(x, cy, bw, boxH, 2.6);
          F('r', 6.8, C.muted); doc.text(fit(b[0], bw - 8), x + 4, cy + 5.2);
          F('s', 8.8, C.ink); doc.text(factL[i], x + 4, cy + 9.9);
        }
      });
      cy += boxH;
    }
    y = y0 + cardH + 6;

    /* 3 · catatan penting (kategori terdekat, keringanan, dasar aturan) */
    if(m.banner){
      var nada = m.banner.nada || 'info';
      var bg = nada === 'warn' ? C.goldSoft : nada === 'ok' ? C.okSoft : C.infoSoft, ac = nada === 'warn' ? C.goldBar : nada === 'ok' ? C.bar : C.info;
      F('r', 7.8); var bl = m.banner.teks ? doc.splitTextToSize(T(m.banner.teks), CW - 15) : [];
      var bh = 4.6 + lh(8.4) + bl.length * lh(7.8) + 1.8;
      need(bh + 2);
      col(bg, 'f'); rr(M, y, CW, bh, 2.6);
      col(ac, 'f'); doc.circle(M + 5.4, y + 5.4, 2.3, 'F');
      F('x', 7.4, C.white); doc.text(nada === 'ok' ? '%' : nada === 'warn' ? '!' : 'i', M + 5.4, y + 6.45, { align:'center' });
      F('h', 8.4, C.ink); doc.text(fit(m.banner.judul, CW - 15), M + 10.4, y + 5.4);
      F('r', 7.8, C.ink2); bl.forEach(function(ln, i){ doc.text(ln, M + 10.4, y + 5.4 + lh(8.4) + i * lh(7.8)); });
      y += bh + 2.5;
    }

    /* 4 · untuk apa saja iuran ini: porsi tiap program, diurutkan dari terbesar */
    var rows = porsiRows(m), any = hasBagi(rows);
    if(rows.length){
      h2('Untuk apa saja iuran ini', rows.length > 1 ? 'Porsi terbesar: ' + rows[0].kode + ' (' + rows[0].pct + '%)' : '', (any ? 5.6 : 0) + 16.4);
      if(any){
        F('r', 7, C.muted);
        col(C.bar, 'f'); rr(M + 14, y - 2.6, 3, 3, 0.6); doc.text('Dibayar perusahaan', M + 18.4, y);
        var lx2 = M + 18.4 + doc.getTextWidth('Dibayar perusahaan') + 6;
        col(C.goldBar, 'f'); rr(lx2, y - 2.6, 3, 3, 0.6); doc.text('Dipotong dari upah pekerja', lx2 + 4.4, y);
        y += 5.6;
      }
      var tx = M + 14, R = W - M;
      rows.forEach(function(r, idx){
        var rh = 16.4; need(rh);
        var ry = y - 3.6;
        col(r.top ? C.goldSoft : C.soft, 'f'); doc.circle(M + 5.3, ry + 5.6, 5.3, 'F');
        if(!(IKON[r.kode] && img(r.kode, M + 1.65, ry + 1.95, 7.3, 7.3))){ F('x', 6.6, C.brand); doc.text(fit(r.kode, 9), M + 5.3, ry + 6.8, { align:'center' }); }
        F('x', 10.6, C.ink); var vt = T(money(r.nilai)); doc.text(vt, R, ry + 4, { align:'right' });
        var vw = doc.getTextWidth(vt);
        F('h', 9.6, C.ink); var nm = fit(r.judul, R - tx - vw - (r.top ? 22 : 6)); doc.text(nm, tx, ry + 3.9);
        if(r.top){
          var nw = doc.getTextWidth(nm); F('s', 6.2, C.goldText); var pw = doc.getTextWidth('Terbesar') + 4.4;
          col(C.goldSoft, 'f'); rr(tx + nw + 2.4, ry + 0.8, pw, 4.2, 2.1); doc.text('Terbesar', tx + nw + 4.6, ry + 3.8);
        }
        var sub = T(bagiText(r, any)); F('r', 6.6, C.muted); var sw = sub ? doc.getTextWidth(sub) : 0;
        if(sub) doc.text(sub, R, ry + 8.1, { align:'right' });
        F('r', 7.2, C.muted); doc.text(fit(r.ket, R - tx - sw - 5), tx, ry + 8.1);
        var bwid = R - tx - 13, by = ry + 10.6, bh2 = 2.8, fw = Math.max(1.6, r.raw / 100 * bwid);
        col(C.track, 'f'); rr(tx, by, bwid, bh2, 1.4);
        var both = r.bagi && r.bagi[0] > 0 && r.bagi[1] > 0;
        if(both){
          var ew = fw * r.bagi[0] / (r.bagi[0] + r.bagi[1]);
          col(C.bar, 'f'); rr(tx, by, Math.max(ew - 0.35, 0.8), bh2, 1.4);
          col(C.goldBar, 'f'); rr(tx + ew + 0.35, by, Math.max(fw - ew - 0.35, 0.8), bh2, 1.4);
        }else{ col(r.bagi && !(r.bagi[0] > 0) && r.bagi[1] > 0 ? C.goldBar : C.bar, 'f'); rr(tx, by, fw, bh2, 1.4); }
        F('h', 8.8, C.ink); doc.text(r.pct + '%', R, by + 2.45, { align:'right' });
        y += rh;
        if(idx < rows.length - 1){ col(C.line, 'd'); doc.setLineWidth(0.2); doc.line(tx, y - 4.4, R, y - 4.4); }
      });
      need(10);
      col(C.ink, 'd'); doc.setLineWidth(0.45); doc.line(tx, y - 4.4, R, y - 4.4);
      y += 0.8;
      F('h', 9.2, C.ink); doc.text(T('Total ' + satuan(m) + ' · ' + rows.length + ' program'), tx, y);
      F('x', 12, C.forest); doc.text(T(money(rows.sum)), R, y + 0.2, { align:'right' });
      y += 5;
    }

    /* 5 · tabel rincian (upah berbeda, lapisan nilai proyek, masa perlindungan PMI) */
    tables(m).filter(function(t){ return t.pdf !== false; }).forEach(function(t){
      h2(t.judul, '', 6.4 + 5.6 * Math.min(2, t.baris.length));
      var n = t.kolom.length, first = CW * (n > 3 ? 0.42 : 0.46), cw = (CW - first) / (n - 1);
      var xs = [M + 3]; for(var i = 1; i < n; i++) xs.push(M + first + i * cw - 3);
      need(14); col(C.mint, 'f'); rr(M, y - 4.3, CW, 6.6, 1.6);
      F('s', 7.2, C.ink2); t.kolom.forEach(function(k, i){ doc.text(T(k), xs[i], y, i ? { align:'right' } : undefined); });
      y += 6.4;
      t.baris.forEach(function(r){
        need(5.8);
        r.forEach(function(c, i){ F(i ? 's' : 'r', 8, i ? C.ink : C.ink2); doc.text(i ? T(money(c)) : fit(money(c), first - 6), xs[i], y, i ? { align:'right' } : undefined); });
        col(C.line, 'd'); doc.setLineWidth(0.2); doc.line(M, y + 2, W - M, y + 2);
        y += 5.6;
      });
    });

    /* 6 · langkah berikutnya: tiga kartu bernomor */
    if(m.langkah && m.langkah.length){
      var L = m.langkah.slice(0, 3), g = 4, w3 = (CW - g * (L.length - 1)) / L.length, pd = 4.2;
      var tl = L.map(function(s){ F('h', 8.6); return doc.splitTextToSize(T(s[0]), w3 - 2 * pd); });
      var xl = L.map(function(s){ F('r', 7.2); return doc.splitTextToSize(T(s[1]), w3 - 2 * pd); });
      var mt = Math.max.apply(null, tl.map(function(a){ return a.length; })), mx = Math.max.apply(null, xl.map(function(a){ return a.length; }));
      var ch = pd + 6.4 + 3.2 + mt * lh(8.6) + 0.8 + mx * lh(7.2) + pd - 1.4;
      h2('Langkah berikutnya', '', ch);
      need(ch + 2);
      var sy = y - 3;
      L.forEach(function(s, i){
        var x = M + i * (w3 + g);
        col(C.soft, 'f'); rr(x, sy, w3, ch, 3);
        col(C.bar, 'f'); doc.circle(x + pd + 3.1, sy + pd + 3.1, 3.1, 'F');
        F('x', 8, C.white); doc.text(String(i + 1), x + pd + 3.1, sy + pd + 4.25, { align:'center' });
        F('h', 8.6, C.ink); doc.text(tl[i], x + pd, sy + pd + 6.4 + 3.6);
        F('r', 7.2, C.muted); doc.text(xl[i], x + pd, sy + pd + 6.4 + 3.6 + tl[i].length * lh(8.6) + 0.8);
      });
      y = sy + ch + 4;
    }

    /* 7 · catatan singkat */
    var notes = (m.catatanPdf || m.catatan || []).slice(0, 4);
    if(notes.length){
      F('r', 7.8); h2('Catatan', '', doc.splitTextToSize(T(notes[0]), CW - 5).length * lh(7.8, 1.3) + 1);
      notes.forEach(function(t){
        F('r', 7.8); var ls = doc.splitTextToSize(T(t), CW - 5), step = lh(7.8, 1.3);
        need(ls.length * step + 1);
        col(C.bar, 'f'); doc.circle(M + 1, y - 1.15, 0.75, 'F');
        F('r', 7.8, C.ink2); ls.forEach(function(ln, i){ doc.text(ln, M + 4, y + i * step); });
        y += ls.length * step + 1.3;
      });
    }

    /* kaki setiap halaman: catatan resmi, dasar aturan singkat, tautan buka kembali */
    F('r', 6.3); var dls = doc.splitTextToSize(T(discText()), CW).slice(0, 2);
    var link = m.tautan ? T(m.tautan) : 'hibahtiar.github.io/jaga-pekerja';
    var pages = doc.getNumberOfPages();
    for(var pg = 1; pg <= pages; pg++){
      doc.setPage(pg);
      col(C.line, 'd'); doc.setLineWidth(0.3); doc.line(M, 282, W - M - 26, 282);
      col(C.bar, 'f'); rr(W - M - 23.5, 281.4, 12, 1.2, 0.6); col(C.goldBar, 'f'); rr(W - M - 10, 281.4, 10, 1.2, 0.6);
      F('r', 6.3, C.muted); dls.forEach(function(ln, i){ doc.text(ln, M, 285.6 + i * 2.8); });
      if(m.dasarSingkat){ F('r', 6.3, C.muted); doc.text(fit('Dasar: ' + m.dasarSingkat, CW), M, 291.2); }
      F('s', 6.6, C.brand);
      var lt = fit('Buka kembali: ' + link, CW - 30);
      if(m.tautan) doc.textWithLink(lt, M, 294.8, { url:m.tautan }); else doc.text(lt, M, 294.8);
      F('r', 6.6, C.muted); doc.text('Halaman ' + pg + ' dari ' + pages, W - M, 294.8, { align:'right' });
    }
    return doc;
  }
  var cache = null;   // {m, blob}
  function makeBlob(m){
    if(cache && cache.m === m && cache.nama === m.namaUsaha) return Promise.resolve(cache.blob);
    return Promise.all([SH.loadScript(JSPDF), loadLogo(), loadAssets()]).then(function(r){
      var b = build(m, r[1], r[2]).output('blob'); cache = { m:m, blob:b, nama:m.namaUsaha }; return b; });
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
    var ready = cache && cache.m === m && cache.nama === m.namaUsaha;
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
  SHR.loadAssets = loadAssets;
  SHR.reportHtml = reportHtml;
})();
