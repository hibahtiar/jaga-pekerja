/* =====================================================================
   ISI FORMULIR — kolom isian dan letak tulisannya di formulir resmi.
   Berkas kosongnya (assets/formulir/) adalah PDF resmi BPJS Ketenagakerjaan
   dari Hafidz, 24 Des 2026. Isian pengunjung hanya ada di memori halaman:
   tidak dikirim, tidak disimpan. Hasilnya PDF resmi yang sama, ditambah
   tulisan pengisi.

   KOLOM : [id, label, jenis, pilihan]
     jenis  : teks, angka, uang, tanggal, bulan, tahun, pilih, radio, hp, email
     w:1    : wajib (pilihan yang menentukan sengaja tidak dipilihkan) · n: jumlah angka · lebar 2/3/4/6 (dari 6 kolom)
     bila   : tampil hanya bila benar · diam: tanpa tulisan "(bila ada)"
   BAGIAN: j judul · k daftar kolom · daftar baris berulang (pekerja) · tabel daftar tetap · tetap baris tetap (keluarga)
   LETAK : halaman(s, H) → satu daftar tulisan per halaman.
     x, y dalam titik PDF dari kiri atas; y = garis dasar huruf.
     H.teks · H.kanan · H.tengah · H.kotak (satu huruf per kotak) · H.silang · H.tutup (menutup titik-titik)
   ===================================================================== */
