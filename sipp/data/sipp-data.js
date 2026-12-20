/* =====================================================================
   PANDUAN SIPP — ISI KONTEN (boleh diedit tanpa menyentuh kode)
   ---------------------------------------------------------------------
   Gambar & posisi sorotan ada di data/sipp-foto.js.
   Setiap langkah tutorial boleh berisi:
     foto   : 's16'                -> nama gambar di SIPP.foto
     sorot  : ['tambah', 'hitung'] -> kotak oranye (nama sorotan di gambar itu)
     trik   : 'kotakAbu'           -> tampilkan kotak trik di bawah langkah
     cabang : [{ judul, isi, ke: [['Label', 'id-tutorial']] }]
     tautan : { label, url }       -> url 'BAYAR' = panduan QRIS JagaPekerja
   gagal: [judul, jawaban, true] -> true = tampilkan kotak "Hubungi pembina"
   tips : { jenis: 'trik' | 'info' | 'awas', judul, isi }
   Tutorial di SIPP.verifikasi tampil Terverifikasi; sisanya DRAF.
   ===================================================================== */

window.SIPP = window.SIPP || {};

/* Tutorial yang sudah diperiksa pengguna (staf KC Pamekasan). Yang tidak tercantum tampil DRAF. */
SIPP.verifikasi = {
  tanggal: '22 Nov 2026',
  sumber: 'Dikonfirmasi BPJS Ketenagakerjaan KC Pamekasan, 22 Nov 2026',
  tutorial: ['buat-akun', 'login', 'kenali', 'tambah-pkbu', 'buka-bulan', 'karyawan-masuk', 'karyawan-keluar', 'ubah-upah', 'hitung-iuran', 'finalisasi', 'bayar', 'cek-bayar', 'batal-finalisasi', 'hapus-tk-baru', 'batal-nonaktif', 'laporan', 'kartu', 'profil', 'koreksi-aset']
};

SIPP.config = {
  namaSitus: 'Panduan SIPP',
  diperbarui: '22 November 2026',
  // Formulir Konsultasi Langsung di JagaPekerja langsung terbuka lewat ?konsultasi=1
  sippResmi: 'https://sipp.bpjsketenagakerjaan.go.id',
  jagaPekerja: 'https://hibahtiar.github.io/jaga-pekerja/',
  bayarUrl: 'https://hibahtiar.github.io/jaga-pekerja/simulasi.html#bayar-iuran',
  konsultasiUrl: 'https://hibahtiar.github.io/jaga-pekerja/index.html?konsultasi=1',
  kantor: 'BPJS Ketenagakerjaan Kantor Cabang Pamekasan · Senin–Jumat 08.00–15.00'
};

/* Kotak trik yang dipakai berulang */
SIPP.trik = {
  kotakAbu: {
    judul: 'Trik kotak abu-abu',
    isi: 'Kotak abu-abu tidak perlu diisi. Setelah kotak putih di sebelahnya diisi dengan benar, tekan Tab (laptop/PC) atau klik di mana saja di luar kotak. Tunggu sampai data muncul di kotak abu-abu, baru klik Next/Simpan. Kalau kotak abu-abu masih kosong, sistem menganggap ada langkah yang belum selesai.',
    latihan: 'kotak-abu'
  }
};

/* ---------------- BAGIAN ---------------- */
SIPP.bagian = [
  { id: 'A', judul: 'Mulai pakai SIPP', ringkas: 'Buat akun, login, dan kenali layarnya.', tutorial: ['buat-akun', 'login', 'kenali'] },
  { id: 'B', judul: 'Rekap Data dan Iuran Bulanan', ringkas: 'Dikerjakan setiap bulan, berurutan dari buka periode sampai bayar.', tutorial: ['buka-bulan', 'karyawan-masuk', 'karyawan-keluar', 'ubah-upah', 'hitung-iuran', 'finalisasi', 'bayar'] },
  { id: 'C', judul: 'Kalau salah input', ringkas: 'Cara membatalkan tanpa harus ke kantor.', tutorial: ['batal-finalisasi', 'hapus-tk-baru', 'batal-nonaktif'] },
  { id: 'D', judul: 'Setelah bayar', ringkas: 'Cek status, cetak bukti, laporan, dan kartu peserta.', tutorial: ['cek-bayar', 'laporan', 'kartu'] },
  { id: 'E', judul: 'Data perusahaan', ringkas: 'Profil, kontak, aset/omset, dan perusahaan binaan.', tutorial: ['profil', 'koreksi-aset', 'tambah-pkbu'] }
];

/* Bagian F: cukup hubungi pembina */
SIPP.pembina = {
  judul: 'Hubungi pembina BPJSTK perusahaan Anda',
  isi: 'Pembina adalah petugas BPJS Ketenagakerjaan yang menangani perusahaan Anda. Untuk hal di bawah ini, pembina akan membantu langsung.',
  daftar: ['Tambah karyawan banyak sekaligus (upload)', 'Upload upah atau nonaktif banyak karyawan sekaligus', 'Koreksi data karyawan (nama, NIK, tanggal lahir)', 'Lupa password atau akun tidak bisa diakses', 'Menambah user SIPP', 'Cetak DSJHT', 'Akun gagal dibuat karena NPP sudah terdaftar'],
  belumTahu: 'Belum tahu siapa pembina perusahaan Anda? Tinggalkan nomor HP, petugas akan menghubungi Anda.'
};

/* Baris penyusun panduan (tampil di bawah kotak pembina besar). Kosongkan nama untuk menyembunyikan. */
SIPP.penyusun = {
  nama: 'Hafidz Indra Bahtiar',
  jabatan: 'Account Representative Perwakilan, BPJSTK Cabang Pamekasan',
  foto: 'assets/img/penyusun.webp'
};

/* ---------------- REKAP BULANAN (halaman Siklus) ---------------- */
SIPP.tahap = [
  { id: 'buka', judul: 'Buka periode', tutorial: ['buka-bulan'], status: 'DRAFT', ringkas: 'Tambah Periode Pelaporan, lalu Edit bulan yang baru.' },
  { id: 'ubah', judul: 'Catat perubahan', tutorial: ['karyawan-masuk', 'karyawan-keluar', 'ubah-upah'], status: 'DRAFT', ringkas: 'Karyawan masuk, keluar, dan perubahan gaji. Lewati bila tidak ada.', opsional: true },
  { id: 'hitung', judul: 'Hitung iuran', tutorial: ['hitung-iuran'], status: 'DRAFT', ringkas: 'Klik Hitung Iuran, tunggu hitung mundur, klik sekali lagi.' },
  { id: 'final', judul: 'Finalisasi', tutorial: ['finalisasi'], status: 'FINALISASI', ringkas: 'Periksa ringkasan, finalisasi, kode iuran terbit.' },
  { id: 'bayar', judul: 'Bayar', tutorial: ['bayar'], status: 'FINALISASI', ringkas: 'Bayar dengan QRIS atau kanal lain.' },
  { id: 'cek', judul: 'Cek status', tutorial: ['cek-bayar'], status: 'POSTING', ringkas: 'Pastikan PAID. Status periode menjadi Posting.' }
];
SIPP.statusArti = {
  DRAFT: 'Data bulan ini masih bisa diubah.',
  FINALISASI: 'Kode iuran sudah terbit. Masih bisa dibatalkan selama belum dibayar.',
  POSTING: 'Iuran sudah dibayar dan dibukukan. Nomor KPJ karyawan baru terbit.'
};

