/**
 * =====================================================================
 * JagaPekerja — ISI SITUS (mode pemilik) · Google Apps Script
 * ---------------------------------------------------------------------
 * Mengubah teks situs tanpa menyentuh GitHub. Yang bisa diubah: teks dan syarat klaim,
 * pengumuman bertanggal, kantor dan jam layanan, tautan formulir, video SIPP, keterangan
 * menu SIPP, dan kata pencarian. Tarif iuran, kode usaha, dan rumus TIDAK ada di sini.
 *
 * PEMASANGAN (sekali, sekitar 10 menit, cukup akun Google)
 *   1. Buka https://sheets.new, beri nama "JagaPekerja - Isi Situs".
 *   2. Menu Ekstensi → Apps Script. Hapus isi Code.gs, tempel SELURUH berkas ini, lalu simpan.
 *   3. Di sebelah tombol Jalankan pilih fungsi "siapkan" → Jalankan → izinkan akses.
 *      Sheet akan terisi dengan isi situs saat ini.
 *   4. Terapkan (Deploy) → Deployment baru → jenis Aplikasi web. Lakukan DUA kali:
 *        a. PUBLIK    Jalankan sebagai: Saya · Yang memiliki akses: Siapa saja
 *                     → salin URL /exec, tempel di assets/js/site-config.js → isi.url
 *        b. PEMILIK   Jalankan sebagai: Saya · Yang memiliki akses: Hanya saya sendiri
 *                     → simpan URL /exec sebagai penanda (bookmark) di HP dan laptop Anda
 *   5. Buka URL PEMILIK, ubah isinya, lalu tekan Tayangkan.
 *
 * Tanpa halaman pemilik pun bisa: ubah langsung di Sheet, lalu menu JagaPekerja → Tayangkan.
 *
 * Sesudah terpasang, isi di Sheet inilah yang tampil di situs. Isi yang sama di GitHub (data/klaim.js dan
 * seterusnya) menjadi cadangan.
 *
 * Mengubah skrip ini? Terapkan → Kelola deployment → ikon pensil → Versi: Baru → Terapkan,
 * untuk kedua deployment. Alamatnya tetap sama.
 *
 * KEAMANAN
 *   URL PUBLIK hanya memberikan isi yang sudah tayang (memang untuk umum) dan tidak bisa mengubah apa pun.
 *   Halaman pemilik dan tombol Tayangkan memeriksa akun: hanya pemilik skrip ini yang dilayani.
 *   Bila Google sedang terganggu, situs memakai isi cadangan yang ada di GitHub.
 * =====================================================================
 */

var ZONA = 'Asia/Jakarta';
var SHEET_ISI = 'Isi', SHEET_UMUM = 'Pengumuman', SHEET_VIDEO = 'Video SIPP', SHEET_KATA = 'Kata pencarian', SHEET_RIWAYAT = 'Riwayat';
var KOLOM_ISI = ['Kunci (jangan diubah)', 'Bagian', 'Yang diubah', 'Isi', 'Petunjuk'];
var KOLOM_UMUM = ['Pengumuman', 'Tautan (boleh kosong)', 'Mulai', 'Berakhir'];
var KOLOM_VIDEO = ['Alamat atau kode video YouTube', 'Judul', 'Nama kanal', 'Panduan terkait', 'Kata pencarian (pisahkan dengan koma)'];
var KOLOM_KATA = ['Kata yang diketik pengunjung', 'Diarahkan ke pencarian'];
var KOLOM_RIWAYAT = ['Waktu', 'Yang berubah', 'Data (jangan diubah)'];
var SIMPAN_RIWAYAT = 60;             // jumlah riwayat yang disimpan

