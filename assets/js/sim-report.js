/* =====================================================================
   JagaPekerja — hasil simulasi yang seragam + PDF
   Dipakai simulasi-pu.html (PU & Jasa Konstruksi), simulasi-bpu.html, simulasi-pmi.html.

   Setiap simulator cukup menyusun satu "model" hasil, lalu:
     SHR.render(elemen, model)  → tampilan hasil di layar (V8)
     SHR.kosong(elemen, judul, teks) → sebelum isian lengkap
   Tombol di dalam tampilan hasil:
     Daftarkan  → lembar pilihan: dibantu petugas atau kanal resmi (m.daftar)
     Unduh PDF  → lembar kecil: nama badan usaha (opsional), Unduh PDF, Cetak
     Bagikan    → bagikan berkas PDF (bila perangkat mendukung) atau teks ringkas

   Model:
   { kode:'PU', segmen:'Penerima Upah', judul:'…', label:'Total iuran per bulan', total:Number, sub:'…',
     split:[{label, nilai}], banner:{nada:'ok'|'info'|'warn', judul, teks, tautan:{label,url}},
     masukan:[[label, nilai]], program:[{kode, nama, ket, nilai, unit, coret, rincian, total}],
     programJudul:'Rincian per program', catatan:['…'], tabel:{judul, kolom:[], baris:[[]]} atau beberapa tabel [{…},{…}],
     dasar:['…'], tautan:'https://…', berkas:'simulasi-iuran-pu' }
   Untuk PDF/cetak: judulPdf, labelPdf, subPdf, masukanPdf:[[label,nilai]], pembayar:[{label,nilai,ket}] atau fakta:[[label,nilai]],
     porsi:[{kode,nama,ket,nilai,bagi}], satuanTotal, langkah:[[judul,teks]], catatanPdf, dasarSingkat, tabel[].pdf=false,
     namaBoleh:true (kolom opsional "Nama badan usaha" → m.namaUsaha; tidak dikirim, tidak disimpan, tidak masuk tautan).
   Tambahan V8 untuk layar: labelLayar, subLayar, baris:[{kode,nama,ket,nilai,coret}], barisJudul, tambah:[{kode,nama,ket,nilai,on}] + saatTambah(kode,on),
     daftar:{label, judul, pesan, pilihan:[{label,ket,ext|page}]}, sesudah:[{label,ket,ext|page}], hukum:[{judul,ket,tautan}], lipat:[{id,judul,html}].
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
  /* m.tabel boleh satu tabel atau daftar tabel */
  function tables(m){ return [].concat(m.tabel || []).filter(function(t){ return t && t.baris && t.baris.length; }); }
  /* ---------- tampilan hasil di layar (V8) ----------
     Satu blok hijau: angka terpenting + tindakan. Di bawahnya perlindungan yang didapat,
     program yang boleh ditambahkan, lalu lipatan untuk rincian, dasar hukum, dan langkah setelah ini. */
  var LINDUNG = { JKK:'Kecelakaan kerja', JKM:'Meninggal dunia', JHT:'Hari tua', JP:'Masa pensiun', JKP:'Kehilangan pekerjaan' };
  SHR.ikon = function(kode, s){
    return /^(JKK|JKM|JHT|JP|JKP)$/.test(kode) ? '<img class="rs-ikon" src="' + (SH.base || '') + 'assets/img/ilustrasi-v7/ikon-' + kode.toLowerCase() + '.webp" alt="" width="' + (s || 36) + '" height="' + (s || 36) + '" decoding="async">' : '';
  };
  /* batang dua warna: hanya bila sebagian iuran dipotong dari upah */
  function bagiHtml(m){
    var b = m.pembayar;
    if(!b || b.length < 2 || !(b[1].nilai > 0)) return '';
    var s = shares(b);
    return '<div class="rs-bagi"><div class="rs-batang" role="img" aria-label="' + esc(b.map(function(x, i){ return x.label + ' ' + s.pct[i] + ' persen'; }).join(', ')) + '"><i style="flex-grow:' + s.raw[0].toFixed(1) + '"></i><i class="w" style="flex-grow:' + s.raw[1].toFixed(1) + '"></i></div>' +
      '<div class="rs-bagi-teks"><span>' + esc(b[0].label) + '<b>' + esc(money(b[0].nilai)) + '</b></span><span>' + esc(b[1].label) + '<b>' + esc(money(b[1].nilai)) + '</b></span></div></div>';
  }
  /* baris perlindungan: m.baris bila disiapkan simulator, selain itu dari m.program (nilai total) */
  function barisLayar(m){
    return m.baris || (m.program || []).map(function(p){ return { kode:p.kode, nama:LINDUNG[p.kode] || p.nama, ket:LINDUNG[p.kode] ? p.kode : '', nilai:p.total != null ? p.total : p.nilai, coret:p.coret != null ? p.coret * (p.total != null && p.nilai ? p.total / p.nilai : 1) : null }; });
  }
  function programHtml(m){
    var r = barisLayar(m); if(!r.length) return '';
    return '<section class="rs-program"><h2>' + esc(m.barisJudul || 'Melindungi dari') + '</h2><div class="rs-baris">' + r.map(function(p){
      return '<div>' + SHR.ikon(p.kode) + '<span class="t">' + esc(p.nama) + (p.ket ? '<small>' + esc(p.ket) + '</small>' : '') + '</span><span class="u">' + (p.coret != null ? '<s>' + esc(money(p.coret)) + '</s> ' : '') + esc(money(p.nilai)) + '</span></div>';
    }).join('') + '</div></section>';
  }
  /* sakelar program pilihan: m.tambah = [{kode, nama, ket, nilai, on}], m.saatTambah(kode, on) */
  function tambahHtml(m){
    if(!m.tambah || !m.tambah.length) return '';
    return '<section class="rs-tambah"><h2>Boleh ditambahkan</h2><div class="rs-baris">' + m.tambah.map(function(t){
      return '<label>' + SHR.ikon(t.kode) + '<span class="t">' + esc(t.nama || LINDUNG[t.kode]) + '<small>' + esc(t.ket || t.kode) + '</small></span><span class="u">' + (t.nilai != null ? '+' + esc(money(t.nilai)) : '') + '</span>' +
        '<span class="rs-saklar"><input type="checkbox" role="switch" data-rs-tambah="' + esc(t.kode) + '"' + (t.on ? ' checked' : '') + ' aria-label="Tambahkan ' + esc(t.nama || LINDUNG[t.kode]) + '"><i></i></span></label>';
    }).join('') + '</div></section>';
  }
  function tableHtml(t){
    return '<h3>' + esc(t.judul) + '</h3><div class="sh-table-wrap"><table class="sh-table rs-tabel"><thead><tr>' + t.kolom.map(function(k){ return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.baris.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(money(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  SHR.lipat = function(id, judul, isi){ return isi ? '<details class="sh-lipat" data-lipat="' + id + '"><summary>' + esc(judul) + I('turun', 'sm') + '</summary><div class="sh-lipat-isi">' + isi + '</div></details>' : ''; };
  function rincianHtml(m){
    return (m.masukan && m.masukan.length ? '<div class="rs-data">' + m.masukan.map(function(x){ return '<div><span>' + esc(x[0]) + '</span><b>' + esc(money(x[1])) + '</b></div>'; }).join('') + '</div>' : '') +
      (m.program && m.program.length ? '<h3>Cara menghitungnya</h3><div class="rs-data">' + m.program.map(function(p){ return '<div><span>' + esc(p.nama) + (p.ket ? '<small>' + esc(p.ket) + '</small>' : '') + (p.rincian ? '<small>' + esc(p.rincian) + '</small>' : '') + '</span><b>' + esc(money(p.nilai)) + (p.unit ? '<small>' + esc(p.unit) + '</small>' : '') + '</b></div>'; }).join('') + '</div>' : '') +
      tables(m).filter(function(t){ return t.layar !== false; }).map(tableHtml).join('') +
      (m.catatan && m.catatan.length ? '<ul class="sh-bullets">' + m.catatan.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '');
  }
  /* m.hukum = [{judul, ket, tautan:[[label, url]]}] */
  SHR.hukumHtml = function(list){
    return list && list.length ? '<div class="sh-hukum">' + list.map(function(h){
      return '<div class="sh-hukum-item"><b>' + esc(h.judul) + '</b><small>' + esc(h.ket) + '</small><span class="sh-hukum-links">' + (h.tautan || []).map(function(t){ return '<a href="' + esc(t[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(t[0]) + '</a>'; }).join('') + '</span></div>';
    }).join('') + '</div>' : '';
  };
  /* m.sesudah = [{label, ket, ext|page|url}] */
  function sesudahHtml(m){
    return m.sesudah && m.sesudah.length ? '<ol class="rs-sesudah">' + m.sesudah.map(function(x){ return '<li><a' + SH.aAttrs(x) + '>' + esc(x.label) + (SH.isExternal(x) ? ' ' + I('external', 'xs') : '') + '</a>' + (x.ket ? '<small>' + esc(x.ket) + '</small>' : '') + '</li>'; }).join('') + '</ol>' : '';
  }
  /* sebelum isian lengkap (laptop: kolom kanan) */
  SHR.kosong = function(el, judul, teks){
    if(el.getAttribute('data-kosong') === judul) return;
    SHR.last = null; el.setAttribute('data-kosong', judul);
    el.innerHTML = '<div class="rs-hasil is-kosong"><section class="rs-utama"><h2>' + esc(judul) + '</h2><p class="ket">' + esc(teks) + '</p></section></div>';
  };
  /* nama badan usaha (opsional): hanya di memori halaman ini — tidak dikirim, tidak disimpan, tidak masuk tautan */
  SHR.nama = '';
  SHR.render = function(el, m){
    if(!el || !m) return;
    if(m.namaBoleh && m.namaUsaha == null) m.namaUsaha = SHR.nama;
    SHR.last = m; cache = null; el.removeAttribute('data-kosong');
    var buka = [].map.call(el.querySelectorAll('details[open][data-lipat]'), function(d){ return d.getAttribute('data-lipat'); });
    var f = document.activeElement, fokus = f && el.contains(f) ? f.getAttribute('data-rs-tambah') : null;
    el.innerHTML =
      '<div class="rs-hasil"><section class="rs-utama">' +
        '<p class="ket">' + esc(m.labelLayar || m.label) + '</p>' +
        '<h1 class="is-angka">' + esc(money(m.total)) + '</h1>' +
        (m.totalCoret != null ? '<p class="ket">Tarif biasa <s>' + esc(money(m.totalCoret)) + '</s></p>' : '') +
        (m.subLayar || m.sub ? '<p class="ket">' + esc(m.subLayar || m.sub) + '</p>' : '') + bagiHtml(m) +
        '<div class="sh-aksi">' + (m.daftar ? '<button type="button" class="sh-utama is-putih rs-daftar" data-rs="daftar">' + esc(m.daftar.label) + '</button>' : '') +
          '<button type="button" class="sh-kedua" data-rs="pdf">' + I('pdf', 'sm') + 'Unduh PDF</button><button type="button" class="sh-kedua" data-rs="share">' + I('share', 'sm') + 'Bagikan</button></div>' +
      '</section>' + programHtml(m) + '</div>' +
      tambahHtml(m) +
      '<p class="sh-kecil">Angka ini perkiraan, bukan tagihan.' + (m.banner && m.banner.nada === 'warn' ? ' ' + esc(m.banner.judul) + '.' : '') + '</p>' +
      '<a class="sh-tautan" href="' + SH.url('simulasi', null, 'bayar-iuran') + '">Lihat cara bayar iuran</a>' +
      '<div class="sh-lipatgrup">' + SHR.lipat('rincian', 'Rincian perhitungan', rincianHtml(m)) + (m.lipat || []).map(function(x){ return SHR.lipat(x.id, x.judul, x.html); }).join('') +
        SHR.lipat('sesudah', 'Langkah setelah ini', sesudahHtml(m)) + SHR.lipat('hukum', 'Dasar hukum', SHR.hukumHtml(m.hukum)) + '</div>';
    buka.forEach(function(id){ var d = el.querySelector('[data-lipat="' + id + '"]'); if(d) d.open = true; });
    if(fokus){ var t = el.querySelector('[data-rs-tambah="' + fokus + '"]'); if(t) t.focus({ preventScroll:true }); }
    if(!el._rsBound){
      el._rsBound = true;
      el.addEventListener('click', function(e){
        var b = e.target.closest('[data-rs]'); if(!b || !SHR.last) return;
        var a = b.getAttribute('data-rs');
        if(a === 'pdf') SHR.simpan(SHR.last); else if(a === 'share') SHR.share(SHR.last); else if(a === 'daftar') SHR.daftar(SHR.last);
      });
      el.addEventListener('change', function(e){ var c = e.target.closest('[data-rs-tambah]'); if(c && SHR.last && SHR.last.saatTambah) SHR.last.saatTambah(c.getAttribute('data-rs-tambah'), c.checked); });
    }
  };
  /* lembar "Unduh PDF": nama badan usaha (opsional), unduh, atau cetak */
  SHR.simpan = function(m){
    var isi = SH.lembar.buka({ judul:'Simpan hasil hitungan', html:
      (m.namaBoleh ? '<div class="rs-nama"><label for="rsNama">Nama badan usaha <small>(boleh dikosongkan)</small></label><input id="rsNama" type="text" maxlength="60" autocomplete="off" spellcheck="false" placeholder="Misalnya CV Maju Bersama" value="' + esc(m.namaUsaha || '') + '">' +
        '<small>Tercantum di PDF saja. Tidak dikirim dan tidak disimpan.</small></div>' : '<p>Hasil hitungan satu halaman A4, tanpa data pribadi.</p>') +
      '<button type="button" class="sh-utama" data-rs="unduh">' + I('pdf', 'sm') + 'Unduh PDF</button><button type="button" class="sh-btn" data-rs="cetak">' + I('printer', 'sm') + 'Cetak</button>' });
    function nama(){ var i = isi.querySelector('#rsNama'); if(i){ var n = SHR.cleanName(i.value); SHR.nama = n; m.namaUsaha = n; cache = null; } }
    isi.onclick = function(e){
      var b = e.target.closest('[data-rs]'); if(!b) return;
      nama(); SH.lembar.tutup();
      if(b.getAttribute('data-rs') === 'cetak') SHR.print(m); else SHR.download(m);
    };
  };
  /* lembar "Daftarkan …": dibantu petugas, atau sendiri melalui kanal resmi */
  SHR.daftar = function(m){
    var d = m.daftar;
    var isi = SH.lembar.buka({ judul:d.judul || d.label, html:
      '<div class="sh-baris"><button type="button" data-petugas><span class="t">Dibantu petugas<small>' + (SH.hasWhatsApp() ? 'Melalui WhatsApp.' : 'Cukup tinggalkan nomor HP.') + ' Ringkasan hitungan ini ikut kami terima.</small></span>' + I('chevron', 'sm') + '</button>' +
      d.pilihan.map(function(x){ return '<a' + SH.aAttrs(x) + '><span class="t">' + esc(x.label) + '<small>' + esc(x.ket) + '</small></span>' + I(SH.isExternal(x) ? 'external' : 'chevron', 'sm') + '</a>'; }).join('') + '</div>' });
    isi.onclick = function(e){ if(e.target.closest('[data-petugas]')){ isi.onclick = null; SH.openWhatsApp(typeof d.pesan === 'function' ? d.pesan() : d.pesan); } };
  };

  /* ---------- teks ringkas (WhatsApp / bagikan) ---------- */
  SHR.text = function(m){
    var L = ['Perkiraan iuran ' + m.segmen + ' (' + (((SH.config || {}).brand || {}).name || 'JagaPekerja') + ')'];
    if(m.namaUsaha) L.push('Disiapkan untuk: ' + SHR.cleanName(m.namaUsaha));
    L.push(m.label + ': ' + money(m.total) + (m.sub ? ' (' + m.sub + ')' : ''));
    var sh = m.split && m.split.length > 1 ? shares(m.split) : null;
    (m.split || []).forEach(function(x, i){ L.push('• ' + x.label + ': ' + money(x.nilai) + (sh ? ' (' + sh.pct[i] + '%)' : '')); });
    if(m.banner && m.banner.judul) L.push(m.banner.judul);
    (m.masukan || []).forEach(function(x){ L.push(x[0] + ': ' + money(x[1])); });
    L.push('Angka ini perkiraan, bukan tagihan resmi.');
    if(m.tautan) L.push(m.tautan);
    return L.join('\n');
  };

  /* ---------- isi laporan bersama (cetak & PDF) — V8 ----------
     Susunan: kepala ringkas · judul (+ "Disiapkan untuk" bila diisi) · satu blok hijau seperti di layar: angka utama,
     pembagian iuran, ilustrasi · data yang dihitung · catatan penting · "Untuk apa saja iuran ini" · tabel rincian
     · langkah berikutnya · catatan · kaki: kode QR untuk membuka hitungan lagi, keterangan, dasar aturan. */
  var MANFAAT = {
    JKK:'Biaya berobat dan santunan bila celaka saat bekerja',
    JKM:'Santunan untuk ahli waris bila peserta meninggal',
    JHT:'Tabungan hari tua, cair saat berhenti kerja atau pensiun',
    JP:'Uang pensiun bulanan di hari tua'
  };
  var IKON = { JKK:1, JKM:1, JHT:1, JP:1, JKP:1 };
  var ORANG = { PU:'orang-pu.jpg', BPU:'orang-bpu.jpg', PMI:'orang-pmi.jpg', Jakon:'orang-jakon.jpg' };
  function segName(m){ return m.judulPdf || String(m.segmen || '').replace(/\s*\([^)]*\)\s*$/, ''); }
  function satuan(m){ return m.satuanTotal || 'per bulan'; }
  function tanggal(){ try{ return new Intl.DateTimeFormat('id-ID', { dateStyle:'long' }).format(new Date()); }catch(e){ return ymd(); } }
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
    rows.sum = s.sum;
    return rows;
  }
  function hasBagi(rows){ return rows.some(function(r){ return r.bagi && r.bagi[1] > 0; }); }
  function bagiText(r, any){
    if(r.bagi && r.bagi[0] > 0 && r.bagi[1] > 0) return 'Perusahaan ' + money(r.bagi[0]) + ', upah ' + money(r.bagi[1]);
    if(any && r.bagi && r.bagi[0] > 0) return 'Seluruhnya dibayar perusahaan';
    if(r.coret != null) return 'Tarif biasa ' + money(r.coret);
    return '';
  }
  function nameOf(m){ return cleanName(m.namaUsaha); }
  function cleanName(s){ return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  SHR.cleanName = cleanName;
  function discText(){
    return 'Perkiraan untuk persiapan, bukan tagihan resmi. Pendaftaran, pembayaran, dan data pribadi hanya lewat kanal resmi BPJS Ketenagakerjaan. ' +
      'Situs ini tidak pernah meminta OTP atau kata sandi. Contact Center ' + (((SH.config || {}).contact || {}).callCenter || '175') + '.';
  }
  /* satu sumber isi untuk PDF dan cetak agar keduanya selalu sama */
  function isiLembar(m){
    var rows = porsiRows(m), b = (SH.config || {}).brand || {};
    var bayar = m.pembayar && m.pembayar.length > 1 && m.pembayar[1].nilai > 0 ? m.pembayar.slice(0, 2) : null;
    /* kotak hanya untuk hal yang perlu diperhatikan; keterangan biasa (nada info) menjadi butir catatan */
    var info = m.banner && m.banner.nada === 'info' ? m.banner : null;
    return { merek:b.name || 'JagaPekerja', merekKet:'Panduan staf KC Pamekasan, bukan situs resmi', tanggal:tanggal(), segmen:segName(m), nama:nameOf(m),
      label:m.labelLayar || m.labelPdf || m.label, total:money(m.total), coret:m.totalCoret != null ? money(m.totalCoret) : '',
      sub:m.subPdf != null ? m.subPdf : (m.subLayar || m.sub || ''), bayar:bayar, fakta:bayar ? [] : (m.fakta || []).slice(0, 3),
      data:(m.masukanPdf || m.masukan || []).slice(0, 5), orang:ORANG[m.kode] || '', banner:info ? null : (m.banner || null),
      rows:rows, any:hasBagi(rows), tabel:tables(m).filter(function(t){ return t.pdf !== false; }),
      langkah:(m.langkah || []).slice(0, 3), catatan:(info ? [info.judul + '. ' + (info.teks || '')] : []).concat(m.catatanPdf || m.catatan || []).slice(0, 4),
      tautan:m.tautan || '', situs:String(m.tautan || 'https://hibahtiar.github.io/jaga-pekerja/').replace(/^https?:\/\//, '').replace(/\/[^\/]*$/, '') };
  }
  /* kode QR tautan hitungan (hanya angka yang dihitung; nama badan usaha tidak pernah ikut) */
  var QRJS = 'assets/vendor/qrcode.min.js';
  function qrMatriks(teks){
    if(!teks || !window.qrcode) return null;
    try{ var q = window.qrcode(0, 'L'); q.addData(teks); q.make(); var n = q.getModuleCount(), a = [];
      if(n > 85) return null;
      for(var r = 0; r < n; r++){ a.push([]); for(var c = 0; c < n; c++) a[r].push(q.isDark(r, c) ? 1 : 0); } return a; }
    catch(e){ return null; }
  }
  /* deret modul gelap per baris → [x, y, panjang] */
  function qrDeret(a){
    var L = []; a.forEach(function(b, y){ for(var x = 0; x < b.length; x++) if(b[x]){ var w = 1; while(b[x + w]) w++; L.push([x, y, w]); x += w; } }); return L;
  }

  /* ---------- CETAK: tata letak A4 khusus cetak, sama dengan PDF ---------- */
  function reportHtml(m){
    var D = isiLembar(m), b = (SH.config || {}).brand || {}, base = SH.base || '', logo = b.logo ? base + b.logo : '', pdf = base + 'assets/img/pdf/';
    var qr = qrMatriks(D.tautan), lebar = Math.max.apply(null, [26].concat(D.rows.map(function(r){ return bagiText(r, D.any).length; }))) * 1.46;
    return '<div class="shr-doc" style="--v:' + lebar.toFixed(1) + 'mm">' +
      '<header class="shr-kepala">' + (logo ? '<img src="' + esc(logo) + '" alt="">' : '') + '<div><b>' + esc(D.merek) + '</b><small>' + esc(D.merekKet) + '</small></div>' +
        '<p><b>' + esc(D.tanggal) + '</b><small>Perkiraan, bukan tagihan resmi</small></p></header>' +
      '<div class="shr-judul"><div><h1>Perkiraan iuran</h1><p>' + esc(D.segmen) + '</p></div>' + (D.nama ? '<div class="shr-untuk"><small>Disiapkan untuk</small><b>' + esc(D.nama) + '</b></div>' : '') + '</div>' +
      '<section class="shr-blok">' + (D.orang ? '<img src="' + esc(pdf + D.orang) + '" alt="">' : '') + '<div><p>' + esc(D.label) + '</p><strong' + (D.total.length > 13 ? ' style="font-size:' + (481 / D.total.length).toFixed(1) + 'pt"' : '') + '>' + esc(D.total) + '</strong>' +
        (D.coret ? '<p class="k">Tarif biasa <s>' + esc(D.coret) + '</s></p>' : '') + (D.sub ? '<p class="k">' + esc(D.sub) + '</p>' : '') +
        (D.bayar ? '<div class="shr-bagi"><i style="flex-grow:' + D.bayar[0].nilai + '"></i><i class="w" style="flex-grow:' + D.bayar[1].nilai + '"></i></div><div class="shr-dua">' +
            D.bayar.map(function(x){ return '<span>' + esc(x.label) + '<b>' + esc(money(x.nilai)) + '</b>' + (x.ket ? '<small>' + esc(x.ket) + '</small>' : '') + '</span>'; }).join('') + '</div>'
          : (D.fakta.length ? '<div class="shr-dua is-tiga">' + D.fakta.map(function(x){ return '<span>' + esc(x[0]) + '<b>' + esc(money(x[1])) + '</b></span>'; }).join('') + '</div>' : '')) +
      '</div></section>' +
      (D.data.length ? '<dl class="shr-data">' + D.data.map(function(x){ return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(money(x[1])) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (D.banner ? '<p class="shr-pesan ' + esc(D.banner.nada || 'info') + '"><b>' + esc(D.banner.judul) + '</b>' + esc(D.banner.teks || '') + '</p>' : '') +
      (D.rows.length ? '<section class="shr-guna"><h2>Untuk apa saja iuran ini</h2>' +
        (D.rows.length > 1 ? '<div class="shr-tumpuk">' + D.rows.map(function(r, i){ return '<i class="w' + i + '" style="flex-grow:' + r.raw.toFixed(2) + '"></i>'; }).join('') + '</div>' : '') +
        D.rows.map(function(r, i){
          var sub = bagiText(r, D.any);
          return '<div class="r"><span class="ic">' + (IKON[r.kode] ? '<img src="' + esc(pdf + 'ikon-' + r.kode.toLowerCase() + '.jpg') + '" alt="">' : '<em>' + esc(r.kode) + '</em>') + '</span>' +
            '<span class="tx"><b>' + esc(r.judul) + '</b><small>' + esc(r.ket) + '</small></span>' + (D.rows.length > 1 ? '<span class="pc"><i class="w' + i + '"></i>' + r.pct + '%</span>' : '') +
            '<span class="v"><b>' + esc(money(r.nilai)) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></div>';
        }).join('') +
        '<div class="r tot"><b>Total ' + esc(satuan(m)) + '</b><span class="v"><b>' + esc(money(D.rows.sum)) + '</b></span></div></section>' : '') +
      D.tabel.map(function(t){ return '<section class="shr-rinci"><h2>' + esc(t.judul) + '</h2><table class="shr-grid"><thead><tr>' + t.kolom.map(function(k){ return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        t.baris.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(money(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>'; }).join('') +
      (D.langkah.length ? '<section class="shr-lanjut"><h2>Langkah berikutnya</h2><ol>' + D.langkah.map(function(s){ return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol></section>' : '') +
      (D.catatan.length ? '<ul class="shr-catatan">' + D.catatan.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '') +
      '<footer class="shr-kaki">' + (qr ? '<svg viewBox="0 0 ' + qr.length + ' ' + qr.length + '" shape-rendering="crispEdges"><path fill="#18312F" d="' + qrDeret(qr).map(function(x){ return 'M' + x[0] + ' ' + x[1] + 'h' + x[2] + 'v1h-' + x[2] + 'z'; }).join('') + '"/></svg>' : '') +
        '<p class="q"><b>Buka lagi hitungan ini</b>' + (qr ? 'Pindai kode ini dengan kamera HP, atau kunjungi ' : 'Kunjungi ') + esc(D.situs) + '</p>' +
        '<p class="d">' + esc(discText()) + (m.dasarSingkat ? '<br>Dasar: ' + esc(m.dasarSingkat) : '') + '</p></footer>' +
    '</div>';
  }
  SHR.print = function(m){
    if(!m) return;
    var box = document.getElementById('shReport');
    if(!box){ box = document.createElement('div'); box.id = 'shReport'; box.className = 'shr-print'; document.body.appendChild(box); }
    SH.loadScript(QRJS).catch(function(){}).then(function(){ cetak(m, box); });
  };
  function cetak(m, box){
    box.innerHTML = reportHtml(m);
    /* rapatkan jarak bertahap sampai muat satu lembar A4 (297 mm); bila tidak mungkin, langkah (lalu tabel) pindah ke lembar kedua */
    var lembar = box.firstChild, batas = 297 * 96 / 25.4, j = [1, 0.75, 0.5, 0.25, 0, -0.3], i = 0;
    box.classList.add('is-ukur');
    for(; i < j.length; i++){ lembar.style.setProperty('--j', j[i]); if(lembar.offsetHeight <= batas) break; }
    if(i === j.length){
      lembar.style.setProperty('--j', 1);
      var dua = lembar.cloneNode(false), kaki = lembar.querySelector('.shr-kaki'), D = isiLembar(m);
      dua.innerHTML = '<header class="shr-kepala is-lanjut">' + (lembar.querySelector('.shr-kepala img') || { outerHTML:'' }).outerHTML + '<div><b>' + esc(D.merek) + '</b></div><small>' + esc('Perkiraan iuran ' + D.segmen + (D.nama ? ', ' + D.nama : '')) + '</small></header>';
      dua.appendChild(kaki.cloneNode(true)); box.appendChild(dua);
      ['.shr-catatan', '.shr-lanjut', '.shr-rinci'].some(function(q){
        [].slice.call(lembar.querySelectorAll(q)).reverse().forEach(function(x){ dua.insertBefore(x, dua.children[1]); });
        return q !== '.shr-catatan' && lembar.offsetHeight <= batas;
      });
    }
    box.classList.remove('is-ukur');
    var t = document.title; document.title = (m.berkas || 'perkiraan-iuran') + '-' + ymd();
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
  }

  /* ---------- PDF: dibuat di browser dengan jsPDF ---------- */
  function clean(s){
    return String(s == null ? '' : s).replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2010\u2011]/g, '-').replace(/−/g, '-').replace(/[→➜]/g, '->').replace(/[↗✓✔]/g, '').replace(/≈/g, '~')
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/Σ/g, '').replace(/[^\x00-\xff–—•…€]/g, '');
  }
  /* aset PDF: dimuat hanya saat membuat PDF; bila gagal, PDF tetap dibuat dengan huruf bawaan & tanpa gambar */
  var PDF_FONTS = [['Inter-Regular.ttf', 'JpSans', 'normal'], ['Inter-SemiBold.ttf', 'JpSans', 'bold'],
    ['PlusJakartaSans-Bold.ttf', 'JpHead', 'normal'], ['PlusJakartaSans-ExtraBold.ttf', 'JpHead', 'bold']];
  var PDF_IMG = { JKK:'ikon-jkk.jpg', JKM:'ikon-jkm.jpg', JHT:'ikon-jht.jpg', JP:'ikon-jp.jpg', JKP:'ikon-jkp.jpg' };
  function fetchBin(path){
    return fetch((SH.base || '') + path).then(function(r){ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function(b){ return new Uint8Array(b); });
  }
  function binStr(u8){ var s = '', CH = 0x8000; for(var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return s; }
  var asetPdf = { fonts:{}, img:{} }, asetTunggu = {};
  function sekali(kunci, path, simpan){ return asetTunggu[kunci] || (asetTunggu[kunci] = fetchBin(path).then(simpan).catch(function(){ delete asetTunggu[kunci]; })); }
  function loadAssets(m){
    var jobs = PDF_FONTS.map(function(f){ return sekali('f' + f[0], 'assets/fonts/pdf/' + f[0], function(u){ asetPdf.fonts[f[0]] = binStr(u); }); });
    var img = {}; if(m && ORANG[m.kode]) img.orang = ORANG[m.kode];
    (m ? porsiRows(m) : []).forEach(function(r){ if(PDF_IMG[r.kode]) img[r.kode] = PDF_IMG[r.kode]; });
    Object.keys(img).forEach(function(k){ jobs.push(sekali('g' + img[k], 'assets/img/pdf/' + img[k], function(u){ asetPdf.img[img[k]] = u; })); });
    return Promise.all(jobs).then(function(){ return asetPdf; });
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
  /* satu lembar bila muat: jarak dirapatkan bertahap; bila tetap lebih, semua angka di lembar pertama dan langkah di lembar kedua */
  function build(m, logo, A){
    for(var i = 0, L = [1, 0.7, 0.4, 0, -0.6]; i < L.length; i++){ var d = susun(m, logo, A, { lega:L[i] }); if(d.getNumberOfPages() === 1) return d; }
    return susun(m, logo, A, { lega:1, pisah:true });
  }
  function susun(m, logo, A, opt){
    A = A || { fonts:{}, img:{} };
    var J = window.jspdf && window.jspdf.jsPDF; if(!J) throw new Error('jsPDF belum termuat');
    var doc = new J({ unit:'mm', format:'a4', compress:true }), D = isiLembar(m), T = clean;
    var W = 210, M = 16, CW = W - 2 * M, R = W - M, FOOT = 264.5, y = 0;
    /* jarak: v(rapat, lega) */
    function v(a, b){ return a + (b - a) * opt.lega; }
    var C = { blok:[7,107,97], blokTeks:[211,232,228], ink:[24,49,47], ink2:[52,78,73], muted:[91,111,106], line:[215,232,226], mint:[239,250,247],
      gold:[243,213,106], goldSoft:[255,246,219], white:[255,255,255] };
    var TUA = [[7,107,97],[92,170,155],[163,212,202],[209,232,227],[227,240,236]];
    var custom = PDF_FONTS.every(function(f){ return A.fonts[f[0]]; });
    if(custom){ try{ PDF_FONTS.forEach(function(f){ doc.addFileToVFS(f[0], A.fonts[f[0]]); doc.addFont(f[0], f[1], f[2]); }); doc.setFont('JpSans', 'normal'); }catch(e){ custom = false; } }
    function col(c, what){ if(what === 'f') doc.setFillColor(c[0], c[1], c[2]); else if(what === 'd') doc.setDrawColor(c[0], c[1], c[2]); else doc.setTextColor(c[0], c[1], c[2]); }
    /* peran huruf: r = isi, s = isi tebal, h = judul, x = judul paling tebal */
    function F(role, size, c){
      if(custom) doc.setFont(role === 'r' || role === 's' ? 'JpSans' : 'JpHead', role === 's' || role === 'x' ? 'bold' : 'normal');
      else doc.setFont('helvetica', role === 'r' ? 'normal' : 'bold');
      doc.setFontSize(size); col(c || C.ink);
    }
    function lh(size, k){ return (k || 1.36) * size * 0.3528; }
    function img(file, x, yy, w, h){ var d = A.img[file]; if(!d) return false; try{ doc.addImage(d, 'JPEG', x, yy, w, h, 'jp-' + file, 'FAST'); return true; }catch(e){ return false; } }
    function fit(text, w){
      var s = T(text); if(doc.getTextWidth(s) <= w) return s;
      while(s.length > 1 && doc.getTextWidth(s + '...') > w) s = s.slice(0, -1);
      return s.replace(/[\s·,]+$/, '') + '...';
    }
    function pecah(text, w, maks){
      var L = doc.splitTextToSize(T(text), w); if(!maks || L.length <= maks) return L;
      L = L.slice(0, maks); L[maks - 1] = fit(L[maks - 1] + ' ...', w).replace(/\s*\.{3}$/, '...'); return L;
    }
    function tulis(L, x, yy, step, o){ L.forEach(function(s, i){ doc.text(s, x, yy + i * step, o); }); }
    function rr(x, yy, w, h, r, style){ r = Math.max(0, Math.min(r, w / 2, h / 2)); doc.roundedRect(x, yy, w, h, r, r, style || 'F'); }
    function garis(x1, yy, x2, c, w){ col(c || C.line, 'd'); doc.setLineWidth(w || 0.25); doc.line(x1, yy, x2, yy); }
    function lambang(x, yy, s){ if(!logo) return 0; try{ doc.addImage(logo, 'PNG', x, yy, s, s, 'jp-logo'); return s + 3; }catch(e){ return 0; } }

    /* 1 · kepala ringkas, sama seperti kepala situs */
    var bx = M + lambang(M, 11.5, 11.5);
    F('x', 13.5, C.ink); doc.text(T(D.merek), bx, 17.1);
    F('r', 8, C.muted); doc.text(T(D.merekKet), bx, 21.5);
    F('s', 9, C.ink2); doc.text(T(D.tanggal), R, 17.1, { align:'right' });
    F('r', 8, C.muted); doc.text('Perkiraan, bukan tagihan resmi', R, 21.5, { align:'right' });
    function lanjutan(){
      doc.addPage(); var x = M + lambang(M, 11, 8);
      F('x', 11, C.ink); doc.text(T(D.merek), x, 16.4); x += doc.getTextWidth(T(D.merek)) + 4;
      F('r', 8.6, C.muted); doc.text(fit('Perkiraan iuran ' + D.segmen + (D.nama ? ', ' + D.nama : ''), R - x), x, 16.4);
      garis(M, 22.5, R); y = 33;
    }
    function need(h){ if(y + h > FOOT){ lanjutan(); return true; } return false; }

    /* 2 · judul */
    var ty = v(35.5, 37.5);
    F('x', 22, C.ink); doc.text('Perkiraan iuran', M, ty);
    F('r', 11.5, C.muted); doc.text(T(D.segmen), M, ty + 6.2);
    if(D.nama){
      F('h', 13, C.ink); var nl = pecah(D.nama, 98, 2), ny = ty + 6.2 - (nl.length - 1) * 5.6;
      tulis(nl, R, ny, 5.6, { align:'right' });
      F('r', 8.4, C.muted); doc.text('Disiapkan untuk', R, ny - 5.8, { align:'right' });
    }

    /* 3 · blok hijau: angka utama, pembagian iuran, ilustrasi */
    var y0 = ty + v(11, 12.5), px = M + 9, art = !!(D.orang && A.img[D.orang]), lw = art ? 96 : CW - 18, p0 = v(7.5, 8.5);
    var cy = y0 + p0 + 3.4, acara = [];
    acara.push(['r', 10.5, C.blokTeks, [T(D.label)], px, cy]);
    var ukuran = 37; F('x', ukuran); while(ukuran > 20 && doc.getTextWidth(T(D.total)) > lw) F('x', --ukuran);
    cy += ukuran * 0.3528 * 1.09; acara.push(['x', ukuran, C.white, [T(D.total)], px - 0.6, cy]);
    var coretY = 0; if(D.coret){ cy += 6.4; coretY = cy; }
    if(D.sub){ F('r', 10); var sl = pecah(D.sub, lw, 2); cy += D.coret ? 5 : 6.6; acara.push(['r', 10, C.blokTeks, sl, px, cy, lh(10)]); cy += (sl.length - 1) * lh(10); }
    var barY = 0, kolY = 0, kols = [], kw = 0;
    if(D.bayar){
      barY = cy + v(4, 5); cy = barY + 3.6 + 5.2; kolY = cy; kw = lw / 2;
      kols = D.bayar.map(function(x){ return [T(x.label), [T(money(x.nilai))], T(x.ket || '')]; });
      cy += 5.8 + (D.bayar.some(function(x){ return x.ket; }) ? 4.5 : 0);
    }else if(D.fakta.length){
      cy += v(8, 9.4); kolY = cy; kw = lw / D.fakta.length; F('s', 9.6);
      kols = D.fakta.map(function(x){ return [T(x[0]), pecah(money(x[1]), kw - 4, 2), '']; });
      cy += 4.8 + (Math.max.apply(null, kols.map(function(k){ return k[1].length; })) - 1) * lh(9.6, 1.28);
    }
    var perlu = cy + v(6.6, 7.8) - y0, bh = Math.max(perlu, art ? v(54, 57) : 40), turun = (bh - perlu) / 2;
    acara.forEach(function(a){ a[5] += turun; }); if(coretY) coretY += turun; barY += turun; kolY += turun;
    col(C.blok, 'f'); rr(M, y0, CW, bh, 7);
    if(art){ var aw = Math.min(64, (bh - 1) * 1.1), ah = aw / 1.1; img(D.orang, R - 7 - aw, y0 + bh - ah - 0.12, aw, ah); }
    acara.forEach(function(a){ F(a[0], a[1], a[2]); tulis(a[3], a[4], a[5], a[6] || 0); });
    if(coretY){
      F('r', 10, C.blokTeks); doc.text('Tarif biasa ', px, coretY); var cx = px + doc.getTextWidth('Tarif biasa '), ct = T(D.coret); doc.text(ct, cx, coretY);
      col(C.blokTeks, 'd'); doc.setLineWidth(0.3); doc.line(cx - 0.3, coretY - 1.25, cx + doc.getTextWidth(ct) + 0.3, coretY - 1.25);
    }
    if(D.bayar){
      var s = shares(D.bayar), w0 = Math.max(3, Math.min(lw - 3.8, (lw - 0.8) * s.raw[0] / 100));
      col(C.white, 'f'); rr(px, barY, w0, 3.6, 1.8); col(C.gold, 'f'); rr(px + w0 + 0.8, barY, lw - 0.8 - w0, 3.6, 1.8);
    }
    kols.forEach(function(k, i){
      var x = px + i * kw;
      if(D.bayar){ col(i ? C.gold : C.white, 'f'); doc.circle(x + 1.1, kolY - 1.1, 1.1, 'F'); }
      F('r', D.bayar ? 9 : 8.4, C.blokTeks); doc.text(fit(k[0], kw - (D.bayar ? 5 : 2)), x + (D.bayar ? 3.6 : 0), kolY);
      if(D.bayar){ F('x', 13.5, C.white); doc.text(k[1][0], x, kolY + 6.2); if(k[2]){ F('r', 8.2, C.blokTeks); doc.text(fit(k[2], kw - 3), x, kolY + 10.6); } }
      else{ F('s', 9.6, C.white); tulis(k[1], x, kolY + 4.8, lh(9.6, 1.28)); }
    });
    y = y0 + bh + v(4, 5);

    /* 4 · data yang dihitung */
    if(D.data.length){
      var n = D.data.length, ruang = CW - 12 - 5 * (n - 1), jum = function(a, b){ return a + b; };
      /* lebar ideal = isi satu baris; lebar terkecil = kata terpanjang, jadi kata tidak pernah terpotong */
      var pj = [], mn = []; D.data.forEach(function(x){
        var t = T(money(x[1])); F('r', 8); var lbl = doc.getTextWidth(T(x[0])); F('s', 9.4);
        pj.push(Math.max(doc.getTextWidth(t), lbl)); mn.push(Math.max.apply(null, [lbl].concat(t.split(' ').map(function(k){ return doc.getTextWidth(k); })))); });
      var lebih = pj.reduce(jum, 0) - ruang, lb = pj.map(function(a){ return a + Math.max(0, -lebih) / n; });
      if(lebih > 0){   // kolom pertama (jenis usaha/pekerjaan) menyempit dahulu, baru kolom lain
        var pot = Math.min(lebih, pj[0] - Math.max(mn[0], Math.min(pj[0], 44))), bisa = pj.reduce(jum, 0) - pj[0] - mn.reduce(jum, 0) + mn[0]; lb[0] -= pot; lebih -= pot;
        if(lebih > 0.01 && bisa > 0) lb = lb.map(function(a, i){ return i ? a - (pj[i] - mn[i]) * Math.min(1, lebih / bisa) : a; });
      }
      F('s', 9.4); var isi = D.data.map(function(x, i){ return pecah(money(x[1]), lb[i] + 0.4, 3); }), bl = Math.max.apply(null, isi.map(function(a){ return a.length; }));
      var th = 5.4 + 3.2 + 4.6 + (bl - 1) * lh(9.4, 1.3) + v(3.2, 4), xx = M + 6;
      col(C.mint, 'f'); rr(M, y, CW, th, 5);
      D.data.forEach(function(x, i){ F('r', 8, C.muted); doc.text(fit(x[0], lb[i] + 3), xx, y + 6.6); F('s', 9.4, C.ink); tulis(isi[i], xx, y + 11.4, lh(9.4, 1.3)); xx += lb[i] + 5; });
      y += th;
    }

    /* 5 · catatan penting (keringanan, kategori terdekat, dasar aturan) */
    if(D.banner){
      F('r', 8.6); var bt = D.banner.teks ? pecah(D.banner.teks, CW - 12) : [], tb = 5.6 + 3 + bt.length * lh(8.6) + 3.2;
      y += 3; need(tb); col(D.banner.nada === 'warn' ? C.goldSoft : C.mint, 'f'); rr(M, y, CW, tb, 5);
      F('h', 9.6, C.ink); doc.text(fit(D.banner.judul, CW - 12), M + 6, y + 6.6);
      F('r', 8.6, C.ink2); tulis(bt, M + 6, y + 6.6 + lh(8.6, 1.42), lh(8.6)); y += tb;
    }
    function judul(t, sesudah){ y += v(8.6, 10.6); if(need(6 + (sesudah || 0))) y += 0; F('x', 13, C.ink); doc.text(T(t), M, y); y += v(4, 4.8); }

    /* 6 · untuk apa saja iuran ini */
    var rows = D.rows, tx = M + 14;
    if(rows.length){
      var rh = v(10.6, 12.2); judul('Untuk apa saja iuran ini', 5 + rh);
      if(rows.length > 1){
        var bw = CW - 0.8 * (rows.length - 1), sx = M, min = 2.6, tot = rows.reduce(function(a, r){ return a + Math.max(r.raw / 100 * bw, min); }, 0);
        rows.forEach(function(r, i){ var w = Math.max(r.raw / 100 * bw, min) * bw / tot; col(TUA[Math.min(i, 4)], 'f'); rr(sx, y, w, 4, 1.6); sx += w + 0.8; });
        y += 4 + v(1, 1.8);
      }
      F('x', 11); var kv = Math.max.apply(null, rows.map(function(r){ return doc.getTextWidth(T(money(r.nilai))); }));
      F('r', 7.8); kv = Math.max.apply(null, [kv, 30].concat(rows.map(function(r){ return doc.getTextWidth(T(bagiText(r, D.any))); }))) + 5;
      rows.forEach(function(r, i){
        need(rh); var c = y + rh / 2, sub = T(bagiText(r, D.any)), vt = T(money(r.nilai));
        col(C.mint, 'f'); doc.circle(M + 4.9, c, 4.9, 'F');
        if(!(IKON[r.kode] && img(PDF_IMG[r.kode], M + 1.6, c - 3.3, 6.6, 6.6))){ F('x', 7, C.blok); doc.text(fit(r.kode, 8.6), M + 4.9, c + 0.9, { align:'center' }); }
        F('x', 11, C.ink); doc.text(vt, R, sub ? c - 0.3 : c + 1.4, { align:'right' });
        if(sub){ F('r', 7.8, C.muted); doc.text(sub, R, c + 3.7, { align:'right' }); }
        var px2 = R - kv - (rows.length > 1 ? 13 : 0);
        if(rows.length > 1){ col(TUA[Math.min(i, 4)], 'f'); rr(px2, c - 1.5, 2.8, 2.8, 0.8); F('s', 9.4, C.ink2); doc.text(r.pct + '%', px2 + 4, c + 1.2); }
        F('h', 10.2, C.ink); doc.text(fit(r.judul, px2 - tx - 2), tx, c - 0.3);
        F('r', 8.2, C.muted); doc.text(fit(r.ket, px2 - tx - 2), tx, c + 3.7);
        y += rh; if(i < rows.length - 1) garis(tx, y, R);
      });
      need(9); garis(M, y, R, C.ink2, 0.35); y += 6;
      F('h', 10.6, C.ink); doc.text(T('Total ' + satuan(m)), M, y); F('x', 13, C.blok); doc.text(T(money(rows.sum)), R, y + 0.2, { align:'right' });
    }

    /* 7 · tabel rincian (upah berbeda, lapisan nilai proyek, masa perlindungan PMI) */
    var sudahPisah = false;
    function pisah(){ if(opt.pisah && !sudahPisah){ sudahPisah = true; lanjutan(); y -= v(8.6, 10.6); } }
    D.tabel.forEach(function(t){
      if(y + 22 + 6.6 * t.baris.length > FOOT) pisah();
      judul(t.judul, 7 + 6 * Math.min(2, t.baris.length));
      var nk = t.kolom.length, first = CW * (nk > 3 ? 0.44 : 0.5), cw = (CW - first) / (nk - 1), xs = [M]; for(var i = 1; i < nk; i++) xs.push(M + first + i * cw);
      y += 2.4; F('r', 8.2, C.muted); t.kolom.forEach(function(k, i){ doc.text(T(k), xs[i], y, i ? { align:'right' } : undefined); });
      y += 2.4; garis(M, y, R, C.ink2, 0.35);
      t.baris.forEach(function(r, j){
        need(6.2); y += v(4.2, 4.6);
        r.forEach(function(c, i){ F(i === nk - 1 ? 's' : 'r', 9, C.ink); doc.text(i ? T(money(c)) : fit(money(c), first - 4), xs[i], y, i ? { align:'right' } : undefined); });
        y += v(1.7, 2); if(j < t.baris.length - 1) garis(M, y, R);
      });
    });

    /* 8 · langkah berikutnya */
    if(D.langkah.length){
      pisah();
      var L = D.langkah, g3 = 6, w3 = (CW - 12 - g3 * (L.length - 1)) / L.length;
      var tl = L.map(function(x){ F('h', 9.8); return pecah(x[0], w3 - 8.6, 2); }), xl = L.map(function(x){ F('r', 8.4); return pecah(x[1], w3 - 8.6, 4); });
      var ch = Math.max.apply(null, L.map(function(x, i){ return tl[i].length * lh(9.8, 1.26) + 0.9 + xl[i].length * lh(8.4, 1.34); })) + v(8.4, 10);
      judul('Langkah berikutnya', ch); y -= 0.8;
      col(C.mint, 'f'); rr(M, y, CW, ch, 5);
      L.forEach(function(x, i){
        var lx = M + 6 + i * (w3 + g3), ly = y + v(4.2, 5) + 3.4;
        col(C.blok, 'f'); doc.circle(lx + 3, ly - 1.2, 3, 'F'); F('x', 8.6, C.white); doc.text(String(i + 1), lx + 3, ly, { align:'center' });
        F('h', 9.8, C.ink); tulis(tl[i], lx + 8.6, ly, lh(9.8, 1.26));
        F('r', 8.4, C.ink2); tulis(xl[i], lx + 8.6, ly + (tl[i].length - 1) * lh(9.8, 1.26) + 4.6, lh(8.4, 1.34));
      });
      y += ch;
    }

    /* 9 · catatan */
    if(D.catatan.length){
      y += v(5, 6.4);
      D.catatan.forEach(function(t){
        F('r', 8.4); var ls = pecah(t, CW - 5), st = lh(8.4, 1.32); need((ls.length - 1) * st + 1.4);
        col(C.blok, 'f'); doc.circle(M + 1, y - 1.05, 0.7, 'F'); F('r', 8.4, C.ink2); tulis(ls, M + 4.4, y, st); y += ls.length * st + 0.9;
      });
    }

    /* 10 · kaki setiap lembar: kode QR, keterangan resmi, dasar aturan */
    var qr = qrMatriks(D.tautan), hal = doc.getNumberOfPages(), qs = 19, qx = M, qy = 271.5, kx = qr ? qx + qs + 4 : M;
    F('r', 7.4); var ds = doc.splitTextToSize(T(discText()), 98), dd = m.dasarSingkat ? pecah('Dasar: ' + m.dasarSingkat, 98, 2) : [];
    F('r', 7.8); var kt = pecah((qr ? 'Pindai kode ini dengan kamera HP, atau kunjungi ' : 'Kunjungi ') + D.situs, 80 - (kx - M) - 4, 4);
    for(var pg = 1; pg <= hal; pg++){
      doc.setPage(pg); garis(M, 267.5, R);
      if(qr){ var u = qs / qr.length; col(C.ink, 'f'); qrDeret(qr).forEach(function(q){ doc.rect(qx + q[0] * u, qy + q[1] * u, q[2] * u + 0.01, u + 0.01, 'F'); }); }
      F('s', 9, C.blok); if(m.tautan) doc.textWithLink('Buka lagi hitungan ini', kx, qy + 3.2, { url:m.tautan }); else doc.text('Buka lagi hitungan ini', kx, qy + 3.2);
      F('r', 7.8, C.muted); tulis(kt, kx, qy + 7.2, lh(7.8, 1.32));
      F('r', 7.4, C.muted); tulis(ds.concat(dd), M + 80, qy + 2.6, lh(7.4, 1.32));
      if(hal > 1){ F('s', 7.8, C.muted); doc.text('Lembar ' + pg + ' dari ' + hal, R, 291.6, { align:'right' }); }
    }
    return doc;
  }
  var cache = null;   // {m, blob}
  function makeBlob(m){
    if(cache && cache.m === m && cache.nama === m.namaUsaha) return Promise.resolve(cache.blob);
    return Promise.all([SH.loadScript(JSPDF), loadLogo(), loadAssets(m), SH.loadScript(QRJS).catch(function(){})]).then(function(r){
      var b = build(m, r[1], r[2]).output('blob'); cache = { m:m, blob:b, nama:m.namaUsaha }; return b; });
  }
  function fileName(m){ return (m.berkas || 'perkiraan-iuran') + '-' + ymd() + '.pdf'; }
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
      .catch(function(){ SH.toast('Mohon maaf, PDF belum dapat dibuat di perangkat ini. Silakan pilih Cetak, lalu "Simpan sebagai PDF".', 6000); })
      .then(function(){ busy(false); });
  };
  SHR.share = function(m){
    if(!m) return;
    var text = SHR.text(m);
    function shareText(){ return SH.share({ title:'Perkiraan iuran ' + m.segmen, text:text }); }
    if(!(navigator.canShare && window.File)) return shareText();
    var ready = cache && cache.m === m && cache.nama === m.namaUsaha;
    if(ready){
      var f = new File([cache.blob], fileName(m), { type:'application/pdf' });
      if(!navigator.canShare({ files:[f] })) return shareText();
      return navigator.share({ files:[f], title:'Perkiraan iuran ' + m.segmen, text:text }).catch(function(e){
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
      return navigator.share({ files:[f], title:'Perkiraan iuran ' + m.segmen, text:text }).catch(function(e){
        if(e && e.name === 'AbortError') return;
        SH.toast('PDF sudah siap. Silakan tekan "Bagikan" sekali lagi.', 5000);
      });
    }).catch(function(){ busy(false); shareText(); });
  };
  SHR.build = build;   // untuk pengujian
  SHR.loadLogo = loadLogo;
  SHR.loadAssets = loadAssets;
  SHR.reportHtml = reportHtml;
})();