/* ---------------- PANDUAN PER TUGAS ---------------- */
SIPP.tutorial = [
  /* ===== A. MULAI PAKAI SIPP ===== */
  {
    id: 'buat-akun', judul: 'Buat akun SIPP', ikon: 'key', menit: 10,
    ringkas: 'Daftarkan akun SIPP untuk perusahaan yang belum punya akun.',
    kata: ['daftar akun', 'buat akun', 'registrasi', 'akun baru', 'npp', 'password', 'kpj pengurus'],
    sebelum: ['NPP perusahaan (divisi biasanya 000)', 'Email aktif yang dipegang perusahaan', 'Nomor KPJ pengurus (nomor peserta Anda sendiri)', 'Tanggal lahir pengurus', 'HP aktif untuk menerima kode OTP'],
    langkah: [
      { judul: 'Klik Buat Akun Baru', teks: 'Buka sipp.bpjsketenagakerjaan.go.id, lalu klik [[Buat Akun Baru]] di bawah kotak login.', lihat: 'Formulir pendaftaran yang meminta captcha, NPP, dan divisi.', foto: 's67', sorot: ['buat'] },
      { judul: 'Isi NPP perusahaan', teks: 'Isi captcha, NPP, dan divisi (000). Tekan Tab, tunggu nama perusahaan muncul di kotak abu-abu, lalu klik [[Next]].', lihat: 'Nama perusahaan Anda muncul sendiri di kotak abu-abu.', awas: 'Jangan klik [[Next]] sebelum kotak abu-abu terisi. Kalau kosong, SIPP menganggap masih ada langkah yang belum selesai.', foto: 's70', sorot: ['putih', 'abu', 'next'], trik: 'kotakAbu' },
      { judul: 'Buat email dan password login', teks: 'Isi email aktif milik perusahaan dan buat password, lalu klik [[Next]].', lihat: 'Formulir data pengurus.', awas: 'Password 8–50 karakter dan wajib ada huruf besar, huruf kecil, angka, dan simbol (misalnya ! @ #).', foto: 's71', sorot: ['isian', 'next'] },
      { judul: 'Isi data pengurus', teks: 'Isi captcha, nomor KPJ pengurus, tanggal lahir, dan nomor HP. Tekan Tab sampai nama muncul di kotak abu-abu, lalu klik [[Daftar]].', lihat: 'Kode OTP dikirim ke nomor HP yang Anda isi.', awas: 'Kotak abu-abu harus sudah terisi nama lengkap sebelum klik [[Daftar]].', foto: 's73', sorot: ['putih', 'abu', 'daftar'], trik: 'kotakAbu' },
      { judul: 'Masukkan kode OTP dari HP', teks: 'Masukkan kode OTP yang dikirim ke nomor HP tadi.', lihat: 'Email berisi link aktivasi akun SIPP dikirim ke email yang didaftarkan.', tanpaGambar: true },
      { judul: 'Klik link aktivasi di email', teks: 'Buka email yang didaftarkan, lalu klik link aktivasi akun SIPP.', lihat: 'Anda diarahkan untuk meminta persetujuan (approval) pengajuan akun.', awas: 'Email tidak ada di Kotak Masuk? Periksa folder Spam atau Promosi.', tanpaGambar: true },
      { judul: 'Minta persetujuan pembina', teks: 'Hubungi pembina BPJSTK perusahaan Anda agar pengajuan akun segera disetujui.', tanpaGambar: true, pembina: true }
    ],
    hasil: 'Setelah disetujui pembina, akun SIPP aktif dan bisa dipakai login.',
    gagal: [
      ['Muncul "NPP tersebut sudah terdaftar pada SIPP"', 'NPP ini sudah punya akun SIPP. Hubungi pembina BPJSTK perusahaan Anda dan sebutkan NPP-nya.', true],
      ['Kotak abu-abu tetap kosong', 'Periksa lagi angka NPP atau KPJ. Tekan Tab atau klik di luar kotak, lalu tunggu beberapa detik.'],
      ['Password ditolak', 'Pastikan minimal 8 karakter dan ada huruf besar, huruf kecil, angka, serta simbol.'],
      ['Kode OTP tidak masuk ke HP', 'Pastikan nomor HP yang diisi aktif dan ada sinyal, lalu tunggu beberapa saat.'],
      ['Email aktivasi tidak masuk', 'Periksa folder Spam atau Promosi di email.'],
      ['Sudah aktivasi tetapi belum bisa login', 'Pengajuan akun masih menunggu persetujuan pembina.', true]
    ],
    lanjut: 'login'
  },
  {
    id: 'login', judul: 'Login dan pilih perusahaan', ikon: 'lock', menit: 3,
    ringkas: 'Masuk dengan email, password, captcha, dan kode OTP.',
    kata: ['login', 'masuk', 'otp', 'captcha', 'pilih perusahaan', 'perusahaan binaan', 'ganti perusahaan'],
    sebelum: ['Email dan password akun SIPP', 'Akses ke kotak masuk email tersebut (untuk kode OTP)'],
    langkah: [
      { judul: 'Isi username, password, dan captcha', teks: 'Isi username (email terdaftar), password, dan angka captcha persis seperti gambar. Klik [[Login]].', lihat: 'Kotak kode OTP dengan hitung mundur 300 detik.', foto: 's03', sorot: ['isian', 'login'] },
      { judul: 'Masukkan kode OTP', teks: 'Buka email terdaftar, salin kode OTP, tempel di kotak, lalu klik [[Submit]].', lihat: 'Jendela Pilih Perusahaan Binaan, atau langsung halaman utama SIPP.', awas: 'Kode OTP berlaku 300 detik (5 menit). Bila habis, login ulang untuk mendapat kode baru.', foto: 's04', sorot: ['otp', 'submit'] },
      { judul: 'Pilih perusahaan', teks: 'Muncul bila akun memegang lebih dari satu perusahaan. Pilih NPP yang mau diurus, lalu klik [[Ok]].', lihat: 'Halaman utama SIPP dengan menu di sebelah kiri.', foto: 's07', sorot: ['pilih', 'ok'] },
      { judul: 'Halaman pertama', teks: 'Baca info terbaru di halaman FAQ Perubahan SIPP. Semua menu kerja ada di sebelah kiri.', foto: 's09', sorot: ['menu'] },
      { judul: 'Pindah ke perusahaan lain', teks: 'Untuk mengurus perusahaan lain, klik nama perusahaan di kanan atas, lalu pilih [[Pilih Perusahaan]].', lihat: 'Jendela Pilih Perusahaan Binaan muncul lagi.', foto: 's65', sorot: ['pilih'] }
    ],
    hasil: 'Anda masuk ke SIPP atas nama perusahaan yang dipilih.',
    gagal: [
      ['Kode OTP tidak masuk', 'Periksa folder Spam atau Promosi. Bila waktu 300 detik habis, login ulang untuk mendapat kode baru.'],
      ['Captcha selalu salah', 'Ketik ulang angkanya dengan teliti. Muat ulang halaman untuk mendapat captcha baru.'],
      ['Lupa password atau akun tidak bisa diakses', 'Hubungi pembina BPJSTK perusahaan Anda.', true]
    ],
    lanjut: 'kenali'
  },
  {
    id: 'kenali', judul: 'Kenali layar SIPP', ikon: 'home', menit: 3,
    ringkas: 'Menu, halaman Mutasi Data, dan dashboard periode.',
    kata: ['menu', 'dashboard', 'mutasi data', 'tampilan', 'kode paket', 'status'],
    sebelum: ['Sudah bisa login'],
    langkah: [
      { judul: 'Menu di sebelah kiri', teks: 'Yang paling sering dipakai: [[Mutasi Data]] (rekap bulanan), [[Monitoring]] (status bayar), [[Laporan]], [[Cetak Dokumen]] (kartu peserta), dan [[Pengaturan]] (data perusahaan).', foto: 's09', sorot: ['menu'] },
      { judul: 'Halaman Mutasi Data', teks: 'Kotak atas berisi kode tagihan dan total yang harus dibayar. Tabel di bawahnya berisi daftar bulan dengan status Draft, Finalisasi, atau Posting.', foto: 's10', sorot: ['kode', 'tambah'] },
      { judul: 'Dashboard periode', teks: 'Setelah membuka satu bulan, tampil jumlah karyawan, total upah, iuran per program, dan 6 tombol kerja: [[Tambah TK]], [[Upload TK NA]], [[Upload Upah]], [[Koreksi Data TK Masal]], [[Hitung Iuran]], [[Finalisasi]].', foto: 's16', sorot: ['kartu', 'tombol'] }
    ],
    hasil: 'Anda tahu letak menu dan tombol yang dipakai setiap bulan.',
    tips: [
      { jenis: 'info', judul: 'Arti kode paket', isi: 'KODE T = JKK, JKM. KODE L = JKK, JKM, JHT. KODE N = JKK, JKM, JHT, JP. Program yang diikuti menyesuaikan skala usaha perusahaan.' }
    ],
    gagal: [],
    lanjut: 'buka-bulan'
  },

  /* ===== B. REKAP DATA DAN IURAN BULANAN ===== */
  {
    id: 'buka-bulan', judul: 'Buka periode bulan baru', ikon: 'calendar', menit: 3,
    ringkas: 'Langkah pertama setiap bulan: Tambah Periode Pelaporan.',
    kata: ['tambah periode', 'periode pelaporan', 'bulan baru', 'awal bulan', 'copy upah', 'edit periode', 'perubahan data', 'tidak ada perubahan', 'jalur cepat'],
    sebelum: ['Catatan perubahan bulan ini: karyawan masuk, karyawan keluar, dan perubahan gaji'],
    langkah: [
      { judul: 'Klik Tambah Periode Pelaporan', teks: 'Di menu [[Mutasi Data]], klik [[Tambah Periode Pelaporan]]. SIPP otomatis menyalin data karyawan dan upah bulan lalu.', lihat: 'Pesan proses sedang berjalan, lengkap dengan hitung mundur.', foto: 's10', sorot: ['tambah'] },
      { judul: 'Tunggu hitung mundur', teks: 'Tunggu hitung mundur selesai, lalu klik [[Tambah Periode Pelaporan]] lagi untuk memuat pembaruan.', lihat: 'Bulan baru muncul paling atas dengan status Draft.', foto: 's12', sorot: ['tunggu'] },
      { judul: 'Klik Edit pada bulan baru', teks: 'Pada bulan baru (paling atas, status Draft), klik ikon [[Edit]].', lihat: 'Pengingat agar karyawan yang masih bekerja tetap terlindungi.', foto: 's13', sorot: ['draft', 'edit'] },
      { judul: 'Baca pengingat', teks: 'Baca pengingatnya, lalu klik [[OK]].', lihat: 'Pertanyaan "Apakah PK/BU ada perubahan data?"', foto: 's14', sorot: ['ok'] },
      {
        judul: 'Jawab: apakah ada perubahan data?', teks: 'Jawab sesuai keadaan bulan ini. Jawaban ini menentukan langkah Anda berikutnya.', foto: 's15', sorot: ['ya', 'tidak'],
        cabang: [
          { judul: 'Tidak ada perubahan', isi: 'Klik [[Tidak]]. Hitung iuran langsung berjalan satu kali. Tunggu hitung mundur selesai, klik [[Hitung Iuran]] sekali lagi, lalu [[Finalisasi]].', ke: [['Lanjut: Hitung iuran', 'hitung-iuran']] },
          { judul: 'Ada perubahan', isi: 'Klik [[Ya]], lalu catat perubahannya. Setelah semua dicatat, klik [[Hitung Iuran]].', ke: [['Karyawan masuk', 'karyawan-masuk'], ['Karyawan keluar', 'karyawan-keluar'], ['Gaji berubah', 'ubah-upah']] }
        ]
      }
    ],
    hasil: 'Periode bulan baru terbuka dan siap diolah.',
    tips: [
      { jenis: 'trik', judul: 'Bayar beberapa bulan sekaligus', isi: 'Tambah periode satu per satu sampai bulan terakhir yang mau dibayar, dan selesaikan Finalisasi di setiap bulan. Total tagihan otomatis menjumlahkan semua bulan yang sudah difinalisasi, jadi cukup bayar sekali dengan kode iuran yang sama.' }
    ],
    gagal: [
      ['Bulan baru belum muncul', 'Prosesnya masih berjalan. Tunggu hitung mundur selesai, lalu klik ulang tombolnya.']
    ],
    lanjut: 'karyawan-masuk'
  },
  {
    id: 'karyawan-masuk', judul: 'Daftarkan karyawan baru', ikon: 'userPlus', menit: 7, latihan: 'karyawan-masuk',
    ringkas: 'Tambah TK satu per satu lewat formulir.',
    kata: ['tambah tk', 'karyawan baru', 'pegawai baru', 'pekerja baru', 'daftar karyawan', 'individu', 'kpj', 'nik', 'rekrut'],
    sebelum: ['NIK, nama, dan tanggal lahir sesuai KTP', 'Status pegawai (tetap/kontrak), tanggal mulai kerja, dan tanggal akhir kontrak bila kontrak', 'Upah sebulan dan lokasi kerja', 'Status kawin, nomor HP, dan email karyawan bila ada'],
    langkah: [
      { judul: 'Klik Tambah TK', teks: 'Di dashboard periode, klik [[Tambah TK]].', lihat: 'Pernyataan pendaftaran dan pilihan cara menambah karyawan.', foto: 's16', sorot: ['tambah'] },
      { judul: 'Centang Saya setuju dan pilih Tambah Individu', teks: 'Centang [[Saya setuju]], pilih [[TAMBAH INDIVIDU]], lalu klik [[Pilih]].', lihat: 'Formulir NIK, nama, dan tanggal lahir.', awas: 'Daftarkan karyawan sejak hari pertama bekerja. Bila terjadi kecelakaan kerja atau meninggal sebelum didaftarkan, biayanya ditanggung pemberi kerja.', foto: 's25', sorot: ['setuju', 'individu', 'pilih'] },
      { judul: 'Isi NIK, nama, dan tanggal lahir', teks: 'Pilih WNI, isi NIK, nama, tanggal lahir, dan captcha, lalu klik [[Daftar]].', lihat: 'Pernyataan bahwa data yang disampaikan benar.', awas: 'Kotak "Tenaga kerja sudah pernah menjadi peserta" boleh dibiarkan kosong, SIPP akan membuat KPJ baru. Kalau dicentang, KPJ lama wajib diisi.', foto: 's26', sorot: ['centang', 'isian', 'daftar'] },
      { judul: 'Klik Setuju', teks: 'Baca pernyataannya, lalu klik [[Setuju]].', lihat: 'Formulir profil karyawan. Kotak abu-abu sudah terisi otomatis.', foto: 's27', sorot: ['setuju'] },
      { judul: 'Lengkapi profil karyawan', teks: 'Kotak abu-abu sudah terisi otomatis. Cukup isi kotak putih: status pegawai, tanggal mulai kerja, akhir kontrak (bila kontrak), lokasi kerja, dan upah.', foto: 's28', sorot: ['isi'] },
      { judul: 'Isi status kawin, lalu Lanjut', teks: 'Isi status kawin, kode pos, nomor HP, dan email bila ada, lalu klik [[Lanjut]].', lihat: 'Pernyataan persetujuan sekali lagi.', foto: 's29', sorot: ['kawin', 'lanjut'] },
      { judul: 'Klik Setuju sekali lagi', teks: 'Klik [[Setuju]] untuk menyimpan data karyawan.', foto: 's30', sorot: ['setuju'] },
      { judul: 'Cek di daftar Peserta Baru', teks: 'Ubah pilihan daftar menjadi [[Peserta Baru]] untuk memastikan karyawan tadi sudah masuk.', lihat: 'Karyawan tadi muncul tanpa nomor KPJ. Nomor KPJ terbit setelah iuran bulan ini berstatus Posting.', foto: 's32', sorot: ['filter', 'baris'] }
    ],
    hasil: 'Karyawan baru tercatat di bulan ini dan ikut dihitung saat Hitung Iuran.',
    tips: [
      { jenis: 'info', judul: 'Tidak tahu nomor KPJ lama?', isi: 'Tidak apa-apa. Biarkan kotak "pernah menjadi peserta" tidak dicentang. SIPP akan membuat nomor KPJ baru.' }
    ],
    gagal: [
      ['NIK ditolak atau tidak valid', 'Sejak 16 Maret 2026, karyawan WNI wajib didaftarkan dengan NIK yang valid. Cocokkan lagi dengan KTP atau KK. Bila tetap ditolak, hubungi pembina.', true],
      ['Salah memasukkan karyawan', 'Hapus dari daftar Peserta Baru, lalu daftarkan ulang. Lihat panduan "Hapus karyawan baru yang salah input".'],
      ['Mau mendaftarkan banyak karyawan sekaligus', 'Pendaftaran massal lewat upload dibantu pembina.', true]
    ],
    lanjut: 'karyawan-keluar'
  },
  {
    id: 'karyawan-keluar', judul: 'Nonaktifkan karyawan yang keluar', ikon: 'userX', menit: 3, latihan: 'karyawan-keluar',
    ringkas: 'Untuk karyawan resign, PHK, habis kontrak, pensiun, atau meninggal.',
    kata: ['nonaktif', 'non aktif', 'resign', 'keluar', 'berhenti', 'phk', 'pensiun', 'meninggal', 'habis kontrak', 'mengundurkan diri', 'tk na'],
    sebelum: ['Nama karyawan dan alasan keluar'],
    langkah: [
      { judul: 'Buka menu aksi karyawan', teks: 'Cari nama karyawan (pakai kotak [[PENCARIAN]] bila daftarnya panjang), lalu klik ikon aksi merah di ujung barisnya.', lihat: 'Menu kecil berisi Detil Tenaga Kerja, Edit Upah, Edit Profil, dan Nonaktif.', foto: 's17', sorot: ['aksi'] },
      { judul: 'Pilih Nonaktif', teks: 'Klik [[Nonaktif]].', lihat: 'Pertanyaan "Apakah anda yakin?"', foto: 's18', sorot: ['nonaktif'] },
      { judul: 'Konfirmasi', teks: 'Pastikan karyawan ini tidak dalam status meninggal dunia di bulan pelaporan, lalu klik [[Ya!]].', lihat: 'Daftar pilihan Sebab Non Aktif.', foto: 's19', sorot: ['ya'] },
      { judul: 'Pilih sebab nonaktif', teks: 'Pilih sebab yang sesuai, misalnya Mengundurkan Diri, PHK, Berakhir Kontrak, Usia Pensiun, atau Meninggal Dunia.', lihat: 'Pesan Sukses beserta sebab nonaktif yang dipilih.', foto: 's20', sorot: ['sebab'] },
      { judul: 'Klik OK', teks: 'Klik [[OK]].', foto: 's21', sorot: ['ok'] },
      { judul: 'Cek di daftar Peserta Nonaktif', teks: 'Ubah pilihan daftar menjadi [[Peserta Nonaktif]] untuk memastikan.', lihat: 'Karyawan tadi ada di daftar Peserta Nonaktif.', foto: 's23', sorot: ['filter'] }
    ],
    hasil: 'Karyawan tidak lagi dihitung iurannya mulai bulan ini.',
    tips: [
      { jenis: 'awas', judul: 'PHK dan perselisihan hubungan industrial', isi: 'Untuk dua alasan ini, SIPP mewajibkan unggah dokumen pendukung sebelum Hitung Iuran dan Finalisasi.' }
    ],
    gagal: [
      ['Salah menonaktifkan karyawan', 'Bisa dibatalkan dari daftar Peserta Nonaktif. Lihat panduan "Batalkan status nonaktif".'],
      ['Karyawan meninggal dunia', 'Pilih sebab Meninggal Dunia. SIPP akan meminta tambahan data kontak. Hubungi pembina agar klaim untuk ahli waris bisa dibantu.', true],
      ['Banyak karyawan keluar sekaligus', 'Nonaktif massal lewat upload dibantu pembina.', true]
    ],
    lanjut: 'ubah-upah'
  },
  {
    id: 'ubah-upah', judul: 'Ubah upah karyawan', ikon: 'wallet', menit: 2,
    ringkas: 'Edit upah per orang bila gaji naik atau turun.',
    kata: ['upah', 'gaji', 'gaji naik', 'kenaikan gaji', 'edit upah', 'ubah upah', 'rapel', 'umk'],
    sebelum: ['Upah baru karyawan', 'Rapel (selisih upah bulan sebelumnya) bila ada'],
    langkah: [
      { judul: 'Pilih Edit Upah', teks: 'Klik ikon aksi merah pada karyawan yang gajinya berubah, lalu pilih [[Edit Upah]].', lihat: 'Kotak isian upah dan rapel.', foto: 's84', sorot: ['edit'] },
      { judul: 'Isi upah baru, lalu Simpan', teks: 'Isi upah baru. Kolom Rapel diisi kekurangan upah yang dibayar belakangan, atau 0 bila tidak ada. Klik [[Simpan]].', foto: 's85', sorot: ['isian', 'simpan'] }
    ],
    hasil: 'Upah baru dipakai saat Hitung Iuran.',
    gagal: [
      ['Bulan ini sudah difinalisasi', 'Selama belum dibayar, batalkan finalisasi dulu, ubah upahnya, lalu hitung dan finalisasi lagi.'],
      ['Upah banyak karyawan berubah sekaligus', 'Upload upah massal dibantu pembina.', true]
    ],
    lanjut: 'hitung-iuran'
  },
  {
    id: 'hitung-iuran', judul: 'Hitung iuran', ikon: 'calc', menit: 2,
    ringkas: 'Klik Hitung Iuran, tunggu hitung mundur, lalu klik sekali lagi.',
    kata: ['hitung iuran', 'hitung', 'total iuran', 'tagihan', 'premi', 'hitung mundur', 'finalisasi tidak aktif'],
    sebelum: ['Semua perubahan bulan ini sudah dicatat'],
    langkah: [
      { judul: 'Klik Hitung Iuran', teks: 'Setelah semua perubahan dicatat, klik [[Hitung Iuran]].', lihat: 'Pesan bahwa proses hitung sedang berjalan.', awas: 'Tadi menjawab [[Tidak]] (tidak ada perubahan)? Langkah ini sudah berjalan otomatis, langsung ke langkah 2.', foto: 's16', sorot: ['hitung'] },
      { judul: 'Tunggu hitung mundur', teks: 'Klik [[OK]], lalu tunggu hitung mundur di atas tombol sampai selesai.', foto: 's31', sorot: ['tunggu', 'ok'] },
      { judul: 'Klik Hitung Iuran sekali lagi', teks: 'Setelah hitung mundur habis, klik [[Hitung Iuran]] sekali lagi.', lihat: 'Pesan Berhasil, dan tombol [[Finalisasi]] menjadi aktif.', foto: 's33', sorot: ['ok', 'hitung'] }
    ],
    hasil: 'Ringkasan iuran di bagian atas halaman sudah sesuai data terbaru.',
    gagal: [
      ['Tombol Finalisasi masih abu-abu', 'Hitung mundur belum selesai, atau Hitung Iuran belum diklik untuk kedua kalinya.'],
      ['Ada karyawan dengan NIK tidak valid', 'Finalisasi perlu persetujuan pembina.', true]
    ],
    lanjut: 'finalisasi'
  },
  {
    id: 'finalisasi', judul: 'Finalisasi & ambil kode iuran', ikon: 'check', menit: 2, latihan: 'finalisasi-bayar',
    ringkas: 'Periksa ringkasan, finalisasi, kode iuran terbit.',
    kata: ['finalisasi', 'kode iuran', 'kode bayar', 'kode tagihan', 'kode pembayaran', 'billing', 'periode bulan bayar'],
    sebelum: ['Hitung Iuran sudah berhasil'],
    langkah: [
      { judul: 'Klik Finalisasi', teks: 'Di dashboard periode, klik [[Finalisasi]].', lihat: 'Ringkasan perubahan bulan ini.', foto: 's33', sorot: ['final'] },
      { judul: 'Periksa ringkasan', teks: 'Cocokkan ringkasan: A karyawan aktif, B penambahan, C pengurangan, D perubahan upah. Bila sesuai, klik [[Finalisasi]].', lihat: 'Pertanyaan konfirmasi.', awas: 'Kolom Periode Bulan Bayar biarkan 1.', foto: 's34', sorot: ['periode', 'ringkas', 'final'] },
      { judul: 'Konfirmasi', teks: 'Klik [[Ya]].', foto: 's35', sorot: ['ya'] },
      { judul: 'Klik OK', teks: 'Klik [[OK]].', lihat: 'Kode pembayaran dan total iuran.', foto: 's36', sorot: ['ok'] },
      { judul: 'Catat kode pembayaran', teks: 'Catat kode pembayaran yang tampil. Kode inilah yang dimasukkan saat membayar.', foto: 's37', sorot: ['kode'] }
    ],
    hasil: 'Status bulan ini berubah menjadi Finalisasi.',
    tips: [
      { jenis: 'trik', judul: 'Pola kode iuran', isi: 'Untuk NPP yang semuanya angka, kode iuran = angka 4 + NPP + 000. Contoh: NPP 12345678 → kode 412345678000. NPP yang mengandung huruf (misalnya NN04005) memakai pola lain, jadi lihat kodenya di SIPP.' },
      { jenis: 'info', judul: 'Masih bisa dibatalkan', isi: 'Selama belum dibayar, finalisasi bisa dibatalkan bila ternyata ada data yang salah.' }
    ],
    gagal: [
      ['Ternyata ada data yang salah', 'Bila belum dibayar, batalkan finalisasi. Lihat panduan "Batalkan finalisasi".'],
      ['Sudah dibayar lalu ada data yang salah', 'Hubungi pembina.', true]
    ],
    lanjut: 'bayar'
  },
  {
    id: 'bayar', judul: 'Bayar iuran', ikon: 'card', menit: 5, latihan: 'finalisasi-bayar',
    ringkas: 'Dari tombol Pembayaran di SIPP, lalu bayar dengan QRIS atau kanal lain.',
    kata: ['bayar', 'pembayaran', 'qris', 'transfer', 'metode pembayaran', 'bank', 'e-wallet', 'detil tagihan', 'jatuh tempo', 'denda'],
    sebelum: ['Bulan ini sudah difinalisasi', 'Aplikasi bank atau e-wallet yang mendukung QRIS'],
    langkah: [
      { judul: 'Klik Pembayaran', teks: 'Di halaman [[Mutasi Data]], kotak tagihan kini berisi total. Klik [[Pembayaran]]. Tombol [[Detil Tagihan]] untuk mengunduh rinciannya.', lihat: 'Halaman Konfirmasi Pembayaran di situs BPJS Ketenagakerjaan.', foto: 's74', sorot: ['bayar', 'detil'] },
      { judul: 'Periksa, lalu pilih metode', teks: 'Cocokkan nama perusahaan, bulan, dan total, lalu klik [[Pilih Metode Pembayaran]].', lihat: 'Daftar metode bayar: QRIS, internet banking, mobile banking, dan bank kerjasama.', foto: 's78', sorot: ['rincian', 'metode'] },
      { judul: 'Pilih QRIS', teks: 'Pilih [[QRIS]]. QRIS bisa dibayar dari aplikasi bank atau e-wallet mana pun.', foto: 's79', sorot: ['qris'] },
      { judul: 'Klik Bayar', teks: 'Klik [[Bayar]].', lihat: 'Kode QR untuk dipindai.', foto: 's80', sorot: ['bayar'] },
      { judul: 'Pindai QR, lalu cek status', teks: 'Pindai QR dengan aplikasi bank atau e-wallet dan selesaikan pembayaran, lalu klik [[Check Status Bayar]].', foto: 's83', sorot: ['cek'] },
      { judul: 'Bayar dari HP yang sama?', teks: 'Simpan tangkapan layar QR, lalu unggah dari galeri di aplikasi bank atau e-wallet. Panduan bergambarnya ada di JagaPekerja.', tautan: { label: 'Panduan bayar iuran dengan QRIS', url: 'BAYAR' } }
    ],
    hasil: 'Pembayaran diterima. Status bulan ini akan berubah menjadi Posting.',
    tips: [
      { jenis: 'awas', judul: 'Bayar tepat waktu', isi: 'Bayar paling lambat tanggal 15 bulan berikutnya. Keterlambatan dikenai denda 2% per bulan.', sumber: 'Dikonfirmasi BPJS Ketenagakerjaan KC Pamekasan, 22 Nov 2026' },
      { jenis: 'info', judul: 'Pastikan kode iuran sudah ditetapkan', isi: 'Untuk memastikan pembayaran iuran lancar, mohon dipastikan kode iuran telah ditetapkan melalui EPS atau telah difinalisasi melalui SIPP. Kode iuran ini berlaku untuk perusahaan (Penerima Upah) dan sama persis dengan kode di SIPP.' },
      { jenis: 'trik', judul: 'Bayar beberapa bulan sekaligus', isi: 'Finalisasi semua bulan yang mau dibayar lebih dulu. Total tagihan menjumlahkan semua bulan itu, jadi cukup bayar sekali.' }
    ],
    gagal: [
      ['Nominal di kanal bayar berbeda', 'Jangan dibayar dulu. Cek total di kotak tagihan halaman Mutasi Data. Bila ada beberapa bulan yang sudah difinalisasi, totalnya memang dijumlahkan.'],
      ['Sudah bayar tetapi status belum berubah', 'Simpan bukti bayar dan cek menu Monitoring. Bila tetap belum PAID, hubungi pembina.', true]
    ],
    lanjut: 'cek-bayar'
  },

  /* ===== C. KALAU SALAH INPUT ===== */
  {
    id: 'batal-finalisasi', judul: 'Batalkan finalisasi', ikon: 'undo', menit: 2,
    ringkas: 'Membuka lagi data bulan ini selama belum dibayar.',
    kata: ['batal finalisasi', 'batalkan', 'salah finalisasi', 'buka lagi', 'koreksi'],
    sebelum: ['Iuran bulan ini belum dibayar'],
    langkah: [
      { judul: 'Klik Batal', teks: 'Di [[Mutasi Data]], cari bulan berstatus Finalisasi, lalu klik [[Batal]].', lihat: 'Pertanyaan konfirmasi.', awas: 'Finalisasi hanya bisa dibatalkan sebelum iuran dibayar.', foto: 's38', sorot: ['status', 'batal'] },
      { judul: 'Konfirmasi', teks: 'Klik [[Ya]].', foto: 's39', sorot: ['ya'] },
      { judul: 'Status kembali Draft', teks: 'Status kembali Draft dan kode tagihan dikosongkan. Perbaiki data lewat [[Edit]], lalu [[Hitung Iuran]] dan [[Finalisasi]] lagi.', foto: 's40', sorot: ['draft'] }
    ],
    hasil: 'Data bulan ini bisa diubah lagi.',
    gagal: [['Sudah telanjur dibayar', 'Finalisasi tidak bisa dibatalkan setelah dibayar. Hubungi pembina.', true]],
    lanjut: 'hitung-iuran'
  },
  {
    id: 'hapus-tk-baru', judul: 'Hapus karyawan baru yang salah input', ikon: 'trash', menit: 1,
    ringkas: 'Untuk karyawan yang baru didaftarkan bulan ini.',
    kata: ['hapus', 'salah input', 'salah daftar', 'hapus karyawan', 'peserta baru'],
    sebelum: ['Bulan ini masih berstatus Draft'],
    langkah: [
      { judul: 'Pilih Peserta Baru, klik ikon hapus', teks: 'Ubah pilihan daftar menjadi [[Peserta Baru]], lalu klik ikon hapus pada karyawan yang salah input.', lihat: 'Pertanyaan konfirmasi.', foto: 's32', sorot: ['filter', 'hapus'] },
      { judul: 'Konfirmasi', teks: 'Klik [[Ya!]].', foto: 's41', sorot: ['ya'] },
      { judul: 'Klik OK', teks: 'Klik [[OK]]. Setelah itu daftarkan ulang karyawan dengan data yang benar bila perlu.', foto: 's42', sorot: ['ok'] }
    ],
    hasil: 'Data karyawan baru tadi terhapus. Daftarkan ulang dengan data yang benar bila perlu.',
    gagal: [], lanjut: 'karyawan-masuk'
  },
  {
    id: 'batal-nonaktif', judul: 'Batalkan status nonaktif', ikon: 'undo', menit: 1,
    ringkas: 'Untuk karyawan yang terlanjur dinonaktifkan bulan ini.',
    kata: ['batal nonaktif', 'salah nonaktif', 'aktifkan lagi', 'peserta nonaktif'],
    sebelum: ['Bulan ini masih berstatus Draft'],
    langkah: [
      { judul: 'Pilih Peserta Nonaktif, klik ikon hapus', teks: 'Ubah pilihan daftar menjadi [[Peserta Nonaktif]], lalu klik ikon hapus pada karyawan yang salah dinonaktifkan.', lihat: 'Pertanyaan konfirmasi.', foto: 's43', sorot: ['filter', 'hapus'] },
      { judul: 'Konfirmasi', teks: 'Klik [[Ya!]].', foto: 's44', sorot: ['ya'] },
      { judul: 'Klik OK', teks: 'Klik [[OK]].', foto: 's45', sorot: ['ok'] }
    ],
    hasil: 'Karyawan kembali aktif dan ikut dihitung iurannya.',
    gagal: [], lanjut: 'hitung-iuran'
  },

  /* ===== D. SETELAH BAYAR ===== */
  {
    id: 'cek-bayar', judul: 'Cek status bayar & cetak bukti', ikon: 'chart', menit: 2,
    ringkas: 'Lewat menu Monitoring.',
    kata: ['monitoring', 'status bayar', 'paid', 'unpaid', 'lunas', 'bukti bayar', 'posting', 'channel'],
    sebelum: ['Sudah membayar'],
    langkah: [
      { judul: 'Buka Monitoring', teks: 'Buka menu [[Monitoring]]. Status PAID berarti pembayaran sudah diterima. Kolom Channel menunjukkan cara bayarnya.', foto: 's50', sorot: ['menu', 'status'] },
      { judul: 'Klik tanda +, lalu Cetak', teks: 'Klik tanda [[+]] pada bulan yang dibayar, lalu klik [[Cetak]].', lihat: 'Bukti bayar berstatus PAID.', foto: 's51', sorot: ['plus', 'cetak'] },
      { judul: 'Bukti bayar terbuka', teks: 'Simpan atau cetak bukti bayar untuk arsip perusahaan.', foto: 's52', sorot: ['paid'] }
    ],
    hasil: 'Status bulan itu di Mutasi Data menjadi Posting, dan nomor KPJ karyawan baru terbit.',
    gagal: [['Sudah bayar tetapi belum PAID', 'Simpan bukti bayar. Bila tetap belum berubah, hubungi pembina.', true]],
    lanjut: 'laporan'
  },
  {
    id: 'laporan', judul: 'Unduh laporan', ikon: 'file', menit: 2,
    ringkas: 'F1A, F1B, F2, dan laporan lain untuk arsip.',
    kata: ['laporan', 'f1a', 'f1b', 'f2', 'rincian iuran', 'jkp', 'usia pensiun', 'arsip'],
    sebelum: ['Bulan laporan yang dibutuhkan'],
    langkah: [
      { judul: 'Pilih jenis laporan', teks: 'Di menu [[Laporan]], pilih jenis laporan: F1A (TK baru), F1B (TK keluar), atau F2 (rincian iuran). Ada juga daftar TK eligible JKP, status hubungan kerja, dan pemberitahuan usia pensiun.', foto: 's54', sorot: ['jenis'] },
      { judul: 'Pilih bulan', teks: 'Pilih bulan laporan.', foto: 's55', sorot: ['bulan'] },
      { judul: 'Klik Download', teks: 'Klik [[Download]].', foto: 's56', sorot: ['download'] }
    ],
    hasil: 'File laporan tersimpan di perangkat Anda.',
    gagal: [], lanjut: 'kartu'
  },
  {
    id: 'kartu', judul: 'Cetak kartu peserta digital', ikon: 'idcard', menit: 3,
    ringkas: 'Unduh atau kirim kartu ke email.',
    kata: ['kartu', 'kartu peserta', 'kartu digital', 'cetak kartu', 'kpj karyawan', 'cetak dokumen'],
    sebelum: ['Karyawan sudah punya nomor KPJ (status Posting)'],
    langkah: [
      { judul: 'Buka Cetak Dokumen, pilih karyawan', teks: 'Di menu [[Cetak Dokumen]] tab [[Cetak Kartu]], klik [[Pilih]] pada karyawan, atau [[Cetak Semua]].', lihat: 'Karyawan terpilih ditandai centang hijau.', foto: 's57', sorot: ['tab', 'pilih'] },
      { judul: 'Klik Lanjut', teks: 'Klik [[Lanjut]].', foto: 's58', sorot: ['terpilih', 'lanjut'] },
      { judul: 'Download atau kirim email', teks: 'Pilih unduh kartu atau kirim lewat email.', foto: 's59', sorot: ['unduh'] }
    ],
    hasil: 'Kartu peserta digital siap dibagikan ke karyawan.',
    gagal: [], lanjut: null
  },

  /* ===== E. DATA PERUSAHAAN ===== */
  {
    id: 'profil', judul: 'Ubah profil & kontak perusahaan', ikon: 'building', menit: 3,
    ringkas: 'Alamat, telepon, dan kontak pengurus.',
    kata: ['profil', 'alamat', 'kontak', 'telepon', 'email perusahaan', 'pengurus', 'pk/bu'],
    sebelum: ['Data alamat dan kontak terbaru'],
    langkah: [
      { judul: 'Buka Pengaturan → Profil PK/BU', teks: 'Buka [[Pengaturan]], lalu [[Profil PK/BU]]. Ada tiga tab: Profil PK/BU (alamat, telepon, email), Kontak PK/BU (pengurus), dan Koreksi Data PK/BU & Program.', foto: 's61', sorot: ['tab'] },
      { judul: 'Ubah data, lalu Simpan', teks: 'Ubah data yang perlu, lalu klik [[Simpan]]. Contoh di tab Kontak PK/BU: perbarui nama, jabatan, HP, dan email pengurus.', foto: 's62', sorot: ['simpan'] }
    ],
    hasil: 'Data profil dan kontak perusahaan diperbarui.',
    gagal: [], lanjut: 'koreksi-aset'
  },
  {
    id: 'koreksi-aset', judul: 'Koreksi aset, omset & program', ikon: 'scale', menit: 3,
    ringkas: 'Perlu persetujuan pembina.',
    kata: ['aset', 'omset', 'skala usaha', 'program', 'mikro', 'kecil', 'menengah', 'koreksi data perusahaan'],
    sebelum: ['Nilai aset bersih dan omset tahunan per 31 Desember tahun lalu'],
    langkah: [
      { judul: 'Isi aset, omset, dan program, lalu Simpan', teks: 'Di tab [[Koreksi Data PK/BU & Program]], isi aset, omset, dan program, lalu klik [[Simpan]].', lihat: 'Skala usaha menyesuaikan otomatis setelah disetujui pembina.', foto: 's64', sorot: ['catatan', 'simpan'] }
    ],
    hasil: 'Perubahan diterapkan setelah disetujui pembina.',
    gagal: [['Perubahan belum diterapkan', 'Perubahan di tab ini menunggu persetujuan pembina.', true]],
    lanjut: 'tambah-pkbu'
  },
  {
    id: 'tambah-pkbu', judul: 'Tambah perusahaan binaan ke akun', ikon: 'plusBox', menit: 3,
    ringkas: 'Satu akun SIPP untuk beberapa NPP.',
    kata: ['tambah perusahaan', 'tambah npp', 'pk/bu binaan', 'perusahaan binaan', 'banyak npp', 'cabang'],
    sebelum: ['NPP perusahaan yang mau ditambahkan (divisi 000)'],
    langkah: [
      { judul: 'Buka Pengaturan → Tambah PK/BU', teks: 'Buka [[Pengaturan]], lalu [[Tambah PK/BU]].', foto: 's46', sorot: ['menu'] },
      { judul: 'Isi captcha, NPP, dan divisi', teks: 'Isi captcha, NPP, dan divisi. Tekan Tab sampai nama perusahaan muncul di kotak abu-abu, lalu klik [[Simpan]].', awas: 'Jangan klik [[Simpan]] sebelum kotak abu-abu terisi.', foto: 's48', sorot: ['isian', 'abu', 'simpan'], trik: 'kotakAbu' },
      { judul: 'Minta persetujuan pembina', teks: 'Tanpa OTP dan tanpa link aktivasi. Cukup hubungi pembina agar penambahan NPP disetujui.', foto: 's49', sorot: ['pesan'], pembina: true }
    ],
    hasil: 'Setelah disetujui, perusahaan muncul di daftar Pilih Perusahaan.',
    gagal: [['Belum muncul di Pilih Perusahaan', 'Penambahan menunggu persetujuan pembina.', true]],
    lanjut: null
  }
];