/* isi situs saat skrip ini dibuat (dari berkas data di GitHub) */
var AWAL = {
 "klaim": {
  "jht": {
   "utama": "Ajukan melalui aplikasi JMO",
   "ket": "Dapat juga melalui Lapak Asik atau kantor cabang.",
   "daftar": [
    "Berhenti bekerja atau mengalami PHK",
    "Kontrak kerja berakhir",
    "Berusia 56 tahun"
   ],
   "siapkan": [
    "KTP",
    "Kartu peserta",
    "Buku rekening atas nama sendiri",
    "Dokumen sesuai alasan klaim"
   ],
   "catatan": ""
  },
  "jkp": {
   "utama": "60% upah, paling lama 6 bulan",
   "ket": "Disertai pelatihan kerja dan informasi lowongan.",
   "daftar": [
    "Masa iur 12 bulan dalam 24 bulan terakhir",
    "Didaftarkan sebelum berusia 54 tahun",
    "Terdaftar di JKN"
   ],
   "siapkan": [
    "Bukti PHK dari perusahaan"
   ],
   "catatan": "Upah yang dihitung paling tinggi Rp5.000.000."
  },
  "jkk": {
   "utama": "Mohon dilaporkan paling lambat 2×24 jam",
   "ket": "Perawatan ditanggung sesuai kebutuhan medis.",
   "daftar": [
    "Perawatan dan pengobatan",
    "Santunan selama tidak mampu bekerja",
    "Bila meninggal dunia: 48 × upah dan santunan lain"
   ],
   "siapkan": [
    "Laporan tahap I dalam 2×24 jam sejak kejadian",
    "Laporan tahap II setelah perawatan selesai"
   ],
   "catatan": ""
  },
  "jkm": {
   "utama": "Rp42.000.000 untuk ahli waris",
   "ket": "Diajukan ahli waris di kantor cabang.",
   "daftar": [
    [
     "Santunan kematian",
     "Rp20 juta"
    ],
    [
     "Santunan berkala",
     "Rp12 juta"
    ],
    [
     "Biaya pemakaman",
     "Rp10 juta"
    ]
   ],
   "siapkan": [
    "Surat keterangan kematian",
    "KK dan identitas",
    "Kartu peserta",
    "Rekening atas nama ahli waris"
   ],
   "catatan": ""
  },
  "jp": {
   "utama": "Uang pensiun setiap bulan",
   "ket": "Diajukan di kantor cabang.",
   "daftar": [
    "Masa iur 15 tahun atau lebih: dibayar setiap bulan",
    "Kurang dari 15 tahun: dibayar sekaligus",
    "Berlanjut ke janda, duda, atau anak"
   ],
   "siapkan": [
    "Identitas dan KK",
    "Kartu peserta",
    "Rekening atas nama penerima manfaat"
   ],
   "catatan": ""
  }
 },
 "kantor": {
  "alamat": "Ruko Bani Residence, Jl. Jokotole, Kel. Barurambat Timur, Kec. Pademawu, Kabupaten Pamekasan, Jawa Timur",
  "jam": "Senin–Jumat 08.00–15.00",
  "telepon": "",
  "peta": "https://share.google/Z0tyMh4dLQJJdRuB1"
 },
 "menu": {
  "bsu": "Memperbarui data calon penerima Bantuan Subsidi Upah (BSU).",
  "mutasi-data": "Semua pekerjaan bulanan: karyawan masuk dan keluar, upah, hitung iuran, sampai pembayaran.",
  "customer-engagement": "",
  "konfirmasi-piutang": "",
  "monitoring": "Melihat iuran yang sudah dibayar dan mencetak bukti bayar.",
  "laporan": "Mengunduh laporan karyawan baru (F1A), karyawan keluar (F1B), dan rincian iuran (F2).",
  "cetak-dokumen": "Mencetak kartu peserta karyawan dan daftar saldo JHT (DSJHT).",
  "penundaan-iuran-jp": "",
  "pengaturan": "Mengubah data perusahaan, kontak pengurus, aset dan omset, serta menambah perusahaan binaan.",
  "klaim": "",
  "co-marketing": "",
  "sensus": "",
  "ekosistem": "",
  "panduan-pengguna": "",
  "faq": "Pemberitahuan dan perubahan terbaru di SIPP. Halaman ini terbuka pertama kali setelah login.",
  "wajib-lapor": ""
 },
 "formulir": {
  "halaman": "https://www.bpjsketenagakerjaan.go.id/search.html",
  "f5": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_F5_Klaim_JHT.pdf",
  "f4": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_4_BPJS_Ketenagakerjaan.pdf",
  "f3kk1": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_3KK1_BPJS_Ketenagakerjaan.pdf",
  "f3akk2": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/FORM_3A_KK_2_BPJS_Ketenagakerjaan.pdf",
  "f3bkk3": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_3bKK3_BPJS_Ketenagakerjaan.pdf",
  "f3pak1": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_3_PAK1_Bpjs_Ketenagakerjaan.pdf",
  "f3apak2": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_3_PAK_2_BPJS_Ketenagakerjaan.pdf",
  "f3bpak3": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/F3B_PAK_Surat_Keterangan_dokter_kasus_penyakit_akibat_kerja.pdf",
  "f6": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_6_BPJS_Ketenagakerjaan__.pdf",
  "f6a": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_6a__BPJS_Ketenagakerjaan_.pdf",
  "f6b": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_6b__BPJS_Ketenagakerjaan_.pdf",
  "f7": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/FORMULIR_7_-_PENGAJUAN_PEMBAYARAN_JAMINAN_PENSIUN.pdf",
  "f7a": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/FORMULIR_7A_-_LEMBAR_KONFIRMASI_JAMINAN_PENSIUN_BERKALA.pdf",
  "beasiswa": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Form_Beasiswa_BPJS_Ketenagakerjaan.pdf",
  "beasiswa-ubah": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Form_Perubahan_Beasiswa_BPJS_Ketenagakerjaan.pdf",
  "f3pmi": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_F3_KK_PMI.pdf",
  "f1": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_1_BPJS_Ketenagakerjaan.pdf",
  "f1a": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_1a_BPJS_Ketenagakerjaan.pdf",
  "f1b": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_1b_BPJS_Ketenagakerjaan.pdf",
  "f2": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_2_BPJS_Ketenagakerjaan.pdf",
  "j1": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_1_Jasa_Konstruksi_BPJS_Ketenagakerjaan.pdf",
  "j1a": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_1a_Jasa_Konstruksi_BPJS_Ketenagakerjaan.pdf",
  "j1a1": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_1a1_Jasa_Konstruksi_BPJS_Ketenagakerjaan.pdf",
  "pmi": "https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/Formulir_PMI__BPJS_Ketenagakerjaan.pdf"
 },
 "pengumuman": [],
 "video": [
  {
   "id": "4phBnx_97Sc",
   "judul": "Membuat akun SIPP",
   "kanal": "Riza Ketenagakerjaan",
   "panduan": [
    "buat-akun"
   ],
   "kata": [
    "daftar akun",
    "akun baru"
   ],
   "mulai": 17
  },
  {
   "id": "Y0TBEDG91qY",
   "judul": "Revalidasi akun SIPP",
   "kanal": "Bengkel Excel",
   "panduan": [],
   "kata": [
    "revalidasi",
    "validasi ulang",
    "perbarui akun",
    "update akun"
   ]
  },
  {
   "id": "8wO81C8xCA8",
   "judul": "Menambah dan mengurangi karyawan",
   "kanal": "Mas BPJS",
   "panduan": [
    "karyawan-masuk",
    "karyawan-keluar"
   ],
   "kata": [
    "tambah peserta",
    "nonaktif",
    "karyawan keluar",
    "karyawan baru"
   ],
   "mulai": 1
  },
  {
   "id": "ZsYMufLx6v8",
   "judul": "Finalisasi dan kode pembayaran",
   "kanal": "Bengkel Excel",
   "panduan": [
    "finalisasi"
   ],
   "kata": [
    "finalisasi",
    "kode iuran",
    "kode billing"
   ]
  },
  {
   "id": "NxywC7m2znQ",
   "judul": "Mencetak kartu peserta digital",
   "kanal": "JeTe eS eR",
   "panduan": [
    "kartu"
   ],
   "kata": [
    "kartu",
    "kpj digital",
    "cetak kartu"
   ]
  }
 ],
 "kata": []
};
/* nama yang ditampilkan di halaman pemilik */
var LABEL = {
 "klaim": {
  "jht": {
   "judul": "Mencairkan JHT",
   "daftar": "Dapat dicairkan saat",
   "siapkan": "Yang perlu disiapkan"
  },
  "jkp": {
   "judul": "Kehilangan pekerjaan",
   "daftar": "Syarat utama",
   "siapkan": "Yang perlu disiapkan"
  },
  "jkk": {
   "judul": "Kecelakaan kerja",
   "daftar": "Manfaat yang diterima",
   "siapkan": "Urutan laporan"
  },
  "jkm": {
   "judul": "Santunan kematian",
   "daftar": "Rinciannya",
   "siapkan": "Yang perlu disiapkan"
  },
  "jp": {
   "judul": "Usia pensiun",
   "daftar": "Yang perlu diketahui",
   "siapkan": "Yang perlu disiapkan"
  }
 },
 "menu": {
  "bsu": "BSU Tahun 2026",
  "mutasi-data": "Mutasi Data",
  "customer-engagement": "Customer Engagement",
  "konfirmasi-piutang": "Konfirmasi Piutang",
  "monitoring": "Monitoring",
  "laporan": "Laporan",
  "cetak-dokumen": "Cetak Dokumen",
  "penundaan-iuran-jp": "Penundaan Iuran JP",
  "pengaturan": "Pengaturan",
  "klaim": "Klaim",
  "co-marketing": "Co-Marketing",
  "sensus": "Sensus",
  "ekosistem": "Ekosistem",
  "panduan-pengguna": "Panduan Pengguna",
  "faq": "FAQ",
  "wajib-lapor": "Wajib Lapor Kemnaker"
 },
 "formulir": {
  "halaman": "Halaman formulir di situs resmi",
  "f5": "Formulir 5, mencairkan Jaminan Hari Tua",
  "f4": "Formulir 4, santunan kematian",
  "f3kk1": "Formulir 3 KK 1, laporan kecelakaan kerja tahap I",
  "f3akk2": "Formulir 3a KK 2, laporan kecelakaan kerja tahap II",
  "f3bkk3": "Formulir 3b KK 3, keterangan dokter, kecelakaan kerja",
  "f3pak1": "Formulir 3 PAK 1, laporan penyakit akibat kerja tahap I",
  "f3apak2": "Formulir 3a PAK 2, laporan penyakit akibat kerja tahap II",
  "f3bpak3": "Formulir 3b PAK 3, keterangan dokter, penyakit akibat kerja",
  "f6": "Formulir 6, manfaat uang tunai saat kehilangan pekerjaan",
  "f6a": "Formulir 6a, komitmen mencari pekerjaan",
  "f6b": "Formulir 6b, konfirmasi manfaat JKP",
  "f7": "Formulir 7, mengajukan Jaminan Pensiun",
  "f7a": "Formulir 7a, konfirmasi Jaminan Pensiun berkala",
  "beasiswa": "Formulir Pengajuan Pembayaran Manfaat Beasiswa, beasiswa anak peserta",
  "beasiswa-ubah": "Formulir Perubahan Beasiswa, mengubah penerima beasiswa",
  "f3pmi": "Formulir F3 PMI, manfaat pekerja migran",
  "f1": "Formulir 1, mendaftarkan perusahaan",
  "f1a": "Formulir 1a, mendaftarkan atau mengubah data pekerja",
  "f1b": "Formulir 1b, melaporkan pekerja keluar",
  "f2": "Formulir 2, rincian iuran pekerja",
  "j1": "Formulir 1 Jasa Konstruksi, mendaftarkan proyek konstruksi",
  "j1a": "Formulir 1a Jasa Konstruksi, daftar harga satuan upah pekerja proyek",
  "j1a1": "Formulir 1a1 Jasa Konstruksi, daftar nama pekerja proyek",
  "pmi": "Formulir PMI, mendaftarkan atau mengubah data pekerja migran"
 },
 "panduan": {
  "buat-akun": "Buat akun SIPP",
  "login": "Login dan pilih perusahaan",
  "kenali": "Kenali layar SIPP",
  "buka-bulan": "Buka periode bulan baru",
  "karyawan-masuk": "Daftarkan karyawan baru",
  "karyawan-keluar": "Nonaktifkan karyawan yang keluar",
  "ubah-upah": "Ubah upah karyawan",
  "hitung-iuran": "Hitung iuran",
  "finalisasi": "Finalisasi dan ambil kode iuran",
  "bayar": "Bayar iuran",
  "batal-finalisasi": "Batalkan finalisasi",
  "hapus-tk-baru": "Hapus karyawan baru yang salah input",
  "batal-nonaktif": "Batalkan status nonaktif",
  "cek-bayar": "Cek status bayar dan cetak bukti",
  "laporan": "Unduh laporan",
  "kartu": "Cetak kartu peserta digital",
  "profil": "Ubah profil dan kontak perusahaan",
  "koreksi-aset": "Koreksi aset, omset dan program",
  "tambah-pkbu": "Tambah perusahaan binaan ke akun"
 }
};

