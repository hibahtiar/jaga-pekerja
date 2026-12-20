/* =====================================================================
   KONFIGURASI SITUS JagaPekerja — cukup ubah file ini untuk nama, kontak,
   kantor, Konsultasi Langsung, batas simulasi, banner foto, tautan resmi,
   dan menu. Tidak perlu menyentuh kode halaman lain.
   ===================================================================== */
window.SITE_CONFIG = {
  brand: {
    name: 'JagaPekerja',
    sub: 'Info perlindungan pekerja',
    tagline: 'Pusat informasi perlindungan pekerja melalui program BPJS Ketenagakerjaan.',
    logo: 'assets/img/brand/logo-mark.png'   // lambang di header (gambar persegi, latar transparan)
  },
  version: 'V7.4 · PDF simulasi baru, nama badan usaha & keputusan KC · 20 Des 2026',

  /* Kontak petugas. Nomor WhatsApp: format internasional tanpa + / spasi / nol awal, mis. 6281234567890.
     Selama kosong, tombol "Chat petugas" membuka formulir Konsultasi Langsung. */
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
    emailTujuan: 'hi.bahtiar@gmail.com',
    judul: 'Konsultasi Langsung',
    jedaDetik: 60,         // jeda minimal antar-kiriman dari browser yang sama
    ulangMenit: 30         // nomor yang sama tidak dikirim ulang dalam rentang ini
  },

  /* SIMULASI — batas bawah upah/penghasilan SEBULAN yang bisa disimulasikan.
     Di bawah nilai ini pengunjung diarahkan ke Konsultasi Langsung atau kantor cabang. Isi 0 untuk tanpa batas. */
  simulasi: {
    minUpahPU: 1500000,
    minPenghasilanBPU: 0          // 0 = tanpa batas (BPU memakai tabel resmi mulai penghasilan terendah)
  },

  /* Kepala halaman memakai ilustrasi V7 (assets/img/ilustrasi-v7/, peta nama di site.js → ART7). Banner foto dihapus Des 2026. */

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
    formulirResmi:    ''   // halaman daftar formulir resmi; kosong = tidak ditampilkan (formulir.html resmi mengembalikan 404 saat diperiksa 25 Sep 2026)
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
    kontak: 'kontak.html',
    status: 'status-konten.html'
  },

  /* Tombol "Sering dicari" di beranda dan panel Cari (teks tombol = kata yang dicari) */
  searchPopular: ['Cairkan JHT', 'Iuran karyawan', 'Tambah karyawan', 'Daftar pekerja mandiri', 'Kena PHK', 'Kantor terdekat'],

  /* Menu atas (layar lebar). Ponsel memakai 5 tombol di bawah layar: Beranda, Cari, Hitung, SIPP, Tanya.
     "cocok" = halaman lain yang ikut menandai tautan ini aktif. Tidak ada menu laci. */
  topNav: [
    { page: 'simulasi', label: 'Hitung iuran', cocok: ['pu', 'bpu', 'pmi'] },
    { page: 'sipp', label: 'Panduan SIPP' },
    { page: 'program', label: 'Info program' },
    { page: 'kontak', label: 'Tanya' }
  ]
};