/* ---------------- MODE LATIHAN (foto asli + area klik) ---------------- */
SIPP.latihan = [
  {
    id: 'jalur-cepat', judul: 'Bulan tanpa perubahan (jalur cepat)', tutorial: 'buka-bulan',
    skenario: 'Bulan ini tidak ada karyawan masuk, keluar, atau perubahan gaji. Buka periode baru sampai hitung iuran berhasil.',
    langkah: [
      { foto: 's10', sorot: 'tambah', tugas: 'Buka periode bulan baru.', petunjuk: 'Cari tombol untuk menambah periode pelaporan.' },
      { foto: 's13', sorot: 'edit', tugas: 'Bulan baru sudah muncul berstatus Draft. Masuk untuk mengolahnya.', petunjuk: 'Tombol kecil di kolom Action pada baris paling atas.' },
      { foto: 's14', sorot: 'ok', tugas: 'Baca pengingatnya, lalu lanjutkan.', petunjuk: 'Tutup pemberitahuan.' },
      { foto: 's15', sorot: 'tidak', tugas: 'Bulan ini tidak ada perubahan data. Jawab pertanyaannya.', petunjuk: 'Tidak ada perubahan berarti jawabannya Tidak.' },
      { foto: 's31', sorot: 'ok', tugas: 'Hitung iuran berjalan otomatis. Tutup pemberitahuannya.', petunjuk: 'Klik OK, lalu tunggu hitung mundur.' },
      { foto: 's16', sorot: 'hitung', tugas: 'Hitung mundur sudah selesai. Apa yang diklik sekarang?', petunjuk: 'Klik Hitung Iuran sekali lagi.' }
    ],
    selesai: { foto: 's33', teks: 'Hitung iuran berhasil dan tombol Finalisasi aktif. Lanjutkan dengan latihan Finalisasi & bayar.' }
  },
  {
    id: 'karyawan-masuk', judul: 'Daftarkan karyawan baru', tutorial: 'karyawan-masuk',
    skenario: 'Rina mulai bekerja bulan ini. Dia tidak ingat nomor KPJ lamanya. Daftarkan Rina di SIPP.',
    langkah: [
      { foto: 's16', sorot: 'tambah', tugas: 'Mulai mendaftarkan karyawan baru.', petunjuk: 'Tombol pertama dari enam tombol kerja.' },
      { foto: 's25', sorot: 'setuju', tugas: 'Baca pernyataannya, lalu setujui.', petunjuk: 'Centang kotak Saya setuju.' },
      { foto: 's25', sorot: 'individu', tugas: 'Rina hanya satu orang. Pilih cara yang sesuai.', petunjuk: 'Tambah Individu.' },
      { foto: 's25', sorot: 'pilih', tugas: 'Lanjutkan.', petunjuk: 'Tombol hijau Pilih.' },
      { foto: 's26', sorot: 'daftar', tugas: 'NIK, nama, tanggal lahir, dan captcha sudah diisi. Rina tidak ingat KPJ lamanya, jadi kotak "pernah menjadi peserta" dibiarkan kosong. Kirim.', petunjuk: 'Tombol Daftar di kanan bawah.' },
      { foto: 's27', sorot: 'setuju', tugas: 'Setujui pernyataan data.', petunjuk: 'Tombol hijau.' },
      { foto: 's29', sorot: 'lanjut', tugas: 'Profil Rina sudah lengkap. Lanjutkan.', petunjuk: 'Tombol biru di kanan bawah.' },
      { foto: 's30', sorot: 'setuju', tugas: 'Setujui sekali lagi.', petunjuk: 'Tombol hijau.' }
    ],
    selesai: { foto: 's32', teks: 'Rina tercatat di daftar Peserta Baru. Nomor KPJ-nya terbit setelah iuran bulan ini berstatus Posting.' }
  },
  {
    id: 'karyawan-keluar', judul: 'Nonaktifkan karyawan yang resign', tutorial: 'karyawan-keluar',
    skenario: 'Karyawan di baris pertama mengundurkan diri bulan ini. Nonaktifkan dia.',
    langkah: [
      { foto: 's17', sorot: 'aksi', tugas: 'Buka menu untuk karyawan di baris pertama.', petunjuk: 'Ikon merah di kolom Action.' },
      { foto: 's18', sorot: 'nonaktif', tugas: 'Pilih tindakan yang sesuai.', petunjuk: 'Nonaktif, paling bawah.' },
      { foto: 's19', sorot: 'ya', tugas: 'Karyawan ini tidak meninggal dunia. Konfirmasi.', petunjuk: 'Tombol biru Ya!' },
      { foto: 's20', sorot: 'sebab', tugas: 'Pilih sebab: mengundurkan diri.', petunjuk: 'Klik pada daftar pilihan sebab.' },
      { foto: 's21', sorot: 'ok', tugas: 'Selesaikan.', petunjuk: 'Tombol OK.' }
    ],
    selesai: { foto: 's23', teks: 'Karyawan tercatat di daftar Peserta Nonaktif dan tidak lagi dihitung iurannya bulan ini.' }
  },
  {
    id: 'finalisasi-bayar', judul: 'Finalisasi & bayar', tutorial: 'finalisasi',
    skenario: 'Hitung iuran bulan ini sudah berhasil. Finalisasi, lalu bayar dengan QRIS.',
    langkah: [
      { foto: 's33', sorot: 'final', tugas: 'Tombol Finalisasi sudah aktif. Lanjutkan.', petunjuk: 'Tombol paling kanan.' },
      { foto: 's34', sorot: 'final', tugas: 'Ringkasan sudah sesuai dan Periode Bulan Bayar tetap 1. Lanjutkan.', petunjuk: 'Tombol biru di kanan bawah.' },
      { foto: 's35', sorot: 'ya', tugas: 'Konfirmasi.', petunjuk: 'Tombol biru Ya.' },
      { foto: 's36', sorot: 'ok', tugas: 'Selesaikan.', petunjuk: 'Tombol OK.' },
      { foto: 's74', sorot: 'bayar', tugas: 'Kode tagihan sudah terbit. Mulai membayar.', petunjuk: 'Tombol Pembayaran di kotak tagihan.' },
      { foto: 's78', sorot: 'metode', tugas: 'Data tagihan sudah cocok. Pilih cara bayar.', petunjuk: 'Tombol biru Pilih Metode Pembayaran.' },
      { foto: 's79', sorot: 'qris', tugas: 'Bayar dengan QRIS.', petunjuk: 'Baris QRIS di bagian Pembayaran Instan.' },
      { foto: 's80', sorot: 'bayar', tugas: 'Buat kode QR-nya.', petunjuk: 'Tombol hijau Bayar.' },
      { foto: 's83', sorot: 'cek', tugas: 'QR sudah dipindai dan dibayar dari aplikasi bank. Pastikan pembayarannya masuk.', petunjuk: 'Tombol hijau di bawah QR.' }
    ],
    selesai: { foto: null, teks: 'Pembayaran tercatat. Cek menu Monitoring: status PAID, lalu bulan ini berubah menjadi Posting.' }
  },
  { id: 'kotak-abu', judul: 'Trik kotak abu-abu', jenis: 'simulasi', tutorial: 'buat-akun', skenario: 'Tambahkan perusahaan dengan NPP 12345678 ke akun SIPP Anda.' }
];