/* =====================================================================
   PINTU MASUK
   ===================================================================== */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.isi) return json_(terbit_());
  // teks polos, bukan halaman HTML: pengunjung tidak mendapat jalan untuk memanggil fungsi lain di skrip ini
  if (!pemilik_()) return ContentService.createTextOutput('Halaman ini hanya untuk pemilik situs. Mohon buka memakai akun Google pemilik, melalui alamat deployment "Hanya saya sendiri".');
  return HtmlService.createHtmlOutput(halaman_()).setTitle('Isi situs JagaPekerja').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
/* hanya akun pemilik skrip. Pengunjung biasa tidak punya email yang terbaca → ditolak */
function pemilik_() {
  try { var a = Session.getActiveUser().getEmail(), b = Session.getEffectiveUser().getEmail(); return !!a && a === b; } catch (err) { return false; }
}
function wajibPemilik_() { if (!pemilik_()) throw new Error('Hanya pemilik situs yang dapat mengubah isi.'); }

function onOpen() {
  SpreadsheetApp.getUi().createMenu('JagaPekerja').addItem('Tayangkan perubahan', 'tayangkanDariSheet').addItem('Batalkan, kembali ke yang sedang tayang', 'kembaliKeTayang').addToUi();
}

/* =====================================================================
   MENYIAPKAN SHEET
   ===================================================================== */
function siapkan() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), baru = !ss.getSheetByName(SHEET_RIWAYAT);
  if (baru) { tulisSheet_(AWAL); catat_(AWAL, 'Isi awal dari situs'); }
  else { wajibPemilik_(); tulisSheet_(gabung_(AWAL, bacaSheet_())); }   // dijalankan ulang: isi Anda tetap, baris baru ditambahkan
  return 'Siap';
}
function sheet_(nama, kolom) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(nama);
  if (!s) { s = ss.insertSheet(nama); s.setFrozenRows(1); }
  s.getRange(1, 1, 1, kolom.length).setValues([kolom]).setFontWeight('bold').setBackground('#DFF5EE');
  return s;
}
function isiBaris_(s, kolom, baris) {
  var lama = s.getLastRow(); if (lama > 1) s.getRange(2, 1, lama - 1, kolom.length).clearContent();
  s.getRange(2, 1, 300, kolom.length).setNumberFormat('@');                      // semua dianggap teks, supaya tanggal tidak diubah Google
  if (baris.length) s.getRange(2, 1, baris.length, kolom.length).setNumberFormat('@').setValues(baris);
}
function tulisSheet_(isi) {
  var s = sheet_(SHEET_ISI, KOLOM_ISI), b = daftarKunci_().map(function (k) { return [k.k, k.b, k.n, teksDari_(ambilKunci_(isi, k.k)), k.p]; });
  isiBaris_(s, KOLOM_ISI, b); s.setColumnWidth(1, 150); s.setColumnWidth(2, 180); s.setColumnWidth(3, 170); s.setColumnWidth(4, 520); s.setColumnWidth(5, 260); s.getRange(1, 1, b.length + 1, 5).setWrap(true).setVerticalAlignment('top');
  s = sheet_(SHEET_UMUM, KOLOM_UMUM); isiBaris_(s, KOLOM_UMUM, (isi.pengumuman || []).map(function (x) { return [x.teks, x.tautan || '', x.mulai || '', x.akhir || '']; })); s.setColumnWidth(1, 480); s.setColumnWidth(2, 260);
  s = sheet_(SHEET_VIDEO, KOLOM_VIDEO); isiBaris_(s, KOLOM_VIDEO, (isi.video || []).map(function (x) { return [x.id + (x.mulai ? '&t=' + x.mulai : ''), x.judul, x.kanal || '', (x.panduan || []).join(', '), (x.kata || []).join(', ')]; })); s.setColumnWidth(1, 240); s.setColumnWidth(2, 280); s.setColumnWidth(5, 320);
  s = sheet_(SHEET_KATA, KOLOM_KATA); isiBaris_(s, KOLOM_KATA, (isi.kata || []).map(function (x) { return [x.kata, x.ke]; })); s.setColumnWidth(1, 280); s.setColumnWidth(2, 280);
}
/* satu baris Sheet untuk tiap teks */
function daftarKunci_() {
  var o = [];
  Object.keys(AWAL.klaim).forEach(function (id) {
    var L = LABEL.klaim[id];
    o.push({ k: 'klaim.' + id + '.utama', b: L.judul, n: 'Jawaban utama', p: 'Kalimat terbesar di kotak hijau' });
    o.push({ k: 'klaim.' + id + '.ket', b: L.judul, n: 'Keterangan', p: 'Satu kalimat pendukung' });
    o.push({ k: 'klaim.' + id + '.daftar', b: L.judul, n: L.daftar, p: 'Satu butir per baris. Untuk nilai di kanan: Biaya pemakaman = Rp10 juta' });
    o.push({ k: 'klaim.' + id + '.siapkan', b: L.judul, n: L.siapkan, p: 'Satu butir per baris' });
    o.push({ k: 'klaim.' + id + '.catatan', b: L.judul, n: 'Catatan', p: 'Boleh kosong' });
  });
  [['alamat', 'Alamat kantor', ''], ['jam', 'Hari dan jam buka', 'Contoh: Senin–Jumat 08.00–15.00'], ['telepon', 'Telepon kantor', 'Boleh kosong'], ['peta', 'Tautan Google Maps', '']].forEach(function (x) { o.push({ k: 'kantor.' + x[0], b: 'Kantor', n: x[1], p: x[2] }); });
  Object.keys(AWAL.menu).forEach(function (id) { o.push({ k: 'menu.' + id, b: 'Menu SIPP', n: LABEL.menu[id], p: 'Satu kalimat kegunaan menu' }); });
  Object.keys(AWAL.formulir).forEach(function (id) { o.push({ k: 'formulir.' + id, b: 'Tautan formulir', n: LABEL.formulir[id], p: 'Alamat berkas di situs resmi' }); });
  return o;
}
function ambilKunci_(isi, k) { return k.split('.').reduce(function (o, x) { return o == null ? undefined : o[x]; }, isi); }
function pasangKunci_(isi, k, v) { var a = k.split('.'), o = isi; for (var i = 0; i < a.length - 1; i++) o = o[a[i]] = o[a[i]] || {}; o[a[a.length - 1]] = v; }
function teksDari_(v) { return v == null ? '' : Array.isArray(v) ? v.map(function (x) { return Array.isArray(x) ? x[0] + ' = ' + x[1] : x; }).join('\n') : String(v); }
function daftarDari_(t) { return String(t || '').split(/\r?\n/).map(function (x) { return rapi_(x, 160); }).filter(String).map(function (x) { var i = x.indexOf(' = '); return i > 0 ? [x.slice(0, i), x.slice(i + 3)] : x; }); }
function gabung_(awal, isi) { daftarKunci_().forEach(function (k) { if (ambilKunci_(isi, k.k) === undefined) pasangKunci_(isi, k.k, ambilKunci_(awal, k.k)); }); return isi; }

function bacaSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), isi = { klaim: {}, kantor: {}, menu: {}, formulir: {}, pengumuman: [], video: [], kata: [] };
  function baris(nama, n) { var s = ss.getSheetByName(nama); return s && s.getLastRow() > 1 ? s.getRange(2, 1, s.getLastRow() - 1, n).getDisplayValues() : []; }
  baris(SHEET_ISI, 4).forEach(function (r) { if (r[0]) pasangKunci_(isi, r[0], /\.(daftar|siapkan)$/.test(r[0]) ? daftarDari_(r[3]) : r[3]); });
  baris(SHEET_UMUM, 4).forEach(function (r) { if (r[0]) isi.pengumuman.push({ teks: r[0], tautan: r[1], mulai: tanggal_(r[2]) || r[2], akhir: tanggal_(r[3]) || r[3] }); });
  baris(SHEET_VIDEO, 5).forEach(function (r) { if (r[0]) isi.video.push({ id: r[0], judul: r[1], kanal: r[2], panduan: pisah_(r[3]), kata: pisah_(r[4]) }); });
  baris(SHEET_KATA, 2).forEach(function (r) { if (r[0] && r[1]) isi.kata.push({ kata: r[0], ke: r[1] }); });
  return isi;
}
function pisah_(t) { return String(t || '').split(',').map(function (x) { return x.trim(); }).filter(String); }

/* =====================================================================
   MEMERIKSA ISI sebelum tayang: hanya kunci yang dikenal, teks polos, tautan https
   ===================================================================== */
