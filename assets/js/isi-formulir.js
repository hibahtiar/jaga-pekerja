/* =====================================================================
   ISI FORMULIR — mesin tampilan isi-formulir.html
   Kolom dan letak tulisan: data/isi-formulir.js · PDF kosong: assets/formulir/
   PRINSIP: isian hanya ada di memori halaman ini. Tidak ada penyimpanan
   (localStorage, cookie) dan tidak ada pengiriman. Satu-satunya hasil adalah
   berkas PDF yang diunduh pengunjung, lalu dicetak sendiri.
   Alamat: isi-formulir.html (daftar) · #f1a (satu formulir) · #f1a/2 (bagian ke-2 di HP)
   ===================================================================== */
(function(){
'use strict';
var SH = window.SH, D = window.ISI_FORMULIR, app = document.getElementById('app'); if(!SH || !D || !app) return;
var E = SH.esc, I = SH.icon, MQ = window.matchMedia ? matchMedia('(min-width:960px)') : { matches:true };
var HAPUS = '<svg class="sh-i sm" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>';
var BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function $(q, e){ return (e || document).querySelector(q); }
function $$(q, e){ return [].slice.call((e || document).querySelectorAll(q)); }
function angka(v){ return String(v == null ? '' : v).replace(/\D/g, ''); }
function ribu(v){ v = angka(v).replace(/^0+(?=\d)/, ''); return v.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
var ukur = (function(){ var c = document.createElement('canvas').getContext('2d'); return function(t, z, b){ c.font = (b ? 'bold ' : '') + '100px Helvetica,Arial,"Liberation Sans",sans-serif'; return c.measureText(t).width / 100 * z; }; })();

/* ---------- penulis: x, y garis dasar huruf (titik PDF); m = lebar paling besar ---------- */
function rapikan(t){ return String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); }
function muat(t, z, m, b){ if(m && ukur(t, z, b) > m){ z = Math.max(z * .62, z * m / ukur(t, z, b)); while(ukur(t, z, b) > m && t.length > 3) t = t.slice(0, -1); } return [t, z]; }
var H = {
  teks:function(o, x, y, t, m, z){ t = rapikan(t); if(!t) return; var r = muat(t, z, m); o.push({ x:x, y:y, t:r[0], z:r[1], c:0 }); },
  kanan:function(o, x, y, t, m, z, b){ t = rapikan(t); if(!t) return; var r = muat(t, z, m, b); o.push({ x:x, y:y, t:r[0], z:r[1], c:2, b:b ? 1 : 0 }); },
  tengah:function(o, x, y, t, m, z, b, warna){ t = rapikan(t); if(!t) return; var r = muat(t, z, m, b); o.push({ x:x, y:y, t:r[0], z:r[1], c:1, b:b ? 1 : 0, k:warna }); },
  tutup:function(o, x, y, w, h, warna){ o.push({ x:x, y:y, w:w, h:h, k:warna }); },
  duaBaris:function(o, x, ys, t, m, z){ t = rapikan(t); if(!t) return; if(ukur(t, z) <= m){ H.teks(o, x, ys[0], t, m, z); return; } var a = t.split(' '), b = ''; while(a.length && ukur((b + ' ' + a[0]).trim(), z) <= m) b = (b + ' ' + a.shift()).trim(); if(!b){ H.teks(o, x, ys[0], t, m, z); return; } H.teks(o, x, ys[0], b, m, z); H.teks(o, x, ys[1], a.join(' '), m, z); },
  kotak:function(o, x, y, t, w, z){ t = String(t || ''); for(var i = 0; i < t.length; i++) o.push({ x:x + w * i + w / 2 - .1, y:y, t:t[i], z:z, c:1 }); },
  silang:function(o, x, y, z){ o.push({ x:x, y:y, t:'X', z:z || 7, c:1, b:1 }); }
};

/* ---------- keadaan (memori saja) ---------- */
var id = null, s = {}, kini = 0, kotor = false, besar = false, selesai = '', INGAT = {}, SIMPANAN = {};
function F(){ return D.formulir[id]; }
function grup(){ return F().grup.filter(function(g){ return !g.bila || g.bila(s); }); }
function tampil(k, x){ var o = k[3] || {}; return !o.bila || o.bila(s, x); }
function barisOf(g){ return s[g.daftar || g.tetap || g.tabel] || []; }
function kosong(){                                  // kolom wajib yang belum diisi → [[label, nomor bagian]]
  var r = [];
  grup().forEach(function(g, gi){
    if(g.tetap || g.tabel) return;
    if(g.daftar) barisOf(g).forEach(function(x, i){ g.k.forEach(function(k){ if((k[3] || {}).w && tampil(k, x) && !x[k[0]]) r.push([k[1] + ' ' + g.satu.toLowerCase() + ' ' + (i + 1), gi]); }); });
    else (g.k || []).forEach(function(k){ if((k[3] || {}).w && tampil(k) && !s[k[0]]) r.push([k[1], gi]); });
  });
  return r;
}
function salah(k, v){
  var o = k[3] || {}; if(!v) return '';
  if(k[2] === 'angka' && o.n && v.length !== o.n) return k[1] + ' terdiri dari ' + o.n + ' angka. Baru ' + v.length + '.';
  if(k[2] === 'tahun' && v.length !== 4) return 'Tahun terdiri dari 4 angka.';
  if(k[2] === 'hp' && !/^0\d{8,13}$/.test(angka(v))) return 'Mohon diawali 0, misalnya 0812 3456 7890.';
  if(k[2] === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return 'Mohon periksa lagi alamat emailnya.';
  return '';
}

/* ---------- kolom isian ---------- */
function kolom(k, nama, v, label){
  var o = k[3] || {}, j = k[2], n = nama || k[0], a = 'name="' + n + '" data-j="' + j + '"' + (o.ulang ? ' data-ulang' : ''), l = label || k[1];
  if(j === 'radio') return '<div class="if-isian" role="radiogroup" aria-label="' + E(l) + '"><span>' + E(l) + '</span><div class="if-pilih' + (o.satu ? ' satu' : '') + '">' + o.o.map(function(x){ return '<label><input type="radio" ' + a + ' value="' + x[0] + '"' + (v === x[0] ? ' checked' : '') + '><span>' + E(x[1]) + '</span></label>'; }).join('') + '</div></div>';
  var c = 'if-isian' + (o.lebar ? ' l' + o.lebar : ''), p = salah(k, v), lab = '<span>' + E(l) + (o.w || o.diam ? '' : ' <em>(bila ada)</em>') + '</span>';
  if(j === 'bulan' || j === 'pilih') return '<label class="' + c + '">' + lab + '<select ' + a + '><option value="">Pilih</option>' + (j === 'bulan' ? BLN.map(function(b, i){ return [('0' + (i + 1)).slice(-2), b]; }) : o.o).map(function(x){ return '<option value="' + E(x[0]) + '"' + (v === x[0] ? ' selected' : '') + '>' + E(x[1]) + '</option>'; }).join('') + '</select></label>';
  var t = j === 'tanggal' ? 'type="date"' : j === 'angka' || j === 'uang' || j === 'tahun' ? 'type="text" inputmode="numeric"' : j === 'hp' ? 'type="tel"' : j === 'email' ? 'type="email"' : 'type="text"';
  return '<label class="' + c + '">' + lab + '<input ' + t + ' ' + a + (o.n || o.maks || j === 'tahun' ? ' maxlength="' + (o.n || o.maks || 4) + '"' : '') + (j === 'uang' ? ' placeholder="Rp"' : '') + ' autocomplete="off" autocorrect="off" spellcheck="false" value="' + E(v) + '"><small class="pesan"' + (p ? '' : ' hidden') + '>' + E(p) + '</small></label>';
}
function kolomGrup(g, awal, x){ return '<div class="if-kolom">' + g.k.filter(function(k){ return tampil(k, x); }).map(function(k){ return kolom(k, awal ? awal + k[0] : null, (x || s)[k[0]]); }).join('') + '</div>'; }
function hitungHtml(x){ var h = F().hitung && F().hitung(s, x); return h && !s.program ? 'Iurannya tampil setelah program dipilih.' : h ? 'Iuran sebulan <b>' + SH.rupiah(h.t) + '</b>' + (s.risiko ? '' : ', belum termasuk JKK karena tingkat risikonya belum dipilih') : ''; }
function isiGrup(g){
  var h = g.ket ? '<p>' + g.ket + '</p>' : '';
  if(g.daftar) return h + barisOf(g).map(function(x, i){
    return '<div class="if-orang" data-orang="' + i + '"><div class="atas"><b>' + g.satu + ' ' + (i + 1) + '</b>' + (barisOf(g).length > 1 ? '<button type="button" class="sh-bulat" data-hapus="' + i + '" aria-label="Hapus ' + g.satu.toLowerCase() + ' ' + (i + 1) + '">' + HAPUS + '</button>' : '') + '</div>' + kolomGrup(g, g.daftar + '.' + i + '.', x) + (F().hitung ? '<p class="if-hitung">' + hitungHtml(x) + '</p>' : '') + '</div>';
  }).join('') + '<button type="button" class="sh-kedua" data-tambah="' + g.daftar + '">' + I('plus', 'sm') + 'Tambah ' + g.satu.toLowerCase() + '</button>';
  if(g.tetap) return h + '<div class="sh-lipatgrup">' + g.baris.map(function(n, i){ var x = barisOf(g)[i] || {}; return '<details class="sh-lipat"' + (x.n ? ' open' : '') + '><summary>' + E(n) + I('turun', 'sm') + '</summary><div class="sh-lipat-isi">' + kolomGrup(g, g.tetap + '.' + i + '.', x) + '</div></details>'; }).join('') + '</div>';
  if(g.tabel) return h + '<div class="if-tabel"><div class="kepala" aria-hidden="true"><span></span>' + g.k.map(function(k){ return '<span>' + E(k[1]) + '</span>'; }).join('') + '</div>' + g.baris.map(function(n, i){ var x = barisOf(g)[i] || {}; return '<div><b>' + E(n) + '</b>' + g.k.map(function(k){ return '<input type="text" inputmode="numeric" name="' + g.tabel + '.' + i + '.' + k[0] + '" data-j="' + k[2] + '" aria-label="' + E(k[1] + ', ' + n) + '" autocomplete="off"' + ((k[3] || {}).maks ? ' maxlength="' + k[3].maks + '"' : '') + ' value="' + E(x[k[0]]) + '">'; }).join('') + '</div>'; }).join('') + '</div>';
  return h + kolomGrup(g);
}

/* ---------- pratinjau: tulisan yang sama persis dengan yang ditulis ke PDF ---------- */
function kertas(){
  var f = F(), P = f.halaman(s, H), t = f.y1 - f.y0, w = Math.round(1500), h = Math.round(1500 * t / f.w);
  return P.map(function(o, i){
    return '<div class="if-kertas" role="img" aria-label="Pratinjau ' + E(f.nomor) + (P.length > 1 ? ', halaman ' + (i + 1) : '') + '"><img src="' + D.folder + f.gambar + '" width="' + w + '" height="' + h + '" alt="">' + o.map(function(a){
      if(a.w) return '<i style="left:' + (a.x / f.w * 100).toFixed(3) + '%;top:' + ((a.y - f.y0) / t * 100).toFixed(3) + '%;width:' + (a.w / f.w * 100).toFixed(3) + '%;height:' + (a.h / t * 100).toFixed(3) + '%;background:' + a.k + '"></i>';
      return '<span style="left:' + (a.x / f.w * 100).toFixed(3) + '%;top:' + ((a.y - f.y0) / t * 100).toFixed(3) + '%;font-size:' + (a.z / f.w * 100).toFixed(3) + 'cqw;transform:translate(' + ['0', '-50%', '-100%'][a.c || 0] + ',-.86em)' + (a.b ? ';font-weight:700' : '') + (a.k ? ';color:' + a.k : '') + '">' + E(a.t) + '</span>';
    }).join('') + '</div>';
  }).join('');
}
var jam = null;
function segarkan(){
  clearTimeout(jam); jam = setTimeout(function(){
    if(!id) return; var k = $('#kertas'); if(k) k.innerHTML = kertas();
    $$('.if-orang').forEach(function(d){ var p = $('.if-hitung', d); if(p) p.innerHTML = hitungHtml(s.orang[+d.getAttribute('data-orang')] || {}); });
    kurang();
  }, 60);
}
function kurang(){
  var w = $('#kurang'); if(!w) return; var r = kosong(); w.hidden = !r.length;
  w.innerHTML = r.length ? '<p><b>' + r.length + ' kolom wajib masih kosong:</b> ' + r.slice(0, 3).map(function(x){ return E(x[0]); }).join(', ') + (r.length > 3 ? ', dan lainnya' : '') + '. Boleh dilengkapi dengan tulisan tangan setelah dicetak.</p><button type="button" class="sh-linkbtn" data-lengkapi="' + r[0][1] + '">Lengkapi sekarang</button>' : '';
}

/* ---------- daftar formulir ---------- */
function daftar(){
  id = null; document.body.classList.remove('sh-modefokus', 'if-mengisi'); SH.kepala({ judul:'Isi formulir', sub:'Diunduh sebagai PDF, lalu dicetak', kembali:SH.url('formulir', null, 'peserta') }); document.title = 'Isi formulir · JagaPekerja';
  function baris(a){ return '<div class="sh-baris">' + a.map(function(k){ var f = D.formulir[k]; return '<a href="#' + k + '"><span class="t">' + E(f.judul) + '<small>' + E(f.nomor) + '</small></span>' + I('chevron', 'sm') + '</a>'; }).join('') + '</div>'; }
  SH.isi.pasang(); var x = window.FORMULIR || {};
  app.innerHTML = '<div class="if-daftar"><section class="sh-blok"><h1>Isi di sini, unduh, lalu cetak</h1><p class="ket">Hasilnya formulir resmi yang sudah terisi, untuk ditandatangani dan diserahkan ke petugas.</p></section>' +
    '<section><h2>Perusahaan dan pekerja</h2>' + baris(['f1', 'f1a', 'f2', 'f1b']) + '</section><section><h2>Proyek konstruksi</h2>' + baris(['j1', 'j1a', 'j1a1']) + '</section>' +
    '<section><h2>Klaim</h2><p>Formulir klaim diunduh dari situs resmi BPJS Ketenagakerjaan. Di halamannya, silakan pilih tab <b>Formulir</b>.</p><a class="sh-tautan" href="' + E(x.halaman || SH.link('officialSite')) + '" target="_blank" rel="noopener noreferrer">Buka situs resmi ' + I('external', 'sm') + '</a></section>' + aman() + '</div>';
  window.scrollTo(0, 0);
}
function aman(){ return '<p class="if-aman">' + I('lock', 'sm') + '<span>Isian hanya ada di halaman ini selama terbuka. Tidak dikirim dan tidak disimpan.</span></p>'; }

/* ---------- satu formulir ---------- */
function mulai(k){
  id = k; kini = 0; besar = false; selesai = '';
  if(SIMPANAN[k]) s = SIMPANAN[k];                     // kembali ke formulir yang tadi (masih di halaman yang sama)
  else { s = F().awal(); F().grup.forEach(function(g){ (g.k || []).forEach(function(c){ if(!g.daftar && !g.tetap && D.bawa.indexOf(c[0]) >= 0 && !s[c[0]] && INGAT[c[0]]) s[c[0]] = INGAT[c[0]]; }); }); SIMPANAN[k] = s; }
  if(F().perlu && !window.TARIF) SH.loadScript(F().perlu).then(segarkan, function(){});
}
function gambar(opt){
  opt = opt || {}; var f = F(), G = grup(), n = G.length; if(kini > n) kini = n;
  var hp = !MQ.matches, akhir = kini === n; document.body.classList.add('if-mengisi'); document.body.classList.toggle('sh-modefokus', hp); document.title = f.judul + ' · JagaPekerja';
  app.innerHTML =
    '<div class="if-bilah"><button type="button" class="sh-bulat" data-mundur aria-label="' + (hp && kini ? 'Bagian sebelumnya' : 'Ke daftar formulir') + '">' + I('back') + '</button>' +
      '<div class="if-maju" role="img" aria-label="' + (akhir ? 'Pemeriksaan akhir' : 'Bagian ' + (kini + 1) + ' dari ' + n) + '">' + G.map(function(_, i){ return '<i' + (i <= kini ? ' class="ya"' : '') + '></i>'; }).join('') + '<i' + (akhir ? ' class="ya"' : '') + '></i></div>' +
      '<div class="nama"><h1 tabindex="-1">' + E(f.judul) + '</h1><small>' + E(f.nomor) + ' BPJS Ketenagakerjaan</small></div><a class="sh-bulat" href="#" data-daftar aria-label="Tutup formulir">' + I('close') + '</a></div>' +
    '<div class="if-dua"><div class="if-kiri">' + G.map(function(g, i){
      return '<section class="if-grup' + (i === kini ? ' kini' : '') + '" data-g="' + i + '"><div class="judul"><p class="sh-kecil">' + E(f.pendek) + ', bagian ' + (i + 1) + ' dari ' + n + '</p><h2 tabindex="-1">' + E(g.j) + '</h2></div>' + (i ? '' : aman() + (f.ket ? '<p>' + E(f.ket) + '</p>' : '')) + isiGrup(g) + '</section>';
    }).join('') + '<div class="sh-bawah if-lanjut"' + (akhir ? ' hidden' : '') + '><button type="button" class="sh-utama" data-lanjut>' + (kini === n - 1 ? 'Periksa hasilnya' : 'Lanjut') + '</button></div></div>' +
    '<div class="if-kanan' + (akhir ? ' kini' : '') + '"><div class="judul"><p class="sh-kecil">' + E(f.nomor) + '</p><h2 tabindex="-1">Silakan diperiksa</h2></div>' +
      '<div class="if-bingkai' + (besar ? ' besar' : '') + (f.rebah ? ' rebah' : '') + '"><div id="kertas"></div></div><button type="button" class="sh-tautan" data-besar>' + (besar ? 'Kecilkan gambar' : 'Perbesar gambar') + '</button>' +
      '<div class="if-kurang" id="kurang" hidden></div><div id="unduhan">' + unduhan() + '</div></div></div>';
  $('#kertas').innerHTML = kertas(); kurang();
  if(!opt.diam){ window.scrollTo(0, 0); var t = $(hp ? (akhir ? '.if-kanan h2' : '.if-grup.kini h2') : '.if-bilah h1'); if(t) t.focus({ preventScroll:true }); }
}
function langkah(a){ return '<ol class="if-langkah">' + a.map(function(x){ return '<li><span>' + x + '</span></li>'; }).join('') + '</ol>'; }
function unduhan(){
  var L = F().lampiran, jam = SH.jamLayanan ? SH.jamLayanan() : '';
  var app2 = /FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(navigator.userAgent) ? '<p class="sh-kecil">Bila unduhan tidak berjalan, mohon buka halaman ini di Chrome atau Safari.</p>' : '';
  return (selesai ? '<p class="if-beres">' + I('check', 'sm') + '<span>Sudah diunduh: <b>' + E(selesai) + '</b></span></p>' : '') +
    '<button type="button" class="' + (selesai ? 'sh-kedua' : 'sh-utama') + '" data-unduh>' + I('download', 'sm') + '<span>' + (selesai ? 'Unduh lagi' : 'Unduh PDF') + '</span></button>' + app2 +
    langkah(['Cetak di kertas A4, lalu pilih Sesuaikan ke halaman.', 'Periksa sekali lagi, lalu tanda tangani.', 'Serahkan ke petugas' + (jam ? '. Kantor buka ' + E(jam) + '.' : '.')]) +
    (L ? '<div class="if-lampir"><h3>Mohon dilampirkan</h3><ul class="sh-centang">' + L.map(function(x){ return '<li>' + I('check', 'sm') + '<span>' + E(x) + '</span></li>'; }).join('') + '</ul></div>' : '') +
    '<button type="button" class="sh-tautan" data-kosongkan>Hapus semua isian</button>';
}

/* ---------- PDF: berkas resmi + tulisan pengisi ---------- */
function buat(){
  var f = F(), P = f.halaman(s, H);
  return Promise.all([ window.PDFLib ? 0 : SH.loadScript('assets/js/pdf-lib.min.js'), fetch(D.folder + f.pdf).then(function(r){ if(!r.ok) throw new Error('Berkas formulir belum dapat dibuka'); return r.arrayBuffer(); }) ]).then(function(a){
    var L = window.PDFLib, d, fn, fb;
    return Promise.all([ L.PDFDocument.load(a[1]), L.PDFDocument.create() ]).then(function(x){ d = x[1]; return Promise.all([ d.copyPages(x[0], P.map(function(){ return 0; })), d.embedFont(L.StandardFonts.Helvetica), d.embedFont(L.StandardFonts.HelveticaBold) ]); }).then(function(x){
      fn = x[1]; fb = x[2]; var tinta = L.rgb(.04, .18, .54);
      function warna(k){ if(k.length === 4) k = '#' + k[1] + k[1] + k[2] + k[2] + k[3] + k[3]; var n = parseInt(k.slice(1), 16); return L.rgb((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }
      function aman(t){ return t.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, function(c){ try{ fn.encodeText(c); return c; }catch(e){ return '?'; } }); }
      P.forEach(function(o, i){
        var g = d.addPage(x[0][i]), t = g.getHeight();
        o.forEach(function(a){
          if(a.w){ g.drawRectangle({ x:a.x, y:t - a.y - a.h, width:a.w, height:a.h, color:warna(a.k) }); return; }
          var q = aman(a.t), h = a.b ? fb : fn, w = a.c ? h.widthOfTextAtSize(q, a.z) : 0; g.drawText(q, { x:a.x - (a.c === 1 ? w / 2 : a.c === 2 ? w : 0), y:t - a.y, size:a.z, font:h, color:a.k ? warna(a.k) : tinta });
        });
      });
      d.setTitle(f.nomor + ' BPJS Ketenagakerjaan'); d.setCreator('JagaPekerja'); d.setProducer('JagaPekerja');
      return d.save();
    });
  }).then(function(b){ return new Blob([b], { type:'application/pdf' }); });
}
function namaBerkas(){ var n = rapikan(F().nama(s)).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); return F().berkas + (n ? '-' + n : '') + '.pdf'; }
function unduh(b){
  if(b.disabled) return; b.disabled = true; var sp = b.querySelector('span'), t = sp.textContent; sp.textContent = 'Mohon tunggu…';
  buat().then(function(blob){
    var u = URL.createObjectURL(blob), a = document.createElement('a'), n = namaBerkas(); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000);
    selesai = n; kotor = false; $('#unduhan').innerHTML = unduhan(); SH.toast('PDF sudah diunduh. Silakan buka folder Unduhan.');
  }).catch(function(err){ b.disabled = false; sp.textContent = t; if(window.console) console.error(err); SH.toast('Mohon maaf, PDF belum dapat dibuat. Mohon periksa sambungan internet, lalu coba lagi.', 5200); });
}

/* ---------- simpan ke memori ---------- */
function simpan(el){
  var n = el.name, v = el.value, j = el.getAttribute('data-j'); if(!n) return;
  if(j === 'angka' || j === 'tahun'){ v = angka(v); if(el.value !== v) el.value = v; }
  if(j === 'uang'){ var akhir = el.value.length - (el.selectionEnd || 0); v = ribu(v); if(el.value !== v){ el.value = v; try{ var p = Math.max(0, v.length - akhir); el.setSelectionRange(p, p); }catch(e){} } }
  var a = n.split('.');
  if(a.length === 3){ s[a[0]] = s[a[0]] || []; s[a[0]][+a[1]] = s[a[0]][+a[1]] || {}; s[a[0]][+a[1]][a[2]] = v; }
  else { s[n] = v; if(D.bawa.indexOf(n) >= 0) INGAT[n] = v; }
  kotor = true; if(selesai){ selesai = ''; var w = $('#unduhan'); if(w) w.innerHTML = unduhan(); }
}
function cari(n){ var a = n.split('.'), r = null; F().grup.forEach(function(g){ if(a.length === 3 ? (g.daftar === a[0] || g.tetap === a[0]) : !g.daftar && !g.tetap && !g.tabel) (g.k || []).forEach(function(k){ if(k[0] === a[a.length - 1]) r = k; }); }); return r; }
function cekPesan(el, saatKetik){ var m = el.parentNode && el.parentNode.querySelector && el.parentNode.querySelector('.pesan'), k = m && cari(el.name); if(!k || (saatKetik && m.hidden)) return; var p = salah(k, el.value); m.textContent = p; m.hidden = !p; el.setAttribute('aria-invalid', p ? 'true' : 'false'); }

document.addEventListener('input', function(e){ var el = e.target; if(!id || !el.name || !app.contains(el) || el.type === 'radio' || el.tagName === 'SELECT') return; simpan(el); cekPesan(el, true); segarkan(); });
document.addEventListener('focusout', function(e){ var el = e.target; if(id && el.name && app.contains(el) && el.tagName === 'INPUT' && el.type !== 'radio') cekPesan(el); });
document.addEventListener('change', function(e){
  var el = e.target; if(!id || !app.contains(el) || !(el.type === 'radio' || el.tagName === 'SELECT')) return; simpan(el);
  if(!el.hasAttribute('data-ulang') && !/^(status|milik)$/.test(el.name)){ segarkan(); return; }
  var y = window.scrollY, q = '[name="' + el.name + '"]' + (el.type === 'radio' ? '[value="' + el.value + '"]' : ''); gambar({ diam:true }); window.scrollTo(0, y); var f = $(q); if(f) f.focus({ preventScroll:true });
});
function keBagian(i){ if(MQ.matches){ var g = $('.if-grup[data-g="' + i + '"]'); if(g){ g.scrollIntoView({ behavior:SH.motion ? 'smooth' : 'auto', block:'start' }); var h = $('h2', g); if(h) h.focus({ preventScroll:true }); } } else location.hash = id + '/' + (i + 1); }
document.addEventListener('click', function(e){
  if(!id) return; var b = e.target.closest('button, a'); if(!b || !app.contains(b)) return; var a = function(n){ return b.hasAttribute('data-' + n); };
  if(a('lanjut')){ var c = $('.if-grup.kini'); if(c) $$('input', c).forEach(function(x){ if(x.type !== 'radio') cekPesan(x); }); location.hash = id + '/' + (kini + 2); }
  else if(a('mundur')){ if(!MQ.matches && kini > 0) location.hash = id + (kini > 1 ? '/' + kini : ''); else location.hash = ''; }
  else if(a('daftar')){ e.preventDefault(); location.hash = ''; }
  else if(a('lengkapi')) keBagian(+b.getAttribute('data-lengkapi'));
  else if(a('tambah')){ var n = b.getAttribute('data-tambah'); s[n].push({}); kotor = true; gambar({ diam:true }); var L = $$('.if-orang'), t = L[L.length - 1]; t.scrollIntoView({ block:'center' }); $('input', t).focus({ preventScroll:true }); }
  else if(a('hapus')){ var y = window.scrollY; s.orang.splice(+b.getAttribute('data-hapus'), 1); gambar({ diam:true }); window.scrollTo(0, y); }
  else if(a('kosongkan')){ delete SIMPANAN[id]; INGAT = {}; kotor = false; mulai(id); if(MQ.matches) gambar(); else if(location.hash === '#' + id) gambar(); else location.hash = id; SH.toast('Semua isian sudah dihapus.'); }
  else if(a('besar')){ besar = !besar; $('.if-bingkai').classList.toggle('besar', besar); b.textContent = besar ? 'Kecilkan gambar' : 'Perbesar gambar'; }
  else if(a('unduh')) unduh(b);
});
/* mengingatkan bila halaman ditutup padahal isian belum diunduh */
window.addEventListener('beforeunload', function(e){ if(kotor){ e.preventDefault(); e.returnValue = ''; } });

function rute(){
  var h = location.hash.slice(1).split('/'), k = h[0];
  if(!D.formulir[k]){ daftar(); return; }
  if(id !== k){ mulai(k); if(h[1] && !kotor){ h[1] = ''; try{ history.replaceState(null, '', '#' + k); }catch(e){} } }
  kini = MQ.matches ? 0 : Math.max(0, Math.min(grup().length, (parseInt(h[1], 10) || 1) - 1));
  gambar();
}
if(MQ.addEventListener) MQ.addEventListener('change', function(){ if(id){ gambar({ diam:true }); } });
window.addEventListener('hashchange', rute);
window.__isi = { buat:buat, s:function(){ return s; }, segarkan:segarkan, H:H, set:function(o){ Object.keys(o).forEach(function(k){ s[k] = o[k]; }); gambar({ diam:true }); } };
rute();
})();