/* ---------------- PEMECAH MASALAH ---------------- */
SIPP.masalah = {
  'akar': { tanya: 'Apa yang sedang Anda hadapi?', opsi: [
    ['Ada karyawan baru', 'baru'], ['Karyawan keluar, resign, atau meninggal', 'keluar'], ['Gaji karyawan berubah', 'upah'],
    ['Salah input data', 'salah'], ['Tombol Finalisasi tidak aktif', 'hasil-hitung'], ['Mau bayar beberapa bulan sekaligus', 'multi'],
    ['Sudah bayar, status belum berubah', 'unpaid'], ['Tidak bisa login atau buat akun', 'login'], ['Butuh fitur lain (upload massal, tambah user, DSJHT)', 'hasil-pembina']] },
  'baru': { tanya: 'Berapa orang yang mau didaftarkan?', opsi: [['Satu atau beberapa orang', 'hasil-individu'], ['Banyak sekaligus', 'hasil-massal']] },
  'hasil-individu': { hasil: 'Daftarkan satu per satu lewat Tambah TK → Tambah Individu.', detail: 'Tidak tahu nomor KPJ lama? Biarkan kotak "pernah menjadi peserta" tidak dicentang; SIPP membuat nomor KPJ baru.', tutorial: 'karyawan-masuk' },
  'hasil-massal': { hasil: 'Pendaftaran banyak karyawan sekaligus dibantu pembina.', detail: 'Pembina akan menjelaskan format data yang perlu disiapkan.', pembina: true },
  'keluar': { tanya: 'Apa alasannya?', opsi: [['Mengundurkan diri atau habis kontrak', 'hasil-na'], ['PHK atau perselisihan hubungan industrial', 'hasil-na-dok'], ['Pensiun', 'hasil-na'], ['Meninggal dunia', 'hasil-meninggal']] },
  'hasil-na': { hasil: 'Nonaktifkan lewat menu aksi karyawan → Nonaktif, lalu pilih sebabnya.', tutorial: 'karyawan-keluar' },
  'hasil-na-dok': { hasil: 'Nonaktifkan, lalu unggah dokumen pendukung.', detail: 'Untuk PHK dan perselisihan hubungan industrial, SIPP mewajibkan unggah dokumen sebelum Hitung Iuran dan Finalisasi.', tutorial: 'karyawan-keluar' },
  'hasil-meninggal': { hasil: 'Nonaktifkan dengan sebab Meninggal Dunia, lalu hubungi pembina.', detail: 'SIPP akan meminta tambahan data kontak. Pembina membantu klaim untuk ahli waris.', tutorial: 'karyawan-keluar', pembina: true },
  'upah': { tanya: 'Bagaimana status bulan ini?', opsi: [['Masih Draft (belum finalisasi)', 'hasil-upah'], ['Sudah finalisasi, belum dibayar', 'hasil-upah-final'], ['Sudah dibayar', 'hasil-upah-bayar']] },
  'hasil-upah': { hasil: 'Ubah lewat menu aksi karyawan → Edit Upah, lalu Hitung Iuran.', detail: 'Bila banyak karyawan berubah sekaligus, upload massal dibantu pembina.', tutorial: 'ubah-upah' },
  'hasil-upah-final': { hasil: 'Batalkan finalisasi dulu, ubah upah, lalu hitung dan finalisasi lagi.', tutorial: 'batal-finalisasi' },
  'hasil-upah-bayar': { hasil: 'Bulan yang sudah dibayar tidak bisa diubah sendiri. Catat upah baru di bulan berikutnya, atau tanyakan soal rapel ke pembina.', pembina: true },
  'salah': { tanya: 'Apa yang salah?', opsi: [['Karyawan baru yang baru saya daftarkan', 'hasil-hapus'], ['Karyawan yang terlanjur dinonaktifkan', 'hasil-batal-na'], ['Sudah finalisasi, belum dibayar', 'hasil-batal-final'], ['Nama, NIK, atau tanggal lahir karyawan lama', 'hasil-koreksi']] },
  'hasil-hapus': { hasil: 'Hapus dari daftar Peserta Baru, lalu daftarkan ulang.', tutorial: 'hapus-tk-baru' },
  'hasil-batal-na': { hasil: 'Batalkan dari daftar Peserta Nonaktif.', tutorial: 'batal-nonaktif' },
  'hasil-batal-final': { hasil: 'Klik Batal pada bulan berstatus Finalisasi, perbaiki, lalu finalisasi lagi.', tutorial: 'batal-finalisasi' },
  'hasil-koreksi': { hasil: 'Koreksi data identitas karyawan dibantu pembina.', detail: 'Siapkan KTP atau KK karyawan. Jangan mendaftarkan ulang sebagai karyawan baru agar tidak terjadi kepesertaan ganda.', pembina: true },
  'hasil-hitung': { hasil: 'Klik Hitung Iuran, tunggu hitung mundur selesai, lalu klik Hitung Iuran sekali lagi.', detail: 'Tombol Finalisasi baru aktif setelah muncul "Hitung iuran berhasil dilakukan".', tutorial: 'hitung-iuran' },
  'multi': { hasil: 'Finalisasi setiap bulan dulu, lalu bayar sekali.', detail: 'Tambah periode satu per satu sampai bulan terakhir yang mau dibayar, dan selesaikan Finalisasi di setiap bulan (Periode Bulan Bayar tetap 1). Total tagihan menjumlahkan semua bulan yang sudah difinalisasi, jadi cukup bayar sekali dengan kode iuran yang sama.', tutorial: 'buka-bulan' },
  'unpaid': { hasil: 'Cek di menu Monitoring dan simpan bukti bayar.', detail: 'Pastikan kode iuran yang dibayar sama dengan kode di SIPP. Bila tetap belum PAID, hubungi pembina dengan membawa bukti bayar.', tutorial: 'cek-bayar', pembina: true },
  'login': { tanya: 'Apa yang terjadi?', opsi: [['Kode OTP tidak masuk', 'hasil-otp'], ['Lupa password', 'hasil-lupa'], ['Buat akun gagal: NPP sudah terdaftar', 'hasil-npp-terdaftar'], ['Kotak abu-abu tidak terisi', 'hasil-abu']] },
  'hasil-otp': { hasil: 'Periksa folder Spam atau Promosi di email.', detail: 'Kode berlaku 300 detik. Bila waktunya habis, login ulang untuk mendapat kode baru.', tutorial: 'login' },
  'hasil-npp-terdaftar': { hasil: 'NPP ini sudah punya akun SIPP. Hubungi pembina dan sebutkan NPP-nya.', pembina: true },
  'hasil-abu': { hasil: 'Tekan Tab atau klik di luar kotak putih, lalu tunggu data muncul.', detail: 'Baru klik Next/Simpan setelah kotak abu-abu terisi. Coba latihannya supaya terbiasa.', latihan: 'kotak-abu' },
  'hasil-lupa': { hasil: 'Lupa password: hubungi pembina BPJSTK perusahaan Anda untuk mengatur ulang akses akun SIPP.', pembina: true },
  'hasil-pembina': { hasil: 'Untuk ini, pembina BPJSTK perusahaan Anda akan membantu langsung.', pembina: true }
};