function rapi_(t, n) { return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 240); }
function tautan_(t) { t = String(t || '').trim(); return /^https:\/\/[^\s"'<>]+$/.test(t) ? t.slice(0, 500) : ''; }
function tanggal_(t) {
  t = String(t || '').trim(); var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t), a = m ? [m[1], m[2], m[3]] : null;
  if (!a && (m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(t))) a = [m[3], m[2], m[1]];   // hari/bulan/tahun
  return a && +a[1] >= 1 && +a[1] <= 12 && +a[2] >= 1 && +a[2] <= 31 ? a[0] + '-' + dua_(a[1]) + '-' + dua_(a[2]) : '';
}
function dua_(n) { return ('0' + n).slice(-2); }
function kodeVideo_(t) { t = String(t || '').trim(); var m = /(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/.exec(t) || /^([A-Za-z0-9_-]{11})(?=$|&|\?)/.exec(t); return m ? m[1] : ''; }
function mulaiVideo_(t) { var m = /[?&]t=(\d+)/.exec(String(t || '')); return m ? +m[1] : 0; }
function periksa_(x) {
  var isi = { klaim: {}, kantor: {}, menu: {}, formulir: {}, pengumuman: [], video: [], kata: [] }, salah = [];
  function butir(a, nama) { a = Array.isArray(a) ? a : daftarDari_(a); a = a.map(function (b) { return Array.isArray(b) ? [rapi_(b[0], 120), rapi_(b[1], 60)] : rapi_(b, 160); }).filter(function (b) { return Array.isArray(b) ? b[0] : b; }); if (!a.length) salah.push(nama + ' masih kosong.'); if (a.length > 12) salah.push(nama + ' terlalu banyak, paling banyak 12 butir.'); return a; }
  Object.keys(AWAL.klaim).forEach(function (id) {
    var a = (x.klaim || {})[id] || AWAL.klaim[id], L = LABEL.klaim[id].judul; if (!rapi_(a.utama)) salah.push(L + ': jawaban utama masih kosong.');
    isi.klaim[id] = { utama: rapi_(a.utama, 90), ket: rapi_(a.ket, 220), daftar: butir(a.daftar, L + ', ' + LABEL.klaim[id].daftar), siapkan: butir(a.siapkan, L + ', ' + LABEL.klaim[id].siapkan), catatan: rapi_(a.catatan, 240) };
  });
  var k = x.kantor || AWAL.kantor; if (!rapi_(k.alamat)) salah.push('Alamat kantor masih kosong.'); if (!rapi_(k.jam)) salah.push('Jam layanan masih kosong.');
  isi.kantor = { alamat: rapi_(k.alamat, 260), jam: rapi_(k.jam, 80), telepon: rapi_(k.telepon, 40), peta: tautan_(k.peta) }; if (k.peta && !isi.kantor.peta) salah.push('Tautan peta harus diawali https://');
  Object.keys(AWAL.menu).forEach(function (id) { isi.menu[id] = rapi_((x.menu || {})[id], 200); });
  Object.keys(AWAL.formulir).forEach(function (id) { var t = (x.formulir || {})[id], u = tautan_(t); if (!u) salah.push('Tautan ' + LABEL.formulir[id] + ' belum benar, harus diawali https://'); isi.formulir[id] = u; });
  (x.pengumuman || []).forEach(function (p, i) {
    var t = rapi_(p.teks, 220); if (!t) return; var a = tanggal_(p.mulai), b = tanggal_(p.akhir), n = 'Pengumuman ke-' + (i + 1);
    if (!b) salah.push(n + ': tanggal berakhir belum diisi atau belum benar. Contoh: 31/12/2026.'); else if (p.mulai && !a) salah.push(n + ': tanggal mulai belum benar. Contoh: 28/12/2026.'); else if (a && a > b) salah.push(n + ': tanggal mulai sesudah tanggal berakhir.'); if (p.tautan && !tautan_(p.tautan)) salah.push(n + ': tautan harus diawali https://');
    isi.pengumuman.push({ teks: t, tautan: tautan_(p.tautan), mulai: a, akhir: b });
  });
  (x.video || []).forEach(function (v, i) {
    var id = kodeVideo_(v.id), j = rapi_(v.judul, 90), n = 'Video ke-' + (i + 1); if (!id) { salah.push(n + ': alamat YouTube belum benar.'); return; } if (!j) { salah.push(n + ': judul masih kosong.'); return; }
    var o = { id: id, judul: j, kanal: rapi_(v.kanal, 60), panduan: (v.panduan || []).filter(function (p) { return LABEL.panduan[p]; }), kata: (v.kata || []).map(function (q) { return rapi_(q, 40); }).filter(String).slice(0, 12) }, m = mulaiVideo_(v.id) || +v.mulai || 0; if (m) o.mulai = m; isi.video.push(o);
  });
  (x.kata || []).forEach(function (q) { var a = rapi_(q.kata, 60).toLowerCase(), b = rapi_(q.ke, 80).toLowerCase(); if (a && b && a !== b) isi.kata.push({ kata: a, ke: b }); });
  if (JSON.stringify(isi).length > 45000) salah.push('Isinya terlalu panjang untuk satu kali tayang. Mohon kurangi sebagian video, pengumuman, atau kata pencarian.');
  return { isi: isi, salah: salah };
}

/* =====================================================================
   MENAYANGKAN DAN RIWAYAT
   ===================================================================== */
function catat_(isi, ringkas) {
  var s = sheet_(SHEET_RIWAYAT, KOLOM_RIWAYAT), w = new Date(), v = JSON.stringify(isi);
  s.insertRowBefore(2); s.getRange(2, 1, 1, 3).setNumberFormat('@').setFontWeight('normal').setBackground(null).setValues([[Utilities.formatDate(w, ZONA, 'yyyy-MM-dd HH:mm:ss'), ringkas, v]]);
  s.setColumnWidth(1, 150); s.setColumnWidth(2, 380); s.getRange(2, 3).setWrap(false);
  if (s.getLastRow() > SIMPAN_RIWAYAT + 1) s.deleteRows(SIMPAN_RIWAYAT + 2, s.getLastRow() - SIMPAN_RIWAYAT - 1);
  CacheService.getScriptCache().remove('terbit');
  return Utilities.formatDate(w, ZONA, 'yyyy-MM-dd HH:mm:ss');
}
function terbit_() {                                     // isi yang sedang tayang (untuk situs)
  var c = CacheService.getScriptCache(), v = c.get('terbit'); if (v) return JSON.parse(v);
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RIWAYAT); if (!s || s.getLastRow() < 2) return { ok: false };
  var r = s.getRange(2, 1, 1, 3).getDisplayValues()[0], o = { ok: true, versi: 1, waktu: r[0], isi: JSON.parse(r[2]) };
  try { c.put('terbit', JSON.stringify(o), 21600); } catch (err) { /* terlalu besar untuk cache: tetap dibaca dari Sheet */ }
  return o;
}
function beda_(a, b) {                                    // ringkasan perubahan untuk Riwayat
  var o = [];
  daftarKunci_().forEach(function (k) { if (teksDari_(ambilKunci_(a, k.k)) !== teksDari_(ambilKunci_(b, k.k))) o.push(k.b + ': ' + k.n); });
  [['pengumuman', 'Pengumuman'], ['video', 'Video SIPP'], ['kata', 'Kata pencarian']].forEach(function (x) { if (JSON.stringify(a[x[0]] || []) !== JSON.stringify(b[x[0]] || [])) o.push(x[1]); });
  return o;
}
function tayangkan(x, ringkas) {
  wajibPemilik_();
  var h = periksa_(x || {}); if (h.salah.length) return { ok: false, salah: h.salah };
  var kunci = LockService.getScriptLock(); kunci.waitLock(15000);
  try {
    var lama = terbit_(), d = lama.ok ? beda_(lama.isi, h.isi) : ['Isi awal'];
    if (!d.length) return { ok: true, sama: true, waktu: lama.waktu, isi: h.isi, riwayat: riwayat_() };
    tulisSheet_(h.isi); var w = catat_(h.isi, ringkas || d.slice(0, 4).join('; ') + (d.length > 4 ? '; dan ' + (d.length - 4) + ' lainnya' : ''));
    return { ok: true, waktu: w, isi: h.isi, riwayat: riwayat_() };
  } finally { kunci.releaseLock(); }
}
function riwayat_() { var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RIWAYAT); return s && s.getLastRow() > 1 ? s.getRange(2, 1, Math.min(20, s.getLastRow() - 1), 2).getDisplayValues().map(function (r) { return { waktu: r[0], isi: r[1] }; }) : []; }
function kembalikan(waktu) {
  wajibPemilik_();
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RIWAYAT), a = s.getRange(2, 1, s.getLastRow() - 1, 3).getDisplayValues().filter(function (r) { return r[0] === waktu; })[0];
  if (!a) return { ok: false, salah: ['Riwayat itu tidak ditemukan.'] };
  return tayangkan(JSON.parse(a[2]), 'Dikembalikan ke ' + waktu);
}
function ambil() {                                        // untuk halaman pemilik
  wajibPemilik_(); var t = terbit_();
  return { isi: gabung_(AWAL, bacaSheet_()), tayang: t.ok ? t.isi : null, waktu: t.waktu || '', riwayat: riwayat_(), label: LABEL };
}
/* dari menu Sheet */
function tayangkanDariSheet() {
  wajibPemilik_();
  var u = SpreadsheetApp.getUi(), h = periksa_(gabung_(AWAL, bacaSheet_()));
  if (h.salah.length) { u.alert('Belum dapat ditayangkan', h.salah.join('\n'), u.ButtonSet.OK); return; }
  var lama = terbit_(), d = lama.ok ? beda_(lama.isi, h.isi) : ['Isi awal']; if (!d.length) { u.alert('Tidak ada perubahan.'); return; }
  catat_(h.isi, d.slice(0, 4).join('; ') + (d.length > 4 ? '; dan ' + (d.length - 4) + ' lainnya' : '')); tulisSheet_(h.isi);
  u.alert('Sudah tayang', d.join('\n') + '\n\nPengunjung melihatnya dalam beberapa menit.', u.ButtonSet.OK);
}
function kembaliKeTayang() { wajibPemilik_(); var t = terbit_(); if (t.ok) tulisSheet_(t.isi); }

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* =====================================================================
   HALAMAN PEMILIK (HP dan laptop)
   ===================================================================== */
