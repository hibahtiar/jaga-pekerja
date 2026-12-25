/* =====================================================================
   ALAMAT LAMA → ALAMAT BARU. Berkas ini KHUSUS untuk GitHub: assets/js/site-config.js
   Semua halaman di hibahtiar.github.io/jaga-pekerja memuat berkas ini, jadi satu berkas ini
   cukup untuk memindahkan semuanya, termasuk tautan dan kode QR yang sudah dibagikan.
   Pengunjung dipindahkan setelah satu gambar kecil dari situs baru berhasil dimuat.
   Bila situs baru sedang terganggu, halaman lama tetap tampil seperti biasa.
   ===================================================================== */
(function(){
  var BARU = 'https://jagapekerja.web.id';
  if(location.hostname !== 'hibahtiar.github.io') return;
  var jalur = location.pathname.replace(/^\/jaga-pekerja(?=\/|$)/i, '') || '/', akar = document.documentElement, g = new Image();
  function tampil(){ akar.style.visibility = ''; }
  akar.style.visibility = 'hidden';                       // halaman lama tidak sempat terlihat
  g.onload = function(){ location.replace(BARU + jalur + location.search + location.hash); };
  g.onerror = tampil; setTimeout(tampil, 5000);
  g.src = BARU + '/assets/img/brand/favicon-32.png?pindah';
})();

/* =====================================================================
   KONFIGURASI SITUS JagaPekerja — cukup ubah file ini untuk nama, kontak,
   kantor, minta dihubungi, batas simulasi, tautan resmi, menu,
   dan saran pencarian. Tidak perlu menyentuh kode halaman lain.
   ===================================================================== */