SIPP.cepat = [['Karyawan baru masuk', 'baru'], ['Karyawan resign', 'keluar'], ['Gaji naik', 'upah'], ['Salah input', 'salah'], ['Bayar beberapa bulan', 'multi']];

/* ---------------- KAMUS ISTILAH ---------------- */
SIPP.istilah = [
  ['SIPP', 'Sistem Informasi Pelaporan Perusahaan. Kanal online perusahaan untuk melaporkan data karyawan, upah, dan iuran.'],
  ['NPP', 'Nomor Pendaftaran Perusahaan.'],
  ['Divisi', 'Kode unit perusahaan di belakang NPP. Umumnya 000.'],
  ['PK/BU', 'Pemberi Kerja / Badan Usaha, yaitu perusahaan Anda.'],
  ['Pembina', 'Petugas BPJS Ketenagakerjaan yang menangani perusahaan Anda.'],
  ['KPJ', 'Nomor peserta untuk setiap karyawan. Untuk karyawan baru, terbit setelah status Posting.'],
  ['TK', 'Tenaga kerja, yaitu karyawan yang didaftarkan.'],
  ['NIK', 'Nomor Induk Kependudukan di KTP, 16 digit.'],
  ['Periode pelaporan', 'Data satu bulan iuran. Dibuka lewat Tambah Periode Pelaporan.'],
  ['Mutasi data', 'Perubahan data karyawan dalam satu bulan: masuk, keluar, atau perubahan upah.'],
  ['Peserta Aktif / Baru / Nonaktif', 'Pilihan daftar di dashboard periode: karyawan yang aktif, yang baru didaftarkan bulan ini, dan yang dinonaktifkan bulan ini.'],
  ['Upah', 'Gaji yang dilaporkan sebagai dasar perhitungan iuran.'],
  ['Rapel', 'Tambahan upah yang dibayarkan belakangan, misalnya kenaikan gaji yang berlaku surut.'],
  ['Hitung Iuran', 'Tombol untuk menghitung iuran. Klik, tunggu hitung mundur, lalu klik sekali lagi.'],
  ['Finalisasi', 'Mengunci data iuran bulan ini dan menerbitkan kode iuran. Bisa dibatalkan selama belum dibayar.'],
  ['Kode iuran', 'Kode 12 digit untuk membayar. Untuk NPP yang semuanya angka: 4 + NPP + 000.'],
  ['Approval', 'Persetujuan pembina. Dibutuhkan untuk akun SIPP baru, penambahan NPP, dan koreksi aset/omset.'],
  ['Draft', 'Status bulan yang datanya masih bisa diubah.'],
  ['Posting', 'Status bulan yang iurannya sudah dibayar dan dibukukan.'],
  ['PAID / UNPAID', 'Status pembayaran di Monitoring: sudah diterima / belum.'],
  ['Kotak abu-abu', 'Kotak yang terisi otomatis oleh sistem setelah kotak putih diisi dan Anda menekan Tab atau klik di luar kotak.'],
  ['OTP', 'Kode sekali pakai yang dikirim ke email saat login. Berlaku 300 detik.'],
  ['Kode paket', 'T = JKK, JKM. L = JKK, JKM, JHT. N = JKK, JKM, JHT, JP.'],
  ['JKK', 'Jaminan Kecelakaan Kerja.'], ['JKM', 'Jaminan Kematian.'], ['JHT', 'Jaminan Hari Tua.'], ['JP', 'Jaminan Pensiun.'],
  ['F1A / F1B / F2', 'Laporan tenaga kerja baru / tenaga kerja keluar / rincian iuran.'],
  ['DSJHT', 'Daftar informasi saldo JHT dan iuran JP tenaga kerja.']
];