function halaman_() { return HALAMAN.join('\n'); }
var HALAMAN = [
  "<!doctype html>",
  "<html lang=\"id\">",
  "<head>",
  "<base target=\"_blank\">",
  "<meta charset=\"utf-8\">",
  "<title>Isi situs JagaPekerja</title>",
  "<style>",
  ":root{--p:#086B61;--t:#087F73;--m:#EFFAF7;--m2:#DFF5EE;--e:#F3D56A;--k:#18312F;--k2:#344E49;--r:#536763;--g:#DCEBE6;--g2:#8FAEA6;--b:#A33B3B}",
  "*{box-sizing:border-box}[hidden]{display:none!important}",
  "body{margin:0;font:16px/1.5 system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif;color:var(--k);background:#fff}",
  "h1,h2,h3,p{margin:0}button,input,select,textarea{font:inherit;color:inherit}button{border:0;background:none;padding:0;cursor:pointer;text-align:left}",
  ":focus-visible{outline:3px solid var(--e);outline-offset:2px}",
  ".kepala{padding:16px 20px 10px;max-width:1180px;margin:0 auto}.kepala h1{font-size:21px;line-height:1.25}.kepala p{font-size:14px;color:var(--r)}",
  "nav{position:sticky;top:0;z-index:3;background:#fff;border-bottom:1px solid var(--g)}",
  "nav div{display:flex;gap:6px;overflow-x:auto;padding:8px 20px 10px;max-width:1180px;margin:0 auto;scrollbar-width:none}nav div::-webkit-scrollbar{display:none}",
  "nav button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;background:var(--m);font-weight:600;font-size:15px;color:var(--k2);white-space:nowrap}nav button[aria-current]{background:var(--t);color:#fff}",
  "nav i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--e);margin-left:8px;vertical-align:middle}",
  "main{max-width:1180px;margin:0 auto;padding:20px 20px 140px;display:grid;gap:28px}",
  "section{display:flex;flex-direction:column;gap:18px;min-width:0}h2{font-size:24px;line-height:1.25}.ket{color:var(--k2)}",
  "label,.lab{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:15px;color:var(--k2)}label small{font-weight:400;font-size:14px;color:var(--r)}",
  "input,textarea,select{width:100%;border:1.5px solid var(--g2);border-radius:14px;background:#fff;padding:12px 14px;font-weight:400;font-size:16px;line-height:1.45;color:var(--k)}textarea{resize:vertical;min-height:52px}",
  ".dua{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}input,textarea,select{min-width:0}",
  ".pil{display:flex;flex-wrap:wrap;gap:8px}.pil button{min-height:44px;padding:0 14px;border-radius:14px;background:var(--m);font-weight:600;font-size:15px}.pil button[aria-pressed=true]{background:var(--m2);box-shadow:inset 0 0 0 2px var(--t);color:var(--p)}",
  ".kartu{border-radius:20px;background:var(--m);padding:16px;display:flex;flex-direction:column;gap:14px}.kartu .atas{display:flex;justify-content:space-between;align-items:center;font-weight:700}",
  ".taut{color:var(--p);font-weight:600;min-height:44px}.hapus{color:var(--b);font-weight:600;min-height:44px}",
  ".utama{min-height:52px;padding:0 24px;border-radius:16px;background:var(--t);color:#fff;font-weight:700;text-align:center}.utama:disabled{background:#B9CBC6}.kedua{min-height:52px;padding:0 18px;border-radius:16px;background:var(--m2);color:var(--p);font-weight:600;text-align:center}",
  ".bawah{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--g);z-index:4}.bawah>div{max-width:1180px;margin:0 auto;padding:12px 20px calc(12px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center}.bawah span{flex:1;font-size:15px;line-height:1.35;color:var(--k2)}",
  ".salah{border-radius:16px;background:#FCECEC;color:#7C2A2A;padding:14px 16px}.salah ul{margin:6px 0 0;padding-left:20px}",
  ".belum{color:#8A6815;font-weight:600;font-size:14px}",
  ".baris{display:flex;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--g)}.baris>div{flex:1;min-width:0}.baris small{display:block;color:var(--r);font-size:14px}",
  ".sampul{width:132px;aspect-ratio:16/9;border-radius:12px;object-fit:cover;background:var(--m2);flex:none}",
  ".lihat{border-radius:26px;border:1px solid var(--g);padding:16px;display:flex;flex-direction:column;gap:14px;align-self:start}.lihat>small{color:var(--r)}",
  ".blok{border-radius:24px;background:var(--p);color:#fff;padding:22px 20px;display:flex;flex-direction:column;gap:8px}.blok b{font-size:26px;line-height:1.18;letter-spacing:-.01em}.blok span{color:#D3EEE7}",
  ".lihat h3{font-size:18px}.lihat ul{list-style:none;margin:0;padding:0}.lihat li{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--g)}.lihat li::before{content:\"✓\";color:var(--t);font-weight:700}.lihat li em{margin-left:auto;font-style:normal;font-weight:600;white-space:nowrap}",
  ".umum{display:flex;gap:12px;border-radius:18px;background:#FFF6D8;padding:14px 16px;font-weight:600}",
  "@media(max-width:560px){main{padding-bottom:170px}.dua input[type=date]{padding:12px 10px}.bawah>div{flex-wrap:wrap;gap:8px 10px;padding-top:10px}.bawah span{flex:1 0 100%}.bawah button{flex:1}}",
  "@media(min-width:900px){main.belah{grid-template-columns:minmax(0,1.15fr) minmax(320px,.85fr);gap:48px}.lihat{position:sticky;top:84px}}",
  "</style>",
  "</head>",
  "<body>",
  "<header class=\"kepala\"><h1>Isi situs JagaPekerja</h1><p>Halaman pemilik. Perubahan baru terlihat pengunjung setelah Anda menekan Tayangkan.</p></header>",
  "<nav aria-label=\"Bagian\"><div id=\"nav\"></div></nav>",
  "<main id=\"isi\"><p>Mohon tunggu, isi situs sedang dimuat…</p></main>",
  "<div class=\"bawah\"><div><span id=\"status\" aria-live=\"polite\">Memuat…</span><button type=\"button\" class=\"kedua\" id=\"batal\" hidden>Batalkan</button><button type=\"button\" class=\"utama\" id=\"tayang\" disabled>Tayangkan</button></div></div>",
  "<script>",
  "(function(){",
  "var D=null,T=null,L=null,R=[],W='',kini=0,klaim='jht',salah=[];",
  "var NAV=[['klaim','Klaim'],['pengumuman','Pengumuman'],['kantor','Kantor'],['menu','Menu SIPP'],['video','Video SIPP'],['formulir','Tautan formulir'],['kata','Kata pencarian'],['riwayat','Riwayat']];",
  "function $(q){return document.querySelector(q);}",
  "function E(t){return String(t==null?'':t).replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c];});}",
  "function tgl(w){var m=/^(\\d{4})-(\\d\\d)-(\\d\\d) (\\d\\d):(\\d\\d)/.exec(w||'');return m?(+m[3])+' '+['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][m[2]-1]+' '+m[1]+', '+m[4]+'.'+m[5]:(w||'');}",
  "function salin(x){return JSON.parse(JSON.stringify(x));}",
  "function baca(o,k){return k.split('.').reduce(function(a,b){return a==null?undefined:a[b];},o);}",
  "function tulis(o,k,v){var a=k.split('.');for(var i=0;i<a.length-1;i++)o=o[a[i]];o[a[a.length-1]]=v;}",
  "function teks(v){return v==null?'':Array.isArray(v)?v.map(function(x){return Array.isArray(x)?x.join(' = '):x;}).join('\\n'):String(v);}",
  "function daftar(t){return String(t||'').split('\\n').map(function(x){x=x.trim();var i=x.indexOf(' = ');return i>0?[x.slice(0,i),x.slice(i+3)]:x;}).filter(function(x){return Array.isArray(x)||x;});}",
  "function kode(t){var m=/(?:v=|youtu\\.be\\/|shorts\\/|embed\\/)([A-Za-z0-9_-]{11})/.exec(t||'')||/^([A-Za-z0-9_-]{11})(?=$|&|\\?)/.exec(String(t||'').trim());return m?m[1]:'';}",
  "function siap(x){x=salin(x);x.video=(x.video||[]).map(function(v){var c=kode(v.id),t=(/[?&]t=(\\d+)/.exec(v.id)||[])[1]||v.mulai;if(c)v.id='https://youtu.be/'+c+(t?'?t='+t:'');delete v.mulai;return v;});return x;}",
  "function ubah(b){return JSON.stringify(b?D[b]:D)!==JSON.stringify(b?T[b]:T);}",
  "function lab(j,k,o){o=o||{};var v=teks(baca(D,k)),n=o.baris||(v.length>70?3:1);return '<label>'+E(j)+(o.ket?'<small>'+E(o.ket)+'</small>':'')+(o.jenis==='input'?'<input data-k=\"'+k+'\" type=\"'+(o.tipe||'text')+'\" value=\"'+E(v)+'\"'+(o.contoh?' placeholder=\"'+E(o.contoh)+'\"':'')+'>':'<textarea data-k=\"'+k+'\"'+(o.daftar?' data-daftar':'')+' rows=\"'+n+'\"'+(o.contoh?' placeholder=\"'+E(o.contoh)+'\"':'')+'>'+E(v)+'</textarea>')+'</label>';}",
  "var H={",
  " klaim:function(){var a=L.klaim[klaim],p='klaim.'+klaim+'.',x=D.klaim[klaim];return '<section><h2>Klaim dan manfaat</h2><div class=\"pil\">'+Object.keys(L.klaim).map(function(k){return '<button type=\"button\" data-klaim=\"'+k+'\" aria-pressed=\"'+(k===klaim)+'\">'+E(L.klaim[k].judul)+'</button>';}).join('')+'</div>'+",
  "   lab('Jawaban utama',p+'utama',{ket:'Kalimat terbesar di kotak hijau',baris:2})+lab('Keterangan',p+'ket',{ket:'Satu kalimat pendukung',baris:2})+lab(a.daftar,p+'daftar',{ket:'Satu butir per baris. Untuk nilai di kanan, tulis misalnya: Biaya pemakaman = Rp10 juta',daftar:1,baris:Math.max(4,x.daftar.length+1)})+lab(a.siapkan,p+'siapkan',{ket:'Satu butir per baris',daftar:1,baris:Math.max(4,x.siapkan.length+1)})+lab('Catatan',p+'catatan',{ket:'Boleh kosong',baris:2})+'</section><aside class=\"lihat\" id=\"lihat\"></aside>';},",
  " pengumuman:function(){return '<section><h2>Pengumuman</h2><p class=\"ket\">Tampil di Beranda selama tanggalnya, lalu hilang sendiri.</p>'+D.pengumuman.map(function(x,i){var p='pengumuman.'+i+'.';return '<div class=\"kartu\"><div class=\"atas\"><span>Pengumuman '+(i+1)+'</span><button type=\"button\" class=\"hapus\" data-hapus=\"pengumuman.'+i+'\">Hapus</button></div>'+lab('Isi',p+'teks',{baris:2,contoh:'Kantor libur tanggal 1 Januari 2027'})+'<div class=\"dua\">'+lab('Mulai',p+'mulai',{jenis:'input',tipe:'date'})+lab('Berakhir',p+'akhir',{jenis:'input',tipe:'date'})+'</div>'+lab('Tautan',p+'tautan',{jenis:'input',ket:'Boleh kosong',contoh:'https://'})+'</div>';}).join('')+'<button type=\"button\" class=\"kedua\" data-tambah=\"pengumuman\">Tambah pengumuman</button></section><aside class=\"lihat\" id=\"lihat\"></aside>';},",
  " kantor:function(){return '<section><h2>Kantor dan jam layanan</h2><p class=\"ket\">Berubah di semua halaman sekaligus.</p>'+lab('Alamat kantor','kantor.alamat',{baris:3})+lab('Hari dan jam buka','kantor.jam',{jenis:'input',ket:'Contoh: Senin–Jumat 08.00–15.00'})+lab('Telepon kantor','kantor.telepon',{jenis:'input',ket:'Boleh kosong'})+lab('Tautan Google Maps','kantor.peta',{jenis:'input',contoh:'https://'})+'</section>';},",
  " menu:function(){return '<section><h2>Keterangan menu SIPP</h2><p class=\"ket\">Satu kalimat kegunaan untuk setiap menu di Peta SIPP. Yang kosong tertulis \"Keterangan menu ini menyusul\".</p>'+Object.keys(D.menu).map(function(k){return lab(L.menu[k],'menu.'+k,{baris:2,ket:D.menu[k]?'':'Belum diisi'});}).join('')+'</section>';},",
  " video:function(){return '<section><h2>Video tutorial SIPP</h2><p class=\"ket\">Tempel alamat videonya. Gambar sampul diambil dari YouTube.</p>'+D.video.map(function(x,i){var p='video.'+i+'.',v=kode(x.id);return '<div class=\"kartu\"><div class=\"atas\"><span>Video '+(i+1)+'</span><button type=\"button\" class=\"hapus\" data-hapus=\"video.'+i+'\">Hapus</button></div><div style=\"display:flex;gap:14px;align-items:center\"><img class=\"sampul\" alt=\"\" src=\"'+(v?'https://i.ytimg.com/vi/'+v+'/hqdefault.jpg':'data:,')+'\" data-sampul=\"'+i+'\"><div style=\"flex:1;min-width:0\">'+lab('Alamat YouTube',p+'id',{jenis:'input',contoh:'https://www.youtube.com/watch?v='})+'</div></div>'+lab('Judul',p+'judul',{jenis:'input'})+lab('Nama kanal',p+'kanal',{jenis:'input'})+'<div class=\"lab\">Panduan terkait<div class=\"pil\">'+(x.panduan||[]).map(function(g){return '<button type=\"button\" aria-pressed=\"true\" data-lepas=\"'+i+'.'+g+'\" aria-label=\"Lepas '+E(L.panduan[g]||g)+'\">'+E(L.panduan[g]||g)+' ×</button>';}).join('')+'</div><select data-panduan=\"'+i+'\" aria-label=\"Tambah panduan terkait\"><option value=\"\">Tambah panduan terkait</option>'+Object.keys(L.panduan).filter(function(g){return (x.panduan||[]).indexOf(g)<0;}).map(function(g){return '<option value=\"'+g+'\">'+E(L.panduan[g])+'</option>';}).join('')+'</select></div></div>';}).join('')+'<button type=\"button\" class=\"kedua\" data-tambah=\"video\">Tambah video</button></section>';},",
  " formulir:function(){return '<section><h2>Tautan formulir</h2><p class=\"ket\">Ganti di sini bila alamat berkas di situs resmi berubah.</p>'+Object.keys(D.formulir).map(function(k){return lab(L.formulir[k],'formulir.'+k,{jenis:'input'});}).join('')+'</section>';},",
  " kata:function(){return '<section><h2>Kata pencarian</h2><p class=\"ket\">Kata sehari-hari yang diarahkan ke pencarian yang benar. Contoh: \"bakul\" menuju \"pedagang keliling\".</p>'+D.kata.map(function(x,i){return '<div class=\"kartu\"><div class=\"dua\">'+lab('Pengunjung mengetik','kata.'+i+'.kata',{jenis:'input'})+lab('Diarahkan ke','kata.'+i+'.ke',{jenis:'input'})+'</div><button type=\"button\" class=\"hapus\" data-hapus=\"kata.'+i+'\">Hapus</button></div>';}).join('')+'<button type=\"button\" class=\"kedua\" data-tambah=\"kata\">Tambah kata</button></section>';},",
  " riwayat:function(){return '<section><h2>Riwayat</h2><p class=\"ket\">Menekan Kembalikan akan langsung menayangkan isi pada waktu itu.</p><div>'+R.map(function(x,i){return '<div class=\"baris\"><div>'+E(x.isi)+'<small>'+E(tgl(x.waktu))+(i?'':' (sedang tayang)')+'</small></div>'+(i?'<button type=\"button\" class=\"taut\" data-kembali=\"'+E(x.waktu)+'\">Kembalikan</button>':'')+'</div>';}).join('')+'</div></section>';}",
  "};",
  "function lihat(){var w=$('#lihat');if(!w)return;var b=NAV[kini][0];if(b==='klaim'){var x=D.klaim[klaim],a=L.klaim[klaim],li=function(v){return '<ul>'+v.map(function(y){return '<li><span>'+E(Array.isArray(y)?y[0]:y)+'</span>'+(Array.isArray(y)?'<em>'+E(y[1])+'</em>':'')+'</li>';}).join('')+'</ul>';};w.innerHTML='<small>Yang dilihat pengunjung</small><div class=\"blok\"><b>'+E(x.utama)+'</b><span>'+E(x.ket)+'</span></div><h3>'+E(a.daftar)+'</h3>'+li(x.daftar)+'<h3>'+E(a.siapkan)+'</h3>'+li(x.siapkan)+(x.catatan?'<small>'+E(x.catatan)+'</small>':'');}",
  " else w.innerHTML='<small>Yang dilihat pengunjung di Beranda</small>'+(D.pengumuman.filter(function(x){return x.teks;}).map(function(x){return '<div class=\"umum\">'+E(x.teks)+'</div>';}).join('')||'<p>Belum ada pengumuman.</p>')+'<div class=\"blok\"><b>Apa pekerjaan atau usaha Anda?</b></div>';}",
  "function nav(){$('#nav').innerHTML=NAV.map(function(x,i){return '<button type=\"button\" data-nav=\"'+i+'\"'+(i===kini?' aria-current=\"page\"':'')+'>'+x[1]+(x[0]!=='riwayat'&&ubah(x[0])?'<i title=\"Belum tayang\"></i>':'')+'</button>';}).join('');}",
  "function status(t){var u=ubah();$('#tayang').disabled=!u;$('#batal').hidden=!u;$('#status').textContent=t||(u?'Ada perubahan yang belum tayang.':'Semua sudah tayang'+(W?', terakhir '+tgl(W)+'.':'.'));nav();}",
  "function gambar(){var m=$('#isi'),b=NAV[kini][0];m.className=b==='klaim'||b==='pengumuman'?'belah':'';m.innerHTML=(salah.length?'<div class=\"salah\" role=\"alert\" style=\"grid-column:1/-1\"><b>Belum dapat ditayangkan</b><ul>'+salah.map(function(x){return '<li>'+E(x)+'</li>';}).join('')+'</ul></div>':'')+H[b]();lihat();status();}",
  "function terima(r){D=siap(r.isi);T=siap(r.tayang||r.isi);L=r.label||L;R=r.riwayat;W=r.waktu;gambar();}",
  "function gagal(e){$('#status').textContent='Mohon maaf, belum berhasil. '+(e&&e.message?e.message:'Mohon periksa sambungan, lalu coba lagi.');$('#tayang').disabled=!(D&&ubah());}",
  "document.addEventListener('input',function(e){var k=e.target.getAttribute('data-k');if(!k)return;var v=e.target.hasAttribute('data-daftar')?daftar(e.target.value):e.target.value;tulis(D,k,v);var m=/^video\\.(\\d+)\\.id$/.exec(k);if(m){var c=kode(v),g=document.querySelector('[data-sampul=\"'+m[1]+'\"]');if(c&&g)g.src='https://i.ytimg.com/vi/'+c+'/hqdefault.jpg';}lihat();status();});",
  "document.addEventListener('change',function(e){var i=e.target.getAttribute('data-panduan');if(i==null||!e.target.value)return;D.video[+i].panduan=(D.video[+i].panduan||[]).concat([e.target.value]);var y=scrollY;gambar();scrollTo(0,y);});",
  "document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=function(n){return b.getAttribute('data-'+n);},y=scrollY;",
  " if(a('nav')!=null){kini=+a('nav');gambar();scrollTo(0,0);}",
  " else if(a('klaim')){klaim=a('klaim');gambar();}",
  " else if(a('tambah')){var t=a('tambah');D[t].push(t==='video'?{id:'',judul:'',kanal:'',panduan:[],kata:[]}:t==='kata'?{kata:'',ke:''}:{teks:'',tautan:'',mulai:'',akhir:''});gambar();var K=document.querySelectorAll('.kartu');K[K.length-1].scrollIntoView({block:'center'});K[K.length-1].querySelector('input,textarea').focus();}",
  " else if(a('hapus')){var h=a('hapus').split('.');D[h[0]].splice(+h[1],1);gambar();scrollTo(0,y);}",
  " else if(a('lepas')){var l=a('lepas').split('.');D.video[+l[0]].panduan=D.video[+l[0]].panduan.filter(function(g){return g!==l[1];});gambar();scrollTo(0,y);}",
  " else if(b.id==='batal'){D=salin(T);salah=[];gambar();}",
  " else if(b.id==='tayang'||a('kembali')){salah=[];$('#tayang').disabled=true;$('#status').textContent='Menayangkan…';var r=google.script.run.withFailureHandler(gagal).withSuccessHandler(function(x){if(!x.ok){salah=x.salah;gambar();scrollTo(0,0);$('#status').textContent='Mohon lengkapi dulu bagian yang ditandai.';return;}D=siap(x.isi);T=siap(x.isi);R=x.riwayat;W=x.waktu;gambar();status('Sudah tayang. Pengunjung melihatnya dalam beberapa menit.');});if(a('kembali'))r.kembalikan(a('kembali'));else r.tayangkan(D);}",
  "});",
  "window.addEventListener('beforeunload',function(e){if(D&&ubah()){e.preventDefault();e.returnValue='';}});",
  "google.script.run.withFailureHandler(gagal).withSuccessHandler(terima).ambil();",
  "})();",
  "<\/script>",
  "</body>",
  "</html>"
];