window.SITE_CONFIG = {
  brand: {
    name: 'JagaPekerja',
    sub: 'Info perlindungan pekerja',
    tagline: 'Pusat informasi perlindungan pekerja melalui program BPJS Ketenagakerjaan.',
    logo: 'assets/img/brand/logo-mark.png'   // lambang di header (gambar persegi, latar transparan)
  },
  version: 'V8.1 · ornamen banyak profesi, keringanan iuran BPU bisa diatur · 24 Des 2026',

  /* Kontak petugas. Nomor WhatsApp: format internasional tanpa + / spasi / nol awal, mis. 6281234567890.
     Selama kosong, semua tombol bantuan membuka formulir "Minta dihubungi". */
  contact: {
    whatsappNumber: '',
    whatsappLabel: 'Petugas BPJS Ketenagakerjaan',
    callCenter: '175'
  },

  /* Kantor cabang yang menjadi "rumah" website ini. Saat pindah tugas cukup ubah bagian ini. */
  office: {
    name: 'BPJS Ketenagakerjaan Kantor Cabang Pamekasan',
    address: 'Ruko Bani Residence, Jl. Jokotole, Kel. Barurambat Timur, Kec. Pademawu, Kabupaten Pamekasan, Jawa Timur',
    hours: 'Senin–Jumat 08.00–15.00',
    phone: '',           // sengaja kosong: pengunjung diarahkan ke Konsultasi Langsung (kami yang menghubungi)
    mapsUrl: 'https://share.google/Z0tyMh4dLQJJdRuB1'
  },

  /* KONSULTASI LANGSUNG — pengunjung meninggalkan nomor HP, pengelola menerima email lalu menghubungi manual.
     Pilih SATU cara kirim (panduan lengkap: README bagian 11):
     A. appsScriptUrl  → Google Apps Script milik Anda (tools/konsultasi-apps-script.gs):
                         email rapi + rekap otomatis di Google Sheets, alamat email tidak tampil di website. DISARANKAN.
     B. emailTujuan    → dipakai bila appsScriptUrl kosong: dikirim lewat FormSubmit.co tanpa server.
                         Permintaan PERTAMA memicu email aktivasi ke alamat ini; klik "Activate Form" sekali.
                         Setelah aktif, FormSubmit mengirim kode acak — boleh dipakai di sini menggantikan alamat email
                         agar alamat asli tidak terlihat di kode website. */
  konsultasi: {
    appsScriptUrl: 'https://script.google.com/macros/s/AKfycbzvNeROqg5s5DgoDxEnWuNCTrdfcdjO7u6CukbFFS8ZlRon0lCuVvRpqECKPcxxZ4nwxA/exec',
    emailTujuan: '',
    judul: 'Konsultasi Langsung',
    jedaDetik: 60,         // jeda minimal antar-kiriman dari browser yang sama
    ulangMenit: 30         // nomor yang sama tidak dikirim ulang dalam rentang ini
  },

  /* ISI DARI PEMILIK — mengubah teks situs lewat Google Sheet, tanpa mengunggah berkas (README bagian 12).
     url   = alamat PUBLIK Apps Script (tools/isi-situs-apps-script.gs), berakhiran /exec. Kosong = tidak dipakai.
     menit = jeda pemeriksaan isi baru di perangkat pengunjung */
  isi: { url:'', menit:5 },

  /* SIMULASI — batas bawah upah/penghasilan SEBULAN yang bisa disimulasikan.
     Di bawah nilai ini pengunjung diarahkan ke Konsultasi Langsung atau kantor cabang. Isi 0 untuk tanpa batas. */
  simulasi: {
    minUpahPU: 1500000,
    minPenghasilanBPU: 0          // 0 = tanpa batas (BPU memakai tabel resmi mulai penghasilan terendah)
  },

  /* KERINGANAN IURAN PEKERJA MANDIRI/INFORMAL (potongan JKK dan JKM). Diatur di satu tempat ini saja.
     dihitung: true  → potongan dihitung selama tanggalnya, lalu berhenti sendiri sesudah "sampai"
     dihitung: false → potongan tidak dihitung; semua angka memakai tarif biasa
     persen = besar potongan · mulai, sampai = tahun-bulan-tanggal
     Bila mode pemilik terpasang (isi.url di atas), yang dipakai adalah pengaturan di halaman pemilik. */
  keringananBPU: {
    aturan: 'PP Nomor 50 Tahun 2025',
    tautan: 'https://peraturan.bpk.go.id/Download/402226/PP%20Nomor%2050%20Tahun%202025.pdf',
    transportasi: { dihitung: true, persen: 50, mulai: '2026-01-01', sampai: '2027-03-31' },   // ojek, sopir, kurir
    lainnya:      { dihitung: true, persen: 50, mulai: '2026-04-01', sampai: '2026-12-31' }    // pekerjaan selain transportasi
  },

  /* Kanal resmi (transaksi & data pribadi hanya di kanal ini) */
  links: {
    officialSite:     'https://www.bpjsketenagakerjaan.go.id/',
    officeDirectory:  'https://www.bpjsketenagakerjaan.go.id/kontak.html',
    daftarPu:         'https://www.bpjsketenagakerjaan.go.id/cara-mendaftar-jadi-peserta.html',
    daftarBpu:        'https://www.bpjsketenagakerjaan.go.id/bpu',
    ejakon:           'https://ejakon.bpjsketenagakerjaan.go.id/',
    ejakonKuitansi:   'https://ejakon.bpjsketenagakerjaan.go.id/cek-kuitansi',
    pmiPortal:        'https://pmi.bpjsketenagakerjaan.go.id/',
    caraKlaim:        'https://www.bpjsketenagakerjaan.go.id/cara-klaim.html',
    lapakAsik:        'https://lapakasik.bpjsketenagakerjaan.go.id',
    trackingKlaim:    'https://www.bpjsketenagakerjaan.go.id/tracking',
    siapKerja:        'https://siapkerja.kemnaker.go.id/',
    sipp:             'https://sipp.bpjsketenagakerjaan.go.id/',
    jmoPlayStore:     'https://play.google.com/store/apps/details?id=com.bpjstku',
    jmoAppStore:      'https://apps.apple.com/id/app/jmo-jamsostek-mobile/id1444834757',
    formulirResmi:    'https://www.bpjsketenagakerjaan.go.id/search.html'   // halaman formulir resmi: pilih tab "Formulir" (diperiksa 24 Des 2026)
  },

  /* Halaman di dalam situs (dipakai menu, pencarian, dan deep link) */
  pages: {
    home: 'index.html',
    simulasi: 'simulasi.html',
    pu: 'simulasi-pu.html',
    bpu: 'simulasi-bpu.html',
    pmi: 'simulasi-pmi.html',
    sipp: 'sipp/index.html',
    program: 'program.html',
    formulir: 'unduh-formulir.html',
    isi: 'isi-formulir.html',
    kontak: 'kontak.html',
    status: 'status-konten.html'
  },

  /* MENU — satu daftar untuk laptop, HP, dan Panduan SIPP.
     label = laptop & judul halaman · pendek = lima tombol di HP · cocok = halaman lain yang ikut ditandai aktif */
  menu: [
    { page:'simulasi', label:'Hitung iuran',    pendek:'Hitung', ikon:'calculator', cocok:['pu', 'bpu', 'pmi'] },
    { page:'sipp',     label:'Panduan SIPP',    pendek:'SIPP',   ikon:'monitor' },
    { page:'program',  label:'Klaim & manfaat', pendek:'Klaim',  ikon:'jaga', cocok:['formulir', 'isi'] },
    { page:'kontak',   label:'Tanya petugas',   pendek:'Tanya',  ikon:'headset' }
  ],

  /* SARAN di kolom cari (saat masih kosong). t = teks tombol, q = kata yang dicari (kosong = sama dengan t) */
  saran: {
    contoh:  ['Warung', 'Penjahit', 'Cairkan JHT'],         // di bawah kolom cari Beranda, baris pertama: contoh kata (muat satu baris di HP)
    pintas:  [                                              // baris kedua: jalan pintas
      { t:'Cara daftar', q:'daftar' },
      { t:'Cara bayar', page:'simulasi', hash:'bayar-iuran' },
      { t:'Kantor', page:'kontak', hash:'kantor' }
    ],
    usaha:   ['Warung kopi', 'Toko kelontong', 'Penjahit', 'Ojek online', 'Petani', 'Bengkel motor', 'Guru', 'Laundry'],
    layanan: [
      { t:'Mencairkan JHT', q:'cairkan jht' },
      { t:'Menambah karyawan di SIPP', q:'tambah karyawan' },
      { t:'Mendaftar sebagai pekerja mandiri', q:'daftar pekerja mandiri' },
      { t:'Cara bayar iuran', q:'bayar iuran' },
      { t:'Santunan kematian' },
      { t:'Kehilangan pekerjaan (PHK)', q:'kena phk' },
      { t:'Formulir' },
      { t:'Alamat dan jam kantor', q:'kantor' }
    ]
  }
};