/* ---------------- CHECKLIST BULANAN ---------------- */
SIPP.ceklis = [
  ['Buka periode bulan baru', 'buka-bulan'],
  ['Daftarkan karyawan yang masuk', 'karyawan-masuk', true],
  ['Nonaktifkan karyawan yang keluar', 'karyawan-keluar', true],
  ['Perbarui upah yang berubah', 'ubah-upah', true],
  ['Hitung iuran (klik lagi setelah hitung mundur)', 'hitung-iuran'],
  ['Finalisasi dan catat kode iuran', 'finalisasi'],
  ['Bayar paling lambat tanggal 15 bulan berikutnya', 'bayar'],
  ['Pastikan PAID dan cetak bukti bayar', 'cek-bayar'],
  ['Unduh laporan untuk arsip', 'laporan']
];

/* ---------------- SINONIM PENCARIAN ---------------- */
SIPP.sinonim = {
  resign: ['nonaktif', 'keluar'], keluar: ['nonaktif'], berhenti: ['nonaktif', 'keluar'], phk: ['nonaktif', 'keluar'],
  pecat: ['nonaktif', 'keluar'], meninggal: ['nonaktif'], wafat: ['meninggal', 'nonaktif'],
  karyawan: ['tk'], pegawai: ['tk', 'karyawan'], pekerja: ['tk', 'karyawan'], buruh: ['tk', 'karyawan'],
  baru: ['tambah'], rekrut: ['tambah', 'baru'], gaji: ['upah'], naik: ['upah'], umk: ['upah'],
  bayar: ['iuran', 'pembayaran'], tagihan: ['iuran', 'kode'], premi: ['iuran'], billing: ['kode', 'iuran'],
  bulan: ['periode'], periode: ['bulan'], awal: ['periode', 'buka'],
  password: ['sandi', 'login'], sandi: ['login'], lupa: ['login', 'password'], masuk: ['login'], daftar: ['akun', 'tambah'],
  lunas: ['paid', 'monitoring'], status: ['monitoring', 'posting'], kunci: ['finalisasi'], final: ['finalisasi'],
  batal: ['batalkan'], salah: ['batal', 'hapus'], error: ['gagal'], kartu: ['cetak'], abu: ['kotak'],
  massal: ['pembina'], banyak: ['massal', 'pembina'], sekaligus: ['massal', 'beberapa']
};