(function(){
'use strict';
var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
var KELUARGA = ['Suami atau istri','Anak pertama','Anak kedua','Bapak','Ibu'];
var PEKERJAAN = ['Keamanan','Pembantu Pekerja','Pekerja','Kepala Pekerja','Pembantu Tukang','Tukang Batu','Tukang Kayu','Tukang Besi','Kepala Tukang','Mandor','Kepala Mandor','Pembantu Mekanik','Mekanik','Pembantu Sopir/Operator','Sopir SIM A','Sopir SIM B I','Sopir SIM B II','Operator','Administrasi Lapangan','Pelaksana Lapangan','Lain-lain'];

/* ---------- alat bantu tanggal dan angka ---------- */
function angka(v){ return String(v == null ? '' : v).replace(/\D/g, ''); }
function rp(n){ return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function tgl(v){ var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return m ? [m[3], m[2], m[1]] : null; }
function tglTeks(v){ var d = tgl(v); return d ? d.join('/') : ''; }
function tglPanjang(v){ var d = tgl(v); return d ? (+d[0]) + ' ' + BULAN[+d[1] - 1] + ' ' + d[2] : ''; }
function tglBulan(v){ var d = tgl(v); return d ? (+d[0]) + ' ' + BULAN[+d[1] - 1] : ''; }
function thn(v){ var d = tgl(v); return d ? d[2].slice(2) : ''; }
function hariIni(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function tahunIni(){ return String(new Date().getFullYear()); }
function besar(t){ return String(t || '').toUpperCase(); }
function telepon(v){ v = angka(v); var a = /^0(21|22|24|31|61)/.test(v) ? 3 : 4; return [v.slice(0, a), v.slice(a)]; }
function potong(v){ var e = String(v || '').split('@'); return [e[0], e[1] ? '@' + e[1] : '']; }

/* kolom yang dipakai di beberapa formulir */
var TTD = [['tempat','Kota','teks',{lebar:3, w:1}], ['tanggal','Tanggal pengisian','tanggal',{lebar:3, w:1}], ['penanda','Nama penanda tangan','teks',{w:1}], ['jabatan','Jabatan','teks',{w:1}]];

window.ISI_FORMULIR = {
  versi:'1.0.0', folder:'assets/formulir/',
  /* kolom yang ikut terbawa bila pengunjung lanjut mengisi formulir lain di halaman yang sama (hanya di memori) */
  bawa:['pt','npp','tempat','penanda','jabatan','proyek','alamat','alamat2','pos','kab','prov','kota'],
  urutan:['f1','f1a','f2','f1b','j1','j1a','j1a1'],
  formulir:{

  /* ================= Formulir 1: pendaftaran pemberi kerja ================= */
  f1:{ nomor:'Formulir 1', pendek:'Data perusahaan', judul:'Mendaftarkan perusahaan', pdf:'f1.pdf', gambar:'f1.webp', w:612, h:792, y0:52, y1:592, berkas:'Formulir-1',
    lampiran:['Formulir 1a untuk setiap pekerja', 'Formulir 2, rincian iuran pekerja', 'Fotokopi NIB atau surat izin usaha', 'Fotokopi NPWP'],
    nama:function(s){ return s.pt; },
    awal:function(){ return { ajuan:'baru', milik:'', status:'pusat', program:'', tanggal:hariIni(), sejakT:tahunIni() }; },
    grup:[
      { j:'Perusahaan', k:[ ['ajuan','Keperluan','radio',{o:[['baru','Pendaftaran baru'],['ubah','Perubahan data']]}], ['pt','Nama perusahaan','teks',{w:1}], ['pemilik','Nama pemilik','teks',{}], ['usaha','Jenis usaha utama','teks',{}],
        ['milik','Kepemilikan','pilih',{w:1, o:[['nasional','Swasta nasional'],['asing','Swasta asing'],['bumn','BUMN'],['bumd','BUMD'],['jv','Joint venture'],['orang','Perseorangan'],['koperasi','Koperasi'],['yayasan','Yayasan'],['sekolah','Sekolah, perguruan tinggi, kursus'],['pemerintah','Pemerintah'],['lain','Lain-lain']]}],
        ['milikLain','Sebutkan kepemilikannya','teks',{w:1, bila:function(s){ return s.milik === 'lain'; }}] ] },
      { j:'Alamat dan kontak perusahaan', k:[ ['alamat','Alamat','teks',{w:1}], ['alamat2','Kelurahan dan kecamatan','teks',{diam:1}], ['pos','Kode pos','angka',{n:5, w:1, lebar:2}], ['kab','Kabupaten/kota','teks',{w:1, lebar:4}], ['prov','Provinsi','teks',{w:1}], ['telp','Telepon kantor','angka',{maks:12, lebar:3}], ['hp','Nomor HP','hp',{w:1, lebar:3}], ['email','Email','email',{}] ] },
      { j:'Izin dan ukuran usaha', k:[ ['nib','NIB atau nomor izin usaha','teks',{}], ['npwp','NPWP perusahaan','angka',{maks:16, w:1}],
        ['aset','Jumlah aset','pilih',{w:1, o:[['1','Lebih dari Rp10 miliar'],['2','Rp5 miliar sampai Rp10 miliar'],['3','Rp1 miliar sampai Rp5 miliar'],['4','Kurang dari Rp1 miliar']]}], ['omset','Omset setahun','uang',{}],
        ['status','Status perusahaan','pilih',{w:1, o:[['pusat','Pusat'],['daerah','Daerah'],['cabang','Cabang'],['anak','Anak perusahaan'],['cabanganak','Cabang anak perusahaan']]}] ] },
      { j:'Kantor pusat', bila:function(s){ return /^cabang/.test(s.status); }, k:[ ['pnpp','NPP kantor pusat','angka',{maks:8, lebar:3}], ['pnama','Nama kantor pusat','teks',{w:1}], ['palamat','Alamat','teks',{w:1}], ['palamat2','Kelurahan dan kecamatan','teks',{diam:1}], ['ppos','Kode pos','angka',{n:5, w:1, lebar:2}], ['pkab','Kabupaten/kota','teks',{w:1, lebar:4}], ['pprov','Provinsi','teks',{w:1}], ['ptelp','Telepon','angka',{maks:12}] ] },
      { j:'Orang yang dapat dihubungi', k:[ ['cnama','Nama lengkap','teks',{w:1}], ['cjab','Jabatan','teks',{w:1}], ['ctelp','Telepon kantor','angka',{maks:12, lebar:3}], ['cext','Ekstensi','angka',{maks:5, lebar:3}], ['chp','Nomor HP','hp',{w:1}], ['cemail','Email','email',{}] ] },
      { j:'Kepesertaan', k:[ ['program','Program yang diikuti','radio',{w:1, satu:1, o:[['empat','JKK, JKM, JHT, dan JP'],['tiga','JKK, JKM, dan JHT'],['dua','JKK dan JKM']]}], ['sejakB','Menjadi peserta sejak bulan','bulan',{w:1, lebar:3}], ['sejakT','Tahun','tahun',{w:1, lebar:3}], ['jumlah','Jumlah seluruh pekerja','angka',{w:1, maks:6}] ] },
      { j:'Pengesahan', k:TTD }
    ],
    halaman:function(s, H){
      var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y, t, m, z || 6); }, K = function(x, y, t, w){ H.kotak(o, x, y, t, w || 7.04, 5.8); }, X = function(x, y){ H.silang(o, x + 3.5, y, 6); };
      X(s.ajuan === 'baru' ? 368.9 : 423.9, 90.6);
      T(141, 108.4, besar(s.pt), 326); T(141, 116.2, s.alamat, 326); T(141, 124.4, s.alamat2, 326); K(138.7, 134, s.pos); T(190, 133.6, s.kab, 176); T(141, 148.6, s.prov, 176);
      var t = telepon(s.telp); K(138.7, 161.6, t[0]); K(173.9, 161.6, t[1]); K(250, 161.6, angka(s.hp), 6.95);
      var e = potong(s.email); T(141, 171, e[0], 156); T(321, 171, e[1], 147); T(141, 178.8, s.pemilik, 264);
      var M = { nasional:[139.1, 192.4], bumn:[195.5, 192.4], jv:[230.8, 192.4], koperasi:[277.3, 192.4], sekolah:[312.6, 192.4], asing:[139.1, 200.4], bumd:[195.5, 200.4], orang:[230.8, 200.4], yayasan:[277.3, 200.4], pemerintah:[312.6, 200.4], lain:[354.9, 200.4] }[s.milik]; if(M) X(M[0], M[1]);
      if(s.milik === 'lain') T(407, 198.8, s.milikLain, 60, 5.4);
      if(s.aset) X(139.1, { 1:209.8, 2:215.3, 3:220.9, 4:226.6 }[s.aset]);
      T(367, 209, s.omset, 98); T(141, 235, s.nib, 264); T(141, 248.4, s.usaha, 326);
      var n = angka(s.npwp); if(n.length === 16 && n.charAt(0) === '0') n = n.slice(1); K(138.7, 260, n, n.length > 15 ? 6.6 : 7.05);
      var S = { pusat:139.1, daerah:174.4, cabang:209.6, anak:250.5, cabanganak:312.6 }[s.status]; if(S) X(S, 269.4);
      if(/^cabang/.test(s.status)){
        K(138.7, 293.4, s.pnpp); T(141, 304.2, besar(s.pnama), 326); T(141, 311.8, s.palamat, 326); T(141, 320.2, s.palamat2, 326); K(138.7, 330.2, s.ppos); T(183, 329.8, s.pkab, 176); T(141, 343.2, s.pprov, 176);
        var p = telepon(s.ptelp); K(138.7, 358.8, p[0]); K(173.9, 358.8, p[1]);
      }
      T(141, 378, s.cnama, 326); T(141, 386.6, s.cjab, 326);
      var c = telepon(s.ctelp); K(138.7, 396.8, c[0]); K(173.9, 396.8, c[1]); K(250, 396.8, s.cext, 6.8); var ch = angka(s.chp); K(305, 396.8, ch.slice(0, 12)); K(389.6, 396.8, ch.slice(12), 5.65);
      var ce = potong(s.cemail); T(141, 406.4, ce[0], 134); T(293, 406.4, ce[1], 135);
      if(s.program) X({ empat:139.1, tiga:230.8, dua:319.6 }[s.program], 427);
      K(138.7, 455.4, s.sejakB); K(159.8, 455.4, s.sejakT); H.tengah(o, 160, 468.6, rp(angka(s.jumlah)) === '0' ? '' : rp(angka(s.jumlah)), 40, 6);
      H.kanan(o, 382.4, 505.4, s.tempat, 60, 5.6); H.tengah(o, 410, 505.4, tglBulan(s.tanggal), 40, 5.6); H.tengah(o, 446.8, 505.4, thn(s.tanggal), 12, 5.6);
      T(370, 535.4, besar(s.penanda), 98); T(391, 547.2, s.jabatan, 78, 5.4);
      return [o];
    } },

  /* ================= Formulir 1a: data pekerja ================= */
  f1a:{ nomor:'Formulir 1a', pendek:'Data pekerja', judul:'Mendaftarkan atau mengubah data pekerja', pdf:'f1a.pdf', gambar:'f1a.webp', w:612, h:792, y0:50, y1:476, berkas:'Formulir-1a',
    ket:'Satu formulir untuk satu pekerja.',
    nama:function(s){ return s.nama; },
    awal:function(){ return { jenis:'pu', ajuan:'baru', peserta:'', warga:'Indonesia', kerja:'', program:'', tanggal:hariIni(), sejakT:tahunIni(), kel:[{},{},{},{},{}] }; },
    grup:[
      { j:'Jenis pengajuan', k:[ ['jenis','Status pekerja','radio',{ulang:1, o:[['pu','Pekerja Badan Usaha'],['bpu','Pekerja Mandiri/Informal']]}], ['ajuan','Keperluan','radio',{o:[['baru','Pendaftaran baru'],['ubah','Perubahan data']]}], ['sejakB','Berlaku mulai bulan','bulan',{lebar:3, w:1}], ['sejakT','Tahun','tahun',{lebar:3, w:1}] ] },
      { j:'Perusahaan', bila:function(s){ return s.jenis === 'pu'; }, k:[ ['pt','Nama perusahaan','teks',{w:1}], ['npp','NPP','angka',{maks:8, lebar:3}], ['kota','Kabupaten/kota tempat bekerja','teks',{w:1, lebar:3}], ['unit','Unit kerja','teks',{lebar:3}], ['nip','Nomor induk pegawai','teks',{lebar:3}] ] },
      { j:'Data diri pekerja', k:[ ['nik','NIK','angka',{n:16, w:1}], ['nama','Nama lengkap sesuai KTP','teks',{w:1}], ['lahir','Tanggal lahir','tanggal',{w:1, lebar:3}], ['warga','Kewarganegaraan','teks',{lebar:3, diam:1}], ['peserta','Pernah menjadi peserta BPJS Ketenagakerjaan?','radio',{w:1, ulang:1, o:[['belum','Belum'],['sudah','Sudah']]}], ['kpj','Nomor peserta (KPJ)','angka',{n:11, diam:1, bila:function(s){ return s.peserta === 'sudah'; }}] ] },
      { j:'Alamat dan kontak', k:[ ['ralamat','Alamat tempat tinggal','teks',{w:1}], ['ralamat2','Kelurahan dan kecamatan','teks',{diam:1}], ['rpos','Kode pos','angka',{n:5, w:1, lebar:2}], ['rkab','Kabupaten/kota','teks',{w:1, lebar:4}], ['rprov','Provinsi','teks',{w:1}], ['rhp','Nomor HP','hp',{w:1}], ['remail','Email','email',{}], ['rnpwp','NPWP','angka',{maks:16}] ] },
      { j:'Hubungan kerja dan upah', bila:function(s){ return s.jenis === 'pu'; }, k:[ ['kerja','Status pegawai','radio',{w:1, ulang:1, o:[['pkwt','Kontrak (PKWT)'],['tetap','Tetap (PKWTT)']]}], ['mulai','Mulai bekerja','tanggal',{w:1, lebar:3}], ['akhir','Kontrak berakhir','tanggal',{lebar:3, diam:1, bila:function(s){ return s.kerja === 'pkwt'; }}], ['upah','Upah sebulan','uang',{w:1}] ] },
      { j:'Pekerjaan dan penghasilan', bila:function(s){ return s.jenis === 'bpu'; }, k:[ ['program','Program yang diikuti','radio',{w:1, satu:1, o:[['tiga','JKK, JKM, dan JHT'],['dua','JKK dan JKM']]}], ['usaha1','Pekerjaan utama','teks',{w:1, lebar:3}], ['tempat1','Tempat bekerja','teks',{w:1, lebar:3}], ['usaha2','Pekerjaan kedua','teks',{lebar:3}], ['tempat2','Tempat bekerja kedua','teks',{lebar:3}], ['hasil','Penghasilan rata-rata sebulan','uang',{w:1}] ] },
      { j:'Keluarga atau ahli waris', ket:'Silakan isi yang ada saja.', tetap:'kel', baris:KELUARGA, k:[ ['n','Nama','teks',{}], ['k','NIK','angka',{n:16}], ['l','Tanggal lahir','tanggal',{lebar:3}], ['j','Jenis kelamin','pilih',{lebar:3, o:[['L','Laki-laki'],['P','Perempuan']]}] ] },
      { j:'Pengesahan', k:[ ['tanggal','Tanggal pengisian','tanggal',{w:1}] ] }
    ],
    halaman:function(s, H){
      var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y - .35, t, m, z || 6.6); }, K = function(x, y, t, w){ H.kotak(o, x, y - .45, t, w || 8.65, 6.6); }, X = function(c, y){ H.silang(o, c, y); }, D = function(v, y, a, b, c){ var d = tgl(v); if(d){ K(a, y, d[0]); K(b, y, d[1]); K(c, y, d[2]); } };
      X(381.9, s.jenis === 'pu' ? 91.6 : 100.6); X(442.2, s.ajuan === 'baru' ? 91.6 : 100.6);
      K(506.8, 95.3, s.sejakB); K(533.2, 95.3, s.sejakT);
      if(s.jenis === 'pu'){ T(180.5, 117, s.pt, 386); K(178.8, 126.4, s.npp); T(327.5, 126.4, s.unit, 160); T(180.5, 139.4, s.nip, 168); T(439.5, 139.4, s.kota, 74); }
      if(s.peserta) X(s.peserta === 'sudah' ? 217.3 : 182.9, 149.6);
      if(s.peserta === 'sudah') K(178.8, 156.4, s.kpj);
      K(178.8, 170.4, s.nik); T(180.5, 188.2, s.warga, 176); T(180.5, 195.3, besar(s.nama), 315);
      D(s.lahir, 203.3, 178.8, 204.6, 230.4);
      T(180.5, 212.3, s.ralamat, 386); T(180.5, 220, s.ralamat2, 386); K(178.8, 227.4, s.rpos); T(232, 227.4, s.rkab, 212); T(456.8, 227.4, s.rprov, 110);
      var hp = angka(s.rhp); K(178.8, 239.4, hp.slice(0, 4)); K(221.8, 239.4, hp.slice(4, 12)); if(hp.length > 12) T(293.5, 239.4, hp.slice(12), 40);
      var em = potong(s.remail); T(180.5, 247.3, em[0], 186); T(388, 247.3, em[1], 180);
      var np = angka(s.rnpwp); if(np.length === 16 && np.charAt(0) === '0') np = np.slice(1); K(178.8, 254.4, np, np.length > 15 ? 8.1 : 8.65);
      if(s.jenis === 'pu'){
        if(s.kerja === 'pkwt'){ X(191.7, 271.2); D(s.mulai, 271.3, 300.1, 325.9, 351.8); D(s.akhir, 271.3, 412.1, 437.9, 463.7); }
        else if(s.kerja === 'tetap'){ X(191.7, 282.4); D(s.mulai, 282.4, 300.1, 325.9, 351.8); }
        T(268, 294.6, s.upah, 98);
      } else {
        if(s.program) X(s.program === 'tiga' ? 191.7 : 304.4, 314.3); T(232, 331.4, s.usaha1, 134); T(422.5, 331.4, s.usaha2, 135); T(232, 337.6, s.tempat1, 134); T(422.5, 337.6, s.tempat2, 135); T(268, 345.6, s.hasil, 98);
      }
      (s.kel || []).forEach(function(k, i){ var y = [376.4, 386.3, 396.3, 406, 416][i]; T(118, y, k.k, 92); T(215, y, besar(k.n), 134); T(353.5, y, tglTeks(k.l), 31); T(400.5, y, k.j, 10); });
      T(480, 438.6, tglPanjang(s.tanggal), 95); T(480, 459.4, besar(s.nama), 96);
      return [o];
    } },

  /* ================= Formulir 2: rincian iuran ================= */
  f2:{ nomor:'Formulir 2', pendek:'Rincian iuran', judul:'Rincian iuran pekerja', pdf:'f2.pdf', gambar:'f2.webp', w:792, h:612, y0:54, y1:372, berkas:'Formulir-2', rebah:1, perlu:'assets/js/tarif.js',
    ket:'Iurannya dihitung otomatis dengan tarif yang sama dengan menu Hitung iuran. Petugas akan mencocokkannya kembali.',
    nama:function(s){ return s.pt; },
    awal:function(){ return { program:'', risiko:'', tanggal:hariIni(), periodeT:tahunIni(), orang:[{}] }; },
    grup:[
      { j:'Perusahaan', k:[ ['pt','Nama perusahaan','teks',{w:1}], ['npp','NPP atau NPW','angka',{maks:8, lebar:3}], ['unit','Unit kerja','teks',{lebar:3}], ['periodeB','Periode laporan','bulan',{w:1, lebar:3}], ['periodeT','Tahun','tahun',{w:1, lebar:3}] ] },
      { j:'Program dan risiko kerja', ket:'Belum tahu tingkat risikonya? Cari jenis usahanya di <a href="simulasi-pu.html" target="_blank">Hitung iuran</a>.', k:[ ['program','Program yang diikuti','radio',{w:1, satu:1, o:[['empat','JKK, JKM, JHT, dan JP'],['tiga','JKK, JKM, dan JHT'],['dua','JKK dan JKM']]}], ['risiko','Tingkat risiko lingkungan kerja','pilih',{w:1, o:[['1','Sangat rendah, 0,24%'],['2','Rendah, 0,54%'],['3','Sedang, 0,89%'],['4','Tinggi, 1,27%'],['5','Sangat tinggi, 1,74%']]}] ] },
      { j:'Pekerja', daftar:'orang', satu:'Pekerja', k:[ ['n','Nama lengkap','teks',{w:1}], ['k','NIK','angka',{n:16, w:1}], ['p','Nomor peserta (KPJ)','angka',{n:11}], ['l','Tanggal lahir','tanggal',{w:1, lebar:3}], ['u','Upah sebulan','uang',{w:1, lebar:3}], ['r','Rapel','uang',{lebar:3}] ] },
      { j:'Pengesahan', k:TTD }
    ],
    hitung:function(s, x){
      var P = (window.TARIF || {}).pu, u = +angka(x.u), h = u + (+angka(x.r)), r = P && P.riskRates[s.risiko]; if(!P || !h) return null;
      if(!s.program) return { u:u, r:+angka(x.r), h:h, v:[0, 0, 0, 0, 0, 0], t:0 };      // program belum dipilih: upahnya saja yang ditulis
      var b = Math.min(h, P.jpCeiling), a = Math.round, jht = s.program !== 'dua', jp = s.program === 'empat';
      var v = [ r ? a(h * r.rate) : 0, a(h * P.rates.jkm), jht ? a(h * P.rates.jhtEmployer) : 0, jht ? a(h * P.rates.jhtWorker) : 0, jp ? a(b * P.rates.jpEmployer) : 0, jp ? a(b * P.rates.jpWorker) : 0 ];
      return { u:u, r:+angka(x.r), h:h, v:v, t:v.reduce(function(p, q){ return p + q; }, 0) };
    },
    halaman:function(s, H){
      var F = window.ISI_FORMULIR.formulir.f2, L = s.orang || [], n = Math.max(1, Math.ceil(L.length / 20)), P = [], KOL = [360.9, 405, 442.8, 480.6, 518.4, 556.2, 594, 634, 676.4, 717.8], J = KOL.map(function(){ return 0; });
      for(var h = 0; h < n; h++) (function(h){
        var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y, t, m, z || 4.9); }, R = function(x, y, t, m){ H.kanan(o, x - 2, y, t, m || 40, 4.9); };
        H.kotak(o, 43.6, 100.4, s.npp, 7.3, 5.6); T(124, 99.8, besar(s.pt), 340, 6); T(490, 99.8, s.unit, 114, 6); H.kotak(o, 662, 100.4, s.periodeB, 7.2, 5.6); H.kotak(o, 683.5, 100.4, s.periodeT, 7.1, 5.6);
        var rr = ((window.TARIF || {}).pu || { riskRates:{} }).riskRates[s.risiko]; if(rr){ H.tutup(o, 451.3, 117.2, 15.3, 3.9, '#339966'); H.tengah(o, 459, 120.4, (rr.rate * 100).toFixed(2).replace('.', ','), 15, 4, 1, '#fff'); }
        L.slice(h * 20, h * 20 + 20).forEach(function(x, i){
          var y = 133.7 + 7.2 * i, a = F.hitung(s, x);
          T(61, y, x.p, 40); T(104, y, x.k, 60); T(168, y, besar(x.n), 109); T(281, y, tglTeks(x.l), 34);
          if(a){ var v = [a.u, a.r, a.h].concat(a.v, [a.t]); v.forEach(function(q, j){ J[j] += q; if(q) R(KOL[j], y, rp(q)); }); }
        });
        if(h === n - 1 && J[2]) J.forEach(function(q, j){ if(q) H.kanan(o, KOL[j] - 2, 278, rp(q), 41, 4.9, 1); });
        if(n > 1) T(642, 88, 'Halaman ' + (h + 1) + ' dari ' + n, 76, 5);
        H.tengah(o, 566, 321.4, s.tempat, 32, 5.4); H.tengah(o, 611, 321.4, tglBulan(s.tanggal), 46, 5.4); H.tengah(o, 648.2, 321.4, thn(s.tanggal), 14, 5.4);
        T(551, 352.6, besar(s.penanda), 150, 5.6); T(566, 362, s.jabatan, 130, 4.9);
        P.push(o);
      })(h);
      return P;
    } },

  /* ================= Formulir 1b: pekerja keluar ================= */
  f1b:{ nomor:'Formulir 1b', pendek:'Pekerja keluar', judul:'Melaporkan pekerja keluar', pdf:'f1b.pdf', gambar:'f1b.webp', w:841.8, h:595.2, y0:56, y1:456, berkas:'Formulir-1b', rebah:1,
    nama:function(s){ return s.pt; },
    awal:function(){ return { tanggal:hariIni(), sejakT:tahunIni(), orang:[{}] }; },
    grup:[
      { j:'Perusahaan', k:[ ['pt','Nama perusahaan','teks',{w:1}], ['npp','NPP','angka',{maks:8, w:1}], ['sejakB','Keluar mulai bulan','bulan',{lebar:3, w:1}], ['sejakT','Tahun','tahun',{lebar:3, w:1}] ] },
      { j:'Pekerja yang keluar', daftar:'orang', satu:'Pekerja', k:[ ['n','Nama lengkap','teks',{w:1}], ['p','Nomor peserta (KPJ)','angka',{n:11, w:1}], ['i','Nomor induk pegawai','teks',{lebar:3}], ['a','Alasan keluar','pilih',{w:1, lebar:3, ulang:1, o:[['1','Mengundurkan diri'],['2','PHK'],['3','Berakhir kontrak'],['4','Usia pensiun'],['5','Cacat total tetap'],['6','Meninggal dunia']]}], ['m','Tanggal meninggal','tanggal',{w:1, bila:function(s, x){ return x.a === '6'; }}] ] },
      { j:'Pengesahan', k:[ ['tanggal','Tanggal pengisian','tanggal',{w:1, lebar:3}], ['jabatan','Jabatan penanda tangan','teks',{w:1, lebar:3}] ] }
    ],
    halaman:function(s, H){
      var L = s.orang || [], n = Math.max(1, Math.ceil(L.length / 10)), P = [], Y = [205.6, 217.8, 230, 242.2, 254.3, 266, 277.3, 288.6, 299.9, 312.2];
      for(var h = 0; h < n; h++) (function(h){
        var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y, t, m, z || 9.5); }, C = function(x, y, t){ H.tengah(o, x, y, t, 0, 9.5); };
        [0, 1].forEach(function(i){ if(s.sejakB) C(670.7 + i * 19.2, 124.2, s.sejakB[i]); }); [0, 1, 2, 3].forEach(function(i){ if(s.sejakT) C(728.2 + i * 19.2, 124.2, s.sejakT[i]); });
        T(144, 159.3, s.npp, 58, 8.7); T(210.5, 159.3, s.pt, 322); T(585, 148, (h + 1) + ' dari ' + n, 70, 8.7);
        L.slice(h * 10, h * 10 + 10).forEach(function(k, i){ T(99, Y[i], k.i, 103); T(209, Y[i], k.p, 103); T(318.5, Y[i], besar(k.n), 216); C(599.8, Y[i], k.a); C(728, Y[i], k.a === '6' ? tglTeks(k.m) : ''); });
        T(705, 357.6, tglPanjang(s.tanggal), 92, 9); T(705, 431.6, s.jabatan, 92, 9);
        P.push(o);
      })(h);
      return P;
    } },

  /* ================= Jasa Konstruksi: Formulir 1, pendaftaran proyek ================= */
  j1:{ nomor:'Formulir 1 Jasa Konstruksi', pendek:'Data proyek', judul:'Mendaftarkan proyek konstruksi', pdf:'j1.pdf', gambar:'j1.webp', w:612, h:792, y0:55, y1:609, berkas:'Formulir-1-Jasa-Konstruksi',
    lampiran:['Formulir 1a Jasa Konstruksi, daftar harga satuan upah', 'Formulir 1a1 Jasa Konstruksi, daftar nama pekerja', 'Surat perintah kerja (SPK)'],
    nama:function(s){ return s.proyek; },
    awal:function(){ return { dana:'', tanggal:hariIni() }; },
    grup:[
      { j:'Proyek', ket:'Nomor penetapan diisi petugas.', k:[ ['proyek','Nama proyek','teks',{w:1, panjang:1}], ['spk','Nomor SPK, kontrak, atau perjanjian kerja sama','teks',{w:1}], ['palamat','Alamat proyek','teks',{w:1, panjang:1}], ['dana','Sumber pembiayaan','pilih',{w:1, o:[['1','APBN'],['2','APBN Tk. I'],['3','APBN Tk. II'],['4','Swasta nasional'],['5','Swasta asing'],['6','Perorangan']]}] ] },
      { j:'Pelaksana dan pemilik', k:[ ['pt','Nama pemberi kerja atau pelaksana proyek','teks',{w:1}], ['npp','NPP','teks',{lebar:3}], ['telp','Nomor telepon pelaksana','hp',{w:1, lebar:3}], ['pemilikp','Pemilik proyek','teks',{w:1}], ['alamatp','Alamat pemilik proyek','teks',{w:1}] ] },
      { j:'Nilai dan pekerja', k:[ ['nilai','Nilai proyek, termasuk PPN','uang',{w:1}], ['upah','Nilai komponen upah','uang',{}], ['jumlah','Jumlah pekerja','angka',{w:1, maks:6}] ] },
      { j:'Jadwal', k:[ ['mulai','Pelaksanaan mulai','tanggal',{w:1, lebar:3}], ['selesai','Pelaksanaan selesai','tanggal',{w:1, lebar:3}], ['rawat','Masa pemeliharaan sampai','tanggal',{lebar:3}], ['t1','Jatuh tempo termin 1','tanggal',{lebar:3}], ['t2','Jatuh tempo termin 2','tanggal',{lebar:3}], ['t3','Jatuh tempo termin 3','tanggal',{lebar:3}], ['t4','Jatuh tempo termin 4','tanggal',{lebar:3}], ['lain','Keterangan lain','teks',{}] ] },
      { j:'Pengesahan', k:TTD }
    ],
    halaman:function(s, H){
      var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y, t, m, z || 7.4); }, D = function(v, x, y){ var d = tgl(v); if(d) [[d[0], 0], [d[1], 26.6], [d[2], 53.1]].forEach(function(a){ H.kotak(o, x + a[1], y, a[0], 8.85, 6.8); }); };
      H.duaBaris(o, 199, [127.6, 141.8], s.proyek, 378, 7.4); T(199, 156, s.spk, 378); T(199, 170.2, besar(s.pt), 378); T(199, 184.4, s.npp, 378); H.duaBaris(o, 199, [198.6, 212.8], s.palamat, 378, 7.4); T(199, 226.8, s.telp, 378); T(199, 241, s.pemilikp, 378); T(199, 255.2, s.alamatp, 378);
      var c = { 1:[200.3, 270.4], 2:[306.5, 270.4], 3:[386.1, 270.4], 4:[200.3, 284.6], 5:[306.5, 284.6], 6:[386.1, 284.6] }[s.dana]; if(c) H.silang(o, c[0], c[1], 7);
      T(208, 298.4, s.nilai, 200); T(208, 312.6, s.upah, 200); T(199, 326.8, s.jumlah ? rp(angka(s.jumlah)) : '', 120);
      [['t1', 341.2], ['t2', 358.4], ['t3', 375.6], ['t4', 392.8]].forEach(function(a){ if(s[a[0]]){ H.silang(o, 200.3, a[1], 7); D(s[a[0]], 239.5, a[1] - .4); } });
      D(s.mulai, 195.3, 411); D(s.selesai, 310.3, 411); D(s.rawat, 310.3, 430); T(199, 465.8, s.lain, 378);
      H.kanan(o, 490.6, 494.4, s.tempat, 60, 6.4); H.tengah(o, 522.8, 494.4, tglBulan(s.tanggal), 44, 6.4); H.tengah(o, 569.6, 494.4, thn(s.tanggal), 9, 6.2);
      T(511, 546.8, besar(s.penanda), 72, 6.2); T(511, 554, s.jabatan, 72, 6.2);
      return [o];
    } },

  /* ================= Jasa Konstruksi: Formulir 1a, harga satuan upah ================= */
  j1a:{ nomor:'Formulir 1a Jasa Konstruksi', pendek:'Harga satuan upah', judul:'Daftar harga satuan upah pekerja proyek', pdf:'j1a.pdf', gambar:'j1a.webp', w:612, h:792, y0:55, y1:548, berkas:'Formulir-1a-Jasa-Konstruksi',
    lampiran:['Surat perintah kerja (SPK)', 'Daftar satuan upah dalam RAB, bila ada'],
    nama:function(s){ return s.proyek; },
    awal:function(){ return { tanggal:hariIni(), kerja:PEKERJAAN.map(function(){ return {}; }) }; },
    grup:[
      { j:'Proyek', ket:'Nomor penetapan diisi petugas.', k:[ ['proyek','Nama proyek','teks',{w:1, panjang:1}], ['pt','Nama pemberi kerja atau pelaksana proyek','teks',{w:1}] ] },
      { j:'Upah harian dan jumlah pekerja', ket:'Silakan isi jenis pekerjaan yang ada saja.', tabel:'kerja', baris:PEKERJAAN, k:[ ['u','Upah per hari','uang',{}], ['n','Orang','angka',{maks:4}] ] },
      { j:'Pengesahan', k:TTD }
    ],
    halaman:function(s, H){
      var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y, t, m, z || 7.2); }, n = 0;
      T(211, 127.4, s.proyek, 364); T(211, 140.8, besar(s.pt), 364);
      (s.kerja || []).forEach(function(x, i){ var y = 188.8 + 8.04 * i; H.tengah(o, 375.8, y, x.u ? 'Rp ' + x.u : '', 104, 6.6); H.tengah(o, 480.3, y, x.n, 90, 6.6); n += +angka(x.n); });
      if(n) H.tengah(o, 480.3, 357, rp(n), 90, 6.6, 1);
      H.kanan(o, 472.6, 399, s.tempat, 66, 6.6); H.tengah(o, 504.8, 399, tglBulan(s.tanggal), 48, 6.6); H.tengah(o, 563, 399, thn(s.tanggal), 16, 6.6);
      T(492, 459.4, besar(s.penanda), 92, 6.4); T(492, 467.4, s.jabatan, 92, 6.4);
      return [o];
    } },

  /* ================= Jasa Konstruksi: Formulir 1a1, nama pekerja ================= */
  j1a1:{ nomor:'Formulir 1a1 Jasa Konstruksi', pendek:'Nama pekerja proyek', judul:'Daftar nama pekerja proyek', pdf:'j1a1.pdf', gambar:'j1a1.webp', w:612, h:792, y0:55, y1:504, berkas:'Formulir-1a1-Jasa-Konstruksi',
    nama:function(s){ return s.proyek; },
    awal:function(){ return { tanggal:hariIni(), orang:[{}] }; },
    grup:[
      { j:'Proyek', ket:'Nomor penetapan diisi petugas.', k:[ ['proyek','Nama proyek','teks',{w:1, panjang:1}], ['pt','Nama pemberi kerja atau pelaksana proyek','teks',{w:1}] ] },
      { j:'Pekerja', daftar:'orang', satu:'Pekerja', k:[ ['n','Nama lengkap','teks',{w:1}], ['k','NIK','angka',{n:16, w:1}], ['d','Alamat','teks',{w:1}], ['a','Jenis pekerjaan','pilih',{w:1, o:PEKERJAAN.map(function(x){ return [x, x]; })}] ] },
      { j:'Pengesahan', k:TTD }
    ],
    halaman:function(s, H){
      var L = s.orang || [], n = Math.max(1, Math.ceil(L.length / 20)), P = [];
      for(var h = 0; h < n; h++) (function(h){
        var o = [], T = function(x, y, t, m, z){ H.teks(o, x, y, t, m, z || 6.4); };
        T(212, 125.4, s.proyek, 368, 7.2); T(212, 138.4, besar(s.pt), 368, 7.2); if(n > 1) T(520, 170, 'Halaman ' + (h + 1) + ' dari ' + n, 60, 6);
        L.slice(h * 20, h * 20 + 20).forEach(function(x, i){ var y = 187.5 + 7.8 * i; H.tengah(o, 149.5, y, x.k, 96, 6.4); T(202, y, besar(x.n), 112); T(319, y, x.d, 170); T(494, y, x.a, 71, 6); });
        H.kanan(o, 474.6, 384, s.tempat, 66, 6.6); H.tengah(o, 507.3, 384, tglBulan(s.tanggal), 46, 6.6); H.tengah(o, 556.2, 384, thn(s.tanggal), 9, 6.4);
        T(495, 445.8, besar(s.penanda), 92, 6.4); T(495, 453.6, s.jabatan, 92, 6.4);
        P.push(o);
      })(h);
      return P;
    } }
  }
};
})();
