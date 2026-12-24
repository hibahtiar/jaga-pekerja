/* =====================================================================
   PETA SIPP — letak layar, guna menu, dan urutan tindakan tiap langkah.
   Dipakai Panduan SIPP V8 bersama sipp-data.js (isi langkah) dan
   sipp-foto.js (gambar dan kotak sorotan). Ubah teks di antara tanda kutip.
   ===================================================================== */

SIPP.peta = {
  /* MENU KIRI SIPP, urutannya sama dengan di SIPP.
     guna    : satu kalimat kegunaan menu. Kosong ('') = di situs tertulis
               "Keterangan menu ini menyusul". Isi kapan saja, langsung tampil.
     foto    : gambar yang ditampilkan · atas: letak menu di gambar itu (persen dari atas)
     panduan : id tutorial yang dikerjakan di menu itu */
  menu: [
    { id:'bsu', nama:'BSU Tahun 2026', ikon:'cek', guna:'Memperbarui data calon penerima Bantuan Subsidi Upah (BSU).', foto:'s09', atas:12.9, panduan:[] },
    { id:'mutasi-data', nama:'Mutasi Data', ikon:'data', guna:'Semua pekerjaan bulanan: karyawan masuk dan keluar, upah, hitung iuran, sampai pembayaran.', foto:'s10', atas:19.1, panduan:['buka-bulan', 'karyawan-masuk', 'karyawan-keluar', 'ubah-upah', 'hitung-iuran', 'finalisasi', 'bayar', 'batal-finalisasi'] },
    { id:'customer-engagement', nama:'Customer Engagement', ikon:'obrol', guna:'', foto:'s16', atas:25.2, panduan:[] },
    { id:'konfirmasi-piutang', nama:'Konfirmasi Piutang', ikon:'tas', guna:'', foto:'s16', atas:31.4, panduan:[] },
    { id:'monitoring', nama:'Monitoring', ikon:'lapis', guna:'Melihat iuran yang sudah dibayar dan mencetak bukti bayar.', foto:'s50', atas:37.5, panduan:['cek-bayar'] },
    { id:'laporan', nama:'Laporan', ikon:'salin', guna:'Mengunduh laporan karyawan baru (F1A), karyawan keluar (F1B), dan rincian iuran (F2).', foto:'s54', atas:43.7, panduan:['laporan'] },
    { id:'cetak-dokumen', nama:'Cetak Dokumen', ikon:'cetak', guna:'Mencetak kartu peserta karyawan dan daftar saldo JHT (DSJHT).', foto:'s57', atas:49.9, panduan:['kartu'] },
    { id:'penundaan-iuran-jp', nama:'Penundaan Iuran JP', ikon:'gir', guna:'', foto:'s16', atas:56, panduan:[] },
    { id:'pengaturan', nama:'Pengaturan', ikon:'gir', guna:'Mengubah data perusahaan, kontak pengurus, aset dan omset, serta menambah perusahaan binaan.', foto:'s61', atas:62.2, panduan:['profil', 'koreksi-aset', 'tambah-pkbu'] },
    { id:'klaim', nama:'Klaim', ikon:'cek', guna:'', foto:'s16', atas:68.3, panduan:[] },
    { id:'co-marketing', nama:'Co-Marketing', ikon:'pusat', guna:'', foto:'s16', atas:74.5, panduan:[] },
    { id:'sensus', nama:'Sensus', ikon:'tanda', guna:'', foto:'s16', atas:80.7, panduan:[] },
    { id:'ekosistem', nama:'Ekosistem', ikon:'putar', guna:'', foto:'s16', atas:86.8, panduan:[] },
    { id:'panduan-pengguna', nama:'Panduan Pengguna', ikon:'buku', guna:'', foto:'s16', atas:93, panduan:[] },
    { id:'faq', nama:'FAQ', ikon:'tanya', guna:'Pemberitahuan dan perubahan terbaru di SIPP. Halaman ini terbuka pertama kali setelah login.', foto:'s09', atas:86.7, panduan:['kenali'] },
    { id:'wajib-lapor', nama:'Wajib Lapor Kemnaker', ikon:'rantai', guna:'', foto:'s09', atas:92.8, panduan:[] }
  ],

  /* TOMBOL DI HALAMAN LOGIN. panduan kosong = arahkan ke petugas */
  login: [
    { nama:'Login', guna:'Sudah punya akun. Siapkan email untuk menerima kode OTP.', panduan:'login' },
    { nama:'Lupa Password?', guna:'Silakan hubungi pembina untuk mengatur ulang akses akun.', panduan:'' },
    { nama:'Buat Akun Baru', guna:'Untuk perusahaan yang belum punya akun SIPP.', panduan:'buat-akun' }
  ],
  /* yang muncul berurutan setelah menekan Login: [gambar, nama, langkah di panduan login] */
  setelahLogin: [ ['s04', 'Kode OTP', 2], ['s07', 'Pilih perusahaan', 3], ['s09', 'Halaman pertama', 4] ],

  /* ENAM TOMBOL di Dashboard periode (terbuka setelah Edit di Mutasi Data) */
  dashboard: [
    { nama:'Tambah TK', guna:'Mendaftarkan karyawan baru.', panduan:'karyawan-masuk' },
    { nama:'Upload TK NA', guna:'Menonaktifkan banyak karyawan sekaligus, dibantu pembina.', panduan:'' },
    { nama:'Upload Upah', guna:'Mengubah upah banyak karyawan sekaligus, dibantu pembina.', panduan:'' },
    { nama:'Koreksi Data TK Masal', guna:'Memperbaiki data banyak karyawan, dibantu pembina.', panduan:'' },
    { nama:'Hitung Iuran', guna:'Menghitung iuran bulan itu setelah semua perubahan dicatat.', panduan:'hitung-iuran' },
    { nama:'Finalisasi', guna:'Mengunci data bulan itu dan menerbitkan kode iuran.', panduan:'finalisasi' }
  ],

  /* COCOKKAN LAYAR: gambar, nama layar, penjelasan singkat, lalu [id panduan, langkah] yang dapat dikerjakan dari layar itu */
  cocok: [
    { foto:'s67', nama:'Halaman login', ket:'Ini pintu masuk SIPP.', ke:[['login', 1], ['buat-akun', 1]] },
    { foto:'s04', nama:'Kode OTP', ket:'Kodenya dikirim ke email terdaftar dan berlaku 5 menit.', ke:[['login', 2]] },
    { foto:'s07', nama:'Pilih perusahaan', ket:'Muncul bila akun Anda memegang lebih dari satu perusahaan.', ke:[['login', 3]] },
    { foto:'s09', nama:'Halaman pertama', ket:'Berisi pemberitahuan terbaru. Semua menu ada di sebelah kiri.', ke:[['kenali', 1], ['buka-bulan', 1]] },
    { foto:'s10', nama:'Mutasi Data', ket:'Daftar bulan pelaporan dan kotak tagihan iuran.', ke:[['buka-bulan', 1], ['bayar', 1], ['batal-finalisasi', 1]] },
    { foto:'s16', nama:'Dashboard periode', ket:'Isi satu bulan pelaporan. Muncul setelah Anda menekan Edit di Mutasi Data.', ke:[['karyawan-masuk', 1], ['karyawan-keluar', 1], ['ubah-upah', 1], ['hitung-iuran', 1], ['finalisasi', 1]] },
    { foto:'s26', nama:'Formulir karyawan baru', ket:'Muncul setelah Tambah TK, lalu Tambah Individu.', ke:[['karyawan-masuk', 3]] },
    { foto:'s18', nama:'Menu aksi karyawan', ket:'Muncul setelah ikon merah di ujung baris karyawan ditekan.', ke:[['karyawan-keluar', 2], ['ubah-upah', 1]] },
    { foto:'s34', nama:'Ringkasan finalisasi', ket:'Periksa angkanya sebelum menekan Finalisasi.', ke:[['finalisasi', 2]] },
    { foto:'s37', nama:'Kode pembayaran', ket:'Finalisasi berhasil. Catat kodenya.', ke:[['finalisasi', 5], ['bayar', 1]] },
    { foto:'s50', nama:'Monitoring', ket:'Daftar iuran yang sudah dibayar.', ke:[['cek-bayar', 1]] },
    { foto:'s61', nama:'Profil perusahaan', ket:'Data perusahaan, kontak, aset, dan omset.', ke:[['profil', 1], ['koreksi-aset', 1]] }
  ],

  /* paling sering dikerjakan (Beranda Panduan SIPP) */
  sering: ['karyawan-masuk', 'karyawan-keluar', 'ubah-upah', 'bayar'],

  /* langkah tambahan yang tidak ikut urutan utama: id panduan → nomor langkahnya */
  tambahan: { 'login':[5], 'bayar':[6] },

  /* kata lain yang dipakai orang saat mencari, per panduan */
  kata: {
    'karyawan-keluar': 'resign phk berhenti nonaktif meninggal pensiun habis kontrak',
    'karyawan-masuk': 'tambah tk daftar pegawai baru',
    'ubah-upah': 'gaji naik turun',
    'finalisasi': 'kode iuran billing',
    'bayar': 'qris tagihan bank va',
    'cek-bayar': 'paid monitoring bukti lunas',
    'login': 'masuk otp password',
    'buat-akun': 'daftar akun baru',
    'laporan': 'f1a f1b f2 unduh',
    'kartu': 'kpj digital cetak',
    'profil': 'alamat kontak email telepon',
    'koreksi-aset': 'omset skala usaha program',
    'tambah-pkbu': 'npp cabang perusahaan binaan',
    'batal-finalisasi': 'salah',
    'hapus-tk-baru': 'salah input',
    'batal-nonaktif': 'salah',
    'buka-bulan': 'periode tambah bulan',
    'hitung-iuran': 'hitung',
    'kenali': 'menu dashboard'
  },

  /* LETAK tiap gambar di SIPP (tampil di atas gambar langkah) */
  letak: {
    s03:'Halaman login', s04:'Halaman login › Kode OTP', s07:'Halaman login › Pilih perusahaan',
    s09:'Halaman pertama', s10:'Mutasi Data', s12:'Mutasi Data',
    s13:'Mutasi Data', s14:'Mutasi Data › Dashboard periode', s15:'Mutasi Data › Dashboard periode',
    s16:'Mutasi Data › Dashboard periode', s17:'Mutasi Data › Dashboard periode', s18:'Mutasi Data › Dashboard periode',
    s19:'Mutasi Data › Dashboard periode', s20:'Mutasi Data › Dashboard periode', s21:'Mutasi Data › Dashboard periode',
    s23:'Mutasi Data › Dashboard periode', s25:'Mutasi Data › Dashboard periode › Tambah TK', s26:'Mutasi Data › Dashboard periode › Tambah TK',
    s27:'Mutasi Data › Dashboard periode › Tambah TK', s28:'Mutasi Data › Dashboard periode › Tambah TK', s29:'Mutasi Data › Dashboard periode › Tambah TK',
    s30:'Mutasi Data › Dashboard periode › Tambah TK', s31:'Mutasi Data › Dashboard periode', s32:'Mutasi Data › Dashboard periode',
    s33:'Mutasi Data › Dashboard periode', s34:'Mutasi Data › Dashboard periode', s35:'Mutasi Data › Dashboard periode',
    s36:'Mutasi Data › Dashboard periode', s37:'Mutasi Data › Pembayaran iuran', s38:'Mutasi Data',
    s39:'Mutasi Data', s40:'Mutasi Data', s41:'Mutasi Data › Dashboard periode',
    s42:'Mutasi Data › Dashboard periode', s43:'Mutasi Data › Dashboard periode', s44:'Mutasi Data › Dashboard periode',
    s45:'Mutasi Data › Dashboard periode', s46:'Pengaturan', s48:'Pengaturan › Tambah PK/BU',
    s49:'Pengaturan › Tambah PK/BU', s50:'Monitoring', s51:'Monitoring',
    s52:'Monitoring › Bukti bayar', s54:'Laporan', s55:'Laporan',
    s56:'Laporan', s57:'Cetak Dokumen', s58:'Cetak Dokumen',
    s59:'Cetak Dokumen', s61:'Pengaturan › Profil PK/BU', s62:'Pengaturan › Profil PK/BU',
    s64:'Pengaturan › Profil PK/BU', s65:'Nama perusahaan, kanan atas', s67:'Halaman login',
    s70:'Buat Akun Baru › NPP', s71:'Buat Akun Baru › Data login', s73:'Buat Akun Baru › Data pengurus',
    s74:'Mutasi Data', s78:'Kanal Pembayaran', s79:'Kanal Pembayaran',
    s80:'Kanal Pembayaran', s83:'Kanal Pembayaran', s84:'Mutasi Data › Dashboard periode',
    s85:'Mutasi Data › Dashboard periode'
  },

  /* TINDAKAN per langkah: [kata kerja, sasaran, kotaknya, 'atau']
     kotaknya = nama sorotan di sipp-foto.js, atau [kiri, atas, lebar, tinggi] dalam persen gambar.
     'atau' = pilihan (A atau B), bukan urutan. */
  tindakan: {
    'buat-akun': [
      [ ['Klik', 'Buat Akun Baru', 'buat'] ],
      [ ['Isi', 'captcha', [30.2, 52, 30, 7.4]], ['Isi', 'NPP dan divisi', [30.2, 60.6, 11.8, 12.6]], ['Tunggu', 'nama perusahaan muncul', 'abu'], ['Klik', 'Next', 'next'] ],
      [ ['Isi', 'email dan password', 'isian'], ['Klik', 'Next', 'next'] ],
      [ ['Isi', 'captcha, KPJ, tanggal lahir, dan HP', [28.6, 51.5, 43.4, 21.5]], ['Tunggu', 'nama pengurus muncul', 'abu'], ['Klik', 'Daftar', 'daftar'] ]
    ],
    'login': [
      [ ['Isi', 'username, password, dan captcha', 'isian'], ['Klik', 'Login', 'login'] ],
      [ ['Isi', 'kode OTP dari email', 'otp'], ['Klik', 'Submit', 'submit'] ],
      [ ['Pilih', 'perusahaan yang akan diurus', 'pilih'], ['Klik', 'Ok', 'ok'] ],
      [ ['Lihat', 'menu di sebelah kiri', [0, 9.3, 15.6, 50]] ],
      [ ['Klik', 'Pilih Perusahaan', 'pilih'] ]
    ],
    'kenali': [
      [ ['Lihat', 'menu di sebelah kiri', [0, 9.3, 15.6, 50]] ],
      [ ['Lihat', 'kotak tagihan', 'kode'], ['Lihat', 'tombol Tambah Periode Pelaporan', 'tambah'] ],
      [ ['Lihat', 'ringkasan bulan ini', [18.3, 27.9, 39, 30]], ['Lihat', 'tombol data karyawan', [18.3, 76.5, 52.4, 4.4]], ['Lihat', 'tombol Hitung Iuran dan Finalisasi', [70.4, 76.5, 26.4, 4.4]] ]
    ],
    'buka-bulan': [
      [ ['Klik', 'Tambah Periode Pelaporan', 'tambah'] ],
      [ ['Tunggu', 'hitung mundur selesai', 'tunggu'], ['Klik', 'Tambah Periode Pelaporan sekali lagi', [18.29, 43.23, 11.86, 3.72]] ],
      [ ['Cari', 'bulan baru berstatus Draft', [18.3, 60, 18, 5]], ['Klik', 'Edit', 'edit'] ],
      [ ['Klik', 'OK', 'ok'] ],
      [ ['Pilih', 'Ya, bila ada perubahan', 'ya', 'atau'], ['Pilih', 'Tidak, bila tidak ada', 'tidak', 'atau'] ]
    ],
    'karyawan-masuk': [
      [ ['Klik', 'Tambah TK', 'tambah'] ],
      [ ['Centang', 'Saya setuju', 'setuju'], ['Pilih', 'TAMBAH INDIVIDU', 'individu'], ['Klik', 'Pilih', 'pilih'] ],
      [ ['Isi', 'NIK', [18.2, 48.6, 16.4, 9.6]], ['Isi', 'nama lengkap', [37.8, 48.6, 26.2, 9.6]], ['Isi', 'tanggal lahir', [77.6, 48.6, 9, 9.6]], ['Isi', 'captcha', [18.2, 58.8, 26.4, 9.8]], ['Klik', 'Daftar', 'daftar'] ],
      [ ['Klik', 'Setuju', 'setuju'] ],
      [ ['Pilih', 'status pegawai', [57.4, 26.2, 39.2, 8.8]], ['Isi', 'tanggal awal bekerja dan akhir kontrak', [57.4, 35.6, 39.2, 8.8]], ['Pilih', 'lokasi pekerjaan', [57.4, 54.6, 39.2, 8.8]], ['Isi', 'upah sebulan', [57.4, 64.2, 39.2, 8.8]] ],
      [ ['Pilih', 'status kawin', [18, 34.4, 38.6, 9.2]], ['Isi', 'kode pos dan nomor HP', [57.4, 34.4, 39.2, 28]], ['Klik', 'Lanjut', 'lanjut'] ],
      [ ['Klik', 'Setuju', 'setuju'] ],
      [ ['Pilih', 'Peserta Baru', 'filter'], ['Cek', 'karyawan tadi sudah ada', [18, 63, 40, 5]] ]
    ],
    'karyawan-keluar': [
      [ ['Cari', 'nama karyawan', [70.6, 27.8, 26, 5.8]], ['Klik', 'ikon merah di ujung barisnya', 'aksi'] ],
      [ ['Klik', 'Nonaktif', 'nonaktif'] ],
      [ ['Klik', 'Ya!', 'ya'] ],
      [ ['Pilih', 'sebab keluar', 'sebab'] ],
      [ ['Klik', 'OK', 'ok'] ],
      [ ['Pilih', 'Peserta Nonaktif', 'filter'] ]
    ],
    'ubah-upah': [
      [ ['Klik', 'ikon merah di baris karyawan', [90.8, 38.4, 2.8, 3.8]], ['Pilih', 'Edit Upah', 'edit'] ],
      [ ['Isi', 'upah baru dan rapel', 'isian'], ['Klik', 'Simpan', 'simpan'] ]
    ],
    'hitung-iuran': [
      [ ['Klik', 'Hitung Iuran', 'hitung'] ],
      [ ['Klik', 'OK', 'ok'], ['Tunggu', 'hitung mundur selesai', 'tunggu'] ],
      [ ['Klik', 'Hitung Iuran sekali lagi', 'hitung'], ['Klik', 'OK', 'ok'] ]
    ],
    'finalisasi': [
      [ ['Klik', 'Finalisasi', 'final'] ],
      [ ['Biarkan', 'Periode Bulan Bayar tetap 1', 'periode'], ['Cocokkan', 'jumlah karyawan, bagian A sampai E', [31.6, 24, 37, 34]], ['Klik', 'Finalisasi', 'final'] ],
      [ ['Klik', 'Ya', 'ya'] ],
      [ ['Klik', 'OK', 'ok'] ],
      [ ['Catat', 'kode pembayaran', [46.5, 43.5, 22, 9.5]] ]
    ],
    'bayar': [
      [ ['Klik', 'Pembayaran', 'bayar'] ],
      [ ['Cocokkan', 'nama perusahaan dan bulan', [13.5, 29, 27, 41]], ['Cocokkan', 'total iuran', [55.5, 73.5, 17, 12]], ['Klik', 'Pilih Metode Pembayaran', 'metode'] ],
      [ ['Pilih', 'QRIS', 'qris'] ],
      [ ['Klik', 'Bayar', 'bayar'] ],
      [ ['Pindai', 'kode QR', [41.6, 36.2, 15.6, 28.6]], ['Klik', 'Check Status Bayar', 'cek'] ]
    ],
    'batal-finalisasi': [
      [ ['Cari', 'bulan berstatus Finalisasi', 'status'], ['Klik', 'Batal', 'batal'] ],
      [ ['Klik', 'Ya', 'ya'] ],
      [ ['Cek', 'status kembali Draft', [74.6, 60, 22.6, 6]] ]
    ],
    'hapus-tk-baru': [
      [ ['Pilih', 'Peserta Baru', 'filter'], ['Klik', 'ikon hapus', 'hapus'] ],
      [ ['Klik', 'Ya!', 'ya'] ],
      [ ['Klik', 'OK', 'ok'] ]
    ],
    'batal-nonaktif': [
      [ ['Pilih', 'Peserta Nonaktif', 'filter'], ['Klik', 'ikon hapus', 'hapus'] ],
      [ ['Klik', 'Ya!', 'ya'] ],
      [ ['Klik', 'OK', 'ok'] ]
    ],
    'cek-bayar': [
      [ ['Klik', 'Monitoring', 'menu'], ['Cek', 'status PAID', [81.5, 29.6, 8, 22]] ],
      [ ['Klik', 'tanda +', 'plus'], ['Klik', 'Cetak', 'cetak'] ],
      [ ['Cek', 'tulisan PAID', 'paid'] ]
    ],
    'laporan': [
      [ ['Klik', 'Laporan', [0, 40.7, 15.6, 6]], ['Pilih', 'jenis laporan', [17.8, 23, 25, 35.5]] ],
      [ ['Pilih', 'bulan laporan', 'bulan'] ],
      [ ['Klik', 'Download', 'download'] ]
    ],
    'kartu': [
      [ ['Klik', 'Cetak Dokumen', [0, 46.8, 15.6, 6]], ['Pilih', 'tab Cetak Kartu', [18, 20, 8.6, 5]], ['Klik', 'Pilih, di baris karyawan', 'pilih'] ],
      [ ['Klik', 'Lanjut', [38, 86, 40, 6]] ],
      [ ['Klik', 'Download Kartu', [18.2, 84, 39, 5], 'atau'], ['Klik', 'Kirim Email', [57.6, 84, 39, 5], 'atau'] ]
    ],
    'profil': [
      [ ['Klik', 'Pengaturan, lalu Profil PK/BU', [0, 59, 15.6, 11.4]], ['Pilih', 'tab yang akan diubah', 'tab'] ],
      [ ['Isi', 'data yang perlu diubah', [18, 28, 39, 24]], ['Klik', 'Simpan', 'simpan'] ]
    ],
    'koreksi-aset': [
      [ ['Isi', 'aset', [22.5, 49.2, 38, 7]], ['Isi', 'omset', [66, 49.2, 31, 7]], ['Pilih', 'program', [66, 55.8, 31, 7]], ['Klik', 'Simpan', 'simpan'] ]
    ],
    'tambah-pkbu': [
      [ ['Klik', 'Pengaturan, lalu Tambah PK/BU', [0, 53, 15.6, 16]] ],
      [ ['Isi', 'captcha', [25.5, 25.4, 51, 6.8]], ['Isi', 'NPP dan divisi', [25.5, 33.2, 18.8, 12.2]], ['Tunggu', 'nama perusahaan muncul', 'abu'], ['Klik', 'Simpan', 'simpan'] ],
      [ ['Hubungi', 'pembina untuk persetujuan', 'pesan'] ]
    ]
  },

  /* tulisan di gambar perbesaran, menurut kata kerjanya */
  penunjuk: { Klik:'Klik di sini', Isi:'Isi di sini', Pilih:'Pilih di sini', Centang:'Centang di sini', Lihat:'Lihat di sini', Cek:'Cek di sini', Cari:'Cari di sini', Tunggu:'Tunggu ini', Catat:'Catat ini', Cocokkan:'Cocokkan ini', Pindai:'Pindai ini', Biarkan:'Biarkan', Hubungi:'Baca ini' },

  /* ikon menu SIPP (garis, 24×24) */
  ikon: {
    cek:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8.5 12l2.5 2.5 4.5-5',
    data:'M5 3h14v18H5zM8.5 8h7M8.5 12h7M8.5 16h4',
    obrol:'M4 5h16v11H10l-4 4v-4H4z',
    tas:'M4 8h16v12H4zM9 8V5h6v3',
    lapis:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
    salin:'M8 3h11v14H8zM5 7v14h11',
    cetak:'M7 8V3h10v5M5 8h14v8H5zM8 13h8v8H8z',
    gir:'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
    pusat:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
    tanda:'M6 3h12v18l-6-4-6 4z',
    putar:'M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6',
    buku:'M5 4h13v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11',
    tanya:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 16.5v.1',
    rantai:'M10 14l4-4M9 7l2-2a4 4 0 0 1 6 6l-2 2M15 17l-2 2a4 4 0 0 1-6-6l2-2'
  }
};