/* =====================================================================
   V7 (tahap 5) — satu layar SIPP = satu langkah
   ---------------------------------------------------------------------
   gabung : langkah lama yang ditampilkan sebagai satu langkah baru.
            [nomor lama, ..., 'Judul baru (boleh kosong)']
            Foto langkah pertama jadi foto utama; foto langkah berikutnya
            tampil kecil sebagai "Lalu muncul".
   selesai: nomor langkah lama yang pindah ke layar Selesai (cek hasil).
   ekstra : nomor langkah lama yang pindah ke lembar "Tersangkut?".
   Isi langkah tetap di SIPP.tutorial di atas, jadi pencarian tidak berubah.
   ===================================================================== */
SIPP.v7 = {
  gabung: {
    'buat-akun': [[1], [2], [3], [4], [5], [6]],
    'login': [[1], [2], [3]],
    'kenali': [[1], [2], [3]],
    'buka-bulan': [[1, 2, 'Tambah periode, tunggu hitung mundur'], [3, 4, 'Edit bulan baru, lalu OK'], [5]],
    'karyawan-masuk': [[1], [2], [3, 4, 'Isi data karyawan, lalu Setuju'], [5], [6, 7, 'Isi status kawin, Lanjut, lalu Setuju']],
    'karyawan-keluar': [[1], [2, 3, 'Pilih Nonaktif, lalu Ya!'], [4, 5, 'Pilih sebab nonaktif, lalu OK']],
    'ubah-upah': [[1], [2]],
    'hitung-iuran': [[1], [2, 3, 'Tunggu hitung mundur, klik sekali lagi']],
    'finalisasi': [[1], [2, 3, 4, 'Periksa ringkasan, lalu Finalisasi'], [5]],
    'bayar': [[1], [2], [3, 4, 'Pilih QRIS, lalu Bayar'], [5]],
    'batal-finalisasi': [[1, 2, 'Klik Batal, lalu konfirmasi']],
    'hapus-tk-baru': [[1, 2, 3, 'Hapus karyawan baru']],
    'batal-nonaktif': [[1, 2, 3, 'Batalkan status nonaktif']],
    'cek-bayar': [[1], [2]],
    'laporan': [[1, 2, 'Pilih jenis laporan dan bulan'], [3]],
    'kartu': [[1], [2, 3, 'Klik Lanjut, lalu unduh atau kirim email']],
    'profil': [[1], [2]],
    'koreksi-aset': [[1]],
    'tambah-pkbu': [[1], [2]]
  },
  selesai: { 'buat-akun': 7, 'login': 4, 'karyawan-masuk': 8, 'karyawan-keluar': 6, 'batal-finalisasi': 3, 'cek-bayar': 3, 'tambah-pkbu': 3 },
  ekstra: { 'login': [5], 'bayar': [6] },
  /* Video kreator YouTube, dikurasi Hafidz 17 Des 2026. mulai = detik awal. */
  video: {
    'buat-akun': { id: '4phBnx_97Sc', mulai: 17, judul: 'Tutorial daftar akun SIPP' },
    'karyawan-masuk': { id: '8wO81C8xCA8', mulai: 1, judul: 'Menambah dan mengurangi peserta lewat New SIPP Online' },
    'karyawan-keluar': { id: '8wO81C8xCA8', mulai: 1, judul: 'Menambah dan mengurangi peserta lewat New SIPP Online' },
    'finalisasi': { id: 'ZsYMufLx6v8', judul: 'Finalisasi dan kode pembayaran di SIPP Online 2026', cadangan: 'hsO-CEvVwHA' },
    'kartu': { id: 'NxywC7m2znQ', judul: 'Cetak kartu KPJ digital' }
  },
  /* topik yang baru punya video (belum ada tutorial bergambar) */
  videoSaja: [
    { id: 'revalidasi', bagian: 'A', judul: 'Revalidasi akun SIPP', ringkas: 'Perbarui data akun SIPP lewat video panduan.', video: { id: 'Y0TBEDG91qY', judul: 'Panduan revalidasi akun SIPP Online' }, kata: ['revalidasi', 'validasi ulang', 'perbarui akun', 'update akun'] }
  ],
  tersering: ['karyawan-masuk', 'karyawan-keluar', 'ubah-upah', 'finalisasi', 'bayar', 'login']
};
